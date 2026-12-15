> **Latest checkpoint:** Contacts 13 Pass / 12 Not tested. JSB `D4E798CF...` verified live on JAWS 2027 + Chrome. Gmail and Calendar final regressions, extended ownership and training cases, installation acceptance and final packages remain open.

> **Latest count:** Contacts 12 Pass / 13 Not tested. Current JSB `85C12B01...` verified fictional Delete and Undo. Production release remains gated by outstanding Contacts and Workspace acceptance.

> **December 15:** 11 Contacts passes and 14 open. Candidate `106D9143...` closes the Contacts reader when leaving its tab, with repeated same-window verification and context-checked Help return. Complete remaining live and packaging gates before release. JAWS 2026 compiler unavailable here.

> **Current gate:** Contacts 11 Pass / 14 Not tested. `CONT-BUG-009` remains open: reader state leaked into a new Contacts list tab even after the candidate guard. Current JAWS 2027 build is `59546616...`; final acceptance and packages remain open.

> **Latest checkpoint:** Contacts 9 Pass / 16 Not tested; current JSB `59546616...` compiled and installed on JAWS 2027 but not live-verified. Live input/foreground reliability, remaining acceptance and compatibility gates, and fresh release packages remain open. The existing packages are not release candidates. See HANDOFF.md.

> **December 14 checkpoint correction:** Contacts is 5 Pass / 20 Not tested after eight partially evidenced cases were returned to Not tested. Current-source JAWS 2026 compilation is unverified; old 2026 and 2027 Contacts package binaries predate current repairs. Nine offline groups passed on this machine with JAWS 2027. Live final-build acceptance, release packaging and verification remain open. See HANDOFF.md.

# Version 2.0.0 Release Checklist (`v2-google-contacts`)

> **Version 1 Protection:** The stable Version `1.2.0` release checklist remains preserved in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), `master` remains frozen at `e859808`, and `1.2.0` packages in `jaws-only/dist/` are untouched.

## Bootstrap & Infrastructure (`CORYLONOVO`)
- [x] New Windows development machine (`CORYLONOVO`, `ckadl`, Windows NT 10.0.26340.0) discovered and verified (JAWS 2027 `enu`, Chrome `159.0.8154.58`, Edge `160.0.4443.13`, Python `3.13.17`, Node `v24.23.0`, Git `2.56.1`).
- [x] `jaws-live-test` MCP server restored on `127.0.0.1:8765`, made portable (hardcoded `H:` path removed, dynamic JAWS discovery + deadlock-free `jaws_activate_window`), configured in `C:\Users\ckadl\.gemini\config\mcp_config.json`, and automated via `jaws-only/Bootstrap-DevEnvironment.ps1`.
- [x] Pre-development backup of `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu` (330 files) saved to `%LOCALAPPDATA%\GmailForJAWS\Backups\corylonovo-bootstrap-20261214`.
- [x] `CONTACTS_TEST_MATRIX.csv` malformed rows (`CONT-17`, `CONT-20`, `CONT-23`) and `TEST_MATRIX.csv` blank row fixed and protected by automated CSV validation in `jaws-only/Test-Standalone.ps1`.

## Google Contacts Usability & Defect Acceptance (`CONTACTS_TEST_MATRIX.csv`)
- [x] **Priority One (`CONT-04`, `CONT-25`)**: User-reported `Enter` contact-details defect reproduced live, root-caused (dead `JcPRM` spacer vs real focusable `dgqZp` button + `GconCleanText` infinite loop on `pgIK8e`), replaced with dedicated clutter-free Virtual Contact Details Reader (`Up`/`Down`, `H`/`Shift+H`, `Alt+1`–`Alt+9`, `Escape` restoration), and live-verified via physical OS keys on disposable `GCONQA2026 Alpha`.
- [x] **Core Detection, Search & Selection (`CONT-01`, `CONT-12`, `CONT-14`)**: Live-verified via physical OS keys (`Insert+Q`, `Ctrl+E` search + exact search-result restoration, `Ctrl+Space` toggle + `Alt+Shift+S` status).
- [x] **Batch 3 Fixes Ready to Compile & Verify**: `Ctrl+N` menu-button selector (`gNYdCf` -> `Create a contact`), blank-line removal in Contact Reader, `GconToggleSelect` duplicate live-region mute, `Escape` return-to-list speech timing.
- [ ] Complete remaining live Contacts cases (`CONT-02`, `CONT-03` duplicate-name twins, `CONT-05` double-tap copy chooser, `CONT-06`–`CONT-11` Editor/Save/Edit/Smart Escape, `CONT-13` Views/Labels, `CONT-15` Delete/Undo, `CONT-16` Merge & Fix, `CONT-17` CSV Import/Export, `CONT-18`/`CONT-19` Gmail/Calendar draft open, `CONT-20` Help & Reader restore, `CONT-21` 7-lesson Learning Center + live tab-switch isolation).
- [ ] Clean up all disposable `GCONQA2026` test fixtures after live verification.

## Version 1 Regression & Cross-Suite Acceptance (`TEST_MATRIX.csv`)
- [ ] Complete `LEARN-06`–`LEARN-08` and remaining independently testable Gmail/Calendar cases (`TEST_MATRIX.csv` currently 257 cases: 225 Pass, 1 superseded historical Fail [`SRCH-03`], 31 Not tested).
- [ ] Representative final-build Gmail & Calendar smoke regressions + Laptop keyboard layout live verification.

## Final Packaging & Production Readiness Gate
- [ ] Run full `jaws-only/Test-Standalone.ps1` (all 9 groups PASS) on final code.
- [ ] Rebuild final `GoogleWorkspaceForJAWS-2.0.0-Setup.exe` and `GoogleWorkspaceForJAWS-2.0.0-Portable.zip` via `Build-Installer.ps1` (note: JAWS 2026 compiler is not installed on `CORYLONOVO`; verify whether prebuilt JAWS 2026 binaries need compilation on a JAWS 2026 machine before public release).
- [ ] Verify package contents, SHA256 checksums, clean-profile install, upgrade, rollback, and unrelated-script preservation.
