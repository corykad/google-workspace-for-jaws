# Google Workspace for JAWS 1.4.6 — Release Notes

**Release Date:** December 30, 2026

## What's Fixed in 1.4.6

- **Fixed "Send Bug Report to Developer" Silently Doing Nothing on Portable / Leasey / Standalone Installs:** Inlined `GfjSendBugReportDialog()` and `GfjPortableScriptUpdate()` directly into all four domain apps (`Gmail`, `Calendar`, `Contacts`, `Chat`) via `GfjBugReport.jss`, removing the cross-file `PerformScriptByName` dependency on `myExtensions.jsb`. Pressing **`Ctrl+Alt+Shift+D`** -> **`8. Send Bug Report to Developer`** (and **`Alt+Shift+F1`** -> Check for Updates -> **Portable script-only update**) now works 100% self-contained on every computer regardless of whether the optional Global Launcher is installed.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.6-Setup.exe` (`2,368,886` bytes): `A68EDE67C6E9455421515F7A20521067028DB71F4F4A8610B09BE48BDE5DBA0D`
- `GoogleWorkspaceForJAWS-1.4.6-Portable.zip` (`886,329` bytes): `59BED43DD352A414B69962418618091B9AB06E0A3E7F0374A3938990ECBE7F27`
