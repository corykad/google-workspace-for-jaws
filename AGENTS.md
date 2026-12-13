# Google Workspace for JAWS

This project delivers an accessible, Outlook-style desktop productivity experience for Gmail, Google Calendar, and an optional Workspace Launcher for blind JAWS users (`JAWS 2024–2027`, Chrome / Edge). Resume by reading `HANDOFF.md` and `CODEX_HANDOFF.md`, checking `git status`, installed JAWS profile hashes, and relevant source. Work in `jaws-only/` for the standalone profile. Protect existing work and preserve untracked root `Test-Standalone.ps1`. Store raw logs, recovery copies, and generated vendor sources privately.

## Core product requirements

- **Improved Native Gmail Reader is the primary default** (`UseResultsViewer=0`; ~396 ms mean open, 0 ms cached `Alt+1`–`Alt+5` headers, strict body lock, opaque pure-JSL dual-hash `[NativeOrigin]` with zero readable email prose in INI). Retain optional Results Viewer fallback (`Alt+Shift+R` / `GfjToggleReaderMode`).
- **Outlook-style Google Calendar editor & navigation**: `Ctrl+N` focuses Title with clean single speech; streamlined `Tab`/`Shift+Tab` (`Title -> Start date -> Start time -> End date -> End time -> All day -> Location -> Guests -> Description -> Save -> Title`, skipping times for All-Day, `Alt+Shift+T` full-order toggle, `Alt+0`/`Alt+Shift+O` Advanced Options, `Alt+1`–`Alt+9` direct field jumps); smart `Escape` (closes immediately if untouched, prompts `Keep / Save / Discard` only if modified); positive-evidence `Ctrl+S` save; fast native restricted `Enter` Event Details reader.
- **Responsiveness is a release requirement**: Avoid unnecessary `Delay`, polling timers, redundant `GetFSXMLDomDocUnrestricted()` full-DOM extractions, and duplicate speech. Prefer live-ID-validated caches and targeted lookups. Investigate avoidable pauses >100–150 ms on routine navigation.
- **Verify actual runtime behavior**: Prioritize OS-level keyboard operation (`jaws_send_keys`), JAWS speech, Virtual PC Cursor and Forms Mode, logical focus, and both Escape transitions using the `jaws-live-test` MCP server on approved disposable accounts/threads/events. Never delete real email/events or send real invitations. Do not treat COM script calls or offline checks as equivalent to physical keyboard/hardware verification.
- **Build & release discipline**: Run `jaws-only/Test-Standalone.ps1` before deployment. Bump all synchronized script, launcher, installer, guide, and test version identities before rebuilding `Setup.exe` or `Portable.zip`. Verify loaded build with `JAWSKey+Q` or `Ctrl+Shift+F12` and record SHA256 hashes. Avoid repeated hot `ReloadAllConfigs` COM calls (known to wedge `jfw.exe`; prefer a clean JAWS restart when needed).

## Non-negotiable script-only deployment requirement

Ordinary production usage must work by extracting JAWS scripts into `%APPDATA%\Freedom Scientific\JAWS\<ver>\Settings\<lang>\` on restricted workplace computers. Never pursue WebView2 or any architecture whose normal production operation requires:
- Additional installed applications, companion executables (including portable executables), or extra runtimes.
- Chrome or Edge extensions, Chrome remote debugging, or separate browser profiles.
- Administrator privileges, Windows services, COM registration, elevated registry modifications, or enterprise policy changes.
- OAuth authentication, Gmail API credentials, Leasey, additional cloud services, or mandatory installer execution.
- Mandatory PowerShell execution on restricted workplace computers (PowerShell, Node.js, and MCP servers remain development/testing tools or optional enhancements with native JAWS alternatives).

## Architectural reconsideration rule

If two evidence-based attempts fail to resolve the same underlying problem, stop incremental repairs to that mechanism: restate the user-facing objective, question implementation assumptions, check whether the mechanism is necessary, and compare simpler supported alternatives with live evidence.

## Documentation and efficient resumption

- `HANDOFF.md` is current state (keep concise, ~500–1,000 words). `CODEX_HANDOFF.md` holds the direct operational handoff for Codex.
- `RELEASE_PLAN.md` tracks phases. `MASTER_TEST_PROMPT.md` and `ACCESSIBILITY_CONTRACT.md` define scope and behavior. Retrieve relevant sections only.
- `BUG_TRACKER.md` owns defects. `STATE_TRANSITIONS.md` owns context, focus, cursor, and cancellation. `FUNCTION_COVERAGE.md` inventories implementations.
- `TEST_MATRIX.csv` owns individual cases (currently 219 cases: 137 Pass, 0 Fail, 82 Not tested). `TEST_RESULTS.md` summarizes runs. `RELEASE_CHECKLIST.md` is the release gate.

## Autonomous continuous execution

Authorized for continuous, end-to-end execution across targeted Outlook-like UX improvements, responsiveness, live accessibility verification, defect repairs, packaging, and release-candidate preparation without pausing for routine checkpoint confirmations. At each checkpoint: record verified results, update concise `HANDOFF.md`, update `TEST_MATRIX.csv`, record remaining defects, preserve a Git checkpoint, and immediately continue the next productive task. Record physical-hardware/manual checks as pending and continue unrelated work.
