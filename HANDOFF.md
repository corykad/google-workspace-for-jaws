# Current handoff

## Final Release Candidate 1.1.40 — Help Center, Offline User Documentation & Production Acceptance (Dec 13, 2026)

**Google Workspace for JAWS 1.1.40 (Release Candidate)** is complete, synchronized across Gmail, Google Calendar, Help Center, Offline Documentation, Launcher, Installer, and Tests, offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` 7/7 groups PASS, including automated `docs/commands.json` drift checks for all 52 Gmail + 34 Calendar commands), installed into JAWS 2027 `enu`, and packaged as both Setup and Portable builds. Strict script-only ordinary production deployment is preserved (zero companion executables, WebView2, browser extensions, Leasey, or mandatory PowerShell).

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (includes Help Center fixes: pure ASCII dashes, Search context fix, Escape list-focus recovery, double-tap UserBuffer fix + `Alt+Shift+F1`):
  - `Gmail.jsb`: SHA256 `C17322301E45C3BB9C8DA5E757D348F8514E78468DBAD48F3F5C14D862C1BEF4`
  - `calendar.google.com.jsb`: SHA256 `701C562C2EBD511C02A109F77CA0D8E7461A4454A8A97F4774D4736D990C6744`
  - `myExtensions.jsb`: SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`
- **Packaged 1.1.40 RC artifacts (`jaws-only/dist/`)**:
  - `GoogleWorkspaceForJAWS-1.1.40-Setup.exe`: `2,208,942` bytes, SHA256 `4B769D698031209944EECB9B8E168DBD2F2C0A964D0D6D15C08873368F09BF33` (includes Start Menu shortcuts for User Guide & Quick-Start Guide)
  - `GoogleWorkspaceForJAWS-1.1.40-Portable.zip`: `524,601` bytes, SHA256 `1575F96B705EDB684475BBCEA701A8B539C1A36A757025B661CDB46E8C9DF4A7` (includes `docs/USER_GUIDE.html`, `docs/QUICK_START.txt`, `docs/commands.json`, and `Prebuilt/JAWS-2026` + `Prebuilt/JAWS-2027` binaries)
- **Test Matrix (`TEST_MATRIX.csv`)**: **247 cases — 190 Pass, 1 Fail (`SRCH-03`), 56 Not tested** (remaining 56 are Laptop-layout duplicates, `SRCH-11`, `HELP-01`–`HELP-06` live interactive Help Center checks awaiting physical Alt+Tab from JAWS Home Use, and physical-hardware checks). Preserve untracked root `Test-Standalone.ps1`.

### What's New in 1.1.40

- **Integrated JAWS Help Center (`GmailStandalone.jss`, `calendar/GcalActions.jss`):**
  - `JAWSKey+H` (`HotKeyHelp`): structured single-command-per-line Keyboard Reference with explicit context-dependent shortcut callouts (no `|` cramming).
  - `JAWSKey+F1` (`ScreenSensitiveHelp`): granular context-sensitive help (Gmail: Search field, Advanced Search, Recipient, Subject, Body, Compose toolbar, Ambiguous search conversation, Native Reader, Search Results, Drafts/Trash/Spam/Inbox; Calendar: Title, Start/End Date, Start/End Time, All Day, Location, Guests, Description, Save, Search, Go to Date, Event Details, Main View).
  - Double-press `JAWSKey+H` or `JAWSKey+F1`: interactive 8-chapter **Help Center** (`DlgSelectItemInList` -> Virtual Viewer). All output uses safe line-by-line `UserBufferAddText` calls (zero JSL string-buffer risk).
- **Offline User Documentation & Drift Protection (`jaws-only/docs/`):**
  - `USER_GUIDE.html` (`57,909` bytes): self-contained semantic HTML5 manual (skip link, TOC, 12 chapters, 12 Gmail + 12 Calendar tutorials, 22 FAQs, honest compatibility table, zero JS/external assets).
  - `QUICK_START.txt` (`5,070` bytes): concise everyday plain-text guide.
  - `commands.json` (`19,129` bytes): canonical 52 Gmail + 34 Calendar command inventory validated automatically in `Test-Standalone.ps1`.
  - Replaced obsolete `0.5.4` extension root `README.md` and cleaned up `jaws-only/README.md`.

### Physical Tests Required from User Before Public Release

1. Restart JAWS 2027 (or Alt+Tab away from `JAWS Home Use` after clean restart) and confirm `Gmail standalone 1.1.40` / `Google Calendar standalone 1.1.40` via `JAWSKey+Q` or `Ctrl+Shift+F12`.
2. Verify **Help Center (`HELP-01`–`HELP-06`)**: `JAWSKey+H`, `JAWSKey+F1` (in Gmail Inbox, Search field, Compose, Reader; Calendar Grid, Event Editor Title/Date), and double-press `JAWSKey+H` / `JAWSKey+F1` Help Center + `Escape` focus/draft preservation.
3. Open `jaws-only/docs/USER_GUIDE.html` in Chrome/Edge to verify heading/landmark navigation and readability.
4. Physical keyboard feel on Improved Native Gmail Reader, `Alt+Shift+T` search-thread snippets, `Alt+Shift+E` Most recent sort, and Outlook-style Calendar editor (`Ctrl+N`, `Tab`/`Shift+Tab`, `Alt+1..9`, `Escape`, `Ctrl+S`, `Enter`).
5. Physical `Alt+Shift+A` native file-picker attachment flow and real attachment download/open (`gfj-attach-test.txt`).
6. Braille display output & cursor routing, Laptop keyboard layout spot check, live JAWS 2026 runtime check, Microsoft Edge check, and final public-release approval.
