# Google Workspace for JAWS — Current Handoff (`dev` = `1.5.0-dev.2`, `main` = `v1.4.12`)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched) | **Pre-change JAWS 2027 Backup:** `%LOCALAPPDATA%\GmailForJAWS\Backups\stabilization-150-20270101-112248`

## Standing Release / Push Preference (Always Offer 3 Options!)

1. **Commit & push to `dev` only** (source checkpoint, no GitHub release yet).
2. **Publish a `dev` Snapshot pre-release (`v1.5.0-dev.2`)** targeting `dev` (Stable `v1.4.12` users stay untouched).
3. **Promote a verified Stable `v1.5.0`** via `PublicMainWorktree2` only after remaining disposable-fixture Drive + signed-in Chat acceptance checks pass and Cory explicitly approves.

## Installed JAWS 2027 Binaries & Private Package Parity (`1.5.0-dev.2`, 5/5 SHA-256 Match)

- `Gmail.jsb`: `559BDDE6767355331D18CE4585A1999BA4C3016786C40C4B2A0C305DDACF394D` (`505,552 B`)
- `calendar.google.com.jsb`: `22EE0E7A4DD6777CCD086A604488802735204D4F9506272E24AF3E1A313DFC79` (`181,864 B`)
- `contacts.google.com.jsb`: `9B2FEC66BF458F3C0795A7F3AC65A4B84911521EDA89A6CA89350660C98CBCEB` (`198,468 B`)
- `chat.google.com.jsb`: `F2AEFD6B1145BDE452E8D711644F86E4B9829E81DC9773C9DAAAECB8D472CCBB` (`110,572 B`)
- `drive.google.com.jsb`: `5411223CDF40BC84` (rebuilt with `openMenu` Download fix)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.2-Setup.exe`: `2,388,784 B`, SHA-256 `F749968752BAE214419091578343A6420FAD6C39A9E6148A6F62EF5571A96131` (Inno Setup 6.7.3)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.2-Portable.zip`: `964,421 B`, SHA-256 `FB26E5C2E1F7DB13EC953942EB84F3F1A6AA7EB6546DA19CB5F9417761CD12EB` (`46` entries, `0` forbidden files)

## Completed in `1.5.0-dev.2` Final Acceptance Hardening

- **Positive-outcome live test engine (`Run-LiveSmokeTests.ps1`):** Verifies bridge `send_keys` `ok=true`, positive speech, positive UIA `controlType`/focus-change assertions, and runs a 3-case negative-control self-test proving deliberate failures are caught.
- **Google Drive safety hardening (`GdriveCore.jss`, `GdriveActions.jss`):** `GetTabID()` + generation counter cross-tab/async timer ownership; `GdriveGetFocusedItemSignature()` (tab + route/account + `automationId` + name); `GdriveIsTrashRoute()` URL-route verification; `GdriveCountSelectedItems()` multi-select confirmation + post-dialog revalidation + settle guard on `Delete`; strict `https://drive.google.com/` / `https://docs.google.com/` prefix verification, already-copied detection, and safe plain-text clipboard protection on `Ctrl+Shift+L`; honest `"Download requested."` status on `Ctrl+Shift+D`.
- **Installer & PR #1 hardening:** Receipt-first transactional `ConfigNames.ini` writes + upgrade user-override protection in `Manage-GmailStandalone.ps1` and `GoogleWorkspaceForJAWS.iss`; prior-state recording in `GfjRvShared.jss` (`[DrivePortableRollback]`); ancestor reparse-point check and fail-safe git tracked-file check in `Cleanup-Artifacts.ps1` (credit: Zuhair Mahmoud `@zuhairmahd`); stderr-safe Inno 6/7 version banner check in `Build-Installer.ps1`.
- **Verification on `1.5.0-dev.2`:** Full `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard checks) **PASS** on JAWS 2026 & 2027; positive-outcome live smoke tests **PASS** on Gmail (`21/21`), Drive (`21/21`), plus extended Drive live checks (`Insert+F1` Context Help, `Alt+Shift+B` Sidebar, `Alt+6`, `Alt+Shift+L` Suspend/Resume, `Alt+D` Address Bar isolation). Calendar (`10/10`) & Contacts (`10/10`) live-verified on `1.5.0-dev.1`.
- **`DRIVE_TEST_MATRIX.csv` (33 split cases):** **28 Passed**, **3 Partially verified** (`DRV-25`, `DRV-27`, `DRV-28`), **2 Not tested** (`DRV-07B`, `DRV-17`), **0 Failed**. Live disposable-fixture pass in `My Drive > test` verified `Enter` folder, PDF + Text preview auto-VPC (`virtual 1` -> `Escape` `virtual 0` + exact file return), `Ctrl+Shift+L` Copy Link (`https://drive.google.com/file/d/...`), `Ctrl+Shift+D` Download (130 B file on disk after `openMenu` scope fix), confirmed `F2` Rename, `Ctrl+Shift+N` New Folder creation, `Alt+Shift+U` Open dialog + `Escape`, `Ctrl+X`/`Ctrl+V`, `Delete` + automatic `DataItem` focus restoration, and `Alt+5` Trash item-named permanent-delete confirmation + Cancel. All disposable fixtures cleaned up (`My Drive > test` empty).

## Next Action

1. Run disposable-fixture Drive acceptance (PDF/text preview auto-VPC, Delete/Trash/Copy/Cut/Paste, Download, Copy Link, Upload, 2-tab isolation) in an authorized disposable Drive test folder, plus signed-in live Chat smoke test.
2. Await Cory's explicit choice among the 3 push/release options.
