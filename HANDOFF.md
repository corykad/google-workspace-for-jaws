# Current handoff

## 1.1.39 Gmail search acceptance in progress (Dec 13, 2026)

- The 1.1.38 RC remains the last packaged build. The current source and versioned release inputs are 1.1.39. Gmail 1.1.39 is installed in JAWS 2027 English, with Calendar and Launcher still on their 1.1.38 installed builds. The Gmail candidate currently on disk has SHA256 `89C61C5796418642E7A6B40B55A574615F1975CFBEDA9C209B9518AA436C48A9`. The previous installer receipt and rollback files remain available.
- With baseline JAWS 2027 and Chrome on `WinSta0\Default`, the OS-level diagnostic spoke Gmail and Calendar 1.1.38. Gmail accepted the controlled RICH29 query, focused the first result and moved on Down. The native Showing most relevant button exposed two radio choices. Selecting Most recent returned focus to the RICH29 result. The advanced form opened on From, and native Tab reached To, Subject, Has the words, Doesn't have, Size and Date fields. Escape returned to Search mail. A visual check showed a native range of 1–2 of 2, while the accessibility tree named the count control Show more messages. Screen reader layout and physical hardware are pending.
- The first Gmail 1.1.39 build announced its version and a replacement AUD26 query focused the expected result. The first sort shortcut opened the menu but left focus on the menu container. Source now uses verified native keyboard focus before Enter; result focus can also start the preference check when Gmail handles the submission itself. This revision is installed, compiled, and awaiting live verification. The source also guards against using the last expanded message as a search match, adds native advanced search and page-local status, and verifies the original folder path before restoring a row.
- Cleanly restarted JAWS without `ReloadAllConfigs`; the new process appeared but the bridge returned only Chrome's top-level Window and captured no diagnostic speech. The user has been asked to restart JAWS 2027 from the desktop. The latest installed hash is verified. The loaded revision after restart is unverified. Resume by activating the Gmail test tab, checking `Ctrl+Shift+F12` for the new `search` diagnostic field and confirming real row focus and speech before sending further keys. No test email or invitation was sent in this session.
- Current matrix has **235 cases, 139 Pass, 0 Fail, 96 Not tested**. The two new passes cover observed quick submission and baseline native sort discovery. The full 1.1.39 offline suite passed all six groups with JAWS 2026 and 2027. The 2024 build check could not run because the native compiler is absent; 2025 also lacks a local compiler. The 1.1.38 package hashes match the values below.
- Next perform `SRCH-03` and `SRCH-04` with current native order confirmed before and after the key, and use the search diagnostic if activation fails. Then follow `SRCH-05` through `SRCH-16`, including the self-addressed corpus in `REGRESSION_TESTS.md`, baseline suspension comparison, matching-message identity, exact row restoration, pagination and performance. Continue the remaining send, Calendar, compatibility and installation gates in `RELEASE_CHECKLIST.md` after those cases. Keep 1.1.39 packaging pending live acceptance.

## Release Candidate 1.1.38 Baseline (Codex Transition Ready)

**Google Workspace for JAWS 1.1.38 (Release Candidate)** is built, installed into JAWS 2027 `enu`, offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` 6/6 groups PASS), and packaged as Setup + Portable builds. Strict script-only ordinary production deployment remains permanent. See **`CODEX_HANDOFF.md`** for full operational resume instructions, JAWS MCP usage, freeze avoidance, and Gmail Search reconnaissance.

### Build Identity, Git & Runtime State (Dec 13, 2026)

- **Git checkpoint:** `b4fee31` (plus Codex handoff docs commit). Untracked root `Test-Standalone.ps1` preserved.
- **Historical runtime:** The 1.1.38 session became unresponsive after repeated hot `ReloadAllConfigs` calls and subsequently responded long enough to verify baseline diagnostics. See the current runtime state above.
- **Baseline JAWS 2027 `enu` binaries**:
  - `Gmail.jsb`: `308,292` bytes, SHA256 `3EBFB1D2B7CD580A63EC3449F98A50595E14BE666C4A2BD553DA540CC364A8EF`
  - `calendar.google.com.jsb`: `90,800` bytes, SHA256 `3F0832AA9EC05C10C135F1066D32FC8D70457589ABEEC44F9EC62E15D32955DE`
  - `myExtensions.jsb`: `14,280` bytes, SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`
- **Built 1.1.38 RC packages (`jaws-only/dist/`)**:
  - `GoogleWorkspaceForJAWS-1.1.38-Setup.exe`: `2,184,733` bytes, SHA256 `5E709ED2B9E19C9EA86F46615AA8EE7438FF27F7D782B077275D2B6DA45128BF`
  - `GoogleWorkspaceForJAWS-1.1.38-Portable.zip`: `441,739` bytes, SHA256 `FCC0F9D070FA029FAB1267E1C11AF40D6663CEC73170E548D0AB60A9062CF889`
- **Test Matrix (`TEST_MATRIX.csv`)**: **219 cases — 137 Pass, 0 Fail, 82 Not tested**.

### Verified 1.1.38 Highlights (JAWS 2027 `enu` + Chrome)

- **Outlook-style Google Calendar (`jaws-only/calendar/`)**: Streamlined `Tab`/`Shift+Tab` editor order (`125–133 ms/Tab`, All-Day time skip, empty `Guests` fix, `Alt+Shift+T` full-order toggle, `Alt+0`/`Alt+Shift+O` Advanced Options chooser with 11 live controls), `Alt+8` End Date & `Alt+9` All Day, smart `Escape` (immediate close if unchanged; `Keep / Save / Discard` if modified), positive-evidence `Ctrl+S` save (`+460 ms`, focuses saved event), fast native restricted `Enter` Event Details (`+341 ms`, zero modal chatter), and live-ID-validated cached `Down`/`Up` navigation (`127–128 ms`, 2.5× faster).
- **Gmail (`jaws-only/`)**: Improved Native Gmail Reader primary default (`UseResultsViewer=0`, ~396 ms mean open, 0 ms cached headers, opaque `[NativeOrigin]` hash, `SEND-02` verified across all 3 confirmation modes) + optional Results Viewer (`Alt+Shift+R`), fixed `GfjUiaDraftContainer` for `Alt+4`/`Alt+5` from bottom compose toolbar, `SEND-09` failed-send protection, and live OS-key verified Inbox `Down`/`Up` (`126–130 ms`), `Home`/`End`, `PageUp`/`PageDown`, `Ctrl+Space`, `Alt+Shift+S`, `Alt+2`, `Right`, and Compose `Ctrl+N`/`Tab`/`Alt+1`–`Alt+5`.

### Remaining baseline release gates

1. Live matrix cases `SEND-01`, `SEND-03`–`SEND-08` and approved attachment download/open (`gfj-attach-test.txt`).
2. Physical keyboard feel on Calendar editor and Gmail Native Reader, `Alt+Shift+A` native file picker, Braille output/routing, live JAWS 2026 runtime, Microsoft Edge, and the user's public-release decision.
