# State transitions

| Transition | State to capture | Completion and return condition |
| --- | --- | --- |
| List to conversation | Account, folder/search, conversation row identity, selection | Same message opened, VPC enabled, correct body line, Forms Mode off. Escape restores origin row by identity. |
| Reader to editor | Conversation and exact message, line anchor, VPC and restriction, chooser history | Editor accepts typing immediately. Cancel returns to original editor or reader according to prompt. |
| Editor to external Send confirmation | Browser/tab, account, draft identity and origin snapshot | Cancel leaves original editor. Accept must target the same draft after focus or script reload. |
| Confirmed Send to reader/list | Immutable origin, draft identity, completion evidence | Confirm send, restore exact target and cursor state, speak once. Verify next Arrow or Quick Navigation and Escape. |
| List or reader to application switch | Application, browser/tab, context identity and anchor | Restore only when the intended document and context are active. Stop stale callbacks on user navigation. |
| Calendar grid to event editor | View/date, focused slot or stable event identifier | Save or cancel and restore view/date/slot or surviving event. Confirm resulting focus and next navigation. |

Source trace for post-send completion is in BUG_TRACKER.md. These are target contracts and require live evidence.

## Native Results Viewer pilot

The Gmail side owns the origin snapshot and authorizes actions. A future snapshot must independently bind the account, browser document, conversation, stable message identity, chooser selection and return row. Acquisition is allowed to return a complete verified body or a visible failure. The verifier must reject a stale or incomplete result before handing sanitized content to the viewer.

The viewer owns display and native reading. Its title and Results Viewer activity flag are observations. They cannot verify a session or distinguish replacement by a different JAWS feature. A viewer action needs a trusted dispatcher and a one-time request bound to the origin snapshot. Return to Gmail must revalidate the origin before focus, reply, forward or attachment actions. Timeout, ambiguity, account change, replacement or deliberate dismissal invalidate pending actions.

In the 1.1.33 diagnostic, the trusted link schedules a Gmail callback on the origin document. The callback rejects a changed document. An active reader restoration job defers the read-only action to that job's confirmed body-ready transition. After matching the original message key and the native focus ID, the diagnostic consumes the request and speaks the existing header value. The prototype does not yet bind its pending flag to an authenticated viewer generation or cancel it on every abandoned reentry. No compose or send action uses it. See RESULTS_VIEWER_API_REFERENCE.md.

The newer diagnostic clears a deferred command if the existing reader job is canceled and bounds the command lifetime after the focus callback. It re-resolves the origin message in the ready document when the virtual-reader shell and native focus disagree. The active-marker requirement now fails closed. Accepting a previous viewer marker allowed a stale callback after dismissal. Requiring an active marker also blocks the legitimate handoff. Authenticate activation before the viewer loses focus before considering Reply integration.

## Reader boundary evidence in 1.1.27

| State | Evidence |
| --- | --- |
| No reported restriction | `IsVirtualDocumentViewRestricted()` returns false. The explicit refresh trial established this with native focus on the original message. |
| Correct message-body restriction | Verified shell and body IDs, followed by a body restriction request and physical reading inside the original body. The flag alone identifies no element. |
| Incorrect restriction | Content outside the intended body is reachable while the flag is true. Explicit shell restriction that exposed the sender and timestamp reproduced this case. |
| Stale internal virtualization | Script state continues to name the old shell after explicit refresh while the JAWS restriction flag is false. |
| Correct boundary, incorrect position | Requires independent verification that the reader stays inside the intended body and that its initial line or adjacent key result differs. AUD26ext establishes the position error. Its boundary remains unverified. |

On physical Up or Down, 1.1.27 can recover when the flag is false, the script still owns the idle reader, and the live line matches its saved body anchor. An unavailable line leaves recovery eligible. An attempted validation of the live shell, body and node consumes eligibility. A verified reapplication or reader initialization re-arms it. Native reading commands can expose other content before the next arrow after a refresh.

## SEND-02 reader ownership in 1.1.15

- GfjRememberComposeOrigin captures the line before unrestricted XML removes restriction. GfjRestoreComposeOrigin consumes the message key, calls GfjReadMessage (which clears the session position), then populates the shared return fields for job 4. The document handle and an fsID are session-local. Neither authenticates a rebuilt message by itself.
- GfjPositionAtBody calls VirtualizeConversationMessage for the shell, then restricts to the body. It clears the saved position and cancels the return timer before trying the anchor. GfjRunJob uses its immediate success to cancel job 4. GfjArmReaderSettling only sets a suppression flag and schedules its removal. It does not verify the line.
- HandleConversationMessageFocus may virtualize another shell or devirtualize on lost focus. Its same-ID shortcut can exit even with restriction off. RestoreConversationMessageRestriction knows only the shell. Its callers are the focus handler, two attachment discovery failures, attachment cancellation, single-message chooser, chooser/attachment timeout, generic return failure and Escape during pending work. None is established as the cause of the observed late jump.
- AutoFinish saves application state only for a virtualized reader, then devirtualizes. AutoStart checks for an external result before application return. GfjRunReturnRestore defers while a job owns focus. GfjRestoreReturnFocus can reopen a draft or launch job 5. DocumentLoaded and GfjRunVpcOffGuard can schedule or attempt application return. GfjCancelJob stops the main job timer only. GfjClearSavedReturnPosition separately clears the line, node, pending flag and return timer.
- The installed JAWS 2027 Chrome.jss declares RestrictToElementsWithUniqueIDs and MoveToElementWithUniqueID as void. The compatibility wrapper returns true for any nonzero ID. A restricted flag cannot identify the boundary. Test current text, adjacent lines, top of body, native message identity and both Escape levels.
