# Google Workspace for JAWS 1.4.1 — Release Notes

**Release Date:** December 28, 2026  
**Upgrade Note:** Recommended maintenance release over `1.4.0` (including earlier `1.4.0` test builds) so all machines cleanly detect and install the latest fixes via Check for Updates.

---

## What's Fixed in 1.4.1

- **Gmail Reader Thread-Exit / Boundary-Verify Freeze Fix (`GfjFindLineInRestrictedBuffer`):** Replaced the synchronous 400-line top-down scan with an outward search from `preferredRow` (`±1..25`), an early exit on exact match, a `150`-line fallback cap, and a hard **250 ms `GetTickCount()` budget** so buffer recovery cannot hang JAWS during thread/DOM transitions.
- **Inno Setup 7 & Build Pipeline Improvements (PR #1, co-authored with Zuhair Mahmoud):** Added Inno Setup 7 detection alongside Inno Setup 6 in `Build-Installer.ps1`, replaced deprecated `FileCopy` calls with `CopyFile` in `GoogleWorkspaceForJAWS.iss`, and added a `-WhatIf`-safe `Cleanup-Artifacts.ps1` scoped to `jaws-only/build`, `jaws-only/dist`, and `jaws-only/installer/Prebuilt`.
- **Version Synchronization (`1.4.1`):** Bumped all four apps (Gmail, Calendar, Contacts, Chat), Global Launcher, installer, updater, documentation, and `JAWSKey+Q` / `Ctrl+Shift+F12` version announcements to `1.4.1`.

*(Includes everything from `1.4.0`: standalone Google Chat & Spaces, 4-app native JAWS-style Help, Alt-Tab / Electron freeze mitigation, fast Gmail deletion, verified Subject-field `Ctrl+Enter` send, and Contacts duplicate-name identity & Merge & Fix verification.)*

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.1-Setup.exe` (`2,359,934` bytes): `D0DE44BE6FFDCC6130DCD2E958615859F4F1231F04717FBF4E07EAB18B62BAD9`
- `GoogleWorkspaceForJAWS-1.4.1-Portable.zip` (`804,971` bytes): `7646038E657ABE4A256423B93FAED32D7F79FC42BCB132AF95B4D1A3C0C756BB`
