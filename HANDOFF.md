# Google Workspace for JAWS — Current Handoff (`dev` — v1.4.0 Release Candidate)

**Updated:** December 28, 2026 | **Branch:** `dev` | **Public `main`:** `454412f` (`v1.3.0`, untouched)
**Backup of pre-session JAWS 2026 & 2027 profiles + receipts:** `%LOCALAPPDATA%\GmailForJAWS\Backups\SESSION-20261228-092057`

## Release Strategy Assessment (`1.3.1` vs `1.4.0`)

- **Recommendation: Proceed directly with `v1.4.0` (do NOT cut a separate `1.3.1`).**
- Commits between `v1.3.0` (`454412f`) and `dev` (`45f9ee6`) tightly combine the 4-app `Chrome_RenderWidgetHostHWND` whitelist, 4-app native JAWS-style Help rework, 4-app In-App Launcher alignment, and Google Chat & Spaces. Cherry-picking a partial `1.3.1` would create unnecessary merge risk and duplicate validation work when `1.4.0` is already compiled, packaged, and passing all 10 automated test groups.

## Completed in This Session (Dec 28, 2026)

1. **Flight Recorder & Live Gmail Defect Reconciliation (`45f9ee6`, JAWS 2027 Chrome)**:
   - Audited `%LOCALAPPDATA%\GmailForJAWS\flight-recorder.log`: zero stalls, mismatches, fallbacks, or snapshots since `45f9ee6` (Dec 27–28); 100% privacy-clean; verified Chat coverage and idle `AutoFinishEvent` flush guards across all 4 apps.
   - Live-verified **PASS** via physical OS keys:
     - `GFJ-BUG-COMPOSE-SUBJECT-DEPTH`: `Ctrl+N` (`+268ms`) -> `Alt+4` (`+118ms` Subject) -> `Alt+5` (`+126ms` Body) -> `Alt+4` (`+121ms` Subject).
     - `GFJ-BUG-CTRLK-DIALOG-ENTER`: `Ctrl+K` (`+120ms`) -> `Tab` (`+118ms` Link) -> `a` -> `Enter` (`+118ms` applied link, returned to `Message Body`).
     - `GFJ-BUG-READER-REFRESH-RELOCK`: `Enter` on `:c8` -> `Down` -> `Insert+Escape` (JAWS Refresh) -> `Down` stayed in body -> **1st physical `Escape`** returned directly to exact `:c8`.
     - Draft discard unnamed-group recovery (`gfjResumeList` restored `:c8`, `Down` `+129ms`, `Up` `+130ms`), native JAWS-style Gmail Help (`Insert+H` -> `h` -> 1st-press `Escape`), and In-App Launcher (`+114ms`).
2. **First-Class Google Chat Packaging, Docs, Updater Fix & `1.4.0` Version Synchronization**:
   - Wired Google Chat (`chat.google.com.*`, `CHAT_SHORTCUTS.txt`, `chat` component, Start Menu/Desktop shortcuts) into `Build-Installer.ps1`, `GoogleWorkspaceForJAWS.iss`, `Update-GoogleWorkspace.ps1`, `PORTABLE_INSTALL.txt`, `docs/commands.json` (37 Chat commands; 156 total), `docs/QUICK_START.txt`, and `docs/USER_GUIDE.html`.
   - Synchronized `1.4.0` across all 4 domain scripts, `GfjRvShared.jss` (`gfjGlobalVersion = "1.4.0"`), `Manage-GmailStandalone.ps1`, `GoogleWorkspaceLauncher.ps1`, installer, docs, and `Test-Standalone.ps1` (added Group 10 Chat checks).
   - **Fixed `Update-GoogleWorkspace.ps1` bug**: `Get-SetupComponents` / `Install-RecordedJawsComponents` now accept `Chat202x` and `Launcher202x` pairs cleanly.
3. **Full Suite, Private `1.4.0` RC Packages & Isolated Setup/Rollback Verification**:
   - **Full `jaws-only/Test-Standalone.ps1` (all 10 groups, including Launcher Win32 ListBox keyboard tests)**: **PASSED (exit 0)**.
   - Built private RC packages in `jaws-only/dist/`:
     - `GoogleWorkspaceForJAWS-1.4.0-Setup.exe`: `2,358,271 B`, SHA-256 `B393EBAE92ABE595AAEF09A58AE8492D4602CD110FA7BAB8492C8D09C4762121`
     - `GoogleWorkspaceForJAWS-1.4.0-Portable.zip`: `801,081 B`, SHA-256 `688FA2916BA4837A469C1F4A303F7681B9FA77FB159985346F007BE3B20C279F` (39 entries, 0 forbidden files)
   - Isolated Inno Setup install/uninstall verified 10/10 byte-for-byte binary parity across JAWS 2026 & 2027, Leasey/unrelated sentinel preservation, Updater `1.4.0` comparisons, and 100% exact rollback.
4. **Created `CHAT_TEST_MATRIX.csv`** (19 cases: 1 Pass [`CHAT-19`], 18 Not tested pending final `1.4.0` live run). Updated `CONTACTS_TEST_MATRIX.csv` (22 Pass, 3 Not tested: `CONT-03`, `CONT-11`, `CONT-16`), `TEST_MATRIX.csv` (258 Pass, 2 Not tested [`KEY-033`/`069`], 1 historical superseded Fail [`SRCH-03`]).

## Installed Local `1.4.0` Binaries (Byte-for-Byte Match with Portable ZIP & Setup.exe)

- **JAWS 2027 `enu`**: `Gmail.jsb` (`54BE0A928C25...`), `calendar.google.com.jsb` (`11DC07871FD6...`), `contacts.google.com.jsb` (`D94CFA7A708E...`), `chat.google.com.jsb` (`9BDCCA7EBBBE...`), `myExtensions.jsb` (`B6E829A0DB28...`).
- **JAWS 2026 `enu`**: `Gmail.jsb` (`3B326C7A41DB...`), `calendar.google.com.jsb` (`11DC07871FD6...`), `contacts.google.com.jsb` (`D94CFA7A708E...`), `chat.google.com.jsb` (`9BDCCA7EBBBE...`), `myExtensions.jsb` (`B6E829A0DB28...`).
- JAWS 2027 restarted cleanly (`PID 8776`). Live post-restart `1.4.0` testing paused respectfully because NVDA (`PID 30852`) became active at 9:34 AM.

## Exact Next Steps Before Final Go/No-Go

1. When JAWS 2027 is the sole active screen reader, run final `1.4.0` live physical-key verification (`Insert+Q` announcing `1.4.0` across Gmail, Calendar, Contacts, and Chat; `CHAT-01`–`CHAT-18` including Browse Spaces and Help; plus authorized disposable send/delete/join tests if desired).
2. Review with Cory for explicit final approval before merging `dev` -> `main`, tagging `v1.4.0`, or publishing GitHub Release assets.
