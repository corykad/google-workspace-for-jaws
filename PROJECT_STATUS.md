# Google Workspace for JAWS — Project Status (`1.5.0-dev.2`)

**Updated:** January 1, 2027 | **Active Branch:** `dev` | **Public Stable `main`:** `f5e1261` (`v1.4.12`, untouched)

## Current State (`1.5.0-dev.2`)

- **Version coherence:** All 31 allowlisted product files synchronized to `1.5.0-dev.2`; 185 documented & drift-verified commands in `jaws-only/docs/commands.json` (54 Gmail + 36 Calendar + 29 Contacts + 37 Chat + 29 Drive).
- **Positive-outcome live smoke infrastructure:** `Run-LiveSmokeTests.ps1` now enforces positive speech, UIA `controlType`/focus-change, and bridge `send_keys` `ok=true` assertions, and executes a 3-case negative-control self-test on every run.
- **Full offline regression suite (`jaws-only/Test-Standalone.ps1`, incl. Launcher keyboard checks):** **PASS** (exit `0`) on JAWS 2026 & 2027 (`1.5.0-dev.2`).
- **Live JAWS 2027 Chrome verification:**
  - **Gmail `1.5.0-dev.2`:** **21/21 PASS** (`RELEASE GATE: PASSED`, positive UIA focus + speech + negative control).
  - **Google Drive `1.5.0-dev.2`:** **21/21 PASS** (`RELEASE GATE: PASSED`) + extended live checks (`Insert+F1` Context Help, `Alt+Shift+B` Sidebar, `Alt+6`, `Alt+Shift+L` Suspend/Resume, `Alt+D` Address Bar isolation).
  - **Calendar & Contacts:** **10/10 PASS** each on `1.5.0-dev.1` (zero Calendar/Contacts source changes between `1.5.0-dev.1` and `1.5.0-dev.2`).
  - **Google Chat:** Offline compile + static/drift checks PASS on `1.5.0-dev.2`; live Chat smoke awaiting a signed-in Chat tab.
- **`DRIVE_TEST_MATRIX.csv` (33 split cases):** **28 Passed, 3 Partially verified, 2 Not tested, 0 Failed** (disposable-fixture pass in `My Drive > test` completed and cleaned up).
- **Private `1.5.0-dev.2` packages (`jaws-only/dist/`, 5/5 SHA-256 parity with installed JAWS 2027 binaries, 0 forbidden files):**
  - `GoogleWorkspaceForJAWS-1.5.0-dev.2-Setup.exe`: `2,388,784 B`, SHA-256 `F749968752BAE214419091578343A6420FAD6C39A9E6148A6F62EF5571A96131`
  - `GoogleWorkspaceForJAWS-1.5.0-dev.2-Portable.zip`: `964,421 B`, SHA-256 `FB26E5C2E1F7DB13EC953942EB84F3F1A6AA7EB6546DA19CB5F9417761CD12EB` (`46` entries, `0` forbidden files)

## Production Readiness Assessment

**Ready for `dev` Snapshot (`v1.5.0-dev.2`) testing; NOT yet promoted to Stable `v1.5.0`** until the remaining 12 disposable-fixture Drive acceptance cases (PDF/text preview auto-VPC, Delete/Trash/Copy/Cut/Paste, Download, Copy Link, Upload), 2-tab Drive isolation, and a signed-in live Chat smoke pass are completed.
