# Current handoff

## Release Candidate 1.1.39 Checkpoint (Dec 13, 2026)

**Google Workspace for JAWS 1.1.39 (Release Candidate)** is synchronized across Gmail, Google Calendar, Launcher, Installer, and Docs, offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` 6/6 groups PASS), installed into JAWS 2027 `enu` (`Gmail` + `Calendar`), and packaged as both Setup and Portable builds. Strict script-only ordinary production deployment remains permanent.

### Build Identity & SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (restart JAWS 2027 cleanly to load the latest compiled `1.1.39` Gmail + Calendar scripts; avoid repeated hot `ReloadAllConfigs`):
  - `Gmail.jsb`: `324,036` bytes, SHA256 `C4BB2003E981CD9A7E5D1DE231176B9826FCAFBA397A279637F56CCE7FD983BC`
  - `calendar.google.com.jsb`: `90,800` bytes, SHA256 `8AD37A2D1CCB43140E394F8E7F2C67B8E330ED9B712DADB1EF93780FEBED3228`
  - `myExtensions.jsb`: `14,280` bytes, SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`
- **Packaged 1.1.39 RC artifacts (`jaws-only/dist/`)**:
  - `GoogleWorkspaceForJAWS-1.1.39-Setup.exe`: `2,187,690` bytes, SHA256 `260086DD9C98BDF15172F65B2A8F3E227EAFCA1BAECC3ECA66E2902DB42FE6DD`
  - `GoogleWorkspaceForJAWS-1.1.39-Portable.zip`: `457,895` bytes, SHA256 `CA7CE74114452AAC8E501F6C8B4A0069A97CAF72105E0A8FD7C1CC48ACFA1767` (includes prebuilt JAWS 2026 & 2027 binaries)
- **Test Matrix (`TEST_MATRIX.csv`)**: **239 cases — 155 Pass, 1 Fail (`SRCH-03`), 83 Not tested**. Preserve untracked root `Test-Standalone.ps1`.

### Resolved & Live-Verified in 1.1.39 (JAWS 2027 `enu` + Chrome)

1. **`SEND-10` & Complete Send Acceptance (`SEND-01`–`SEND-09` ALL PASS)**:
   - Fixed JSL `!= Null()` bug in `GfjUiaDraftContainer()` (`GmailActions.jss`) with proper JSL truthiness + `fallbackBodyContainer` for inline replies and tolerant `"message sent"` prefix matching in `GfjObserveSendStatus`.
   - Added `Control+Enter=GfjSend` to `[Virtual Keys]` and `[Laptop Keys]` in `GmailStandalone.jkm` (fixing `SEND-03` list-reply VPC edge case).
   - Live-verified: `Alt+5` jumps `To -> Message Body` in `+144 ms`; `SEND-01` (Reply from reader), `SEND-03` (Reply from list), `SEND-04` (New compose from list/search, `+1056 ms`), `SEND-05` (New compose from reader, `+1174 ms`), `SEND-06` (Reply All), `SEND-07` (Forward, `Alt+5` `+133 ms`), `SEND-08` (Send from Drafts, `Enter` `+140 ms`), and `SEND-09` (empty-recipient failed send -> Gmail Error dialog, zero false speech) all passed with a single `"Message sent."` announcement and exact focus restoration.
2. **`SEARCH-01` (`SRCH-04` PASS; `SRCH-03` documented limitation), `SEARCH-02` (RESOLVED), & `SEARCH-03` (ENHANCED)**:
   - **`SRCH-04` (Sort persistence):** Live-verified `Alt+Shift+E` -> `Down` -> `Enter` (`+255 ms`) switches to `Showing most recent.` (reordering `GFJQA713` so newest `2:52 PM` appears first), and Gmail **persists `Showing most recent`** automatically across Inbox navigation (`Ctrl+Shift+I`) and subsequent searches. `SRCH-03` (automatic silent radio invocation without user menu interaction) remains honestly recorded as `Fail`; whenever a search differs from saved preference, `1.1.39` announces `"Showing most relevant. Alt Shift E opens sort options."` with zero added search latency.
   - **`SEARCH-02`:** Live-verified `Enter` on `RICH29` search result opened cleanly in `+326 ms` with zero bridge timeout, prompted `"Gmail found a conversation. Use Alt Shift T to choose a message."`, read Message 1 cleanly, and restored `RICH29` on `Escape`.
   - **`SEARCH-03` / Matching-message discovery:** Enhanced `GfjShowThread` (`GmailStandalone.jss`) to append concise ~72-char body preview snippets (`GfjRvBodySnippet`) + native highlight check on search routes so users can identify the matching message in multi-message threads immediately in `Alt+Shift+T`.
   - Fixed `GfjSearch` (`Ctrl+E`) stray `/` after `search.SetFocus()`, and live-verified `SRCH-09` (`Escape` from Search Results returned in `+252 ms` to exact originating Inbox row even after 3 new emails arrived).
3. **Outlook-style Google Calendar & Improved Native Gmail Reader**: Preserved in full (`Tab`/`Shift+Tab` streamlined Calendar editor, `Alt+1`–`Alt+9`, `Alt+0`/`Alt+Shift+O` Advanced Options, smart `Escape`, positive-evidence `Ctrl+S`, native `Enter` Event Details, cached `Down`/`Up` `127–128 ms`, Gmail Native Reader `UseResultsViewer=0` default + `Alt+Shift+R` Results Viewer fallback, opaque `[NativeOrigin]` dual-hash).

### Remaining Items Requiring User Hardware / Session

1. Restart JAWS 2027 cleanly and verify `Gmail standalone 1.1.39` and `Google Calendar standalone 1.1.39` (`JAWSKey+Q` / `Ctrl+Shift+F12`).
2. Physical checks: keyboard feel on Calendar Outlook editor, Gmail Native Reader, and `Alt+Shift+T` search-thread snippets; `Alt+Shift+A` native file picker; real attachment download/open; Braille display output/routing; live JAWS 2026 runtime; Microsoft Edge; and final public-release approval.
