# Known issues
- `0.3.31` edge-case fixes (Inbox `Document` focus recovery after new mail arrival or Compose close, Drafts `Enter` editor guard, and Move-to `Escape` speech polish) have passed static/compilation/fixture tests in `Test-Standalone.ps1` and await live verification after restarting JAWS 2027.
- The full automated audit (`jaws-only/Run-Audit.cmd`) temporarily modifies mailbox state (with Undo verification and unique per-run throwaway draft subjects) and writes private speech logs under `jaws-only/logs/` (gitignored).
