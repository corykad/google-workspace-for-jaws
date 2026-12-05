# Regression tests
From `jaws-only`, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\Test-Standalone.ps1`. This covers keymap checks, audit-script safety assertions, XML fixtures, native JAWS `scompile.exe` compilation, isolated install/update, edit protection, and exact rollback.

After updating and restarting JAWS:
1. Check `JAWS Key+Q` (or `Ctrl+Shift+F12` in Gmail) for `Gmail standalone 0.3.31`.
2. Open both HTML and plain-text messages with `Enter`: confirm body line 1 speaks automatically, `virtual 1` and `restricted 1`, `Down Arrow` reads body lines, Quick Nav (`H`, `B`, `K`) stays inside the message, and `Escape` returns to the original Inbox row.
3. Open Drafts and press `Enter` on a draft: confirm it opens directly in Compose without a timeout error.
4. In a disposable Reply, Reply All, and Forward: press `Escape`, choose `Discard draft`, press `Enter`, and confirm the editor closes cleanly back to the message.
5. Press `Ctrl+N`, press `Escape` → `Save draft` (`Enter`): confirm Compose closes cleanly and pressing `Down`/`Home` recovers Inbox focus immediately even if Chrome dropped focus to the document root.
6. Press `Ctrl+Shift+V` (`Move to`) then `Escape`: confirm focus returns to the Inbox row, the temporary selection clears, and `"Selected"` is not announced.
7. Optionally run `jaws-only\Run-Audit.cmd` hands-off for full end-to-end automated verification (review `jaws-only\logs\audit-latest.txt`).
