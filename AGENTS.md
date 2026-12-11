# Google Workspace for JAWS

This project supplies accessible Gmail, Calendar and launcher workflows. Resume by reading HANDOFF.md and checking Git status, the installed profile and relevant source. Work in jaws-only for the standalone profile. Protect existing work. Store logs, recovery copies and generated vendor sources privately.

Prioritize keyboard operation, JAWS speech, Virtual PC Cursor and Forms Mode, logical focus and both Escape transitions. Verify actual runtime behavior. Use approved disposable accounts, threads and recipients. The full audit changes mail. Run jaws-only/Test-Standalone.ps1 before deployment. Bump all synchronized script, installer, guide and test release identities before rebuilding Setup.exe or Portable.zip or deploying updated builds. Verify the loaded build with JAWSKey+Q or Ctrl+Shift+F12 and record hashes.

## Documentation and efficient resumption

- HANDOFF.md is current state. Replace stale details and keep it near 500 to 1,000 words. Move historical findings to HANDOFF_HISTORY.md or their authoritative document.
- RELEASE_PLAN.md tracks phases. MASTER_TEST_PROMPT.md and ACCESSIBILITY_CONTRACT.md define scope and behavior. Retrieve relevant sections only.
- BUG_TRACKER.md owns defects. STATE_TRANSITIONS.md owns context, focus, cursor and cancellation. FUNCTION_COVERAGE.md inventories implementations.
- TEST_MATRIX.csv owns individual cases. Filter by test ID, feature, defect or status. TEST_RESULTS.md summarizes actual runs. Keep raw evidence privately.
- REGRESSION_TESTS.md documents execution. MUTATION_RESULTS.md records detection evidence. RELEASE_CHECKLIST.md is the release gate.

Use targeted searches and concise output. Read the archive only when prior evidence is needed. Reuse existing utilities, batch related tests, avoid unchanged rebuilds and carry established findings forward. Record meaningful checkpoints incrementally. Use Sol High for shared accessibility investigations, Sol Medium for routine execution and documentation, and escalate narrowly only after evidence-based attempts and a focused handoff.
