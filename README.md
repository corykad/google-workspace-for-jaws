# Google Workspace for JAWS 2.0.0 (Version 2 — Mail, Calendar & Contacts)

**Google Workspace for JAWS** enhances the native Gmail (`mail.google.com`), Google Calendar (`calendar.google.com`), and Google Contacts (`contacts.google.com`) web interfaces using pure JAWS scripts to provide an Outlook-inspired desktop productivity experience for blind and visually impaired JAWS users.

Version 2.0.0 (`v2-google-contacts` branch) adds Outlook-inspired Google Contacts while Version 1 (`1.2.0`) remains frozen on `master`. See [HANDOFF.md](HANDOFF.md) and [CONTACTS_TEST_MATRIX.csv](CONTACTS_TEST_MATRIX.csv) for verification status.

> **Independent Community Project:** Google Workspace for JAWS is not affiliated with, endorsed by, or officially supported by Google, Microsoft, or Freedom Scientific.

## Highlights

- **Strict Script-Only Deployment:** Ordinary production use requires only extracting JAWS script files into `%APPDATA%\Freedom Scientific\JAWS\<ver>\Settings\<lang>\`. No browser extensions, no WebView2, no companion executables, no OAuth/API setup, no Leasey dependency, and no administrator privileges.
- **Improved Native Gmail Reader (Primary Default):** Fast message opening (~396 ms mean), strict body isolation so unrelated Gmail chrome stays out of your way, cached `Alt+1`–`Alt+5` header announcements, thread message chooser (`Alt+Shift+T`) with previews, positive-evidence sending (`Ctrl+Enter`), and full Gmail search support (`Ctrl+E`, `Alt+Shift+E` sort menu, `Alt+Shift+O` advanced search).
- **Outlook-Style Google Calendar:** `Ctrl+N` focuses Title directly; streamlined `Tab` / `Shift+Tab` field order (`Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save`, skipping times for All Day, `Alt+Shift+T` full native order toggle); direct field jumps (`Alt+1`–`Alt+9`) and Advanced Options (`Alt+0` / `Alt+Shift+O`); smart `Escape` (closes immediately if untouched, prompts `Keep / Save / Discard` only if modified); positive-evidence `Ctrl+S` save; fast native restricted `Enter` Event Details reader.
- **Integrated Semantic HTML Help Center & Interactive Learning Center:** Press `JAWSKey+H` for a semantic HTML Keyboard Reference, `JAWSKey+F1` for granular context-sensitive help, `Alt+Shift+F1` for the 12-chapter **Help Center**, or `Alt+Shift+F2` for the **10-Lesson Interactive Learning Center** with **Safe Simulated Practice Mode** (plus an accessible first-run Welcome dialog for new users).
- **Optional Enhancements:** Optional Results Viewer fallback (`Alt+Shift+R`) and optional `Ctrl+Alt+G` Google Workspace Launcher.

## Documentation

- **Complete Offline User Manual (HTML):** [jaws-only/docs/USER_GUIDE.html](jaws-only/docs/USER_GUIDE.html) (12 chapters, 24 step-by-step tutorials, 22 troubleshooting FAQs, no JavaScript or Internet required)
- **Quick-Start Guide (Plain Text):** [jaws-only/docs/QUICK_START.txt](jaws-only/docs/QUICK_START.txt)
- **Gmail Keyboard Reference:** [jaws-only/SHORTCUTS.txt](jaws-only/SHORTCUTS.txt)
- **Google Calendar Keyboard Reference:** [jaws-only/CALENDAR_SHORTCUTS.txt](jaws-only/CALENDAR_SHORTCUTS.txt)
- **Portable Extraction Install Guide:** [jaws-only/PORTABLE_INSTALL.txt](jaws-only/PORTABLE_INSTALL.txt)
- **Google Contacts Keyboard Reference:** [jaws-only/CONTACTS_SHORTCUTS.txt](jaws-only/CONTACTS_SHORTCUTS.txt)
- **Standalone Project README:** [jaws-only/README.md](jaws-only/README.md)

## Installation

**Development status:** Version 2 acceptance is incomplete. The existing 2.0.0 packages predate current Contacts fixes and must not be treated as final release candidates.

1. **Setup Installer (Recommended for personal PCs):** Run `jaws-only\dist\GoogleWorkspaceForJAWS-2.0.0-Setup.exe` (no administrator privileges required; automatically backs up existing user scripts and restores them cleanly on uninstall).
2. **Portable ZIP (Recommended for restricted workplace computers):** Extract `jaws-only\dist\GoogleWorkspaceForJAWS-2.0.0-Portable.zip` and follow `PORTABLE_INSTALL.txt` (the existing package is stale; a future package must contain only freshly compiled, verified binaries).
3. **Prerequisites:** Turn **Keyboard shortcuts ON** in Gmail Settings (*See all settings -> General -> Keyboard shortcuts*) and Google Calendar Settings (*Settings -> Keyboard shortcuts*). Restart JAWS after installing.

## Supported Environments (Honest Verification Matrix)

| Environment | Compilation | Live Runtime Verification |
| --- | --- | --- |
| JAWS 2027 (`enu`) + Google Chrome | Current source compiled | Partial live acceptance; final-build regression pending |
| JAWS 2026 (`enu`) + Google Chrome | Current source not compiled on this machine | Runtime unverified for current source |
| Microsoft Edge (Chromium) | Not established for current source | Awaiting live runtime verification |
| JAWS 2024 / JAWS 2025 | Targeted via compatibility shim | Awaiting compilation and live runtime verification on installed JAWS 2024/2025 |

## Repository Layout

- `jaws-only/` — Production standalone JAWS scripts for Gmail, Google Calendar, optional Results Viewer, optional Launcher, installer, offline docs, and automated regression suite (`Test-Standalone.ps1`).
- `HANDOFF.md`, `RELEASE_PLAN.md`, `ACCESSIBILITY_CONTRACT.md`, `TEST_MATRIX.csv`, `BUG_TRACKER.md`, `CHANGELOG.md` — Engineering and acceptance documentation.
- *Historical note:* Earlier development versions (`0.5.x`) used an experimental Chrome extension architecture that has been permanently superseded by the pure JAWS script-only architecture in `jaws-only/`.
