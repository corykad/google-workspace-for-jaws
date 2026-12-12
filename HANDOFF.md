# Current handoff

## Checkpoint

Phase 2, feature freeze. JAWS 2027 enu in Chrome loaded 1.1.28. This build extends 1.1.27 with trace-only document callbacks and a restricted XML inspection probe. All six standalone suite groups passed. The installed hash is in TEST_RESULTS.md. No release archive or installer was rebuilt. Preserve the overlapping standalone working-tree changes and untracked root Test-Standalone.ps1. The private recovery patch is jaws-only/logs/reader-128-working-tree.patch. Prior evidence is in TEST_RESULTS.md and HANDOFF_HISTORY.md.

The matrix has 200 cases, five passing, one failing and 194 awaiting verification. SEND-02 is the failing case. None of the send captures qualifies for a full pass. SEND-03's positive-status gate and the late duplicate-announcement suppression remain in place. Verification for several warnings, stale notifications during a later active send and concurrent drafts remains open.

## Reader architecture

The 1.1.26–1.1.27 arrow recovery can restore a lost restriction when the reader still matches its saved body line. It cannot cover native commands that run before the arrow. Installed JAWS describes its restriction callback as focus-driven. The documented DocumentUpdated event can occur after a keyboard refresh, but the direct Refresh() lost scope without either callback. Restricted XML exposed the same Gmail document footprint for body, shell and unrestricted states. The setter returns void. The submitted ID and status flag alone do not verify the effective boundary.

Outlook Modern uses a semantic message document and its IA2 identity. The Gmail standalone reader targets a body descendant in a shared page. The browser control in tests/reader-modal-control.html used a native HTML modal. It kept native JAWS reading, headings, paragraph navigation and link enumeration scoped after refresh. It did not establish hardware Escape behavior or production Gmail integration. See ARCHITECTURE.md for the proposed bounded pilot using the legacy Gmail-only adapter's message IDs and existing modal conventions. Preserve exact positioning when a stable anchor resolves. Prefer verified body start when exact positioning cannot be established. Use the same message identity and normal commands as acceptance in both outcomes.

## Latest live evidence

The 1.1.27 external confirmation trial ARCH27ext reproduced the wrong Down result after about 7.6 seconds. JAWS reported restriction on and native focus stayed on the original message. The body control ran ALPHA to CHARLIE, the shell ran sender heading to CHARLIE, and the unrestricted page ran Gmail title to Hide side panel. In the failed send trial, Top read Message sent and Bottom read Add reaction. The result rules out a correctly scoped body with merely a displaced line at the time of measurement. The API could not identify the active target. The reply was verified separately as the fifth message. JAWS said Message sent once. The first Escape reached the correct chooser item. Confirmation was restored to off. Preserve the older READ24SAVE draft and do not resend any previous token.

The JAWS-owned chooser ignored injected Down as well as injected Escape. COM UpALevel closed it and allowed the existing cancel path to return to the correct row. Windows confirmed the foreground target was the JAWS-owned native list dialog. JAWS ran at high integrity and the input harness at medium, across the Windows SendInput integrity boundary. A hardware keyboard check was requested on that chooser. Confirm the selected message and the second Escape from a true two-step reader workflow before changing the chooser.

## Next work

Use Sol Medium for the targeted pilot and repeat verification. Test the HTML boundary against original Gmail content in an isolated fixture first, including native semantics, Escape, stable return identity and actions. Keep the feature freeze and existing standalone route while the pilot is evaluated. If the physical chooser fails, isolate key ownership in the JAWS dialog before choosing a repair and verify that cancel still returns to the original row. Complete the acceptance gate in tests/POST_SEND_OBSERVATION.md when scopes and Escape are reliable. Accept a recorded and verified original-body start when exact recovery is unavailable. Then proceed with the broader test matrix.

Before deployment, run jaws-only/Test-Standalone.ps1 and bump synchronized release identifiers. Verify the loaded build with Ctrl+Shift+F12 or GfjProfileCheck. The 1.1.28 tracing is temporary and should be removed before release.
