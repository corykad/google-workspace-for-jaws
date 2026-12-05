# Gmail for JAWS keyboard conflict report

The review covers documented Windows, Chrome, Edge, Gmail and classic Outlook behavior and the available JAWS 2027 and user keymaps. Actual dispatch through Leasey, browser extensions and the connected braille display needs live testing. “None confirmed” means no relevant assignment was established during this review. It does not clear a global binding.

| Proposed key | Intended action | Existing use and importance | Context and disposition |
|---|---|---|---|
| Enter | Open conversation | JAWS activation, normal button and link activation, form submission. High | Implement on the custom list option only. |
| Escape | Return to list | Cancels menus, dialogs, suggestions, selection, loading, and JAWS Forms Mode. High | Implement for the tracked body when focused and unobstructed. Provide a return button if JAWS handles the key. |
| Up / Down | Move conversation | JAWS line reading, caret motion, menu motion, and Gmail navigation. High | Implement inside the listbox. Preserve document and editor behavior. |
| Home / End | First or last item | JAWS reading, caret and document boundaries. High | Implement inside the listbox. |
| Page Up / Page Down | Move by page | JAWS document reading, browser scrolling and browser tabs with Ctrl. High | Implement unmodified keys inside the listbox with a ten-item step. |
| Space | Toggle Gmail selection | Control activation, page scroll, and JAWS activation of controls. High | Toggle Gmail selection only from a custom list option by default. Settings can assign Space to opening. |
| Shift + Up / Down | Extend selection | Text selection, JAWS reading context, other lists. High | Scope to the listbox and use native Gmail checkboxes with a range anchor. |
| Delete | Trash | Delete text or selected items, and browser editing. High | Scope to list options. Default to a confirmation validated against the selected conversation IDs. |
| Ctrl+N | Compose | New Chrome/Edge window. High | Keep browser command. Offer Compose via a command menu. |
| Ctrl+R | Reply | Browser reload, Windows refresh, Leasey reply in Outlook. High | Keep reload. Offer Reply via the reading command menu. |
| Ctrl+Shift+R | Reply all | Chrome/Edge cache-bypassing reload and Leasey reply-all in Outlook. High | Keep reload. Offer Reply all via the reading command menu. |
| Ctrl+F | Forward | Browser Find, installed browser JAWS VirtualFind maps, and Leasey Forward in Outlook. High | Keep Find. Offer Forward via the reading command menu. |
| Ctrl+Enter | Send | Gmail send, Chrome address completion, user Default keymap CloseNotes. High | Preserve Gmail's existing Send behavior. No extension assignment. |
| Ctrl+Q | Mark read | No relevant browser or local assignment confirmed. Potential configurable Gmail/JAWS binding. | Consider a confirmed list-only alias after live dispatch checks. Use command menu initially. |
| Ctrl+U | Mark unread | Browser View Source, Gmail underline in editing. High | Use the command menu. |
| Ctrl+Shift+A | Archive | Chrome tab search. High | Keep browser command. Offer Archive via command menu. |
| Ctrl+Shift+V | Move or label | Paste plain text in browsers and editors. High | Use the command menu. |
| Ctrl+E | Search mail | Browser address/search field. High | Use a Gmail Search command or the native search field. |
| Ctrl+Shift+I | Inbox | Chrome and Edge Developer Tools. Significant | Use the command menu or native Gmail g then i where enabled. |
| Ctrl+Period | Next conversation | Classic Outlook binding. Installed custom browser maps have an adjacent plain-period NextLink command. Exact Ctrl binding unconfirmed. | Defer pending JAWS and display checks. Use the reading command menu. |
| Ctrl+Comma | Prior conversation | Classic Outlook binding. Installed custom browser maps have an adjacent plain-comma PreviousLink command. Exact Ctrl binding unconfirmed. | Defer pending JAWS and display checks. Use the reading command menu. |
| Alt+1 | Message list | Custom Chrome JAWS map FBChat1. High for preservation of custom access | Leave unassigned. Use Message list button. |
| Alt+2 | Folder list | Outlook JAWS header reading in installed Outlook map. Exact Gmail-context binding unconfirmed. | Use a folder control until live checks clear the key. |
| Alt+3 | Reading region | Outlook JAWS header reading in installed Outlook map. Exact Gmail-context binding unconfirmed. | Use automatic focus and a reading control. |
| Alt+4 | Attachments | Outlook JAWS header reading in installed Outlook map. Exact Gmail-context binding unconfirmed. | Use an attachments control. |
| F6 | Next pane | Browser/chrome and Windows pane navigation. High | Leave unassigned. Use Tab and accessible region controls. |
| Shift+F6 | Prior pane | Reverse browser pane cycling. High | Leave unassigned. Use Shift+Tab and accessible region controls. |
| F5 | Refresh folder | Browser reload. High | Keep reload. Avoid mapping it to a Gmail-only refresh. |
| Menu / Shift+F10 | Context menu | Windows/browser context menu and documented Gmail conversation actions. High | Keep native behavior. Provide a distinct actions control for custom options if needed. |
| Ctrl+A | Select all | Browser and text selection. High | Select loaded conversations only while the custom list has focus. |

The current keyboard reference lists implemented context bindings. The Gmail command layer uses **Alt+Shift+G** in Chrome. **JAWS Key+Space, G** already serves JAWS and Leasey functions on this machine. A native Gmail layer needs a compiled, Gmail-scoped JAWS script and a conflict-free second key. The browser build leaves the JAWS keymaps untouched. Test the specific braille display's routing, arrow and Escape emulation against the relevant display map.

[Windows shortcuts](https://support.microsoft.com/en-gb/accessibility/windows/keyboard-shortcuts-in-windows) · [Chrome shortcuts](https://support.google.com/chrome/answer/157179) · [Edge shortcuts](https://support.microsoft.com/en-us/edge/keyboard-shortcuts-in-microsoft-edge) · [Gmail commands](https://support.google.com/mail/answer/6594) · [Classic Outlook commands](https://support.microsoft.com/en-us/accessibility/outlook/keyboard-shortcuts-for-outlook) · [Outlook screen-reader workflow](https://support.microsoft.com/en-us/accessibility/outlook/basic-tasks-using-a-screen-reader-with-email-in-outlook)
