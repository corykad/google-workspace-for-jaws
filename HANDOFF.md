# Current handoff

## Version 2.0.0 (`v2-google-contacts`) — New Machine Bootstrap Complete & Priority-One `Enter` Contact Reader Fixed (Dec 14, 2026)

**Version 1 Protection:** `master` remains cleanly frozen at Version `1.2.0` (`e859808`), and both `GoogleWorkspaceForJAWS-1.2.0-Setup.exe` and `GoogleWorkspaceForJAWS-1.2.0-Portable.zip` remain untouched in `jaws-only/dist/`. Version 1 checklist is preserved in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md); Version 2 tracking is in [RELEASE_CHECKLIST_V2.md](RELEASE_CHECKLIST_V2.md).

### Current Development Machine (`CORYLONOVO` — Replaces Previous `H:\` Machine)

- **Computer / User / OS:** `CORYLONOVO`, user `ckadl`, Windows NT `10.0.26340.0`
- **Repository:** `J:\My Drive\gmail scripts` (on Google Drive; sandboxed commands cannot access `J:`, so `run_command` requires `BypassSandbox: true` for repo/JAWS/MCP operations)
- **JAWS Runtime & Compiler:** JAWS **2027** `enu` active (`jfw.exe` PID `25664`, `Responding: True`), compiler `C:\Program Files\Freedom Scientific\JAWS\2027\scompile.exe`, user settings `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu` (330-file pre-dev backup saved in `%LOCALAPPDATA%\GmailForJAWS\Backups\corylonovo-bootstrap-20261214`). *(Note: JAWS 2026 compiler is not installed on `CORYLONOVO`; only JAWS 2027 is installed.)*
- **Browsers & Dev Tools:** Chrome `159.0.8154.58` (authenticated Gmail & Google Contacts open), Edge `160.0.4443.13`, Python `3.13.17`, Node `v24.23.0`, Git `2.56.1`.
- **Portable MCP Server (`jaws-live-test`):** Listening on `http://127.0.0.1:8765/mcp` (`WinSta0\Default`, `Ready=true`, `JawsApi=true`). Configured in `C:\Users\ckadl\.gemini\config\mcp_config.json`. Upgraded `jaws-only/mcp/JawsBridge.ps1` + `server.mjs` with dynamic JAWS discovery, removal of old `H:\` fallback, and deadlock-free Win32 `jaws_activate_window` (multi-window Chrome support). Reusable bootstrap script added at `jaws-only/Bootstrap-DevEnvironment.ps1`.

### Priority-One Defect & Key Batch 1–3 Fixes

1. **`CONT-BUG-001` (Priority One `Enter` Defect — Fixed & Live-Verified):**
   - **Root Cause:** `Script Enter` activated empty non-interactive spacer `JcPRM` instead of real focusable `Button Class="d5NbRd-EScbFb-JIbuQc dgqZp"`; `GconCleanText` hit an infinite `while StringContains(s, "  ")` loop on Google's employment line (`pgIK8e` bullet/NBSP), aborting both `GconHandleDetailsOpen` and `Alt+4`; and native webpage DOM restriction exposed page clutter (`Press question mark`, `Main menu`, `Search`, toolbar, `History`).
   - **Solution:** Activated `gconRowOpenBtn` (`dgqZp`), bounded `GconCleanText` with Unicode NBSP/bullet normalization, and implemented a **Dedicated Structured Contact Details Virtual Reader** (`UserBufferActivate()` inside `contacts.google.com.jsb` — zero `ResultsViewer.exe`/`myExtensions` dependency, zero webpage clutter, empty sections omitted, `Up`/`Down`, `H`/`Shift+H` section jumping, 0ms `Alt+1`–`Alt+9`, `Ctrl+Shift+E`/`Alt+Shift+W`/`Alt+Shift+K`/`Delete`/`Insert+H`/`Insert+F1` active, Help restores Details card on `Escape`, and `Escape` closes and returns to the exact originating contact).
2. **`CONT-BUG-002` & `CONT-BUG-003` (Fixed & Live-Verified):** Modern Contacts `W7Nbnf` email buttons, `Copy address` `@fsText` extraction, empty `"Add birthday"`/`"Manage labels"` filtering, removal of premature `CopyToClipboard` in `Alt+Shift+W` (verified `Cancel` preserves clipboard), and account-aware `authuser` URLs.
3. **Identity, Save, Isolation & CSV Integrity (Batch 1–3):** Full row fingerprint + disambiguated restoration (never silently picking last duplicate), `/person/` URL + heading positive save verification + disabled-Save guard, Birthday Day/Year editor slots, tab-level `gsGconLearnDocPath`/`gsGconLearnWinTitle` Safe Practice isolation, and fixed malformed CSV rows (`CONT-17`, `CONT-20`, `CONT-23` + `TEST_MATRIX.csv` blank row) with automated CSV validation in `Test-Standalone.ps1`.
4. **Batch 3 Compiled & Installed (`9EC1AD21...`):** Updated `GconCore.jss`/`GconActions.jss` with `Ctrl+N` menu-button selector (`gNYdCf` -> `Create a contact`), blank-line removal in Contact Reader, `Ctrl+Space` duplicate live-region mute, and `Escape` return speech timing; `Test-Standalone.ps1` **9/9 groups PASS** and installed to JAWS 2027 `enu`.

### Build Identity & Test Counts

- **Installed JAWS 2027 `enu` Binary (Batch 3):** `contacts.google.com.jsb` SHA256 `9EC1AD21446D3F6BEBFA8434A70F0DAA4074B312D76B452ECA82D58FE14DD867` *(Batch 2 `1DF0049B...` was live-verified; reload tip: switching `Contacts -> Gmail (Insert+Q) -> Contacts` reloads updated `contacts.google.com.jsb` cleanly in JAWS 2027 with zero JAWS restart)*.
- **`CONTACTS_TEST_MATRIX.csv` (25 valid cases, 0 malformed):** **7 Pass** (`CONT-01`, `CONT-04`, `CONT-12`, `CONT-14`, `CONT-22`, `CONT-23`, `CONT-25`), **0 Fail**, **18 Not tested** (several with verified partial live evidence).
- **`TEST_MATRIX.csv` (257 valid cases):** **225 Pass**, **1 superseded historical Fail (`SRCH-03`)**, **31 Not tested** (including `LEARN-06`–`LEARN-08`).
- **Active Disposable Fixture:** `GCONQA2026 Alpha` (`https://contacts.google.com/person/c6813257577119393290`); additional CSV fixtures ready in scratch (`gconqa2026_fixtures.csv`).

### Immediate Next Steps

1. Run `jaws-only\Test-Standalone.ps1` and install Batch 3 `contacts.google.com.jsb` (`-Mode InstallOrUpdate -Component Contacts -JawsVersion 2027 -Force`).
2. Live-verify remaining Contacts cases (`CONT-06` `Ctrl+N`, `CONT-07`–`CONT-11` Editor/Save/Edit/Smart Escape, `CONT-03` duplicate-name twins, `CONT-05` double-tap copy chooser, `CONT-13`, `CONT-15`–`CONT-21` including Help restore & tab-switch training isolation), then clean up all `GCONQA2026` fixtures.
3. Run `LEARN-06`–`LEARN-08` and representative Gmail/Calendar/Laptop-layout regressions, then rebuild final verified `2.0.0` packages via `Build-Installer.ps1`.
