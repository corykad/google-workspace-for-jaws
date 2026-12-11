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

## SEND-02 reader ownership in 1.1.15

- GfjRememberComposeOrigin captures the line before unrestricted XML removes restriction. GfjRestoreComposeOrigin consumes the message key, calls GfjReadMessage (which clears the session position), then populates the shared return fields for job 4. The document handle and an fsID are session-local. Neither authenticates a rebuilt message by itself.
- GfjPositionAtBody calls VirtualizeConversationMessage for the shell, then restricts to the body. It clears the saved position and cancels the return timer before trying the anchor. GfjRunJob uses its immediate success to cancel job 4. GfjArmReaderSettling only sets a suppression flag and schedules its removal. It does not verify the line.
- HandleConversationMessageFocus may virtualize another shell or devirtualize on lost focus. Its same-ID shortcut can exit even with restriction off. RestoreConversationMessageRestriction knows only the shell. Its callers are the focus handler, two attachment discovery failures, attachment cancellation, single-message chooser, chooser/attachment timeout, generic return failure and Escape during pending work. None is established as the cause of the observed late jump.
- AutoFinish saves application state only for a virtualized reader, then devirtualizes. AutoStart checks for an external result before application return. GfjRunReturnRestore defers while a job owns focus. GfjRestoreReturnFocus can reopen a draft or launch job 5. DocumentLoaded and GfjRunVpcOffGuard can schedule or attempt application return. GfjCancelJob stops the main job timer only. GfjClearSavedReturnPosition separately clears the line, node, pending flag and return timer.
- The installed JAWS 2027 Chrome.jss declares RestrictToElementsWithUniqueIDs and MoveToElementWithUniqueID as void. The compatibility wrapper returns true for any nonzero ID. A restricted flag cannot identify the boundary. Test current text, adjacent lines, top of body, native message identity and both Escape levels.
