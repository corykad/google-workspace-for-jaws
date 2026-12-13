# Current handoff

## Final Release Candidate 1.1.39 — Production Acceptance Complete (Dec 13, 2026)

**Google Workspace for JAWS 1.1.39 (Release Candidate)** is feature-frozen, synchronized across Gmail, Google Calendar, Launcher, Installer, and Docs, offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` 6/6 groups PASS), installed into JAWS 2027 `enu`, and packaged as both Setup and Portable builds. Strict script-only ordinary production deployment is preserved (no companion executables, WebView2, browser extensions, Leasey, or mandatory PowerShell).

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (restart JAWS 2027 cleanly if not yet restarted since install):
  - `Gmail.jsb`: `324,036` bytes, SHA256 `C4BB2003E981CD9A7E5D1DE231176B9826FCAFBA397A279637F56CCE7FD983BC`
  - `calendar.google.com.jsb`: `90,800` bytes, SHA256 `8AD37A2D1CCB43140E394F8E7F2C67B8E330ED9B712DADB1EF93780FEBED3228`
  - `myExtensions.jsb`: `14,280` bytes, SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`
- **Packaged 1.1.39 RC artifacts (`jaws-only/dist/`)**:
  - `GoogleWorkspaceForJAWS-1.1.39-Setup.exe`: `2,187,690` bytes, SHA256 `260086DD9C98BDF15172F65B2A8F3E227EAFCA1BAECC3ECA66E2902DB42FE6DD`
  - `GoogleWorkspaceForJAWS-1.1.39-Portable.zip`: `457,895` bytes, SHA256 `CA7CE74114452AAC8E501F6C8B4A0069A97CAF72105E0A8FD7C1CC48ACFA1767` (includes prebuilt JAWS 2026 & 2027 binaries)
- **Test Matrix (`TEST_MATRIX.csv`)**: **239 cases — 188 Pass, 1 Fail (`SRCH-03`), 50 Not tested** (remaining 50 are Laptop-layout duplicates, `SRCH-11` network-failure simulation, and physical-hardware checks). Preserve untracked root `Test-Standalone.ps1`.

### Live Verification Summary (JAWS 2027 `enu` + Chrome)

- **Gmail Sending (`SEND-01`–`SEND-09` + `SEND-10` ALL PASS):** `GfjUiaDraftContainer` JSL `!= Null()` bug fixed (`Alt+5` `+144 ms`), `Control+Enter=GfjSend` added to `[Virtual Keys]`/`[Laptop Keys]`, positive Gmail send-status verification preserved, single `"Message sent."` announcement and exact focus restoration verified across Reply from reader, Reply to older message (all 3 confirm modes), Reply from list, New compose from list/search/reader, Reply All, Forward, Send from Drafts, and empty-recipient failed send.
- **Gmail Search (`SRCH-01`, `02`, `04`–`10`, `12`–`20` PASS; `SRCH-03` Fail documented):** `Ctrl+E` (`+129–138 ms`, stray `/` fixed), `Alt+Shift+O` Advanced search (`+492 ms`, `Escape` cancels cleanly), `Alt+Shift+E` native Sort options (`+255 ms`, Gmail persists `Most recent` across Inbox navigation and subsequent searches; recommends formally adopting one-time `Alt+Shift+E` + persistence + reminder announcement in place of `SRCH-03` automatic silent radio click), `after:2026/12/10 has:attachment` date/attachment operators, 50-row search paging (`Down` `+128 ms`, `Alt+Shift+S` status), `Escape` return to exact originating Inbox row (`+252 ms`), `SEARCH-02` (`Enter` on `RICH29` `+326 ms`), `SEARCH-03` search-thread chooser with ~72-char preview snippets, cross-tab/cross-account isolation (`SRCH-12`), and INI privacy verified (zero email prose or search queries in `GmailForJAWS.ini`).
- **Outlook-Style Google Calendar & Workspace Launcher:** Streamlined `Tab`/`Shift+Tab` editor (`125–133 ms/Tab`, All-Day time skip, `Alt+Shift+T` full-order toggle, `Alt+0`/`Alt+Shift+O` Advanced Options), `Alt+1`–`Alt+9` direct field jumps, smart `Escape`, positive-evidence `Ctrl+S`, native restricted `Enter` Event Details (`+341 ms`), cached `Down`/`Up` (`127–128 ms`), all 5 views (`Alt+1`–`Alt+5`), `Ctrl+Left`/`Right`, `Alt+Home`, `Alt+Shift+D`/`N`/`J`/`R`/`Y`/`C`/`E`/`L`, and `GoogleWorkspaceLauncher.ps1 -Calendar`/`-Mail` existing-tab switching live-verified.

### Physical Tests Required from User Before Public Release

1. Restart JAWS 2027 and confirm `Gmail standalone 1.1.39` and `Google Calendar standalone 1.1.39` via `JAWSKey+Q` / `Ctrl+Shift+F12`.
2. Physical keyboard feel on Improved Native Gmail Reader, `Alt+Shift+T` search-thread snippets, `Alt+Shift+E` Most recent sort, and Outlook-style Calendar editor (`Ctrl+N`, `Tab`/`Shift+Tab`, `Alt+1..9`, `Escape`, `Ctrl+S`, `Enter`).
3. Physical `Alt+Shift+A` native file-picker attachment flow and real attachment download/open (`gfj-attach-test.txt`).
4. Braille display output and cursor routing.
5. Laptop keyboard layout spot check, live JAWS 2026 runtime check, Microsoft Edge check, and final public-release approval.
