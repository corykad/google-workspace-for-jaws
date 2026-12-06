# Regression tests
See `jaws-only/LIVE_TESTING.md` for the shared live JAWS testing architecture, `WinSta0\Default` desktop preflight check, and separation between actual JAWS tests, offline `Test-Standalone.ps1` checks, and Chrome DevTools DOM inspection.

From `jaws-only`, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\Test-Standalone.ps1`. This covers keymap checks, audit-script safety assertions, XML fixtures, native JAWS `scompile.exe` compilation, isolated install/update, edit protection, and exact rollback.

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
