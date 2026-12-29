# Google Workspace for JAWS — Current Handoff (`dev` — v1.4.4 Hardened Candidate Installed & Packaged)

**Updated:** December 29, 2026 | **Branch:** `dev` | **Public `main`:** `b429d45` (`v1.4.3`, untouched)
**Pre-session Backups (JAWS 2027 profile + receipts + `calendar.google.com.JCF`):**
- `%LOCALAPPDATA%\GmailForJAWS\Backups\GEMINI-144-PREINSTALL-20261229-144603`
- `%LOCALAPPDATA%\GmailForJAWS\Backups\CAL-JCF-20261229`

## Hardened in `1.4.4` (Dec 29, 2026 — Flight Recorder Telemetry Fixes)

1. **Zero-XML `Escape` Return from Comma-Bearing & Starred/Important Conversations (`jaws-only/GmailStandalone.jss`):**
   - Flight Recorder (`%LOCALAPPDATA%\GmailForJAWS\flight-recorder.log`) captured 36 `STALL` events on `GfjRunJob:2` (`EscapeReturnList`, 500–1,282 ms) because `GfjRememberRowFast()` split Inbox row names on `", "` without stripping `Starred, ` / `Important, ` prefixes or tolerating commas inside sender/subject text, forcing `GfjTryFastReturnRow()` to fall back to `GetFSXMLDomDocUnrestricted()`.
   - Fixed by capturing `giGfjOriginRowID = GetObjectIA2UniqueID(0)`, stripping `starred`/`important` prefixes, and matching by IA2 row ID, subject prefix, or Gmail's active `btb` row on the originating list route with zero XML.
2. **Zero-XML List Focus Recovery & Expanded Pure-List Route Guard (`jaws-only/GmailStandalone.jss`, `jaws-only/GmailList.jss`):**
   - Eliminated 19 `STALL` events on `VpcOffGuard` (250–532 ms) by expanding `GfjIsPureListRoute()` to cover single-segment `#category/...`, `#label/...`, and `#search/...` list routes (excluding multi-segment open thread URLs), adding `GfjTryUiaFocusActiveBtbRow()` to rescue dropped `RootWebArea`/unnamed-group focus via direct UIA `DataGrid`/`btb` lookup without full-DOM XML, and adding cached IA2 `GfjInNavigationOrComplementaryAncestor()` so left Labels/Navigation and right Complementary sidebars never trigger list rescue.
3. **Calendar JCF & Build/Test Hardening (`calendar.google.com.JCF`, `Build-Installer.ps1`, `Test-Standalone.ps1`):**
   - Cleared residual `AppSettingsEnabled=0` in JAWS 2027 `calendar.google.com.JCF` so Google Calendar shortcuts are active in Chrome, added bundled Inno Setup `ISCC.exe` discovery in `Build-Installer.ps1`, and hardened Launcher Win32 ListBox cold-start timeout in `Test-Standalone.ps1`.

## Installed JAWS 2027 `enu` & `1.4.4` Candidate Packages (`CORYLONOVO`)

- **Setup:** `jaws-only/dist/GoogleWorkspaceForJAWS-1.4.4-Setup.exe` (`2,089,287 B`, SHA-256 `9884FFBD9AE41F642F2056AC57DFFF797BC986A729E0113E260EDF48B36389EC`)
- **Portable:** `jaws-only/dist/GoogleWorkspaceForJAWS-1.4.4-Portable.zip` (`433,812 B`, SHA-256 `CEF043F2220F4FC2EBF8DF531C95ACB64EAF7E5E4723C21B89B0A3F8150B0B9B`, 24 JAWS-2027 entries on `CORYLONOVO`; rebuild on `CORYDESKTOP` before public release if bundling both `Prebuilt\JAWS-2026` and `Prebuilt\JAWS-2027`)
- **Installed & Loaded in JAWS 2027 `enu` (restarted cleanly via `RestartWithoutDump`, PID `8144`, exact byte-for-byte SHA-256 parity with `1.4.4` packages):**
  - `Gmail.jsb`: `1230DABDF616DB024B44464E68DA254A01C1EA9FEC90C998FBA10AB33B0A945C`
  - `calendar.google.com.jsb`: `AC0B26225A0BB7D2DE4829266C88F11164264E5E6425A1406D73CD35DB0F2EAB`
  - `contacts.google.com.jsb`: `7D0C6349B14069F946D293C3BD2EFD4C186C815E87F083C90147D6D8DD371742`
  - `chat.google.com.jsb`: `50D5D006B84A13B6A6CEEA4404C086697BBFF22526D28DE5AE659F53670C94E2`
  - `myExtensions.jsb`: `E96D516AEE43DEABF1FBD60D32050150CE5CBA6637CDEDA96956E76DDC8FDF0D`
- **Automated validation:** Full 10-group `jaws-only/Test-Standalone.ps1` (including interactive Win32 ListBox Launcher keyboard checks, JAWS 2027 compile, isolated install/rollback, 0 unresolved calls, synthetic vendor compile, and new zero-XML return/focus guardrails) **PASS (exit 0)**. Live keyboard spot-check deferred while user was actively working in File Explorer (`Downloads`) so foreground focus was not stolen.

## Historical `1.4.0`–`1.4.3` Verification Summary

1. **Gmail `1.4.0`**: `Insert+Q` (`Gmail standalone 1.4.0`), `Ctrl+Shift+F12`, live `Ctrl+Enter` send directly from Subject (`Message sent.` single announcement + Inbox arrival + exact focus restore), ordinary rich-HTML native reader (preview-padding skip, links/graphics, `Alt+1`/`Alt+2`, `Ctrl+Right`, 1st-press `Escape`), 78–125 ms instant Delete, `GFJ-BUG-COMPOSE-SUBJECT-DEPTH` (`Alt+4` `+121 ms`), `GFJ-BUG-CTRLK-DIALOG-ENTER` (`Enter` `+118 ms`), `GFJ-BUG-READER-REFRESH-RELOCK`, `Discard draft` unnamed-group auto-recovery, native Help (`Insert+H` -> `h` -> `Insert+F6` -> `Escape`), In-App Launcher (`+114 ms`).
2. **Google Chat & Spaces `1.4.0` (`CHAT_TEST_MATRIX.csv`: 16 Pass, 4 Not tested/Deferred, 0 Fail)**: `Insert+Q`, `Ctrl+Shift+F12`, `Up`/`Down`, `Enter`/`Escape`, actual message send & delivery in `JAWS Test Space` (`CHAT-20`: single `Message sent`, zero duplicates, post-send input focus, `Alt+1`–`Alt+3` order), `CHAT-05` double-tap `Alt+1` clipboard copy, `Alt+Shift+W`/`M`/`H`/`V`, `Ctrl+K`, `Ctrl+N` + New DM dropdown arrowing, `Ctrl+E`, `Shift+F10`, `Alt+Shift+B` Browse Spaces, Chrome Address Bar `Alt+D` -> `Escape`/`Enter` (0 unknown script calls), native Help (`Insert+H` & `Insert+F1`), Flight Recorder.
3. **Google Calendar `1.4.0`**: `Insert+Q` (`Google Calendar standalone 1.4.0`), `Ctrl+Shift+F12`, `Ctrl+N` immediately after tab switch -> `New event. Title edit.` (closing `GFJ-BUG-CAL-CTRLN-FOCUS`), `Tab`/`Shift+Tab`, untouched `Escape`, native Help (`Insert+H` -> `h` -> `Escape`).
4. **Google Contacts `1.4.0` (`CONTACTS_TEST_MATRIX.csv`: 24 Pass, 1 Not tested, 0 Fail)**: `Insert+Q`, `Ctrl+Shift+F12`, Contact Details reader, `CONT-03` duplicate-name identity after reordering & edit isolation on disposable `GF140 DupTwin` pair, `CONT-16` Merge & Fix review, cancel without mutation, confirmed `Merge cluster 1` preserving both emails/Company/both Notes, and clean delete; fixed `GFJ-BUG-CON-HELP-H` (`H`/`Shift+H` in Contacts Help).
5. **Rapid 4-app tab switching (`CHAT-16`)**: `Gmail -> Chat -> Calendar -> Contacts -> Gmail -> Chat -> Gmail` preserved exact focus and `1.4.0` app identity.

## Final Private `1.4.0` RC Packages & Installed Local Hashes

- **Setup:** `jaws-only/dist/GoogleWorkspaceForJAWS-1.4.0-Setup.exe` (`2,359,888 B`, SHA-256 `C440571D1E49088D6851915B57F7F3E20502F2D9B82BB6A92883F3B459328914`)
- **Portable:** `jaws-only/dist/GoogleWorkspaceForJAWS-1.4.0-Portable.zip` (`804,967 B`, SHA-256 `47E23C10FEE8A786AF836E4882C9583CD51E62F876F49D7A522283A81286BB6F`, 39 entries, 0 forbidden files)
- **Installed JAWS 2027 `enu` (exact match with final `1.4.0` packages — Chat core keys refactored to standard JAWS overrides, 0 Unknown script calls in Address Bar):**
  - `Gmail.jsb`: `65D6A36B37D6...`, `calendar.google.com.jsb`: `9F303DB47CFC...`, `contacts.google.com.jsb`: `846AA81BFB97...`, `chat.google.com.jsb`: `CA8650C6611D...`, `myExtensions.jsb`: `B6E829A0DB28...`
- **Automated validation:** Full 10-group `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard tests) + isolated Inno Setup install/uninstall exact rollback + `Update-GoogleWorkspace.ps1` Chat/Launcher component fix all **PASS**.

## Matrix Totals (298 Pass, 7 Not tested/Deferred, 1 historical superseded Fail, 0 active Fail)

- `TEST_MATRIX.csv`: **258 Pass**, 2 Not tested (`KEY-033`/`069`), 1 historical superseded Fail (`SRCH-03`).
- `CONTACTS_TEST_MATRIX.csv`: **24 Pass** (`CONT-03` & `CONT-16` live-verified Dec 28), 1 Not tested (`CONT-11`), 0 Fail.
- `CHAT_TEST_MATRIX.csv`: **16 Pass** (`CHAT-05` & `CHAT-20` live-verified Dec 28), 4 Not tested/Deferred (`CHAT-11`, `13`, `14`, `15`), 0 Fail.

## Next Step

All available `1.4.0` release gates are complete (including `RELEASE_NOTES_1.4.0.md`). Await Cory's explicit final approval before merging `dev` -> `main`, tagging `v1.4.0`, or publishing GitHub Release assets.
