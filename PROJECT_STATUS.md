# Google Workspace for JAWS — Project Status (`1.5.0` Final Release Candidate)

**Updated:** January 1, 2027 | **Active Branch:** `dev` | **Public Stable `main`:** `f5e1261` (`v1.4.12`, untouched)

## Current State (`1.5.0` Final Release Candidate)

- **Version coherence:** All 31 allowlisted product files synchronized to `1.5.0`; 185 documented & drift-verified commands in `jaws-only/docs/commands.json` (54 Gmail + 36 Calendar + 29 Contacts + 37 Chat + 29 Drive).
- **Full offline regression (`jaws-only/Test-Standalone.ps1`, incl. Launcher keyboard checks):** **PASS** (exit `0`) on JAWS 2026 & 2027 (`1.5.0`).
- **Fresh `1.5.0` live JAWS 2027 Chrome verification:**
  - **Gmail `1.5.0`:** **24/24 PASS** (`RELEASE GATE: PASSED`, 6-case negative control, exact `Down -> Down -> Up` body-line return, 0 stalls).
  - **Google Calendar `1.5.0`:** **11/11 PASS** (`RELEASE GATE: PASSED`).
  - **Google Contacts `1.5.0`:** **11/11 PASS** (`RELEASE GATE: PASSED`).
  - **Google Drive `1.5.0`:** **21/21 PASS** (`RELEASE GATE: PASSED`); `DRIVE_TEST_MATRIX.csv`: **31 Passed, 1 Partially verified (`DRV-27`), 1 Not tested (`DRV-07B`), 0 Failed** (including 14-file `>12` multi-select confirmation, PDF & Text preview auto-VPC, Download on disk, Copy Link, Rename, New Folder, File & Folder Upload, Cut/Paste, Delete/Trash, Launcher, and cross-tab isolation).
  - **Google Chat `1.5.0`:** Offline compile + 37-command drift **PASS**; live signed-in Chat tab unavailable in current Chrome profile (prior `1.4.0` live: 16/20 Pass).
- **Final private `1.5.0` packages (`jaws-only/dist/`, Inno Setup `7.1.1`, 5/5 SHA-256 parity with installed JAWS 2027 binaries, 0 forbidden files):**
  - `GoogleWorkspaceForJAWS-1.5.0-Setup.exe`: `2,390,204 B`, SHA-256 `41F2A428B51B8CEFA742A754E8149FD43E93EFC02B8D217F63A4224E74542E8E`
  - `GoogleWorkspaceForJAWS-1.5.0-Portable.zip`: `967,202 B`, SHA-256 `B0018067A9BBADCCBA18F04B3CFE7F6643FE6F8B53C9251F6445D4748D049319` (`46` entries, `0` forbidden files)
- **Release notes:** `RELEASE_NOTES_1.5.0.md`.

## Production Readiness Verdict

**Production-ready for Stable `v1.5.0` release** (`0` genuine functional blockers, `0` failures across all offline and live `1.5.0` tests, 5/5 package parity, dual Inno `7.1.1`/`6.7.3` verified). Awaiting Cory's explicit approval.
