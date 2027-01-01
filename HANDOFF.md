# Google Workspace for JAWS — Current Handoff (`dev` = `1.5.0` RC, `main` = `v1.4.12`)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched) | **Pre-change JAWS 2027 Backup:** `%LOCALAPPDATA%\GmailForJAWS\Backups\stabilization-150-20270101-112248`

## Standing Release Options (Await Cory's Explicit Approval)

1. **Push `dev` only** (source checkpoint, no GitHub release yet).
2. **Publish a development pre-release** targeting `dev` (Stable `v1.4.12` users stay untouched).
3. **Publish verified Stable `v1.5.0`** via `PublicMainWorktree2` (sync to `main`, tag `v1.5.0`, upload `GoogleWorkspaceForJAWS-1.5.0-Setup.exe` + `Portable.zip` with `RELEASE_NOTES_1.5.0.md`).

## Installed JAWS 2027 Binaries & Final Private `1.5.0` Package Parity (5/5 SHA-256 Match)

- `Gmail.jsb`: `850AEAA555651F207EA87C27BE970AF3F015B650EF636197BFB0861F26AC33A2` (`505,324 B`)
- `calendar.google.com.jsb`: `8AFC601683773FD0D7A995D36ED6BF065247FA320E7A659029A767077EB3459A` (`181,732 B`)
- `contacts.google.com.jsb`: `A0B2F3D59ECA29DA53947B0149CEDD2AEE537A0A5960A59BFB7F9A7E3A70250F` (`198,372 B`)
- `chat.google.com.jsb`: `AE8758ACA80A18CEE5D95C3B02522289E3EC789903BFEC2656CC3BC87082712A` (`110,540 B`)
- `drive.google.com.jsb`: `A96AEC747AC51FDBBAC2BE4B5FA6DCAD5D6B18391F06D6A5538373E4859B80C4` (`64,148 B`)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-Setup.exe`: `2,390,204 B`, SHA-256 `41F2A428B51B8CEFA742A754E8149FD43E93EFC02B8D217F63A4224E74542E8E` (Inno Setup `7.1.1`; also verified on `6.7.3`)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-Portable.zip`: `967,202 B`, SHA-256 `B0018067A9BBADCCBA18F04B3CFE7F6643FE6F8B53C9251F6445D4748D049319` (`46` entries, `0` forbidden files)

## Final `1.5.0` Verification Summary

- **All 3 audit findings resolved:** (A) Full un-truncated dual-hash selection identity (`GdriveMixHash`, safe refusal above 250 items), live-verified on 14 selected files (`>12`) in `My Drive > test`; (B) `GfjRestorePortableDriveMapping()` wired into failed Portable update recovery, `GfjWorkspaceLauncher` (`Ctrl+Alt+Shift+G`), and `Script GfjPortableRollbackDriveMapping ()`; (C) `Test-GmailBodyReadingSequence` + 6-case negative control verifying exact `Down -> Down -> Up` body-line return in `Run-LiveSmokeTests.ps1`.
- **Full `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard checks):** **PASS** (exit `0`) on JAWS 2026 & 2027 (`1.5.0`, 185 commands across 5 apps, 0 unresolved calls, exact rollback).
- **Fresh `1.5.0` live JAWS 2027 Chrome smoke tests (`Run-LiveSmokeTests.ps1`):**
  - **Gmail `1.5.0`:** **24/24 PASS** (`RELEASE GATE: PASSED`, exact `Down -> Down -> Up` body-line return, 6/6 negative controls caught).
  - **Google Calendar `1.5.0`:** **11/11 PASS** (`RELEASE GATE: PASSED`).
  - **Google Contacts `1.5.0`:** **11/11 PASS** (`RELEASE GATE: PASSED`).
  - **Google Drive `1.5.0`:** **21/21 PASS** (`RELEASE GATE: PASSED`) + `DRIVE_TEST_MATRIX.csv`: **31 Passed, 1 Partially verified (`DRV-27`), 1 Not tested (`DRV-07B`), 0 Failed**.
  - **Google Chat `1.5.0`:** Offline compile + 37-command drift **PASS**; live signed-in Chat tab unavailable in current Chrome profile (prior `1.4.0` live: 16/20 Pass).
- **Release notes ready:** `RELEASE_NOTES_1.5.0.md`.
- **Optional / unavailable checks (transparently disclosed, non-blocking):** Signed-in live `1.5.0` Chat tab, human `<400ms` double-tap `Alt+0` (`DRV-07B`) & `Ctrl+Alt+Shift+D` (`DRV-27`), JAWS 2026 live runtime, Edge live runtime, JAWS 2024–2025, physical laptop runtime, tactile Braille, and prior 7 historical untested cases (`KEY-033/069`, `CONT-11`, `CHAT-11/13/14/15`).
