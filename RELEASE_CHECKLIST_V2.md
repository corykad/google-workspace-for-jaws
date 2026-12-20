> Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. Workspace has 227 Pass, 31 Not tested and one historical Fail (superseded SRCH-03). Contacts has 18 Pass, 6 Not tested and 1 Fail. CONT-21 passed. CONT-20 fails on Help Center selection from Details. The direct Help row repair passed. The December 20 working matrix included prior CONT-07, CONT-08 and CONT-22 results. Preserve the original evidence and verify advanced option activation before signoff.

# Version 2.0.0 Release Checklist (`v2-google-contacts`)

> **Version 1 Protection:** The stable Version `1.2.0` release checklist remains preserved in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), `master` remains frozen at `e859808`, and `1.2.0` packages in `jaws-only/dist/` are untouched.

## Historical bootstrap (outside current acceptance scope)
- [x] New Windows development machine (`CORYLONOVO`, `ckadl`, Windows NT 10.0.26340.0) discovered and verified (JAWS 2027 `enu`, Chrome `159.0.8154.58`, Edge `160.0.4443.13`, Python `3.13.17`, Node `v24.23.0`, Git `2.56.1`).
- [x] `jaws-live-test` MCP server restored on `127.0.0.1:8765`, made portable (hardcoded `H:` path removed, dynamic JAWS discovery + deadlock-free `jaws_activate_window`), configured in `C:\Users\ckadl\.gemini\config\mcp_config.json`, and automated via `jaws-only/Bootstrap-DevEnvironment.ps1`.
- [x] Pre-development backup of `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu` (330 files) saved to `%LOCALAPPDATA%\GmailForJAWS\Backups\corylonovo-bootstrap-20261214`.
- [x] `CONTACTS_TEST_MATRIX.csv` malformed rows (`CONT-17`, `CONT-20`, `CONT-23`) and `TEST_MATRIX.csv` blank row fixed and protected by automated CSV validation in `jaws-only/Test-Standalone.ps1`.

## Google Contacts Usability & Defect Acceptance (`CONTACTS_TEST_MATRIX.csv`)
- [x] **Priority One (`CONT-04`, `CONT-25`)**: User-reported `Enter` contact-details defect reproduced live, root-caused (dead `JcPRM` spacer vs real focusable `dgqZp` button + `GconCleanText` infinite loop on `pgIK8e`), replaced with dedicated clutter-free Virtual Contact Details Reader (`Up`/`Down`, `H`/`Shift+H`, `Alt+1`–`Alt+9`, `Escape` restoration), and live-verified via physical OS keys on disposable `GCONQA2026 Alpha`.
- [x] **Core Detection, Search & Selection (`CONT-01`, `CONT-12`, `CONT-14`)**: Live-verified via physical OS keys (`Insert+Q`, `Ctrl+E` search + exact search-result restoration, `Ctrl+Space` toggle + `Alt+Shift+S` status).
- [x] **Batch 3 Fixes Ready to Compile & Verify**: `Ctrl+N` menu-button selector (`gNYdCf` -> `Create a contact`), blank-line removal in Contact Reader, `GconToggleSelect` duplicate live-region mute, `Escape` return-to-list speech timing.
- [ ] Complete CONT-03, 09, 11, 13, 16, 20 and 24. Recheck advanced editor activation.
  - Dec 19 CORYDESKTOP CONT-13 partial: user manually opened Frequent through the chooser; full option and label verification remains.
- [ ] Clean up all disposable `GCONQA2026` test fixtures after live verification.

## Version 1 Regression & Cross-Suite Acceptance (`TEST_MATRIX.csv`)
- [ ] Revalidate READ-07 on the final candidate; the earlier focused Inbox/reply pass on `13A39AF1` was downgraded after the later body-containment failure.
- [ ] Preserve READ-06 evidence and time final tab returns. Finish HELP-09 and direct search recovery.
- [ ] Complete `LEARN-06`–`LEARN-08` and the remaining Gmail and Calendar cases. The Workspace matrix has 259 cases with 227 Pass, 31 Not tested, and 1 historical superseded Fail (SRCH-03).
- [ ] Representative final-build Gmail & Calendar smoke regressions + Laptop keyboard layout live verification.

## Final Packaging & Production Readiness Gate
- [x] Current candidate passed full `jaws-only/Test-Standalone.ps1` (all 9 groups PASS) on CORYDESKTOP. Repeat after any further source change before packaging.
- [x] Rebuilt Setup and Portable with the heading fix and both Portable JAWS versions. See TEST_RESULTS.md.
- [x] CORYDESKTOP Inno Setup 6.7.3 compiled a private validation Setup.exe after selected-version uninstall scoping was added; final install/uninstall acceptance is still open.
- [x] Verified scoped isolated Inno build and packaged Portable rollback. Verify the exact Setup executable separately.
- [ ] Verify package contents, SHA256 checksums, clean-profile install, upgrade, rollback, and unrelated-script preservation.
