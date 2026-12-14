# Release stabilization plan

The active 1.1.41 work is independent sign-off under a feature freeze. Current gates and evidence are in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md), [TEST_MATRIX.csv](TEST_MATRIX.csv) and [HANDOFF.md](HANDOFF.md). The phases below describe the stabilization plan and historical milestones.

Targeted UX & performance release phase (previous strict feature freeze relaxed for Outlook-style Calendar & Gmail usability and responsiveness improvements; no unrelated features or unnecessary complexity). Continuous autonomous execution is authorized through release-candidate preparation. Initial baseline is 6629f54 plus existing local edits; current active baseline is 1.1.37 (`bc602cd`) with Improved Native Gmail Reader default (`UseResultsViewer=0`). Preserve existing work. Keep private logs out of source control. Follow MASTER_TEST_PROMPT.md and ACCESSIBILITY_CONTRACT.md. Ordinary production deployment is strictly script-only (extracting JAWS scripts into the user settings directory; WebView2 and companion executables are explicitly rejected; no browser extensions, extra runtimes, Leasey dependency, or mandatory PowerShell).

| Phase | Priority and dependency | Acceptance gate | Recommended model |
| --- | --- | --- | --- |
| 1. Baseline and harness audit | First | Establish source, installed and loaded identity, run suite, inventory source and bindings, prove whether tests detect post-send regressions | Sol High for analysis, Sol Medium for inventory maintenance |
| 2. Shared state and post-send focus | Release blocker, after 1 | Reproduce with approved disposable account and recipient. Verify transaction identity, success evidence, exact return target, VPC, Forms Mode, speech, next command and Escape. Add a behavioral regression that fails a representative mutation | Sol High. Escalate to Astra High after two evidenced failed repairs |
| 3. Gmail workflows | After shared state changes stabilize | Verify documented list, reader, drafts, management, attachments and search transitions in TEST_MATRIX.csv | Sol Medium, High for state defects |
| 4. Calendar and launcher | After baseline, recheck integration after 2 | Verify event workflows in a disposable calendar, launch, switching and state recovery | Sol Medium |
| 5. Timing and mutation | After relevant per-feature tests | Run interruption, overlap and long-session scenarios. Prove detection of representative regressions | Sol Medium or High for races |
| 6. Independent review | After initial verification | Independent reviewer challenges evidence and identifies release blockers | Gemini Carbon High or another independent capable reviewer |
| 7. Resolve review findings | After 6 | Reproduce, fix and retest blockers, then rerun affected suites | Sol High, Astra only where justified |
| 8. Compatibility and packaging | After blockers clear | Test available OS/browser/JAWS/layout combinations, actual installer and portable artifacts, rollback, version and privacy | Sol Medium, High for merge failures |
| 9. Release decision | After 8 | Review checklist, actual counts, user usage and beta evidence. Document unsupported configurations and open defects | Independent capable model |

Use native JAWS for live assertions. A matched build label alone does not identify a dirty source tree. Record source and installed hashes. Do not send or modify personal data. Use the test matrix to track evidence and the handoff to resume without repeating baseline work.

Phase 2 remains active. SEND-02 requires the live gate in tests/POST_SEND_OBSERVATION.md, including both Escape transitions, independent delivery evidence, and repeated immediate and delayed runs on each confirmation path. Track individual runs in TEST_MATRIX.csv. Investigate SEND-03 independently as an unverified send-completion risk. Use Sol High for the remaining investigation and Sol Medium for established test procedures and later stabilization.
