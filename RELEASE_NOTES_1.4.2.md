# Google Workspace for JAWS 1.4.2 — Release Notes

**Release Date:** December 28, 2026

## What's Fixed in 1.4.2

- **Gmail Empty-Folder Post-Send Recovery (`gfjResumeList`):** Sending or deleting the last draft/message in a folder (such as `#drafts`) no longer polls for 5 seconds and announces `"JAWS could not restore the original conversation row."`; it now detects an empty folder cleanly and announces `"No messages in this folder."`.
- **Chrome Profile Switcher (`Ctrl+Shift+M`) During Gmail Compose:** Added `GfjChromeProfileSwitcher` (`Control+Shift+M`) to invoke Chrome's native `AvatarToolbarButton` via UIA even while composing an email in Gmail (bypassing Gmail's `Ctrl+Shift+M` interception), with automatic native key passthrough in Edge or outside Gmail.
- **Chrome Toolbar Shortcut (`Alt+Shift+T`) During Compose:** `GfjThreadChooser` now passes `Alt+Shift+T` through to Chrome when inside Compose/edit fields instead of swallowing it silently.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.2-Setup.exe` (`2,360,305` bytes): `31EE1243659DD756C980B3EB31F04324367F47AEA8E56E7482E599EFD153252D`
- `GoogleWorkspaceForJAWS-1.4.2-Portable.zip` (`806,223` bytes): `C00296F48DBDC30A96F1ACFB52BE5B4B477D16F155D48C5445BA4352711FBA41`
