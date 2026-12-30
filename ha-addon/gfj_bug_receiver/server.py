#!/usr/bin/env python3
"""
Google Workspace for JAWS — Privacy-Safe Bug Report Receiver (Home Assistant Add-on)
- Receives opt-in diagnostic bundles on POST /submit (token-authenticated, size-capped, rate-limited).
- Saves JSON + human/JAWS-readable TXT reports under /share/gfj-reports/ with auto-pruning.
- Sends Pushover notifications (and optional HA persistent notifications) on every new report.
- Serves an accessible HTML viewer on HA Ingress / local network ONLY (public Funnel GET / returns 404).
"""

import datetime
import hmac
import html
import ipaddress
import json
import os
import pathlib
import secrets
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

OPTIONS_PATH = pathlib.Path("/data/options.json")
REPORTS_DIR = pathlib.Path("/share/gfj-reports")
CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # Unambiguous when spoken by JAWS

RATE_LOCK = threading.Lock()
RATE_BUCKETS: dict[str, list[float]] = {}


def load_options() -> dict:
    defaults = {
        "upload_token": "",
        "pushover_user_key": "",
        "pushover_api_token": "",
        "pushover_priority": 0,
        "max_reports": 200,
        "max_body_bytes": 65536,
        "rate_limit_per_hour": 10,
        "ha_persistent_notification": True,
    }
    try:
        if OPTIONS_PATH.exists():
            data = json.loads(OPTIONS_PATH.read_text(encoding="utf-8"))
            defaults.update({k: v for k, v in data.items() if v is not None})
    except Exception as exc:
        print(f"[WARN] Could not read {OPTIONS_PATH}: {exc}", flush=True)
    return defaults


def is_private_client(client_ip: str, headers) -> bool:
    # Restrict the HTML report viewer strictly to authenticated Home Assistant Ingress (172.30.32.2).
    # Tailscale Funnel proxies from 127.0.0.1 without X-Ingress-Path, so Funnel callers always get 404.
    return bool(headers.get("X-Ingress-Path")) and client_ip == "172.30.32.2"


def effective_client_ip(client_ip: str, headers) -> str:
    xff = (headers.get("X-Forwarded-For") or "").split(",")[0].strip()
    return xff or client_ip


def check_rate_limit(ip: str, max_per_hour: int) -> bool:
    now = time.time()
    cutoff = now - 3600.0
    with RATE_LOCK:
        stamps = [t for t in RATE_BUCKETS.get(ip, []) if t > cutoff]
        if len(stamps) >= max_per_hour:
            RATE_BUCKETS[ip] = stamps
            return False
        stamps.append(now)
        RATE_BUCKETS[ip] = stamps
        return True


def generate_code() -> str:
    return "".join(secrets.choice(CODE_ALPHABET) for _ in range(4))


def format_readable_report(code: str, received_iso: str, payload: dict) -> str:
    lines = [
        f"Google Workspace for JAWS — Diagnostic Report #{code}",
        f"Received (UTC): {received_iso}",
        "=" * 64,
        f"App:             {payload.get('app', 'unknown')}",
        f"Script Version:  {payload.get('version', 'unknown')}",
        f"JAWS Version:    {payload.get('jaws_version', 'unknown')}",
        f"JAWS Language:   {payload.get('jaws_lang', 'unknown')}",
        f"Keyboard Layout: {payload.get('keyboard_layout', 'unknown')}",
        f"Browser:         {payload.get('browser', 'unknown')}",
        f"Window Class:    {payload.get('window_class', 'unknown')}",
        f"Route:           {payload.get('route', 'unknown')}",
        f"Cursor State:    {payload.get('cursor_state', 'unknown')}",
        f"User Note:       {payload.get('user_note', '(none)')}",
        "",
        "--- Settings & Environment ---",
        str(payload.get("settings", "(none)")),
        "",
        "--- Installed Script Metadata ---",
        str(payload.get("jsb_meta", "(none)")),
        "",
        "--- Sanitized Focus & DOM Skeleton (No Private Prose) ---",
        str(payload.get("dom_skeleton", "(none)")),
        "",
        "--- Flight Recorder Log Tail ---",
        str(payload.get("log_tail", "(none)")),
        "",
    ]
    return "\n".join(lines)


def prune_old_reports(max_reports: int) -> None:
    json_files = sorted(REPORTS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True)
    for old in json_files[max_reports:]:
        try:
            old.unlink(missing_ok=True)
            old.with_suffix(".txt").unlink(missing_ok=True)
        except Exception as exc:
            print(f"[WARN] Prune failed for {old}: {exc}", flush=True)


def send_pushover(opts: dict, code: str, payload: dict) -> bool:
    user_key = (opts.get("pushover_user_key") or "").strip()
    api_token = (opts.get("pushover_api_token") or "").strip()
    if not user_key or not api_token:
        print("[INFO] Pushover not configured yet; skipping Pushover send.", flush=True)
        return False
    app = payload.get("app", "Workspace")
    ver = payload.get("version", "?")
    jaws = payload.get("jaws_version", "?")
    browser = payload.get("browser", "?")
    note = (payload.get("user_note") or "No note provided").strip()[:240]
    title = f"GFJ Bug #{code} ({app} {ver})"
    message = f"JAWS: {jaws} | Browser: {browser}\nRoute: {payload.get('route', '?')}\nNote: {note}"
    body = urllib.parse.urlencode(
        {
            "token": api_token,
            "user": user_key,
            "title": title,
            "message": message,
            "priority": int(opts.get("pushover_priority", 0)),
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://api.pushover.net/1/messages.json",
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            ok = 200 <= resp.status < 300
            print(f"[INFO] Pushover notification for #{code}: status={resp.status}", flush=True)
            return ok
    except Exception as exc:
        print(f"[ERROR] Pushover notification failed for #{code}: {exc}", flush=True)
        return False


def send_ha_notification(opts: dict, code: str, payload: dict) -> None:
    if not opts.get("ha_persistent_notification", True):
        return
    token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    if not token:
        return
    app = payload.get("app", "Workspace")
    ver = payload.get("version", "?")
    note = (payload.get("user_note") or "No note provided").strip()[:240]
    body = json.dumps(
        {
            "title": f"GFJ Bug Report #{code} ({app} {ver})",
            "message": (
                f"JAWS: {payload.get('jaws_version', '?')} | Browser: {payload.get('browser', '?')}\n"
                f"Note: {note}\n\nSaved to /share/gfj-reports/ and viewable in GFJ Bug Reports."
            ),
            "notification_id": f"gfj_bug_{code.lower()}",
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "http://supervisor/core/api/services/persistent_notification/create",
        data=body,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            print(f"[INFO] HA persistent notification for #{code}: status={resp.status}", flush=True)
    except Exception as exc:
        print(f"[WARN] HA persistent notification failed: {exc}", flush=True)


class BugReceiverHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f"[HTTP] {self.address_string()} - {fmt % args}", flush=True)

    def send_json(self, status: int, obj: dict) -> None:
        raw = json.dumps(obj).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def send_html(self, status: int, body: str) -> None:
        raw = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/health":
            count = len(list(REPORTS_DIR.glob("*.json"))) if REPORTS_DIR.exists() else 0
            self.send_json(200, {"ok": True, "reports": count})
            return

        # Viewer endpoints are strictly private (HA Ingress / LAN / Tailnet only)
        if not is_private_client(self.client_address[0], self.headers):
            self.send_json(404, {"error": "not_found"})
            return

        base = self.headers.get("X-Ingress-Path", "").rstrip("/")

        if path == "/" or path == "":
            files = sorted(REPORTS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True)
            items = []
            for jf in files[:100]:
                try:
                    data = json.loads(jf.read_text(encoding="utf-8"))
                except Exception:
                    data = {}
                code = html.escape(str(data.get("code", jf.stem)))
                app = html.escape(str(data.get("app", "?")))
                ver = html.escape(str(data.get("version", "?")))
                jaws = html.escape(str(data.get("jaws_version", "?")))
                note = html.escape(str(data.get("user_note", "(no note)"))[:120])
                rec = html.escape(str(data.get("received_utc", "")))
                slug = urllib.parse.quote(jf.stem)
                items.append(
                    f"<li><a href='{base}/report/{slug}'><strong>#{code}</strong> — {app} {ver} ({jaws}) — {note}</a> "
                    f"<small>[{rec}]</small></li>"
                )
            list_html = "<ul>" + "".join(items) + "</ul>" if items else "<p>No bug reports received yet.</p>"
            page = (
                "<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'>"
                "<title>GFJ Bug Reports</title>"
                "<style>body{font-family:system-ui,sans-serif;max-width:960px;margin:1.5rem auto;padding:0 1rem;line-height:1.5;}"
                "li{margin:.5rem 0;}pre{background:#111;color:#eee;padding:1rem;overflow-x:auto;white-space:pre-wrap;}</style>"
                "</head><body><main>"
                f"<h1>Google Workspace for JAWS — Bug Reports ({len(files)})</h1>"
                "<p>Reports are also saved as JSON and TXT files in <code>/share/gfj-reports/</code>.</p>"
                f"{list_html}</main></body></html>"
            )
            self.send_html(200, page)
            return

        if path.startswith("/report/"):
            stem = pathlib.Path(urllib.parse.unquote(path[len("/report/"):])).name
            txt_path = REPORTS_DIR / f"{stem}.txt"
            if not txt_path.exists():
                self.send_html(404, "<h1>Report not found</h1>")
                return
            content = html.escape(txt_path.read_text(encoding="utf-8", errors="replace"))
            slug = urllib.parse.quote(stem)
            page = (
                "<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'>"
                f"<title>Report {html.escape(stem)}</title>"
                "<style>body{font-family:system-ui,sans-serif;max-width:960px;margin:1.5rem auto;padding:0 1rem;line-height:1.5;}"
                "pre{background:#111;color:#eee;padding:1rem;overflow-x:auto;white-space:pre-wrap;}</style>"
                "</head><body><main>"
                f"<p><a href='{base}/'>Back to all reports</a></p>"
                f"<h1>Report {html.escape(stem)}</h1>"
                f"<form method='post' action='{base}/delete/{slug}'><button type='submit'>Delete this report</button></form>"
                f"<pre>{content}</pre></main></body></html>"
            )
            self.send_html(200, page)
            return

        self.send_json(404, {"error": "not_found"})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        opts = load_options()

        if path.startswith("/delete/"):
            if not is_private_client(self.client_address[0], self.headers):
                self.send_json(404, {"error": "not_found"})
                return
            stem = pathlib.Path(urllib.parse.unquote(path[len("/delete/"):])).name
            (REPORTS_DIR / f"{stem}.json").unlink(missing_ok=True)
            (REPORTS_DIR / f"{stem}.txt").unlink(missing_ok=True)
            base = self.headers.get("X-Ingress-Path", "").rstrip("/")
            self.send_response(303)
            self.send_header("Location", f"{base}/")
            self.end_headers()
            return

        if path != "/submit":
            self.send_json(404, {"error": "not_found"})
            return

        expected_token = (opts.get("upload_token") or "").strip()
        if expected_token:
            got_token = (self.headers.get("X-GFJ-Token") or "").strip()
            if not hmac.compare_digest(got_token, expected_token):
                self.send_json(403, {"error": "forbidden"})
                return

        client_ip = effective_client_ip(self.client_address[0], self.headers)
        if not check_rate_limit(client_ip, int(opts.get("rate_limit_per_hour", 10))):
            self.send_json(429, {"error": "rate_limited"})
            return

        max_bytes = int(opts.get("max_body_bytes", 65536))
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "invalid_length"})
            return
        if length <= 0 or length > max_bytes:
            self.send_json(413, {"error": "payload_too_large", "max_bytes": max_bytes})
            return

        raw = self.rfile.read(length)
        raw_text = raw.decode("utf-8", errors="replace")
        payload = None
        ct = (self.headers.get("Content-Type") or "").lower()
        if "application/json" in ct or raw_text.lstrip().startswith("{"):
            try:
                parsed_json = json.loads(raw_text, strict=False)
                if isinstance(parsed_json, dict):
                    payload = parsed_json
            except Exception as exc:
                print(f"[WARN] JSON parse fallback to raw text ({exc})", flush=True)
        if payload is None:
            # Plain-text or lenient fallback: extract simple Key: Value headers cleanly so no client report is ever lost.
            payload = {"app": "Workspace", "version": "unknown", "jaws_version": "unknown", "browser": "unknown", "route": "unknown", "user_note": "(see report)", "log_tail": raw_text}
            for line in raw_text.splitlines()[:25]:
                if line.startswith("App:"):
                    parts = line[4:].strip().split(" ", 1)
                    payload["app"] = parts[0] if parts else "Workspace"
                    if len(parts) > 1:
                        payload["version"] = parts[1].strip()
                elif line.startswith("JAWS:"):
                    payload["jaws_version"] = line[5:].strip()
                elif line.startswith("Browser:"):
                    payload["browser"] = line[8:].strip()
                elif line.startswith("Route:"):
                    payload["route"] = line[6:].strip()
                elif line.startswith("User Note:"):
                    payload["user_note"] = line[10:].strip()

        REPORTS_DIR.mkdir(parents=True, exist_ok=True)
        now = datetime.datetime.now(datetime.timezone.utc)
        code = generate_code()
        stamp = now.strftime("%Y-%m-%d_%H%M%S")
        received_iso = now.strftime("%Y-%m-%dT%H:%M:%SZ")
        stem = f"{stamp}_{code}"

        record = dict(payload)
        record["code"] = code
        record["received_utc"] = received_iso

        (REPORTS_DIR / f"{stem}.json").write_text(json.dumps(record, indent=2), encoding="utf-8")
        (REPORTS_DIR / f"{stem}.txt").write_text(format_readable_report(code, received_iso, record), encoding="utf-8")
        prune_old_reports(int(opts.get("max_reports", 200)))

        pushover_ok = send_pushover(opts, code, record)
        send_ha_notification(opts, code, record)

        print(
            f"[OK] Saved report #{code} ({record.get('app','?')} {record.get('version','?')}) pushover={pushover_ok}",
            flush=True,
        )
        self.send_json(200, {"ok": True, "code": code, "pushover": pushover_ok})


def main() -> None:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    srv = ThreadingHTTPServer(("0.0.0.0", 8787), BugReceiverHandler)
    print("[START] GFJ Bug Reports receiver listening on 0.0.0.0:8787", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
