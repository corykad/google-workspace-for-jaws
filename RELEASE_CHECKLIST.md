# Release Checklist — Google Workspace for JAWS 1.5.0 (Stabilization Candidate `1.5.0-dev.1`)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched)

- [x] **Version synchronization (`1.5.0-dev.1`)**: All 31 explicit product source, installer, launcher, updater, documentation, and test files synchronized (0 stale `1.4.12` references). `Run-ReleasePipeline.ps1` `Bump-AllVersions` hardened to an explicit 31-file allowlist.
- [x] **Transactional `ConfigNames.ini` ownership & rollback for Drive**: Implemented across `Manage-GmailStandalone.ps1`, `GoogleWorkspaceForJAWS.iss`, and `GfjGlobalPortableUpdate` (`GfjRvShared.jss`). Verified 4/4 isolated unit tests (absent file clean removal, UTF-16 LE encoding & `docs.google.com` preservation, preexisting custom mapping restore across upgrades, and post-install user customization protection).
- [x] **Drive script hardening**: Exact `drive.google.com` host verification (`GdriveInDrive`), tracked delayed focus callbacks with window/doc/path ownership + cancel on suspend/tab-change/exit (`GdriveScheduleListFocus` / `GdriveCancelFocusTimer`), selected-item identity verification (`GdriveGetFocusedItemName`), 450 ms Delete repeat guard, Trash permanent-delete item-named confirmation, positive-evidence URL verification + clipboard preservation on `Ctrl+Shift+L`, silenced `Ctrl+Shift+N`/`Ctrl+Shift+D`, `Home`/`End` list edges, auto-VPC file preview + `Escape` return, and `JAWSKey+F1` Context Help.
- [x] **Drive documentation, Help & command drift coverage**: Added Drive to `docs/commands.json` (29 commands; 185 total across 5 apps), `GdriveHelp.jss`, `DRIVE_SHORTCUTS.txt`, `docs/QUICK_START.txt`, `docs/USER_GUIDE.html`, `PORTABLE_INSTALL.txt`, `GoogleWorkspaceForJAWS.iss`, `Run-LiveSmokeTests.ps1` (`-IncludeDrive`), `Run-ReleasePipeline.ps1` (`-IncludeDrive`), `DRIVE_TEST_MATRIX.csv`, and `Test-Standalone.ps1` (including `[Laptop Keys]` parity).
- [x] **PR #1 hardening (credit: Zuhair Mahmoud `@zuhairmahd`)**: Deterministic Inno 7 -> 6 -> `PATH` detection with Inno 6.0+ version check in `Build-Installer.ps1`; preview-only default, `-Execute`, `-IncludeDist`, `SupportsShouldProcess`, reparse-point/path-escape/git-tracked rejection in `Cleanup-Artifacts.ps1` (4/4 synthetic tests passing).
- [x] **Full automated offline regression suite (`jaws-only/Test-Standalone.ps1`, including Launcher Win32 ListBox keyboard tests)**: Exited `0` across JAWS 2026 & 2027 native `scompile.exe`, isolated install/update/rollback, 0 unresolved JSL calls, 0 dangling prototypes, synthetic JAWS 2027 vendor merge, and all systemic safety guardrails.
- [x] **Live JAWS 2027 Chrome non-destructive smoke tests (`Run-LiveSmokeTests.ps1`) on `1.5.0-dev.1`**:
  - Gmail: **20/20 PASS** (`RELEASE GATE: PASSED`)
  - Google Drive: **20/20 PASS** (`RELEASE GATE: PASSED`)
  - Google Calendar: **10/10 PASS** (`RELEASE GATE: PASSED`)
  - Google Contacts: **10/10 PASS** (`RELEASE GATE: PASSED`)
- [x] **Private `1.5.0-dev.1` packages built (Inno Setup 6.7.3) & verified (5/5 SHA-256 parity with installed JAWS 2027 binaries, 0 forbidden files)**:
  - `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.1-Setup.exe`: `2,387,857 B`, SHA-256 `D4E93E789812CACDED03055223D93871656A3FBA57B81688EC005E4AB90775E4`
  - `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.1-Portable.zip`: `961,072 B`, SHA-256 `46F4881453D959277AC42A1E3819E573A94CE4BF2A608BE5FA04F94E14FA49C5` (46 entries, 0 `.ps1`/`.cmd`/`.exe`/`.ini`/`.log`)
- [ ] **Remaining live Drive disposable-fixture & preview acceptance (`DRIVE_TEST_MATRIX.csv`: 15/30 Pass, 15 Not tested, 0 Fail)**: PDF/text preview auto-VPC (`DRV-11`), disposable Delete/Trash/Copy/Cut/Paste (`DRV-14..16`), Download (`DRV-19`), Copy Link positive URL (`DRV-20`), Upload (`DRV-21`), Context Help/Suspend/Address Bar isolation (`DRV-23, 25-28`).
- [ ] **Live `1.5.0` Google Chat smoke test** on a signed-in Chat tab.
- [ ] **Optional/unavailable environment passes** (transparently documented): JAWS 2026 live runtime, Edge live runtime, JAWS 2024–2025, physical laptop, tactile Braille, and prior 7 untested cases (`KEY-033/069`, `CONT-11`, `CHAT-11/13/14/15`).
- [ ] **Explicit owner approval from Cory** before pushing, tagging, publishing a `1.5.0-dev.1` pre-release, or promoting `1.5.0` Stable to `main`.
