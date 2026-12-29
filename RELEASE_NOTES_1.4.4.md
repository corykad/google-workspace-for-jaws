# Google Workspace for JAWS 1.4.4 — Release Notes

**Release Date:** December 29, 2026

## What's Fixed in 1.4.4

- **Zero-XML `Escape` Return from Comma-Bearing & Starred/Important Conversations (`GfjRememberRowFast` / `GfjTryFastReturnRow`):**
  - Flight Recorder telemetry identified 500–1,280 ms full-Inbox XML DOM fallbacks (`GfjRunJob:2` / `EscapeReturnList`) when pressing `Escape` from emails whose Inbox row prefix included `Starred, ` or `Important, `, or whose sender/subject contained commas (shifting `StringSegment(..., ", ", 2)`).
  - `GfjRememberRowFast()` and `GfjRememberRow()` now capture the exact IA2 row ID (`giGfjOriginRowID`) and strip `starred`/`important` prefixes, while `GfjTryFastReturnRow()` matches by IA2 row ID, subject prefix, or Gmail's active `btb` cursor row on the originating list route with 0 ms / zero XML.
- **Zero-XML List Focus Recovery & Expanded Pure-List Route Guard (`GfjIsPureListRoute` / `GfjVerifyListFocus`):**
  - Eliminated 250–530 ms `VpcOffGuard` / `GfjVerifyListFocus` full-DOM stalls by teaching `GfjIsPureListRoute()` to recognize single-segment `#category/...`, `#label/...`, and `#search/...` list routes (while keeping multi-segment thread routes excluded).
  - Added `GfjTryUiaFocusActiveBtbRow()` to rescue dropped `RootWebArea`/unnamed-group list focus via direct UIA `DataGrid`/`btb` lookup before any `GetFSXMLDomDocUnrestricted()` fallback, and added a zero-XML cached IA2 ancestor check (`GfjInNavigationOrComplementaryAncestor()`) so left Labels/Navigation and right Complementary sidebars are never pulled back into the message list.
- **Calendar Application Settings & Packaging Hardening:**
  - Cleared residual `AppSettingsEnabled=0` in `calendar.google.com.JCF` (backed up to `%LOCALAPPDATA%\GmailForJAWS\Backups\CAL-JCF-20261229`), added bundled Inno Setup compiler discovery in `Build-Installer.ps1`, and widened cold-start Launcher Win32 ListBox test startup deadlines in `Test-Standalone.ps1`.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.4-Setup.exe` (`2,089,287` bytes): `9884FFBD9AE41F642F2056AC57DFFF797BC986A729E0113E260EDF48B36389EC`
- `GoogleWorkspaceForJAWS-1.4.4-Portable.zip` (`433,812` bytes): `CEF043F2220F4FC2EBF8DF531C95ACB64EAF7E5E4723C21B89B0A3F8150B0B9B`
