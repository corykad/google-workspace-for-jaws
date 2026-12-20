> Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. Workspace has 244 Pass, 14 Not tested and one historical Fail (superseded SRCH-03). Contacts has 20 Pass, 5 Not tested and 0 Fail. SEND-02, READ-07, HELP-09, LEARN-07, 13 Laptop/Virtual KEY-* cases, CONT-09, CONT-20 and CONT-21 passed live on JAWS 2027 (DD2095F8 / 0422B987 / A6D18A1A). User approved leaving the newest 2.0.0 binaries installed and deferred physical Braille.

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
- [ ] Complete CONT-03, 11 (read-only directory), 13 (custom labels/views), 16 (confirmed merge/cancel) and 24 (disposable Setup uninstall scope). Recheck advanced editor activation.
  - Dec 19 CORYDESKTOP CONT-13 partial: user manually opened Frequent through the chooser; full option and label verification remains.
- [ ] Clean up all disposable `GCONQA2026` test fixtures after live verification.

## Version 1 Regression & Cross-Suite Acceptance (`TEST_MATRIX.csv`)
- [x] Revalidate READ-07 and SEND-02 on the final candidate (`FBA06145` passed self-email, reply from BRAVO, single `Message sent.`, `Down`/`Up` x2, `restricted 1`, and exact Inbox `:3bs` return).
- [x] Preserve READ-06 evidence, time final tab returns (`+167ms` directly to `BRAVO`), and finish HELP-09 (`Insert+H` from `BRAVO` -> `Escape` restored `BRAVO`, `restricted 1`).
- [ ] Complete `LEARN-06` (Enter unbound when VPC off; see `BUG_TRACKER.md`), `LEARN-08`, live `SRCH-11` verify (`DD2095F8`), and 11 remaining `KEY-*` cases (Workspace matrix: 244 Pass, 14 Not tested, 1 historical superseded Fail SRCH-03; `LEARN-07` and 13 Laptop/Virtual `KEY-*` cases passed live in Edge).
- [ ] Representative final-build Gmail & Calendar smoke regressions + Laptop keyboard layout live verification.

## Final Packaging & Production Readiness Gate
- [x] Current candidate passed full `jaws-only/Test-Standalone.ps1` (all 9 groups PASS) on CORYDESKTOP. Repeat after any further source change before packaging.
- [x] Rebuilt Setup and Portable with the heading fix and both Portable JAWS versions. See TEST_RESULTS.md.
- [x] CORYDESKTOP Inno Setup 6.7.3 compiled a private validation Setup.exe after selected-version uninstall scoping was added; final install/uninstall acceptance is still open.
- [x] Verified scoped isolated Inno build and packaged Portable rollback. Verify the exact Setup executable separately.
- [ ] Verify package contents, SHA256 checksums, clean-profile install, upgrade, rollback, and unrelated-script preservation.
