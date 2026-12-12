# Current handoff

## Checkpoint

Phase 2 of release stabilization, feature freeze. JAWS 2027 enu in Chrome reported development build 1.1.27. The installed Gmail.jsb hash and standalone suite results are in TEST_RESULTS.md. No release package was rebuilt. Source changes overlap work preserved at a78981e. Keep the standalone changes, temporary diagnostics, and untracked root Test-Standalone.ps1. Private evidence and the current recovery patch `reader-127-working-tree.patch` are under jaws-only/logs. Prior handoffs are in HANDOFF_HISTORY.md.

1.1.25 was an installed version-only checkpoint after the attempted source write failed. 1.1.26 added GfjRecoverReaderRestriction on physical Up and Down. It validates the current window, title, native shell, body and anchor before reapplying the body restriction. The 1.1.24 explicit refresh control read the expected lines with restriction off. 1.1.26 restored restriction on the first Down and read all four lines correctly in two refresh trials. A plain navigation control also passed.

On the clean Inbox fixture, AUD26off and AUD26built captured expected Down, Up, Down speech. AUD26ext repeated BRAVO, then read ALPHA and BRAVO. All three captured one success announcement and were independently verified as delivered. All three result files are incomplete. External used the Windows dialog. Built-in required the JAWS List1 dialog and selected Send message. The generic observer wrote `skip` for both the built-in and disabled pre-dispatched paths. First Escape after the external send selected the original item. Physical Escape from the chooser left it open. JAWS UpALevel returned to the search row. Confirmation is back to off. The older READ24SAVE draft was preserved.

The 1.1.26 early eligibility clear could consume the attempt after a heading jump temporarily moved outside the indexed body. 1.1.27 checks for a matching live line first and keeps a single attempt for deeper validation and reapplication. AUD26eligibility remained unrestricted on the second refresh. AUD27eligibility re-established the boundary and read CHARLIE. Say All, Ctrl+Down, H and Insert+F7 can expose page content after refresh before Up or Down runs. The flag describes whether JAWS reports a restriction. The actual target is only inferred from its effect. The external send with a reported restriction could have the wrong boundary or a wrong line within the correct boundary. The capture cannot distinguish them.

## Active blockers

SEND-02 remains open. Reader drift previously reproduced without composition or sending. Native focus can remain on the original message while JAWS reads unrelated Gmail content. The current recovery handles a known lost boundary when the saved text can still be validated. It does not handle cases that report an active restriction or reach unrelated content before the next arrow. Historical observer tests, status timing and the 1.1.24 reader-only evidence are in TEST_RESULTS.md. The SEND-02 acceptance gate requires actual speech and both physical Escape transitions.

SEND-03's positive-status gate passed the empty-recipient check on 1.1.17 and 1.1.21. Preserve that gate and the provisional duplicate-announcement fix. Multiple drafts, stale notifications during a later active send and some validation warnings still need live verification. See BUG_TRACKER.md.

## Next work

Use the clean disposable Inbox thread for the remaining targeted checks. Establish the original three-line reader at BRAVO MIDDLE and compare effective boundaries under a reported restriction. Capture a failed command first and check the top, bottom and neighboring content in a separate trial to distinguish displacement within the original body from a wrong boundary. Check the physical chooser Escape independently before the next send. Verify exact restoration or explicitly justified and tested body-start fallback using tests/POST_SEND_OBSERVATION.md. Confirmation mode needs evidence from the UI or preference, and delivery needs a distinct verified token. Avoid redispatching the existing tokens.

Review STATE_TRANSITIONS.md before shared changes. Use single, scoped restoration based on observed context. Keep observed restriction, intended body, native focus and virtual position distinct. Session-local accessibility IDs need corroboration after a browser redraw. Record the guard that routes an alternate failure to job 15 if it recurs.

Verify the loaded build with Ctrl+Shift+F12 or GfjProfileCheck. Run jaws-only/Test-Standalone.ps1 and bump the synchronized version before deployment. Use Sol Medium for live tests and documentation. If the active-flag displacement still cannot be distinguished with the controlled boundary test, use the evidence for a focused Sol High investigation. Resume the wider release matrix once reliable reader and Escape outcomes are established.
