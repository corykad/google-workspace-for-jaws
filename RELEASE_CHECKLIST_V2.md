> **Current checkpoint (December 19):** Historical loaded Gmail 1.1.37, 1.1.40, stable 1.2.0, first Contacts 2.0.0 and prior Version 2 all lost native body restriction after repeated application returns. Release-branch guarded reclaim (`42cef96`, JAWS 2027 JSB `BC21480B...`) passed repeated Contacts/Calendar returns on three already-read message types, an Inbox ownership negative control, and all nine offline groups. One linked-message diagnostic was silent/inconclusive. Physical Escape still failed to dismiss context Help; two isolated Help attempts failed and were reverted. The seven-file starting 1.1.40 profile and original ResultsViewer keymap were restored by hash; physical Insert+Q confirmed loaded 1.1.40 and Inbox VPC/Forms 0. READ-06 and HELP-02 are Fail. Workspace matrix: 224 Pass, 32 Not tested, 3 Fail (including historical superseded SRCH-03); Contacts: 14 Pass, 11 Not tested. CORYLONOVO and everyday-use acceptance, remaining tests and final packages are open. See HANDOFF.md and TEST_RESULTS.md.
> **Current checkpoint (December 19):** Historical loaded Gmail 1.1.37, 1.1.40, stable 1.2.0, first Contacts 2.0.0 and prior Version 2 all lost native body restriction after repeated application returns. Release-branch guarded reclaim (`42cef96`, JAWS 2027 JSB `BC21480B...`) passed repeated Contacts/Calendar returns on three already-read message types, an Inbox ownership negative control, and all nine offline groups. One linked-message diagnostic was silent/inconclusive. Physical Escape still failed to dismiss context Help; two isolated Help attempts failed and were reverted. The seven-file starting 1.1.40 profile and original ResultsViewer keymap were restored by hash; physical Insert+Q confirmed loaded 1.1.40 and Inbox VPC/Forms 0. Private 2.0.0 Setup/Portable previews built at `7355943`; ZIP prebuilt 2027 Gmail JSB matches the tested binary, and no user INI/logs were included. READ-06 and HELP-02 are Fail. Workspace matrix: 224 Pass, 32 Not tested, 3 Fail (including historical superseded SRCH-03); Contacts: 14 Pass, 11 Not tested. CORYLONOVO and everyday-use acceptance, live installer rollback, remaining tests and production publication are open. See HANDOFF.md and TEST_RESULTS.md.

 > **Current blocker:** User-provided GFJQA READER TEST exposed Gmail header while restricted and did not follow expected body lines on candidate 13A39AF1. JAWS became nonresponsive during re-open. READ-06 Fail, READ-07 Not tested; release remains gated. See HANDOFF.md.

> **December 18 checkpoint:** Contacts 14 Pass / 11 Not tested, CONT-23 passed isolated 2026/2027 builds and exact rollback. Native Gmail READ-07 passed on candidate `13A39AF1...`. Full default test suite passed all nine groups. Remaining live acceptance and final packages remain open.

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
  - Dec 19 CORYDESKTOP CONT-13 partial: user manually opened Frequent through the chooser; full option and label verification remains.
- [ ] Clean up all disposable `GCONQA2026` test fixtures after live verification.

## Version 1 Regression & Cross-Suite Acceptance (`TEST_MATRIX.csv`)
- [ ] Revalidate READ-07 on the final candidate; the earlier focused Inbox/reply pass on `13A39AF1` was downgraded after the later body-containment failure.
- [ ] Close aggregate READ-06, including final-build Standard open and physical Help dismissal, remaining content/reader variants, and direct search route focus regression.
- [ ] Complete `LEARN-06`–`LEARN-08` and the remaining Gmail and Calendar cases. The Workspace matrix has 259 cases with 224 Pass, 32 Not tested, and 3 Fail (READ-06 and HELP-02 active; SRCH-03 historical superseded).
- [ ] Representative final-build Gmail & Calendar smoke regressions + Laptop keyboard layout live verification.

## Final Packaging & Production Readiness Gate
- [x] Current candidate passed full `jaws-only/Test-Standalone.ps1` (all 9 groups PASS) on CORYDESKTOP. Repeat after any further source change before packaging.
- [ ] Rebuild final `GoogleWorkspaceForJAWS-2.0.0-Setup.exe` and `GoogleWorkspaceForJAWS-2.0.0-Portable.zip` via `Build-Installer.ps1` (note: JAWS 2026 compiler is not installed on `CORYLONOVO`; verify whether prebuilt JAWS 2026 binaries need compilation on a JAWS 2026 machine before public release).
- [x] CORYDESKTOP Inno Setup 6.7.3 compiled a private validation Setup.exe after selected-version uninstall scoping was added; final install/uninstall acceptance is still open.
- [x] Private detached-worktree 2.0.0 Setup/Portable preview built from `44726d1`; 62 Portable entries include JAWS 2026/2027 Gmail, Calendar and Contacts binaries, and checked sources match the commit. These are not production artifacts.
- [ ] Verify package contents, SHA256 checksums, clean-profile install, upgrade, rollback, and unrelated-script preservation.
