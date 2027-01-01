# Google Workspace for JAWS — Project Status (`1.5.0-dev.1` Stabilization)

**Updated:** January 1, 2027 | **Active Branch:** `dev` | **Public Stable `main`:** `f5e1261` (`v1.4.12`, preserved untouched) | **Pre-change Profile Backup:** `%LOCALAPPDATA%\GmailForJAWS\Backups\stabilization-150-20270101-112248`

## Current State

- **Version coherence (`1.5.0-dev.1`):** All 31 allowlisted product source, installer, launcher, updater, documentation, and test files are synchronized to `1.5.0-dev.1` (0 stale `1.4.12` references in product files). `Run-ReleasePipeline.ps1` `Bump-AllVersions` now operates strictly on that explicit 31-file allowlist (never recursing into logs, recovery copies, binaries, or historical docs).
- **5 first-class script-only apps:** Gmail (`mail.google.com`), Google Calendar (`calendar.google.com`), Google Contacts (`contacts.google.com`), Google Chat & Spaces (`chat.google.com`), and **Google Drive (`drive.google.com`, Windows Explorer style, zero layered chords)** — 185 total documented & drift-verified commands in `jaws-only/docs/commands.json` (54 Gmail + 36 Calendar + 29 Contacts + 37 Chat + 29 Drive).
- **Transactional `ConfigNames.ini` ownership & rollback:** `Manage-GmailStandalone.ps1`, `GoogleWorkspaceForJAWS.iss`, and `GfjGlobalPortableUpdate` (`GfjRvShared.jss`) preserve `docs.google.com`, file encoding (UTF-16 LE / UTF-8 BOM / no-BOM), preexisting custom mappings, and subsequent user edits, and roll back cleanly only when `[Domains] drive.google.com=drive.google.com` is still owned by our install (4/4 isolated unit tests passing).
- **PR #1 (`Cleanup-Artifacts.ps1` & Inno 7/6 detection):** Credit to Zuhair Mahmoud (`@zuhairmahd`, PR #1 closed). `Cleanup-Artifacts.ps1` is now preview-only by default (`-Execute` required), supports `-WhatIf`/`-Confirm`, protects `dist/` unless `-IncludeDist`, rejects reparse points/junctions/path escapes and git-tracked files (4/4 synthetic tree tests passing). `Build-Installer.ps1` deterministically probes Inno Setup 7 then 6 then `PATH` and validates Inno 6.0+ compatibility (built cleanly on Inno Setup 6.7.3).
- **Automated offline suite (`jaws-only/Test-Standalone.ps1`, full default run incl. Launcher Win32 ListBox keyboard checks):** **PASS** (exit `0`) across JAWS 2026 & 2027 native `scompile.exe`, isolated install/update/rollback, 0 unresolved JSL calls, 0 dangling prototypes, synthetic JAWS 2027 vendor merge, and all systemic guardrails.
- **Live physical-key JAWS 2027 Chrome smoke tests (`Run-LiveSmokeTests.ps1`) on `1.5.0-dev.1`:**
  - **Gmail `1.5.0-dev.1`:** **20/20 PASS** (`RELEASE GATE: PASSED`, 0 stalls, 0 unknown script calls).
  - **Google Drive `1.5.0-dev.1`:** **20/20 PASS** (`RELEASE GATE: PASSED`, including `Home`/`End`, `Ctrl+E`/`Escape`, `Alt+Enter`, `Ctrl+Shift+N` -> `Escape` returning cleanly to File List, Help Center).
  - **Google Calendar `1.5.0-dev.1`:** **10/10 PASS** (`RELEASE GATE: PASSED`, including `Ctrl+N` -> `Title edit`, untouched `Escape` return, Help Center).
  - **Google Contacts `1.5.0-dev.1`:** **10/10 PASS** (`RELEASE GATE: PASSED`).
  - **Google Chat `1.5.0-dev.1`:** Not signed in / tab not open in current Chrome session (prior `1.4.0` live acceptance: 16/20 Pass, 4 deferred; requires signed-in Chat tab for fresh `1.5.0` live smoke).
- **Drive Matrix (`DRIVE_TEST_MATRIX.csv`):** **15/30 Pass**, **15 Not tested** (disposable-fixture mutations, PDF/text preview, Download/Copy Link/Upload, Laptop layout, Address Bar isolation), **0 Fail**.
- **Private candidate packages (`jaws-only/dist/`, 5/5 byte-for-byte SHA-256 parity with installed JAWS 2027 binaries, 0 forbidden files):**
  - `GoogleWorkspaceForJAWS-1.5.0-dev.1-Setup.exe`: `2,387,857 B`, SHA-256 `D4E93E789812CACDED03055223D93871656A3FBA57B81688EC005E4AB90775E4`
  - `GoogleWorkspaceForJAWS-1.5.0-dev.1-Portable.zip`: `961,072 B`, SHA-256 `46F4881453D959277AC42A1E3819E573A94CE4BF2A608BE5FA04F94E14FA49C5` (46 entries, 0 `.ps1`/`.cmd`/`.exe`/`.ini`/`.log`)

## Remaining Work Before Stable `1.5.0` Promotion

1. Complete disposable-fixture live Drive acceptance for remaining 15 `Not tested` cases in `DRIVE_TEST_MATRIX.csv` (PDF/text file preview auto-VPC + `Escape`, disposable Delete/Trash/Copy/Cut/Paste, `Ctrl+Shift+D` Download, `Ctrl+Shift+L` Copy Link positive URL check, `Alt+Shift+U`/`F` Upload, `JAWSKey+F1` Context Help, `Alt+Shift+L` Suspend, Address Bar isolation).
2. Run live `1.5.0` Chat smoke test on a signed-in Google Chat tab.
3. Verify JAWS 2026 runtime and Microsoft Edge runtime where available; record unavailable hardware (tactile Braille, JAWS 2024–2025, physical laptop if not present) transparently.
4. Obtain explicit owner approval from Cory before pushing, tagging, or publishing.
