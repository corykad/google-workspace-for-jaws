# Regression tests
See `jaws-only/LIVE_TESTING.md` for the shared live JAWS testing architecture, `WinSta0\Default` desktop preflight check, and separation between actual JAWS tests, offline `Test-Standalone.ps1` checks, and Chrome DevTools DOM inspection.

From `jaws-only`, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\Test-Standalone.ps1`. This covers keymap checks, audit-script safety assertions, XML fixtures, native JAWS `scompile.exe` compilation, isolated install/update, edit protection, and exact rollback.

After updating and restarting JAWS:
1. Check `JAWS Key+Q` (or `Ctrl+Shift+F12` in Gmail) for `Gmail standalone 0.3.33`.
2. Press `Alt+2` (`Folders`): confirm `More labels` expands automatically and `All Mail`, `Spam`, and `Trash` appear in the dialog; press `Escape` and confirm focus returns to the original Inbox row.
3. In Inbox, select rows with `Shift+Down`, press `Down` to clear selection, then immediately (<1s) press `Up`: confirm the row speaks cleanly (not silent). Also test `Ctrl+Down` and `Ctrl+Up` and confirm each row speaks once without raw snippet leakage.
4. Open both HTML and plain-text messages with `Enter`: confirm body line 1 speaks automatically (not a blank NBSP line), `virtual 1` and `restricted 1`, `Down Arrow` reads body lines, Quick Nav (`H`, `B`, `K`) stays inside the message, and `Escape` returns to the original Inbox row.
5. Open Drafts and press `Enter` on a draft: confirm it opens directly in Compose without a timeout error.
6. In a disposable Reply, Reply All, and Forward: press `Escape`, choose `Discard draft`, press `Enter`, and confirm `"Draft discarded."` speaks and focus returns cleanly to the message.
7. Press `Ctrl+N`, press `Escape` → `Save draft` (`Enter`): confirm Compose closes cleanly, announces `"Draft saved."`, and restores Inbox row focus automatically (or recovers immediately on `Down`/`Home`).
8. Press `Ctrl+Shift+V` (`Move to`) then `Escape`: confirm focus returns to the Inbox row, the temporary selection clears, and neither `"Selected"` nor `"None selected"` leaks.
9. Run `jaws-only\Run-Audit.cmd` from your interactive desktop hands-off for full end-to-end automated verification (review `jaws-only\logs\audit-latest.txt`).
