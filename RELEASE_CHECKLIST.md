# Release Checklist — Google Workspace for JAWS 1.5.0 (Final Release Candidate)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched)

- [x] **Version synchronization (`1.5.0`)**: All 31 allowlisted product files synchronized to `1.5.0`; `Run-LiveSmokeTests.ps1` derives expected version dynamically from `.iss`.
- [x] **All independent audit findings resolved**:
  - Full un-truncated dual-hash Drive selection identity (`GdriveMixHash`, safe refusal `>250` items), live-verified on 14 selected files (`>12`).
  - `GfjRestorePortableDriveMapping()` wired into failed Portable update recovery, `GfjWorkspaceLauncher` (`Ctrl+Alt+Shift+G`), and `Script GfjPortableRollbackDriveMapping ()`.
  - Conclusive `Test-GmailBodyReadingSequence` + 6-case negative control verifying exact `Down -> Down -> Up` body-line return.
- [x] **Transactional `ConfigNames.ini` rollback & PR #1 safety**: Verified on both Inno Setup `7.1.1` and `6.7.3` with deterministic Inno 7 -> 6 coexistence selection; `Cleanup-Artifacts.ps1` preview-only default + ancestor reparse-point + fail-safe git checks (credit: Zuhair Mahmoud `@zuhairmahd`).
- [x] **Full `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard checks)**: Exited `0` on final `1.5.0` (JAWS 2026 & 2027, 185 commands across 5 apps, 0 unresolved calls, exact rollback).
- [x] **Fresh `1.5.0` live JAWS 2027 Chrome verification (`Run-LiveSmokeTests.ps1`)**:
  - Gmail `1.5.0`: **24/24 PASS** (`RELEASE GATE: PASSED`, exact `Down -> Down -> Up` body-line return)
  - Google Calendar `1.5.0`: **11/11 PASS** (`RELEASE GATE: PASSED`)
  - Google Contacts `1.5.0`: **11/11 PASS** (`RELEASE GATE: PASSED`)
  - Google Drive `1.5.0`: **21/21 PASS** (`RELEASE GATE: PASSED`); `DRIVE_TEST_MATRIX.csv`: **31 Passed, 1 Partially verified (`DRV-27`), 1 Not tested (`DRV-07B`), 0 Failed**
- [x] **Final private `1.5.0` packages built (Inno Setup `7.1.1`) & verified (5/5 SHA-256 parity, 0 forbidden files)**:
  - `GoogleWorkspaceForJAWS-1.5.0-Setup.exe`: `2,390,204 B`, SHA-256 `41F2A428B51B8CEFA742A754E8149FD43E93EFC02B8D217F63A4224E74542E8E`
  - `GoogleWorkspaceForJAWS-1.5.0-Portable.zip`: `967,202 B`, SHA-256 `B0018067A9BBADCCBA18F04B3CFE7F6643FE6F8B53C9251F6445D4748D049319`
- [x] **Release notes drafted**: `RELEASE_NOTES_1.5.0.md`.
- [ ] **Optional / unavailable compatibility items (disclosed transparently, non-blocking)**: Signed-in live `1.5.0` Chat tab, human `<400ms` double-tap `Alt+0` (`DRV-07B`) & `Ctrl+Alt+Shift+D` (`DRV-27`), JAWS 2026 live runtime, Edge live runtime, JAWS 2024–2025, physical laptop runtime, tactile Braille, and prior 7 historical untested cases (`KEY-033/069`, `CONT-11`, `CHAT-11/13/14/15`).
- [ ] **Explicit owner approval from Cory** before pushing, tagging, or publishing.
