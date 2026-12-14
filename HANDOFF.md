# Current handoff

## Final Release Candidate 1.1.41 — Live Acceptance Complete (Dec 13, 2026)

**Google Workspace for JAWS 1.1.41 (Final Release Candidate)** is live-verified on JAWS 2027 `enu` + Google Chrome across Gmail, Search, Sending (`SEND-01`–`SEND-10`), Outlook-style Google Calendar, Workspace Launcher, and the new **Semantic HTML5 Help System** (`HELP-01`–`HELP-09` ALL PASS). Offline regression (`jaws-only/Test-Standalone.ps1` **7/7 groups PASS** across JAWS 2026 & 2027) and final `1.1.41` Setup and Portable packages are built, verified, and installed into JAWS 2027 `enu`. Strict script-only ordinary production deployment is preserved (zero companion executables, WebView2, browser extensions, Leasey, or mandatory PowerShell).

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (includes `"Ask Gmail"` search-box detection + optional RV email restoration on `Escape` from Help; restart JAWS 2027 cleanly to load the latest binaries):
  - `Gmail.jsb`: SHA256 `FEFDBEC292E92A27E01B48A1D561BE3AFAB914ACB94AEA7D1F79128AB0CB1C31`
  - `calendar.google.com.jsb`: SHA256 `128ACE829E6D1CD6B64BC9E592575D4F4F40F280F8CE4A00F8054A97C4ECF857`
  - `myExtensions.jsb`: SHA256 `9228F26961C3DCEA83EFA34289E646317A8CC0E6313D6142E94398AC10F89A16`
- **Packaged `1.1.41` Final RC artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-1.1.41-Setup.exe`: `2,215,229` bytes, SHA256 `31A1203A6418CEE162868E5BE33133C40649F9622F34E4A5054F579780ECA4C2`
  - `GoogleWorkspaceForJAWS-1.1.41-Portable.zip`: `567,534` bytes, SHA256 `1E404098FFC6CD5328EA9117CD5ADC9CADC04546781BAA5AC016413D27E4FFDD` (includes `GmailHelp.jss`, `calendar/GcalHelp.jss`, `docs/USER_GUIDE.html`, `docs/QUICK_START.txt`, `docs/commands.json`, and `Prebuilt/JAWS-2026` + `Prebuilt/JAWS-2027`)
- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases — 202 Pass, 1 historical Fail (`SRCH-03`, superseded by `SRCH-21` Pass), 46 Not tested** (27 Laptop-layout duplicates, 11 Virtual Keys / 7 Common Keys, `SRCH-11` network-failure simulation). Preserve untracked root `Test-Standalone.ps1`.

### Live Semantic HTML Help Verification Highlights (JAWS 2027 `enu` + Chrome)

- **Gmail `Insert+H` (`HELP-01`), `Insert+F1` (`HELP-02`), `Alt+Shift+F1` (`HELP-03`), `HELP-09`:** Real `heading level 1` / `heading level 2` (`H`/`Shift+H`), same-page `<nav>` TOC link jumping to `Everyday Commands at a Glance heading level 2` (`+139 ms`), 12-chapter Help Center (`+114 ms`, `1 of 12`), and `Escape`/`UpALevel` returning directly to exact Inbox row `:1e` (`+132–147 ms`). Added `"Ask Gmail"` search-box support and optional Results Viewer email restoration on `Escape` from Help.
- **Calendar `Insert+H` (`HELP-04`), `Insert+F1` (`HELP-05`), `Alt+Shift+F1` (`HELP-06`), `HELP-09`:** Real `h1`/`h2` heading navigation (`H`/`Shift+H`), same-page TOC link (`+125 ms`), `Ctrl+N` Event Editor Title (`xTiIn`) context help returning directly to `xTiIn` (`+134 ms`), and 12-chapter Help Center (`+127 ms`, `1 of 12`) returning to the exact Calendar event (`+143 ms`).
- **Additional Keys Live-Verified:** `KEY-006` (`Ctrl+Alt+N` Gmail `+183 ms`), `KEY-030` (`Ctrl+Shift+V` Move To + `Escape`), `KEY-118`/`KEY-138` (`Ctrl+Alt+N` Calendar `+176 ms`).

### Remaining Physical Tests Required From User Before Public Release

1. Restart JAWS 2027 cleanly and spot-check `Insert+F1` in `"Ask Gmail"` search box + `Insert+F6` Headings List inside `Insert+H` / `Insert+F1`.
2. Physical `Alt+Shift+A` native file picker & real attachment download/open (`gfj-attach-test.txt`).
3. Braille display output/routing, Laptop keyboard layout spot check, live JAWS 2026 runtime, Microsoft Edge check, and final public-release approval.
