> Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. **Workspace (`TEST_MATRIX.csv`) has 256 Pass, 2 Not tested (`KEY-033`, `KEY-069`), and 1 historical Fail (`SRCH-03`) out of 259 cases (98.8% Pass).** **Contacts (`CONTACTS_TEST_MATRIX.csv`) has 21 Pass, 4 Not tested (`CONT-03`, `CONT-11`, `CONT-16`, `CONT-24`), and 0 Fail out of 25 cases (84.0% Pass).** User approved leaving the newest 2.0.0 binaries (`Gmail.jsb` `5DC0131C`, `calendar.google.com.jsb` `0422B987`, `contacts.google.com.jsb` `A6D18A1A`) installed in JAWS 2027 `enu` and deferred physical Braille.

# Version 2.0.0 Release Checklist (`v2-google-contacts`)

> **Version 1 Protection:** The stable Version `1.2.0` release checklist remains preserved in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), `master` remains frozen at `e859808`, and `1.2.0` packages in `jaws-only/dist/` are untouched.

## Historical bootstrap (outside current acceptance scope)
- [x] New Windows development machine (`CORYLONOVO`, `ckadl`, Windows NT 10.0.26340.0) discovered and verified (JAWS 2027 `enu`, Chrome `159.0.8154.58`, Edge `160.0.4443.13`, Python `3.13.17`, Node `v24.23.0`, Git `2.56.1`).
- [x] `jaws-live-test` MCP server restored on `127.0.0.1:8765`, made portable (hardcoded `H:` path removed, dynamic JAWS discovery + deadlock-free `jaws_activate_window`), configured in `C:\Users\ckadl\.gemini\config\mcp_config.json`, and automated via `jaws-only/Bootstrap-DevEnvironment.ps1`.
- [x] Pre-development backup of `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu` (330 files) saved to `%LOCALAPPDATA%\GmailForJAWS\Backups\corylonovo-bootstrap-20261214`.
- [x] `CONTACTS_TEST_MATRIX.csv` malformed rows (`CONT-17`, `CONT-20`, `CONT-23`) and `TEST_MATRIX.csv` blank row fixed and protected by automated CSV validation in `jaws-only/Test-Standalone.ps1`.

## Google Contacts Usability & Defect Acceptance (`CONTACTS_TEST_MATRIX.csv`)
- [x] **Priority One (`CONT-04`, `CONT-25`)**: User-reported `Enter` contact-details defect reproduced live, root-caused (dead `JcPRM` spacer vs real focusable `dgqZp` button + `GconCleanText` infinite loop on `pgIK8e`), replaced with dedicated clutter-free Virtual Contact Details Reader (`Up`/`Down`, `H`/`Shift+H`, `Alt+1`–`Alt+9`, `Escape` restoration), and live-verified via physical OS keys on disposable `GCONQA2026 Alpha`.
- [x] **Core Detection, Search, Selection, Save, Help & Labels (`CONT-01`, `CONT-09`, `CONT-12`, `CONT-13`, `CONT-14`, `CONT-20`, `CONT-21`)**: Live-verified via physical OS keys on JAWS 2027 (`Insert+Q`, `Ctrl+E`, `Ctrl+Space`, `Alt+Shift+S`, `Ctrl+S`, `Insert+H`/`Insert+F1`/`Alt+Shift+F1` Help Center restoration, and all 8 `Alt+Shift+V` Views & Labels including custom labels and `Other contacts`).
- [x] **Batch 3 Fixes & Edge Compatibility Verified**: `Ctrl+N`, blank-line removal, duplicate live-region mute, `Escape` return timing, and Microsoft Edge (`159.0.4402.72`) domain/title fallbacks verified live.
- [ ] Remaining optional Contacts gates: `CONT-03` (duplicate-name reordering), `CONT-11` (read-only Workspace Enterprise Directory), `CONT-16` (confirmed Merge & fix merge/cancel on disposable duplicates), and `CONT-24` (live shipping `Setup.exe` clean install/uninstall scoping on a disposable profile).

## Version 1 Regression & Cross-Suite Acceptance (`TEST_MATRIX.csv`)
- [x] Revalidate `READ-07` and `SEND-02` on the final candidate (passed self-email, reply from `BRAVO`, single `Message sent.`, `Down`/`Up` x2, `restricted 1`, and exact Inbox `:3bs` return).
- [x] Preserve `READ-06` evidence, time final tab returns (`+167ms` directly to `BRAVO`), and finish `HELP-09` (`Insert+H` from `BRAVO` -> `Escape` restored `BRAVO`, `restricted 1`).
- [x] Complete `LEARN-06` (all 6 Gmail Safe Practice lessons 1–6 including all 3 `Enter` steps via `GfjLearnSyncVpcForStep()`, hints, Controls, Reset Progress), `LEARN-07` (all 4 Calendar Safe Practice lessons 7–10 in Edge), `LEARN-08` (fresh-profile First-Run Welcome dialog + `OnboardingDone=1`), `SRCH-11` (zero-result search + `Escape` recovery), and 22 Laptop/Virtual `KEY-*` cases (`TEST_MATRIX.csv`: **256 Pass, 2 Not tested (`KEY-033`, `KEY-069`), 1 historical Fail (`SRCH-03`)**).
- [x] Microsoft Edge (`159.0.4402.72`) Gmail, Calendar, and Contacts smoke regressions + Laptop keyboard layout live verification passed.

## Final Packaging & Production Readiness Gate
- [x] Final source (including per-`(Component, JAWSVersion)` uninstall pair tracking in `GoogleWorkspaceForJAWS.iss`) passed full 9-group `jaws-only/Test-Standalone.ps1` (including interactive Launcher Win32 ListBox keyboard checks, JAWS 2026+2027 compile, isolated install/rollback, 0 unresolved calls, synthetic 2027 vendor compile).
- [x] Rebuilt final `GoogleWorkspaceForJAWS-2.0.0-Setup.exe` and `GoogleWorkspaceForJAWS-2.0.0-Portable.zip` (both `Prebuilt\JAWS-2026` and `Prebuilt\JAWS-2027`, zero `.ini`/logs) and audited ZIP contents and SHA256 hashes (see [TEST_RESULTS.md](TEST_RESULTS.md)).
- [ ] Optional before public release: run final shipping `Setup.exe` clean install/uninstall scoping (`CONT-24`) in a disposable environment and physical Braille verification (deferred by user).
