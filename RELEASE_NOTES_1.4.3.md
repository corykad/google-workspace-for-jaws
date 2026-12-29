# Google Workspace for JAWS 1.4.3 — Release Notes

**Release Date:** December 28, 2026

## What's Fixed in 1.4.3

- **Instant, Stable Left-Arrow Labels Sidebar Navigation (`GfjMoveList`):**
  - Added a zero-XML instant passthrough in `GfjMoveList()` for non-row sidebar controls (links, tree items, buttons) so arrowing `Up`/`Down` in Gmail's left Labels/Navigation sidebar after pressing `LeftArrow` no longer dumps the full DOM on every key press.
  - Added a `NavigationRegion` / `Tree` / `TreeItem` / `ComplementaryRegion` ancestor guard so unnamed group wrappers inside the Labels sidebar never trigger dropped-focus recovery back into the message list.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.3-Setup.exe` (`2,360,412` bytes): `9AE966AA452715A4AC79DEF4F97377C2937BDCC02B94254790FE7090E59AA582`
- `GoogleWorkspaceForJAWS-1.4.3-Portable.zip` (`806,709` bytes): `8EEF694567309A929B0BFC933432F815586B2A70D3DB29976D6C80BC10790C55`
