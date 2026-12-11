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

## SEND-03 · False success on draft focus loss · Open
GfjRunConfirmedSend treats a null focus-relative GfjUiaDraftContainer after invocation as completion. That helper also returns null on a missing focused element, unavailable UIA condition, document/window ancestor or data grid. GfjFinishDraftAction announces success and the feedback filters mute native status. A positive Gmail success signal correlated to the invoked draft is needed. No false delivery was deliberately induced. Test focus leaving an open editor, blocked send, multiple drafts, cancellation, and stale confirmation before accepting this path.
