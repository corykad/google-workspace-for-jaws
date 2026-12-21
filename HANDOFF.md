## Released 2.0.0 maintenance — single HTML email reader

User confirmed 2.0.0 was released and supplied a single problematic email. The current computer is CORYLONOVO, JAWS 2027 English and Chrome. Actual released local Gmail binary D613865838848F46BA8F107D5C5D92A3C762A4F832BEF7E090AB4A4C85F5963B. The exact message's native cursor advanced across repeated invisible preheader padding. Diagnostics established grapheme joiners, zero-width and formatting spaces followed by soft-hyphen padding with no actual visible characters. The maintenance candidate E74A8EBDF46EF437067876F54C2C40D7C93DEE416433B21E765DF08FBEBC222C skips just this padding on native Up/Down. The actual reported message passed three 21-row skips in both directions and subsequent distinct lines with the native restriction intact. Existing production binary restored after each comparison. The user's email text and route are not stored in the repository. See READ-08 and GFJ-BUG-READ-08. Production package hashes and release history are preserved; maintenance patch distribution is pending.

# Google Workspace for JAWS 2.0.0 acceptance

Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. **Workspace (`TEST_MATRIX.csv`) has 256 Pass, 2 Not tested, and 1 historical Fail (`SRCH-03`, superseded Gmail server-side default sort) out of 259 cases (98.8% Pass).** **Contacts (`CONTACTS_TEST_MATRIX.csv`) has 21 Pass, 4 Not tested, and 0 Fail out of 25 cases (84.0% Pass).** User approved leaving the newest 2.0.0 binaries installed in JAWS 2027 `enu` and deferred physical Braille verification.

## Verified in latest session (JAWS 2027, Chrome + Microsoft Edge `159.0.4402.72`)

- **`LEARN-06` fixed & live-verified Pass (`jaws-only/GmailLearn.jss`, `jaws-only/Test-Standalone.ps1`)**: Added `GfjLearnSyncVpcForStep()` (`gbGfjLearnPrevVpc`, `gbGfjLearnVpcOverride`) to silently enable VPC only on Safe Practice steps expecting `"enter"` (L1S3, L2S2, L4S2) without binding `Enter=` in `GmailStandalone.jkm` (protecting Chrome's Profile dialog), restoring VPC on step advance, Previous step (`choice == 3`), and `GfjLearnStop()`. Live-verified all 6 Gmail Safe Practice lessons (Lessons 1–6, 30/30 physical OS steps, all 3 `Enter` steps intercepted with zero real emails opened, wrong-key safety block, `JAWSKey+F1` hint, `Alt+Shift+F2` Safe Practice Controls, 6/10 progress persistence, and Reset Progress). Closed in `BUG_TRACKER.md`.
- **`LEARN-08` live-verified Pass**: Removed `GmailForJAWS.ini`, restarted JAWS via `RestartWithoutDump`, refreshed Edge Gmail (`F5`) -> 4-option `Welcome to Google Workspace for JAWS 2.0.0` dialog appeared automatically (`+3394ms`); option 4 wrote `[Learning] OnboardingDone=1` and returned cleanly to Inbox; subsequent `F5` confirmed dialog never repeats. Restored original user `GmailForJAWS.ini`.
- **`SRCH-11` fixed & live-verified Pass (`jaws-only/GmailStandalone.jss`, `jaws-only/GmailActions.jss`)**: Un-gated `GfjCheckSearchResultFocus()` from `subtype == wt_row` and updated `GfjExitSearchResults()` / `GfjUpdateSearchSort()` for empty search results while keeping `not(ancestor::Row ...)` in `gfjEmptyList`. Live-verified zero-result search `gfjqa_nomatch_20261220` produced no stale sort, no stale result, and no misleading success, with clean `Escape` recovery guidance.
- **9 more `KEY-*` live-verified Pass (`KEY-045`, `046`, `078`, `079`, `080`, `086`, `101`, `102`, `103`)**: Real OS `Ctrl+Period` / `Ctrl+Comma` (hardware scan codes `0x34`/`0x33`) navigated cleanly between read self-sent conversations (`from:me is:read`); `Ctrl+P` opened/closed Print preview in Laptop & Virtual modes; `Alt+Shift+U` ran safely inside Virtual Reader.
- **`CONT-13` live-verified Pass (`contacts.google.com.jsb` `A6D18A1A`)**: Verified all 8 `Alt+Shift+V` Views & Labels items (`Contacts482`, `Frequent`, `Other contacts`, `Merge & fix5`, `Trash`, custom labels `Imported 6/27/14` & `Imported on 11/29268`, `Create new label`) and live-navigated to custom label `Imported 6/27/14`, `Other contacts` (1 of 10), and back to `Contacts482`.
- **Microsoft Edge compatibility**: Cleared `AppSettingsEnabled=0` in `msedge.JCF` and `contacts.google.com.JCF` (backups in `%LOCALAPPDATA%\GmailForJAWS\Backups\EDGE-JCF-20261220\`), added Edge iframe/title fallbacks in `GcalCore.jss` & `GconCore.jss`, and verified Gmail, Calendar (`LEARN-07`), and Contacts live in Edge.

## Remaining open items for Codex (if desired before final signoff)

- **Workspace (2 Not tested + 1 historical Fail)**:
  - `KEY-033` & `KEY-069` (`Ctrl+Shift+J` Report Spam — intentionally skipped to avoid poisoning user's Spam filter with own address; test only on a disposable spam-safe sender if needed).
  - `SRCH-03` (historical Fail — Gmail server-side default sort behavior).
- **Contacts (4 Not tested, 0 Fail)**:
  - `CONT-03`: duplicate-name Twin identity under list reordering & consequential operations.
  - `CONT-11`: read-only Workspace Enterprise Directory contact handling (edit-existing part already passed live).
  - `CONT-16`: confirmed merge + cancel on disposable `GCONQA2026 DupTest` fixtures (`Alt+Shift+M` -> `Merge & fix 5` with zero auto-merge already verified).
  - `CONT-24`: live shipping `Setup.exe` clean install/uninstall scoping on a disposable/clean JAWS profile.
- **Deferred by user**: Physical Braille verification.

## Installed binaries, final packages & rollback

- **Installed & loaded in JAWS 2027 `enu`** (restarted cleanly via `FreedomSci.JawsApi.RunScript("RestartWithoutDump")`, PID `37544`):
  - `Gmail.jsb`: `5DC0131C` (`5DC0131C171F7C226FDC1587E6688A76359558475F55AB6F14C15E36C911F7F6`)
  - `calendar.google.com.jsb`: `0422B987` (`0422B98783F966D60BB83DA5D0A22A57FC7C1C8827A3F500B2DFD4CC95BC0CB9`)
  - `contacts.google.com.jsb`: `A6D18A1A` (`A6D18A1A47BE58503D2754A4C4BAEE1E536B062D369651ADFF44BEB264A18AC2`)
- **Installer mixed-upgrade rollback fix (`jaws-only/installer/GoogleWorkspaceForJAWS.iss`, `jaws-only/Test-Standalone.ps1`)**: Replaced version-only `RestoreCsv` with exact per-`(Component, JAWSVersion)` pair tracking (`PreviousPairs`, `ReadPairs()`, `RememberPair()`, `RestorePairs()`) so mixed upgrades never restore a cross-product of components and versions, while preserving legacy manifest upgrades and recording failed restores.
- **Full 9-group `jaws-only/Test-Standalone.ps1`** (including interactive Launcher Win32 ListBox keyboard checks, JAWS 2026+2027 compile, isolated install/rollback, 0 unresolved calls, synthetic 2027 vendor compile): **PASS (exit 0)**.
- **Final private candidate packages in `jaws-only/dist/`**:
  - `GoogleWorkspaceForJAWS-2.0.0-Setup.exe`: `2,251,160 B`, SHA256 `5EECBEA8DCEF0469B8327FEED72D99462462854F600ECCCFF84E2EAB0C4AD088`
  - `GoogleWorkspaceForJAWS-2.0.0-Portable.zip`: `817,801 B`, SHA256 `56A17936F358ECD6C9AAA814E11ADEE16FD314ED499076011D2B9411C5985F47` (62 entries: 14 `Prebuilt/JAWS-2026`, 14 `Prebuilt/JAWS-2027`, 0 `.ini`/`.log`)
- **Operational tips for Codex**: Avoid `ReloadAllConfigs` COM calls (can wedge JAWS OS key input); use `FreedomSci.JawsApi.RunScript("RestartWithoutDump")` for a clean 3-second JAWS restart. After `jaws_select_dialog`, release stuck modifier keys (`0x10, 0xA0, 0xA1, 0x11, 0x12`) before `jaws_send_keys`. Preserve Leasey, `myExtensions`, and the untracked root `Test-Standalone.ps1`.
- **Rollback**: `%LOCALAPPDATA%\GmailForJAWS\ReleaseValidation\heading-38ead84-a\backup` (`Gmail.jsb` `E65C7BA6`, `calendar.google.com.jsb` `E2DAD2F6`, `contacts.google.com.jsb` `C4770D7E`). Never publish without explicit final approval.
