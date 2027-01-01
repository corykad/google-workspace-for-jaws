# Google Workspace for JAWS — Project Status (`1.5.0-dev.3` Release Candidate)

**Updated:** January 1, 2027 | **Active Branch:** `dev` | **Public Stable `main`:** `f5e1261` (`v1.4.12`, untouched)

## Current State (`1.5.0-dev.3`)

- **Version coherence:** All 31 allowlisted product files synchronized to `1.5.0-dev.3`; 185 documented & drift-verified commands in `jaws-only/docs/commands.json` (54 Gmail + 36 Calendar + 29 Contacts + 37 Chat + 29 Drive).
- **Automated offline regression (`jaws-only/Test-Standalone.ps1`, incl. Launcher keyboard checks):** **PASS** (exit `0`) on JAWS 2026 & 2027.
- **Live JAWS 2027 Chrome verification:**
  - **Gmail `1.5.0-dev.3`:** **24/24 PASS** (`RELEASE GATE: PASSED`, dynamic version check, 4-case negative control, verified multi-line body `Enter -> Down -> Down -> Up`, 0 stalls).
  - **Google Drive `1.5.0-dev.3` (`DRIVE_TEST_MATRIX.csv`):** **30 Passed, 1 Partially verified (`DRV-27`), 2 Not tested (`DRV-07B`, `DRV-17`), 0 Failed** — full disposable-fixture suite completed and cleaned up (`My Drive > test` empty).
  - **Calendar & Contacts:** **10/10 PASS** each on `1.5.0-dev.1` (unchanged source, rebuilt & 5/5 SHA-256 parity-verified on `1.5.0-dev.3`).
  - **Google Chat:** Offline compile + 37-command drift checks **PASS** on `1.5.0-dev.3`; live Chat smoke unavailable without a signed-in Chat tab (prior `1.4.0` live: 16/20 Pass).
- **Private `1.5.0-dev.3` packages (`jaws-only/dist/`, 5/5 SHA-256 parity with installed JAWS 2027 binaries, 0 forbidden files, verified on Inno Setup `7.1.1` & `6.7.3`):**
  - `GoogleWorkspaceForJAWS-1.5.0-dev.3-Setup.exe`: `2,389,885 B`, SHA-256 `1C9597DC52EA9EFDF1106265267774803316DB4B40DF7E93EB43A1915DE1BC82`
  - `GoogleWorkspaceForJAWS-1.5.0-dev.3-Portable.zip`: `966,224 B`, SHA-256 `DF244F01BCEE4E0FCF1F01525B1C4D2B6A2C0F7ECA8803F0D93EAE1FF0AE2D52` (`46` entries, `0` forbidden files)

## Production Readiness Verdict

**Qualified as a `1.5.0-dev.3` Release Candidate** with zero known functional failures (`0 Failed` across offline, Gmail, Drive, Calendar, and Contacts, and verified on both Inno Setup `6.7.3` and `7.1.1`). Optional/unavailable items (signed-in live `1.5.0` Chat tab, JAWS 2026/Edge live runtime, physical laptop, tactile Braille, human `<400ms` double-tap checks) are documented transparently. Awaiting Cory's explicit release decision.
