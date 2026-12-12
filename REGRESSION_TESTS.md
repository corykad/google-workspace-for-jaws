# Regression tests
See `jaws-only/LIVE_TESTING.md` for the shared live JAWS testing architecture, `WinSta0\Default` desktop preflight check, and separation between actual JAWS tests, offline `Test-Standalone.ps1` checks, and Chrome DevTools DOM inspection.

From `jaws-only`, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\Test-Standalone.ps1`. This covers keymap checks, audit-script safety assertions, XML fixtures, static JSL call-graph & prototype auditing against the oldest installed JAWS baseline (preventing dangling prototypes from hiding runtime `"unknown function call"` errors), `Script Enter ()` Chrome UI pass-through guards, 32-bit/64-bit installer JAWS detection, native JAWS `scompile.exe` compilation, isolated install/update, edit protection, exact rollback, and Launcher Win32/keyboard checks.

## Pre-release Chrome UI & Installer checks (before distributing a new `.exe`)
1. **Chrome Profile dialog (`Ctrl+Shift+M` and Toolbar Profile button while Gmail is active):** Confirm `Enter` activates a profile cleanly and `Escape` closes the popup without JAWS errors.
2. **Chrome Omnibox (`Ctrl+L`) and Toolbar (`Alt+Shift+T`) while Gmail or Calendar is active:** Confirm `Enter`, `Up`/`Down`, `Delete`, and `Escape` behave natively with zero `"unknown script call"` announcements.
3. **Live Inno Setup wizard smoke test:** Run `jaws-only\dist\GoogleWorkspaceForJAWS-1.0.0-Setup.exe /LOG=...`, confirm `64-bit install mode: Yes` and `Administrative install mode: No`, verify **Select JAWS Versions** lists installed JAWS versions (e.g. `JAWS 2027`, `JAWS 2026`), and cancel cleanly.

After updating and restarting JAWS:
1. Check `JAWS Key+Q` (or `Ctrl+Shift+F12` in Gmail) for `Gmail standalone 1.0.0`.
2. In Inbox, press `End`, then `Up` (non-`btb` to non-`btb` move): confirm the row speaks cleanly (not silent). Press `Enter` on that read row and confirm Gmail opens **that exact row** (not a stale top `btb` row), reads body line 1 with `restricted 1`, and returns to it on `Escape`.
3. Press `Alt+2` (`Folders`): confirm `More labels` expands automatically (`All Mail`, `Spam`, and `Trash` appear); press `Escape` and confirm focus returns to the original Inbox row (both on first expand and repeat).
4. In Inbox, select rows with `Shift+Down`, press `Down` to clear selection, then immediately (<1s) press `Up`: confirm the row speaks cleanly. Test `Ctrl+Down` and `Ctrl+Up` and confirm each row speaks once without raw snippet leakage.
5. In Inbox, test `Ctrl+Shift+A` (Archive), `Delete`, and `Ctrl+D`, pressing `Alt+Shift+U` (`Undo`) then `Home` after each: confirm `Home` lands with real row focus on Row 1 (not stuck on `RootWebArea`) and speaks once cleanly.
6. Open Drafts and press `Enter` on a draft: confirm it opens directly in Compose without a timeout error.
7. In a disposable Reply, Reply All, and Forward: press `Escape`, choose `Discard draft`, press `Enter`, and confirm `"Draft discarded."` speaks and focus returns cleanly to the message.
8. Press `Ctrl+N`, verify `Enter` inserts a newline in Message Body cleanly, test `Ctrl+Enter` → `Cancel`, then `Escape` → `Discard draft` or `Save draft` (`Enter`): confirm Compose closes cleanly, announces `"Draft discarded."` / `"Draft saved."`, and restores Inbox row focus automatically even when Chrome drops focus onto an empty `Group` or `RootWebArea`.
9. Press `Ctrl+Shift+V` (`Move to`) then `Escape`: confirm focus returns to the Inbox row, the temporary selection clears, and neither `"Selected"` nor `"None selected"` leaks.
10. Run `jaws-only\Run-Audit.cmd` (or `jaws_run_audit` via `jaws-live-test` MCP) hands-off for full end-to-end automated Gmail verification (review `jaws-only\logs\audit-latest.txt`).

## Google Calendar & Launcher manual verification
1. Open `https://calendar.google.com` in Chrome/Edge and verify `JAWS Key+Q` announces `Google Calendar standalone 1.0.0` (and `Ctrl+Shift+F12` reports `domain calendar.google.com`).
2. Test `Alt+1` (Day), `Alt+2` (Week), `Alt+3` (Month), `Alt+4` (4-Day), and `Alt+5` (Schedule), plus `PageDown`, `PageUp`, and `Ctrl+Shift+T` (Today).
3. Navigate events with `Down`, `Up`, `Home`, `End`, and `RightArrow`/`Alt+Shift+E` (Event Chooser); confirm single-spoken announcements and zero `"unknown script call"` when visiting Chrome's address bar (`Ctrl+L` → `F6`).
4. Press `Enter` on an event (verify summary + `Down` reads date/time + `Escape` returns to the event), `Ctrl+G` (Go to Date → `Escape`), `Ctrl+E` (Search → `Escape`), `Alt+Shift+C` (toggle a calendar hidden/shown and confirm focus returns to events), `Alt+Shift+R` (RSVP), and `Alt+Shift+J` (Join Meeting).
5. Using a throwaway event only: test `Ctrl+N` → `Escape` → `Discard event` (auto-confirms `"Discard unsaved changes?"`), `Ctrl+N` → `Ctrl+S`, `Ctrl+Shift+E` (Edit) → `Ctrl+S`, `Delete` → `Alt+Shift+U` Undo → `Ctrl+D` cleanup; optionally test `Delete` on a throwaway recurring event to verify `"Delete recurring event"` stays open.
6. Press `Ctrl+Alt+G` (from Desktop/Windows) to open `Google Workspace Launcher`: verify JAWS announces `"Google Workspace Launcher"`, `Up`/`Down` reads `"Gmail (Mail) - M"` and `"Google Calendar - C"`, `M` opens Gmail in your default browser, `C` opens Google Calendar, and `Escape` cancels cleanly.

Release baseline: run `powershell -NoProfile -ExecutionPolicy Bypass -File jaws-only/Test-Standalone.ps1` from the root. Use the canonical test under jaws-only. Run `powershell -NoProfile -File tests/Test-PostSendObservation.ps1 -SelfTest` separately. See TEST_RESULTS.md for evidence and MUTATION_RESULTS.md for the currently surviving send mutation.
## Live reader without sending

Run `./tests/Test-ReaderClipboardFragment.ps1 -SelfTest` to exercise strict UTF-8 CF_HTML byte offsets and exact comparison with independently observed body text. The fixture includes Unicode and rejects missing leading and trailing text, a different body and a shifted byte endpoint. It does not establish a whole-message selection or sanitize HTML. Compare the returned rich fragment independently before evaluating a complete acquisition.

Use the isolated reader gate before a SEND-02 repair. Open the approved older message with the three fixture lines ALPHA FIRST, BRAVO MIDDLE and CHARLIE LAST. Establish BRAVO MIDDLE and use only physical Down, Up, Up, Down until speech collection. Repeat with idle time, application return, restriction reapplication and explicit refresh as separate trials. Start each trial at the same line and native message. Record the actual line and Windows focus separately from the JAWS profile diagnostic.

Run `powershell -NoProfile -File tests/Test-ReaderObservation.ps1 -ObservationPath <private-json>`. Include scenario, before, beforeProfile, afterOriginal, speech, finalLine and afterProfile. For scenario app also include switched. Capture before as the observed starting line and afterOriginal as a boolean based on the fixture body and native message. Verify the actual script version before testing. A lost fixture or missing speech is inconclusive. Keep private diagnostic traces out of Git.

For the eligibility control, start on BRAVO and refresh. Press H to land outside the body and Down once. With the original native message still focused, use the test-only restriction probe and move from ALPHA to BRAVO without reinitializing the reader. Refresh a second time and press physical Down. Require one traced body recovery on the second Down and CHARLIE with the restriction flag on. Test Say All, paragraph navigation, headings and the Links List independently, starting each command from BRAVO after a fresh controlled refresh. Compare whether the command exposes content outside the original body.

For the boundary architecture control, open `tests/reader-modal-control.html` in Chrome and activate Open test reader. Press JAWSKey+Escape. Verify Top and Bottom report ALPHA and CHARLIE, the Links List contains only INSIDE LINK, and Say All, paragraph and heading navigation never expose OUTSIDE content. Check modal dismissal separately with a hardware Escape. For the Gmail chooser, record the input method and whether Down moves the selection before testing Escape. Windows SendInput reporting a submitted key pair is insufficient evidence that the JAWS-owned dialog processed it. Use hardware input when the chooser runs above the harness integrity level.
