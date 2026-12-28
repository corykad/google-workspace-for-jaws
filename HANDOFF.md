# Google Workspace for JAWS — Current Handoff (`dev` — v1.4.0 Release Candidate Ready for Review)

**Updated:** December 28, 2026 | **Branch:** `dev` | **Public `main`:** `454412f` (`v1.3.0`, untouched)
**Pre-session Backup (JAWS 2026 & 2027 profiles + receipts):** `%LOCALAPPDATA%\GmailForJAWS\Backups\SESSION-20261228-092057`

## Release Strategy (`1.3.1` vs `1.4.0`)

- **Recommendation: Ship `v1.4.0` directly (skip a separate `1.3.1`).** The `dev` fixes (4-app `Chrome_RenderWidgetHostHWND` whitelist, 4-app native JAWS Help rework, 4-app Launcher alignment, and Google Chat & Spaces) are tightly integrated, synchronized to `1.4.0`, and now live-verified across all 4 apps on JAWS 2027 Chrome.

## Live-Verified Results on Exact Packaged `1.4.0` Build (Dec 28, 2026)

1. **Gmail `1.4.0`**: `Insert+Q` (`Gmail standalone 1.4.0`), `Ctrl+Shift+F12`, `GFJ-BUG-COMPOSE-SUBJECT-DEPTH` (`Alt+4` `+121 ms`), `GFJ-BUG-CTRLK-DIALOG-ENTER` (`Enter` `+118 ms`), `GFJ-BUG-READER-REFRESH-RELOCK` (Refresh -> body arrow -> 1st-press `Escape` to `:c8`), `Discard draft` unnamed-group auto-recovery, native Help (`Insert+H` -> `h` -> `Escape`), In-App Launcher (`+114 ms`).
2. **Google Chat & Spaces `1.4.0` (`CHAT_TEST_MATRIX.csv`: 14 Pass, 5 Not tested/Deferred, 0 Fail)**: `Insert+Q` (`Google Chat standalone 1.4.0`), `Ctrl+Shift+F12`, `Up`/`Down` list bounds, `Enter` into `JAWS Test Space` (`Message input`), `Alt+1`/`Alt+2` recent messages, `Alt+Shift+W`, `Alt+Shift+M` toggle, `Alt+Shift+H` & `Alt+Shift+V` + `Escape`, `Escape` to exact Conversation List row, `Ctrl+K` switcher, `Ctrl+N` menu (zero leaked window), `Shift+F10` options, `Alt+Shift+B` Browse Spaces (`Search spaces`) + `Escape`, native `Insert+H` & context-aware `Insert+F1` (list + compose) + `Escape`, `Ctrl+Alt+Shift+D` Flight Recorder snapshot.
3. **Google Calendar `1.4.0`**: `Insert+Q` (`Google Calendar standalone 1.4.0`), `Ctrl+Shift+F12`, `Ctrl+N` immediately after tab switch -> `New event. Title edit.` (closing `GFJ-BUG-CAL-CTRLN-FOCUS`), `Tab`/`Shift+Tab`, untouched `Escape`, native Help (`Insert+H` -> `h` -> `Escape`).
4. **Google Contacts `1.4.0`**: `Insert+Q` (`Google Contacts standalone 1.4.0`), `Ctrl+Shift+F12`, `Down` -> `Enter` (Contact Details) -> `Alt+1` -> `Escape`, `Ctrl+N` -> untouched `Escape`. Caught and fixed **`GFJ-BUG-CON-HELP-H`** (`GconActions.jss` legacy `"Section: "` check -> `GconIsHelpHeadingLine(GetLine())`), added regression test, rebuilt `1.4.0` packages, and live-verified `Insert+H` -> `h` (`Table of Contents heading level 2`) -> `Shift+H` -> `Escape`.
5. **Rapid 4-app tab switching (`CHAT-16`)**: `Gmail -> Chat -> Calendar -> Contacts -> Gmail -> Chat -> Gmail` preserved exact focus and `1.4.0` app identity.

## Final Private `1.4.0` RC Packages & Installed Local Hashes

- **Setup:** `jaws-only/dist/GoogleWorkspaceForJAWS-1.4.0-Setup.exe` (`2,359,620 B`, SHA-256 `1BBB8330D3270CC923921651917B7CC02247CC7C7D1EA7231C47688CAACFF48B`)
- **Portable:** `jaws-only/dist/GoogleWorkspaceForJAWS-1.4.0-Portable.zip` (`804,038 B`, SHA-256 `AFC83AE5628FA0C25609715BC25A31C3CF396441D2A477D2E1E76933591AA7D0`, 39 entries, 0 forbidden files)
- **Installed JAWS 2027 `enu` (exact match with final `1.4.0` packages — Chat core keys refactored to standard JAWS overrides, 0 Unknown script calls in Address Bar):**
  - `Gmail.jsb`: `65D6A36B37D6...`, `calendar.google.com.jsb`: `9F303DB47CFC...`, `contacts.google.com.jsb`: `846AA81BFB97...`, `chat.google.com.jsb`: `CA8650C6611D...`, `myExtensions.jsb`: `B6E829A0DB28...`
- **Automated validation:** Full 10-group `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard tests) + isolated Inno Setup install/uninstall exact rollback + `Update-GoogleWorkspace.ps1` Chat/Launcher component fix all **PASS**.

## Matrix Totals (295 Pass, 9 Not tested/Deferred, 1 historical superseded Fail, 0 active Fail)

- `TEST_MATRIX.csv`: **258 Pass**, 2 Not tested (`KEY-033`/`069`), 1 historical superseded Fail (`SRCH-03`).
- `CONTACTS_TEST_MATRIX.csv`: **22 Pass**, 3 Not tested (`CONT-03`, `CONT-11`, `CONT-16`), 0 Fail.
- `CHAT_TEST_MATRIX.csv`: **15 Pass** (`CHAT-05` double-tap copy live-verified Dec 28), 4 Not tested/Deferred (`CHAT-11`, `13`, `14`, `15`), 0 Fail.

## Next Step

All available `1.4.0` release gates are complete (including `RELEASE_NOTES_1.4.0.md`). Await Cory's explicit final approval before merging `dev` -> `main`, tagging `v1.4.0`, or publishing GitHub Release assets.
