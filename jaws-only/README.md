# Google Workspace for JAWS 1.1.38 (Gmail + Google Calendar + Launcher)

Supports **JAWS 2024, 2025, 2026, and 2027** with Standard Gmail (`mail.google.com`) and Google Calendar (`calendar.google.com`) in Google Chrome and Microsoft Edge, plus a native **`Ctrl+Alt+G` Google Workspace Launcher**.

- **Installer:** Run `dist\GoogleWorkspaceForJAWS-1.1.38-Setup.exe` (build with `.\installer\Build-Installer.ps1`) to install Gmail for JAWS, Google Calendar for JAWS, and the `Ctrl+Alt+G` Launcher for any selected JAWS 2024–2027 installation.
- **Shortcut Guides:** See `SHORTCUTS.txt` (Gmail) and `CALENDAR_SHORTCUTS.txt` (Google Calendar & `Ctrl+Alt+G` Launcher).
- **CLI Manager:** `.\Manage-GmailStandalone.ps1 -Mode InstallOrUpdate -Component All -All` installs/updates both Gmail and Calendar across all detected JAWS 2024–2027 versions (`-Component Gmail|Calendar|All`; restore cleanly with `-Mode Restore -Component All -All`).

## Gmail for JAWS 1.1.38

JAWS Key+Q should announce `Gmail standalone 1.1.38` in Gmail and `Google Calendar standalone 1.1.38` in Google Calendar. If you hear the stock Gmail or Chrome announcement, check that Chrome and Gmail customizations are enabled in JAWS Manage Application Settings, and verify **Keyboard shortcuts** are turned **On** in Gmail Settings (See all settings -> General -> Keyboard shortcuts) and Google Calendar Settings.

Enter reads the first line automatically and keeps JAWS Quick Navigation keys (`H` for heading, `B` for button, `K` for link, `T` for table, `L` for list, `1`-`6`, etc.) active while reading a message. Right Arrow on a single message opens it briefly to count the messages, then returns to the list. Gmail may mark it read. Alt+2 tries to expand More before listing folders and works from both the list and open conversations. Escape from the folder picker or search field returns to the starting row when available.

This is a JAWS 2027 trial for Standard Gmail in Chrome on Windows. It uses Gmail's built-in controls and JAWS domain scripting. The trial runs from JAWS script files. It uses Gmail's keyboard shortcuts, so enable those in Gmail before testing.

The folder contains the script source and keymap, a compiled trial under `build`, and a PowerShell script for installing and restoring the Gmail profile. The PowerShell script builds against the Freedom Scientific Gmail scripts installed on the computer that will run it.

## Try the standalone profile

Press Ctrl+Shift+F12 in Gmail to hear the version and live state diagnostic (`Gmail standalone 1.1.38 diagnostic...`). This check leaves navigation mode unchanged.

For safe external diagnostics (outside JAWS, zero crash risk), run `.\Watch-GmailSession.ps1` in a regular PowerShell window before switching to Gmail. It logs Chrome window titles, UIA focus changes, and JAWS Speech History to `logs\session-latest.txt`.

Run the installer from this folder in PowerShell.

```powershell
.\Manage-GmailStandalone.ps1 -Mode Install
```

The installer saves the existing Gmail script files under `%LOCALAPPDATA%\GmailForJAWS\Standalone` before replacing them. Restart JAWS and use a Chrome profile where Gmail for JAWS is disabled or absent. Refresh Gmail if it was already open. In the Inbox, use Gmail's usual arrow-key list navigation. If JAWS starts in the Virtual PC Cursor, use JAWS Key+Z to switch to focus mode in the list. The vendor Gmail script takes care of virtual reading when focus enters a message.

For an existing standalone installation, run `.\Manage-GmailStandalone.ps1 -Mode Update` and restart JAWS. Updating retains the original pre-trial backup.

| Key | Trial behavior |
| --- | --- |
| Up/Down, Home/End, Page Up/Down | Clear selection and move by a row, to the first or last row, or by ten rows in the current Gmail page |
| Enter on a conversation row | Open the conversation and put the JAWS reading cursor at the message body |
| Right Arrow on a conversation row | Open the thread chooser with each message's sender and available date |
| Alt+Shift+T in an open conversation | Reopen the thread chooser |
| Up/Down, then Enter in the thread chooser | Choose a message and place the reading cursor at its body |
| Escape from a message opened through the chooser | Return to the chooser on that message |
| Escape from the chooser or from a regular message | Return to the original conversation row when it can be identified and announce its header |
| Ctrl+N, Ctrl+R, Ctrl+Shift+R, Ctrl+F | Compose, Reply, Reply All, or Forward, then request JAWS Forms Mode in the focused editor field |
| Alt+2, Ctrl+Shift+I, Ctrl+E | Folders, Inbox, or search |
| Shift+Up/Down, Ctrl+Up/Down, Ctrl+Space | Extend or shrink a range, move focus while keeping the selection, or toggle the focused row |
| Delete or Ctrl+D, Ctrl+Shift+A | Move verified selected conversations (or the open conversation) to Trash or archive them |
| Ctrl+Q, Ctrl+U, Ctrl+Shift+V | Mark read, mark unread, or open Move to for verified selections (or the open conversation) |
| Alt+Shift+H | List attachments across the conversation |
| Escape in a supported draft, Ctrl+Enter | Review Save, Discard, or Keep editing, or confirm Send |
| Delete or Ctrl+D on a focused or selected draft in Drafts | Confirm directly in the Drafts list (without opening the draft) before discarding via Gmail's Discard drafts toolbar button |
| Alt+Shift+U, Alt+Shift+L | Gmail Undo or switch between the standalone shortcuts and standard Gmail |

In ordinary mail folders, Delete moves the verified selection or focused conversation to Trash. In Spam and Trash, the script asks for confirmation when Gmail exposes a single Delete forever control. Cancel is the default. Attachment preview, draft prompts, and management depend on the controls Gmail exposes to JAWS.

## Retest

1. In the Inbox, try Home, End, Page Up, Page Down, and the plain arrows. Confirm that each move reads the conversation header. Select rows with Shift+Arrow and confirm that a plain arrow clears the selection.
2. On the known nine-message thread, press Right Arrow. Confirm that all nine messages appear and hear the sender on each entry. Select an older message and press Enter. Use Say All to check that reading starts at the body. Press Escape to return to that chooser entry, then Escape again to return to the original conversation row.
3. From the Inbox, press Enter on a regular message and use Say All to check that reading starts at the body. Press Escape and listen for the original row's header once.
4. Try Ctrl+N, Ctrl+R, and Ctrl+F. Check where focus lands and whether you can type immediately.
5. From the newest message in a conversation with an attachment on an older reply, press Alt+Shift+H. Check the filename and preview. Close the preview and check reader focus.
6. On disposable Inbox messages, test range selection in both directions and two consecutive Deletes. Check which messages move to Trash and whether each press announces the next header once. Try Archive, Mark Read, Mark Unread, and Move to separately.
7. In a disposable draft, try Escape in To and in the body. Try Save, Discard, and Keep editing. From the Drafts list, try Delete and keep one draft, then confirm discard on a disposable draft. Cancel the Ctrl+Enter Send prompt and verify the draft stays open.
8. Open a conversation from a folder, label, and search. Check the exact return row. Switch between two Gmail tabs and verify the focus stays with the current tab.

Run `.\Test-Standalone.ps1` to compile the scripts and check the accessibility XML fixtures, update, and rollback in an isolated settings directory. The fixture results complement the live JAWS checks above.

## Restore the previous profile

```powershell
.\Manage-GmailStandalone.ps1 -Mode Restore
```

Restart JAWS. If you disabled the original Chrome extension to run the trial, re-enable it and refresh Gmail to return to that workflow.

To compile or refresh the separate `build` directory without switching profiles, run `.\Manage-GmailStandalone.ps1 -Mode Build`.
