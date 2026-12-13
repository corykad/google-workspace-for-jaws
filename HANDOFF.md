# Current handoff

## Release Candidate 1.1.38 Baseline (Codex Transition Ready)

**Google Workspace for JAWS 1.1.38 (Release Candidate)** is built, installed into JAWS 2027 `enu`, offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` 6/6 groups PASS), and packaged as Setup + Portable builds. Strict script-only ordinary production deployment remains permanent. See **`CODEX_HANDOFF.md`** for full operational resume instructions, JAWS MCP usage, freeze avoidance, and Gmail Search reconnaissance.

### Build Identity, Git & Runtime State (Dec 13, 2026)

- **Git checkpoint:** `b4fee31` (plus Codex handoff docs commit). Untracked root `Test-Standalone.ps1` preserved.
- **Runtime state:** `jfw.exe` (PID `26504`) is currently `Responding = False` after repeated hot `ReloadAllConfigs` COM calls; **restart JAWS 2027** to load `1.1.38` cleanly (`JAWSKey+Q` / `Ctrl+Shift+F12`).
- **Installed JAWS 2027 `enu` binaries**:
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

### Remaining Defects, Blockers & Exact Next Actions

1. **Restart JAWS 2027** (required before any live MCP tests; avoid repeated hot `ReloadAllConfigs`).
2. **`SEARCH-01` (Open — reconnaissance complete in `CODEX_HANDOFF.md`)**: Gmail search currently delegates to native `/` with no `Most relevant` vs `Most recent` sort handling or advanced search-filter shortcuts. Next: inspect live Search Results UIA/DOM controls for `Most recent`, implement accessible sort control, and verify live.
3. **Remaining live matrix cases**: `SEND-01`, `SEND-03`–`SEND-08` on `1.1.38`, plus real attachment download/open (`gfj-attach-test.txt`).
4. **Physical hardware / user checks (pending user session)**: Physical keyboard feel on Calendar editor & Gmail Native Reader, `Alt+Shift+A` native file picker, Braille display output/routing, live JAWS 2026 runtime, Microsoft Edge, and final public-release decision.
