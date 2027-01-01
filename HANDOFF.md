# Google Workspace for JAWS — Current Handoff (`dev` = `1.5.0-dev.3`, `main` = `v1.4.12`)

**Updated:** January 1, 2027 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, untouched) | **Pre-change JAWS 2027 Backup:** `%LOCALAPPDATA%\GmailForJAWS\Backups\stabilization-150-20270101-112248`

## Standing Release / Push Options (Always Present Before Pushing/Publishing)

1. **Commit & push to `dev` only** (source checkpoint, no GitHub release yet).
2. **Publish a `dev` Snapshot pre-release (`v1.5.0-dev.3`)** targeting `dev` (Stable `v1.4.12` users stay untouched).
3. **Promote Stable `v1.5.0`** via `PublicMainWorktree2` (bump `1.5.0-dev.3` -> `1.5.0`, run full `Test-Standalone.ps1`, rebuild final `1.5.0` packages, and publish to `main`).

## Installed JAWS 2027 Binaries & Private Package Parity (`1.5.0-dev.3`, 5/5 SHA-256 Match)

- `Gmail.jsb`: `8A9B2B96F241A044030EF7512F0D942E28143FCA119954181D722F17CFF0F36B` (`505,552 B`)
- `calendar.google.com.jsb`: `E0C03C3DC63862ACA7A41911135A15C3185225FF8FAF296156097988B277125F` (`181,864 B`)
- `contacts.google.com.jsb`: `6BA181973AFDC2651B9BDB2E63F4EAB35662551FAC0F8DBC04F0AED8CAFDE6BA` (`198,468 B`)
- `chat.google.com.jsb`: `3B81F60A5033073EAFD38F74280161BAAEA715E789A78DB1E6832E4C1DB2B8B6` (`110,572 B`)
- `drive.google.com.jsb`: `E31CFA73651E4EDF8A8E45910A86C2AA8D38DD38F4FD56B7410D48386A7A37F1` (`63,640 B`)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.3-Setup.exe`: `2,389,581 B`, SHA-256 `C292BFD715FF7EBDACAC961B5C918CE05C0ECA941BB11F6C3172612F1576EA84` (Inno Setup 6.7.3)
- `jaws-only/dist/GoogleWorkspaceForJAWS-1.5.0-dev.3-Portable.zip`: `966,224 B`, SHA-256 `EB29EEC6ED8E7DE3295D7441F4BFD6B1AEB1F15D7E8A902F9360EF5730F28C9F` (`46` entries, `0` forbidden files)

## Verified Current-Build Status (`1.5.0-dev.3`)

- **Audit repairs verified:** Separated `gbGdriveDeletePending` from `GdriveCancelFocusTimer()`; added effective `giGdriveScheduledGen` generation check; added full multi-selection signature `GdriveGetSelectionSignature()` with fail-safe `-1` detection and post-dialog revalidation; honest Copy Link unchanged-URL messaging + plain-text-only clipboard note; added `GfjRestorePortableDriveMapping()` in `GfjRvShared.jss`; removed hardcoded version in `Run-LiveSmokeTests.ps1` (derived from `.iss`) and added multi-line Gmail body-reading verification (`Enter -> Down -> Down -> Up`) + 4-case negative control.
- **Full `Test-Standalone.ps1` (incl. Launcher Win32 ListBox keyboard checks):** **PASS** (exit `0`) on JAWS 2026 & 2027 (185 commands across 5 apps, 0 unresolved calls, exact rollback).
- **Live JAWS 2027 Chrome verification (`1.5.0-dev.3`):**
  - **Gmail:** **24/24 PASS** (`RELEASE GATE: PASSED`, verified distinct body lines across `Down/Down/Up`, `0` stalls).
  - **Google Drive (`DRIVE_TEST_MATRIX.csv`, 33 cases):** **30 Passed, 1 Partially verified** (`DRV-27` single-tap Bug Reporter live-verified; human `<400ms` double-tap pending), **2 Not tested** (`DRV-07B` human double-tap `Alt+0`, `DRV-17` multi-select after sync), **0 Failed**. Verified PDF & Text preview auto-VPC + `Escape` exact row return, `Ctrl+Shift+D` Download (file on disk), `Ctrl+Shift+L` Copy Link URL, `F2` Rename, `Ctrl+Shift+N` New Folder, `Alt+Shift+U` & `Alt+Shift+F` Upload dialogs, `Ctrl+X`/`Ctrl+V`, `Delete` focus recovery, `Alt+5` Trash item-named confirmation, `Ctrl+Alt+Shift+G` Launcher, and cross-tab async timer cancellation.
  - **Calendar & Contacts:** **10/10 PASS** each on `1.5.0-dev.1` (zero Calendar/Contacts source changes since; compiled & 5/5 parity-verified on `1.5.0-dev.3`).
  - **Google Chat:** Offline compile + 37-command drift checks **PASS** on `1.5.0-dev.3`; signed-in live Chat tab unavailable in current browser profile (prior `1.4.0` live acceptance: 16/20 Pass).

## Remaining Optional / Unavailable Checks (Non-Blocking for Dev Snapshot)

- Signed-in live `1.5.0` Chat smoke pass; human double-tap `Alt+0` (`DRV-07B`) & `Ctrl+Alt+Shift+D` (`DRV-27`); synced multi-select `DRV-17`; Inno Setup 7 runtime compile (only Inno 6.7.3 installed); JAWS 2026 live runtime, Edge live runtime, JAWS 2024–2025, physical laptop runtime, tactile Braille, and prior 7 untested cases (`KEY-033/069`, `CONT-11`, `CHAT-11/13/14/15`).

## Next Action

Await Cory's explicit choice among the 3 push/release options (local checkpoint on `dev`, nothing pushed/tagged/published).
