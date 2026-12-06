# Known issues
- `0.3.35` fixes (`GfjFocusedGridRow()` UIA-first row resolution + non-`btb` `.bog`/`gridcell` click on `Enter`/`RightArrow`, and deferred `gfjResumeList` Inbox recovery on Compose close) have passed static/compilation/fixture tests in `Test-Standalone.ps1` and await live JAWS verification after restarting JAWS 2027.
- The full automated audit (`jaws-only/Run-Audit.cmd` or `jaws_run_audit` MCP tool) temporarily modifies mailbox state (with Undo verification and unique per-run throwaway draft subjects) and writes private speech logs under `jaws-only/logs/` (gitignored).
