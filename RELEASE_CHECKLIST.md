# Release Checklist — Google Workspace for JAWS 1.5.0 (`1.5.0-dev.2`)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched)

- [x] **Version synchronization (`1.5.0-dev.2`)**: All 31 allowlisted product files synchronized; `Bump-AllVersions` restricted to explicit allowlist.
- [x] **Positive-outcome live test engine**: `Run-LiveSmokeTests.ps1` verifies `send_keys` `ok=true`, speech, UIA focus `controlType`/change, and 3-case negative-control self-test.
- [x] **Drive safety hardening**: `GetTabID()` + generation counter async timer ownership, `GdriveGetFocusedItemSignature()` identity, `GdriveIsTrashRoute()` URL route check, multi-select Delete confirmation + post-dialog revalidation + settle guard, strict Drive/Docs URL Copy Link verification & clipboard protection, honest `"Download requested."` status, and `JAWSKey+F1` Context Help.
- [x] **Transactional `ConfigNames.ini` rollback & upgrade protection**: Receipt-first write + upgrade user-override protection in `Manage-GmailStandalone.ps1` & `GoogleWorkspaceForJAWS.iss`; prior-state recording in `GfjRvShared.jss` (`[DrivePortableRollback]`).
- [x] **PR #1 safety (credit: Zuhair Mahmoud `@zuhairmahd`)**: Preview-only default, `-Execute`, `-IncludeDist`, `SupportsShouldProcess`, ancestor reparse-point rejection, fail-safe git tracked-file check in `Cleanup-Artifacts.ps1`; deterministic Inno 7 -> 6 -> `PATH` detection with stderr-safe version check in `Build-Installer.ps1` (verified on Inno Setup 6.7.3; Inno 7 runtime pending).
- [x] **Full `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard checks)**: Exited `0` on `1.5.0-dev.2` (JAWS 2026 & 2027, 185 commands across 5 apps, 0 unresolved calls).
- [x] **Positive-outcome live smoke tests (`1.5.0-dev.2`, JAWS 2027 Chrome)**: Gmail `21/21 PASS`, Drive `21/21 PASS` + extended Drive acceptance (`Insert+F1`, `Alt+Shift+B`, `Alt+6`, `Alt+Shift+L`, `Alt+D`).
- [x] **Private `1.5.0-dev.2` packages built & verified (5/5 SHA-256 parity, 0 forbidden files)**:
  - `GoogleWorkspaceForJAWS-1.5.0-dev.2-Setup.exe`: `2,388,784 B`, SHA-256 `F749968752BAE214419091578343A6420FAD6C39A9E6148A6F62EF5571A96131`
  - `GoogleWorkspaceForJAWS-1.5.0-dev.2-Portable.zip`: `964,421 B`, SHA-256 `FB26E5C2E1F7DB13EC953942EB84F3F1A6AA7EB6546DA19CB5F9417761CD12EB`
- [x] **Live disposable-fixture Drive acceptance in `My Drive > test` (`DRIVE_TEST_MATRIX.csv`: 28 Passed, 3 Partially verified, 2 Not tested, 0 Failed)**: Verified `Enter` folder, PDF & Text preview auto-VPC + `Escape` exact row return, `Ctrl+Shift+L` Copy Link URL, `Ctrl+Shift+D` Download (file verified on disk), confirmed `F2` Rename, `Ctrl+Shift+N` New Folder creation, `Alt+Shift+U` Upload dialog + `Escape`, `Ctrl+X`/`Ctrl+V`, `Delete` + automatic list focus restore, and `Alt+5` Trash item-named permanent-delete confirmation + Cancel. All disposable fixtures cleaned up.
- [ ] **Live `1.5.0` Google Chat smoke test** on a signed-in Chat tab.
- [ ] **Unavailable/pending environments (recorded honestly)**: Inno Setup 7 runtime test, JAWS 2026 live runtime, Edge live runtime, JAWS 2024–2025, physical laptop keyboard runtime, tactile Braille, and prior 7 untested cases (`KEY-033/069`, `CONT-11`, `CHAT-11/13/14/15`).
- [ ] **Explicit owner approval from Cory** before pushing, tagging, or publishing.
