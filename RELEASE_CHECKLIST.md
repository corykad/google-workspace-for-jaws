# Release Checklist — Google Workspace for JAWS 1.5.0 (`1.5.0-dev.3` Release Candidate)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched)

- [x] **Version synchronization (`1.5.0-dev.3`)**: All 31 allowlisted product files synchronized; `Bump-AllVersions` restricted to explicit allowlist; `Run-LiveSmokeTests.ps1` derives expected version dynamically from `.iss`.
- [x] **Audit defects resolved**: Separated `gbGdriveDeletePending` from `GdriveCancelFocusTimer()`; effective `giGdriveScheduledGen` generation check; complete selection signature `GdriveGetSelectionSignature()` with fail-safe `-1` & post-dialog revalidation; honest Copy Link unchanged-URL messaging + plain-text clipboard protection; `GfjRestorePortableDriveMapping()` helper in `GfjRvShared.jss`; `openMenu` scoping fix for `Ctrl+Shift+D` Download & `Ctrl+Shift+L` Copy Link.
- [x] **Transactional `ConfigNames.ini` rollback & PR #1 safety**: Receipt-first transactional writes + upgrade user-override protection in `Manage-GmailStandalone.ps1` & `GoogleWorkspaceForJAWS.iss`; preview-only default, `-Execute`, `-IncludeDist`, ancestor reparse-point & fail-safe git checks in `Cleanup-Artifacts.ps1` (credit: Zuhair Mahmoud `@zuhairmahd`); **both Inno Setup `6.7.3` AND Inno Setup `7.1.1` verified** with deterministic Inno 7 -> 6 coexistence selection in `Build-Installer.ps1`.
- [x] **Full `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard checks)**: Exited `0` on `1.5.0-dev.3` (JAWS 2026 & 2027, 185 commands across 5 apps, 0 unresolved calls, exact rollback).
- [x] **Positive-outcome live verification (`1.5.0-dev.3`, JAWS 2027 Chrome)**:
  - Gmail: **24/24 PASS** (`RELEASE GATE: PASSED`, 4-case negative control, verified multi-line body `Down/Down/Up`).
  - Google Drive (`DRIVE_TEST_MATRIX.csv`): **30 Passed, 1 Partially verified (`DRV-27`), 2 Not tested (`DRV-07B`, `DRV-17`), 0 Failed** — PDF & Text preview auto-VPC, Download on disk, Copy Link URL, Rename, New Folder, File & Folder Upload dialogs, Cut/Paste, Delete focus recovery, Trash item-named confirmation, Launcher, and cross-tab async timer cancellation all live-verified.
  - Calendar & Contacts: **10/10 PASS** each on `1.5.0-dev.1` (unchanged source, rebuilt & 5/5 SHA-256 parity-verified on `1.5.0-dev.3`).
- [x] **Private `1.5.0-dev.3` packages built & verified (5/5 SHA-256 parity, 0 forbidden files, Inno Setup `7.1.1`)**:
  - `GoogleWorkspaceForJAWS-1.5.0-dev.3-Setup.exe`: `2,389,885 B`, SHA-256 `1C9597DC52EA9EFDF1106265267774803316DB4B40DF7E93EB43A1915DE1BC82`
  - `GoogleWorkspaceForJAWS-1.5.0-dev.3-Portable.zip`: `966,224 B`, SHA-256 `DF244F01BCEE4E0FCF1F01525B1C4D2B6A2C0F7ECA8803F0D93EAE1FF0AE2D52`
- [ ] **Optional / unavailable compatibility passes (documented transparently, non-blocking)**: Signed-in live `1.5.0` Chat tab, JAWS 2026 live runtime, Edge live runtime, JAWS 2024–2025, physical laptop runtime, tactile Braille, human `<400ms` double-tap checks (`DRV-07B`, `DRV-27`), synced multi-select (`DRV-17`), and prior 7 untested cases (`KEY-033/069`, `CONT-11`, `CHAT-11/13/14/15`).
- [ ] **Explicit owner approval from Cory** before pushing, tagging, publishing a `dev` prerelease, or promoting Stable `v1.5.0` to `main`.
