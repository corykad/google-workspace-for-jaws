# Google Workspace for JAWS — Current Handoff (`dev` — v1.4.0 Release Candidate Ready for Review)

**Updated:** December 28, 2026 | **Branch:** `dev` | **Public `main`:** `454412f` (`v1.3.0`, untouched)
**Pre-session Backup (JAWS 2026 & 2027 profiles + receipts):** `%LOCALAPPDATA%\GmailForJAWS\Backups\SESSION-20261228-092057`

## Release Strategy (`1.3.1` vs `1.4.0`)

- **Recommendation: Ship `v1.4.0` directly (skip a separate `1.3.1`).** The `dev` fixes (4-app `Chrome_RenderWidgetHostHWND` whitelist, 4-app native JAWS Help rework, 4-app Launcher alignment, and Google Chat & Spaces) are tightly integrated, synchronized to `1.4.0`, and now live-verified across all 4 apps on JAWS 2027 Chrome.

## Live-Verified Results on Exact Packaged `1.4.0` Build (Dec 28, 2026)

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
