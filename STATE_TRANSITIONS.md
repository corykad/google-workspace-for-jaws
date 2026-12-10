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
