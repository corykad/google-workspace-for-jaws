# Google Workspace for JAWS 1.4.5 — Release Notes

**Release Date:** December 30, 2026

## What's Fixed in 1.4.5

- **Fixed "What's New" Guide Not Opening After Selecting Option 1:** Switched `GfjShowWhatsNewBugReportGuide()` from a synchronous `GfjShowHtmlHelp()` call (which was swallowed during JAWS modal dialog teardown) to the deferred `GfjOpenPendingHtmlHelp` timer so the semantic HTML guide opens reliably right after the dialog closes.
- **Fixed Automatic JAWS Restart After Updating:**
  - The Zero-EXE Portable script-only updater (`GfjGlobalPortableUpdate`) now automatically restarts JAWS via `RestartWithoutDump` once updated scripts are copied.
  - `Setup.exe` auto-updates (`/GFJAUTOUPDATE`) now fall back to launching `jfw.exe /Restart` if the COM `RestartWithoutDump` call returns false.

*(Includes all 1.4.4 features: Privacy-Safe Bug Reporting & Flight Recorder via `Ctrl+Alt+Shift+D` / `Ctrl+Alt+Shift+G` and the Zero-EXE Portable Script-Only Auto-Updater for locked-down work PCs.)*

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.5-Setup.exe` (`2,368,415` bytes): `AE08281BD9B6BC6496D1CCB7CAF8F8500B852FAAF0AD7B1D7AD02B3C3199F7D1`
- `GoogleWorkspaceForJAWS-1.4.5-Portable.zip` (`833,316` bytes): `514EDD404DC6F2BBBD0527A7BCAE9F87AB288E65623FB357656E21D713C63A21`
