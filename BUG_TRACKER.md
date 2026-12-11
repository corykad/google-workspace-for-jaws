# Bug tracker

## SEND-01 · Post-send reply focus · Release blocker
User-reported. Reproduce on an approved disposable older threaded message. Move to a known body line, Reply, send to an approved recipient, then measure Windows focus, exact message identity, virtual line, VPC, restriction, Forms Mode, speech count and the next Arrow/Escape actions.

Static trace on the 1.1.5 working tree. GfjComposeShortcut records VPC and devirtualizes before invoking the editor. GfjRunConfirmedSend proceeds when GfjUiaDraftContainer no longer resolves from current focus. GfjFinishDraftAction announces status and can schedule list recovery if there is no thread. Its open-conversation branch has no explicit exact-message or reading-line restoration. GfjRestoreReturnFocus and GfjLoadSavedSessionForReturn are part of application return. Their existence alone does not establish use for post-send restoration.

Competing causes to test separately are missing origin capture, script unload during modal confirmation, focus moving within an open draft, and completion inferred from transient UIA lookup failure. No root cause has yet been verified live. Test IDs SEND-01 through SEND-09.

### Phase 2 evidence
Candidate 1.1.6 captures the reader before devirtualization and requests exact-message restoration at send completion. Verified older message identity, restricted VPC, single success announcement and Escape path in the existing skip-confirmation mode. Down Arrow still read a header timestamp. A similar navigation failure occurred independently of Send when going to an older message. Investigate how GfjPositionAtBody and SayNextLine use the restricted virtual buffer and whether an event resets the reading position. The candidate snapshot is in memory and is not proven across external confirmation unload. No successful-send proof was added inside GfjRunConfirmedSend itself.

## Reader verification follow-up
1.1.11 remains a development candidate. See TEST_RESULTS.md for a successful multiline navigation run and two failed external confirmation runs. Investigate GfjRunJob gfjVerifyMessage, GfjFocusedMessage and GfjMessageKey across the Gmail redraw. The IA2 ID remained stable while the XML-based verification timed out. Instrument document presence, requested and actual key equality, and shell/body presence separately. Check for stale target capture and use real send success evidence before claiming completion. Do not infer an XML mismatch from the timeout alone.

## SEND-02 · Durable virtual position · Open
The same native shell can coexist with unrelated virtual text. See STATE_TRANSITIONS.md and TEST_RESULTS.md. Capture after unrestricted XML and deriving shell identity from the virtual cursor both failed in live traces. Correcting those faults did not establish durable restoration.

On December 11, 1.1.16 reproduced the wrong line on physical Down after a 7.57 second wait with no COM calls, speech history collection or runtime traces between accepting the confirmation and the full Down, Up, Down sequence. The captured sequence was BRAVO MIDDLE, ALPHA FIRST, BRAVO MIDDLE. The original Windows focus and both logical Escape levels survived that run. A second send status appeared after the reader speech. In 1.1.15, another send finished on the newly sent reply and started list recovery before any probe. Investigate these two failure paths independently.

## SEND-03 · False success on draft focus loss · Candidate verified for missing recipient
On 1.1.16, invoke Send on an empty compose with no recipients. Gmail opens an Error dialog and JAWS says Message sent. GfjRunConfirmedSend had inferred success from a null focus-relative GfjUiaDraftContainer after activation. The lookup can also return null on a missing focused element, unavailable UIA condition, document/window ancestor or data grid.

1.1.17 requires a positive Gmail status in the active send job and document before announcing success. The blocked-case regression rejects 1.1.16 and passes 1.1.17. A valid external self-reply announced success and appeared in its own message. The test did not establish reliable reader restoration or the exact time of completion. The status string confirms Gmail's reported send, with no end-to-end delivery proof in production. The live test independently inspects the sent reply.

Test multiple drafts, focus changes, blocked sends with other warnings, cancellation, delayed or stale notifications, offline behavior and uploads before closing the defect. The status is scoped to a send job and document. It has no Gmail-generated transaction ID. Draft identity across reactivation and late notifications reused by another send in the same document remain open.
