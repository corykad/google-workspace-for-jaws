# Google Workspace for JAWS

This project supplies accessible Gmail, Calendar and launcher workflows. Resume by reading HANDOFF.md and checking Git status, the installed profile and relevant source. Work in jaws-only for the standalone profile. Protect existing work. Store logs, recovery copies and generated vendor sources privately.

Prioritize keyboard operation, JAWS speech, Virtual PC Cursor and Forms Mode, logical focus and both Escape transitions. Verify actual runtime behavior. Use approved disposable accounts, threads and recipients. The full audit changes mail. Run jaws-only/Test-Standalone.ps1 before deployment. Bump all synchronized script, installer, guide and test release identities before rebuilding Setup.exe or Portable.zip or deploying updated builds. Verify the loaded build with JAWSKey+Q or Ctrl+Shift+F12 and record hashes.

## Non-negotiable script-only deployment requirement

Ordinary production usage must work by extracting JAWS scripts into the appropriate user settings directory on restricted workplace computers. Do not pursue the rejected WebView2 companion application or any architecture whose normal production operation requires:
- Additional installed applications, companion executables (including portable executables), or extra runtimes.
- Chrome or Edge extensions, Chrome remote debugging, or separate browser profiles.
- Administrator privileges, Windows services, COM component registration, elevated registry modifications, or enterprise security policy changes.
- OAuth authentication, Gmail API credentials, Leasey, additional cloud services, or mandatory installer execution.
- Mandatory PowerShell execution on restricted workplace computers (PowerShell, Node.js, and MCP servers remain development/testing utilities or optional enhancements with native JAWS alternatives, never mandatory production dependencies).

## Documentation and efficient resumption

- HANDOFF.md is current state. Replace stale details and keep it near 500 to 1,000 words. Move historical findings to HANDOFF_HISTORY.md or their authoritative document.
- RELEASE_PLAN.md tracks phases. MASTER_TEST_PROMPT.md and ACCESSIBILITY_CONTRACT.md define scope and behavior. Retrieve relevant sections only.
- BUG_TRACKER.md owns defects. STATE_TRANSITIONS.md owns context, focus, cursor and cancellation. FUNCTION_COVERAGE.md inventories implementations.
- TEST_MATRIX.csv owns individual cases. Filter by test ID, feature, defect or status. TEST_RESULTS.md summarizes actual runs. Keep raw evidence privately.
- REGRESSION_TESTS.md documents execution. MUTATION_RESULTS.md records detection evidence. RELEASE_CHECKLIST.md is the release gate.

Use targeted searches and concise output. Read the archive only when prior evidence is needed. Reuse existing utilities, batch related tests, avoid unchanged rebuilds and carry established findings forward. Record meaningful checkpoints incrementally. Use Sol High for shared accessibility investigations, Sol Medium for routine execution and documentation, and escalate narrowly only after evidence-based attempts and a focused handoff.

## Autonomous continuous execution

Authorized for continuous, end-to-end execution across targeted Outlook-like UX improvements (especially Calendar appointment editing, streamlined Tab navigation, and responsiveness), live accessibility verification, defect repairs, packaging, and release-candidate preparation without pausing for routine checkpoint confirmations. At each checkpoint: record verified results, update concise `HANDOFF.md`, update `TEST_MATRIX.csv`, record remaining defects, preserve a Git checkpoint, and immediately continue the next productive task. Record physical-hardware/manual checks as pending and continue unrelated work.
