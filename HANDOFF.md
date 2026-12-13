# Current handoff

## Release Candidate 1.1.38 Checkpoint

**Google Workspace for JAWS 1.1.38 (Release Candidate)** is built, installed into JAWS 2027 `enu`, offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` 6/6 groups PASS), and packaged as both Setup and Portable builds. Strict script-only ordinary production deployment remains permanent (no companion executables, WebView2, browser extensions, Leasey, or mandatory PowerShell).

### Build Identity & SHA256 Checksums (Dec 13, 2026)

- **JAWS 2027 `enu` installed scripts** (restart JAWS 2027 to load 1.1.38 cleanly — `jfw.exe` wedged during repeated hot `ReloadAllConfigs` COM calls):
  - `Gmail.jsb`: `308,292` bytes, SHA256 `3EBFB1D2B7CD580A63EC3449F98A50595E14BE666C4A2BD553DA540CC364A8EF`
  - `calendar.google.com.jsb`: `90,800` bytes, SHA256 `3F0832AA9EC05C10C135F1066D32FC8D70457589ABEEC44F9EC62E15D32955DE`
- **Release Candidate packages**:
  - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.38-Setup.exe`: `2,184,733` bytes, SHA256 `5E709ED2B9E19C9EA86F46615AA8EE7438FF27F7D782B077275D2B6DA45128BF`
  - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.38-Portable.zip`: `441,739` bytes, SHA256 `FCC0F9D070FA029FAB1267E1C11AF40D6663CEC73170E548D0AB60A9062CF889` (includes prebuilt JAWS 2026 & 2027 binaries)

### What Changed & Live Verification (JAWS 2027 `enu` + Chrome)

1. **Outlook-style Google Calendar Appointment Editor & Navigation (`calendar/GcalCore.jss`, `calendar/GcalActions.jss`, `calendar/calendar.google.com.jkm`)**:
   - **Streamlined `Tab` / `Shift+Tab`** (bound to built-in `Tab`/`ShiftTab` so Chrome UI never emits unknown script calls): `Title -> Start date -> Start time -> End date -> End time -> All day -> Location -> Guests -> Description -> Save -> Title` (`+125–133 ms/Tab` live). Automatically skips Start/End time when `All day` is checked (`+126–128 ms`), ignores Google Calendar's auto-expanded blank `Guests` combobox unless typed/highlighted, and passes native `Tab` through on active menus, popups, dialogs, or advanced controls (zero keyboard traps).
   - **Advanced Options & Tab Bypass**: `Alt+Shift+T` toggles Streamlined Outlook vs Full Google Calendar Tab order; `Alt+0` / `Alt+Shift+O` opens `"Advanced appointment options"` (`11` live controls: Recurrence, Time zone, Google Meet, Calendar, Event color, Notifications, Add notification, Availability, Visibility, Attachments, Guest permissions, Find a time; `+114 ms`).
   - **Direct Field Shortcuts**: Preserved `Alt+1`–`Alt+7` and added `Alt+8` (End date, `+130 ms`) and `Alt+9` (All day, `+124 ms`).
   - **Smart `Escape`**: Closes immediately with zero confirmation dialog when untouched (`Event editor closed.` -> exact originating event); prompts `Keep editing / Save event / Discard event` only when modified (`+114 ms`), suppressing duplicate discard confirmations.
   - **Positive-Evidence `Ctrl+S` / `Ctrl+Enter`**: Requires editor close + calendar active/live confirmation before speaking `Event saved.`, handles guest-invitation (`Send`/`Don't send`), recurring-edit, and error alerts without false success, and focuses the saved event on return (`+460 ms` live on disposable `GFJ-CAL-TEST-20261213`, then deleted cleanly).
   - **Fast Native Event Details (`Enter=Enter`)**: Fixed missing `Enter=Enter` keymap binding and silenced trailing modal chatter (`+341 ms` live, `Down` reads next line natively, `Escape` restores originating event in `+428 ms`).
   - **Responsiveness**: Live-ID-validated event-chip & editor-slot caches cut Schedule `Down`/`Up` from `313 ms` to **`127–128 ms` (2.5× faster)** and `Ctrl+N` to `263–392 ms` with crisp single speech (`New event. Title edit.`).
2. **Gmail Responsiveness & Compose Hardening (`GmailActions.jss`)**:
   - Preserved Improved Native Gmail Reader primary default (`UseResultsViewer=0`, ~396 ms mean open, 0 ms cached headers, opaque `[NativeOrigin]` dual-hash with zero readable email prose in INI, `SEND-02` verified across all 3 confirmation modes) and optional Results Viewer fallback (`Alt+Shift+R`).
   - Fixed `GfjUiaDraftContainer()` and `GfjFindUiaDraftFieldByType()` so `Alt+4` (Subject) and `Alt+5` (Message Body) work reliably from the bottom compose toolbar (`Send (Ctrl-Enter)`) and when scrolled offscreen.
   - Live OS-key verified: Inbox `Down`/`Up` (`126–130 ms`), `Home`/`End` (`394–478 ms`), `PageUp`/`PageDown` (`414–424 ms`), `Ctrl+Space` selection, `Alt+Shift+S` status, `Alt+2` folders, `Right` thread chooser, Compose `Ctrl+N` (`+277 ms`) + `Tab` × 3 (`124–136 ms`) + `Alt+1`–`Alt+5`, and `SEND-09` empty-recipient failed-send protection (zero false `Message sent.`).
3. **Test Matrix (`TEST_MATRIX.csv`)**: **219 cases — 137 Pass, 0 Fail, 82 Not tested** (up from 64 Pass). Preserve untracked root `Test-Standalone.ps1`.

### Remaining Items Requiring User Hardware / Session

1. **Restart JAWS 2027** to load `1.1.38` cleanly (`JAWSKey+Q` / `Ctrl+Shift+F12` in Gmail and Calendar).
2. **Physical keyboard / Braille / JAWS 2026 / Edge checks**:
   - Physical feel of Calendar Outlook editor (`Ctrl+N`, `Tab`/`Shift+Tab`, `Alt+1..9`, `Alt+Shift+O`, `Alt+Shift+T`, `Escape`, `Ctrl+S`, `Enter`) and Gmail Improved Native Reader (`Enter`, `Up`/`Down`, `Alt+1..5`, `Ctrl+R` + send, `Escape`).
   - Physical `Alt+Shift+A` (`GfjAttachFiles`) native file-picker verification and real attachment download/open.
   - Braille display output/cursor routing, live JAWS 2026 runtime, and Microsoft Edge browser check.
   - Final public-release approval before any external distribution.
