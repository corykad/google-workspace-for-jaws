# Google Workspace for JAWS — Current Handoff (`dev` = `1.5.0-dev.1`, `main` = `v1.4.12`)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, Latest on GitHub Releases, untouched) | **Pre-change JAWS 2027 Backup:** `%LOCALAPPDATA%\GmailForJAWS\Backups\stabilization-150-20270101-112248`

## Standing Release / Push Preference (Always Offer Options!)

Whenever Cory is ready to push changes or release, **always present these 3 choices clearly before acting**:
1. **Commit & push to `dev` only** (source checkpoint, no GitHub release yet).
2. **Publish a `dev` Snapshot pre-release (`1.5.0-dev.N`)** via `jaws-only/installer/Publish-DevSnapshot.ps1` (targeting `dev` — Stable users stay untouched).
3. **Run the full pre-`main` Release Gate** and promote a clean **`v1.5.0`** Stable release to `main` via `PublicMainWorktree2` (never merging `dev` directly into `main`).

## Installed JAWS 2027 Binaries & Private Package Parity (`1.5.0-dev.1`, 5/5 SHA-256 Match)

- `Gmail.jsb`: `7E3564410E8FDA95B678B59D9FE03BED475773EC78EE20746B4D000BC5512693` (`505,552 B`)
- `calendar.google.com.jsb`: `FF2C1FF637ABDD7B6103C8985C5BBA0F6EB09110609F58F6DCD2DA9603BED889` (`181,864 B`)
- `contacts.google.com.jsb`: `11EE8A29EE01F3C7344A158C7F154C31DBBCCCDC787255743BD239398C5A019D` (`198,468 B`)
- `chat.google.com.jsb`: `E56694CC0F836512F26EE07CAF5A02177E38799871CC4D97532DFB044338A692` (`110,572 B`)
- `drive.google.com.jsb`: `E8494F076E5D79A785F877D806599C4E7EF7369AA5E8B493CCF217EA1F39E5CB` (`58,436 B`)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.1-Setup.exe`: `2,387,857 B`, SHA-256 `D4E93E789812CACDED03055223D93871656A3FBA57B81688EC005E4AB90775E4` (Inno Setup 6.7.3)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.1-Portable.zip`: `961,072 B`, SHA-256 `46F4881453D959277AC42A1E3819E573A94CE4BF2A608BE5FA04F94E14FA49C5` (46 entries, 0 forbidden files)

## Completed in January 1 `1.5.0-dev.1` Stabilization

- **Version sync & safe bumper:** Synchronized all 31 allowlisted product files to `1.5.0-dev.1`; hardened `Bump-AllVersions` in `Run-ReleasePipeline.ps1` to an explicit 31-file allowlist (zero recursive log/history rewrites).
- **Transactional `ConfigNames.ini` rollback:** Implemented encoding-preserving, ownership-checked `[Domains] drive.google.com` install & rollback in `Manage-GmailStandalone.ps1`, `GoogleWorkspaceForJAWS.iss`, and `GfjRvShared.jss` (4/4 isolated tests pass; preserves `docs.google.com` and user overrides).
- **Drive hardening:** Exact host check (`GdriveInDrive`), owned/cancellable focus timers (`GdriveScheduleListFocus`/`GdriveCancelFocusTimer`), selected-row identity guard (`GdriveGetFocusedItemName`), 450 ms Delete repeat guard, Trash item-named confirmation, positive-evidence URL check + clipboard preservation on `Ctrl+Shift+L`, silenced `Ctrl+Shift+N`/`Ctrl+Shift+D`, `Home`/`End`, auto-VPC file preview, and `JAWSKey+F1` Context Help.
- **Docs, matrices, & PR #1:** Added Drive to `commands.json` (29 commands; 185 total), `QUICK_START.txt`, `PORTABLE_INSTALL.txt`, `USER_GUIDE.html`, `Test-Standalone.ps1` (with Laptop keymap parity), `Run-LiveSmokeTests.ps1` (`-IncludeDrive`), `Run-ReleasePipeline.ps1` (`-IncludeDrive`), and `DRIVE_TEST_MATRIX.csv`. Hardened PR #1 `Cleanup-Artifacts.ps1` (preview-only default, `-Execute`, `-IncludeDist`, reparse/tracked-file rejection; 4/4 tests pass; credited Zuhair Mahmoud) and `Build-Installer.ps1` Inno 7/6 version validation.
- **Verification:** Full `Test-Standalone.ps1` (with Launcher keyboard checks) **PASS** on JAWS 2026 & 2027; live JAWS 2027 Chrome smoke tests **PASS** on Gmail (20/20), Drive (20/20), Calendar (10/10), and Contacts (10/10) with 0 stalls/0 unknown script calls; HA Green triage clean (`stalls=0`). `DRIVE_TEST_MATRIX.csv`: **15 Pass, 15 Not tested, 0 Fail**.

## Next Action

1. Complete disposable-fixture live Drive acceptance for the remaining 15 `Not tested` cases (PDF/text preview auto-VPC, Delete/Trash/Copy/Cut/Paste, Download, Copy Link, Upload, Context Help, Suspend, Address Bar isolation) and live `1.5.0` Chat smoke test on a signed-in Chat tab.
2. Await Cory's explicit choice among the 3 push/release options (no push/tag/publish performed yet).
