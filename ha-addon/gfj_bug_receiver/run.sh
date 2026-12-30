#!/bin/sh
set -e

OPTS="/data/options.json"
TS_KEY=""
TS_HOST="gfj-bugs"

if [ -f "$OPTS" ]; then
    TS_KEY="$(jq -r '.tailscale_authkey // ""' "$OPTS")"
    TS_HOST="$(jq -r '.tailscale_hostname // "gfj-bugs"' "$OPTS")"
fi

if [ -n "$TS_KEY" ] || [ -f "/data/tailscale/tailscaled.state" ]; then
    mkdir -p /data/tailscale /var/run/tailscale
    echo "[START] Launching isolated userspace tailscaled for hostname=${TS_HOST}..."
    tailscaled --tun=userspace-networking --statedir=/data/tailscale --socket=/var/run/tailscale/tailscaled.sock >/tmp/tailscaled.log 2>&1 &
    sleep 2
    if [ -n "$TS_KEY" ]; then
        tailscale --socket=/var/run/tailscale/tailscaled.sock up --authkey="$TS_KEY" --hostname="$TS_HOST" --accept-dns=false || echo "[WARN] tailscale up returned non-zero"
    else
        tailscale --socket=/var/run/tailscale/tailscaled.sock up --hostname="$TS_HOST" --accept-dns=false || echo "[WARN] tailscale up returned non-zero"
    fi
    tailscale --socket=/var/run/tailscale/tailscaled.sock funnel --bg 8787 || echo "[WARN] tailscale funnel returned non-zero"
    tailscale --socket=/var/run/tailscale/tailscaled.sock funnel status || true
else
    echo "[INFO] tailscale_authkey not configured yet; running on local/HA Ingress port 8787 only."
fi

exec python3 -u /app/server.py
