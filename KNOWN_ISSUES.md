# Known issues
- Version 2 native body reading and confirmed reply return passed READ-07 on JAWS 2027. Aggregate READ-06 and direct browser-address search route focus mismatch remain open. See BUG_TRACKER.md. Physical Help viewer Escape was inconclusive through the bridge, while COM dismissal returned to the reader. Initial Launcher M hotkey check failed while Ctrl was later observed held. A final clean suite run is required before packaging.
- No known functional regressions in **Gmail for JAWS 1.0.0**, **Google Calendar for JAWS 1.0.0**, or the **Google Workspace Launcher** on JAWS 2027 + Chrome (live-verified) or native compilation on JAWS 2026 + 2027.
- **JAWS 2024 & 2025 runtime verification:** JAWS 2024 and 2025 are not installed on the build machine, so support relies on JAWS 2026's 2024–2026 vendor `Gmail.jss` layout plus automatic `default.jsd` shims (`GetFSXMLDomDocUnrestricted` -> `GetFSXMLDomDoc`, `GetObjectIA2Attribute` fallback) and awaits live testing on a JAWS 2024/2025 machine.
- **Manual verification items for user:**
  1. Interactive walkthrough of `jaws-only/dist/GoogleWorkspaceForJAWS-1.0.0-Setup.exe` with JAWS (component checkboxes, JAWS version checkboxes, Desktop `Ctrl+Alt+G` shortcut option, finish page).
  2. Live JAWS speech check of the `Ctrl+Alt+G` Desktop shortcut and Google Workspace Launcher window (`M` for Gmail, `C` for Calendar, `Up`/`Down`+`Enter`, `Escape`). Note: Windows Explorer indexes new `.lnk` global hotkeys reliably on the Desktop (or after Explorer restart / sign-in).
  3. Recurring Google Calendar event deletion (`Delete` on a recurring event -> confirm `"Delete recurring event"` dialog stays open) and `Alt+Shift+J` on a live Google Meet event.
- **Testing infrastructure (`JawsLiveTestMcp`):** Kept untouched as requested; `Invoke-GetInboxRows` in `JawsBridge.ps1` still has a PowerShell 5.1 UIA typing error (`Argument types do not match`).
- Private XML dumps and speech logs under `jaws-only/logs/` are gitignored; the full Gmail audit (`Run-Audit.cmd`) temporarily modifies mail state (with Undo verification).

Release blocker SEND-01 tracks incorrect post-send reply focus. See BUG_TRACKER.md. Current runtime identity and test account availability must be established before a successful-send verdict.
## Gmail search acceptance in 1.1.39

Gmail presents conversation results and can expose a focused message without identifying each exact match accessibly. When the standalone reader cannot identify a specific focused message in a multi-message result, Alt+Shift+T opens the conversation message chooser. Check the sender, date and body before replying or forwarding. Gmail's visible count can be exposed only as a named paging control, so the status shortcut reports the position and count on the loaded page. The active sort and exact folder return still require live acceptance. See [SEARCH-01](BUG_TRACKER.md) and [TEST_MATRIX.csv](TEST_MATRIX.csv).
