# Gmail for JAWS 0.5.4

Development release with the message list, conversation reader, and context-sensitive Gmail commands. Live Gmail, JAWS, and braille acceptance are pending.

## Install, update, and remove

1. Extract the release ZIP to a stable local directory, or use the workspace source.
2. Open chrome://extensions or edge://extensions in the target profile. Tab to Developer mode, enable it, and activate Load unpacked. Select the extension directory containing manifest.json.
3. Refresh Gmail. Start in a standard Inbox with the reading pane off. Tab to Message list and activate it.
4. For updates, replace the files in the same extension directory, activate Reload on the extension card, and refresh Gmail. Settings are stored in the extension's local browser storage. Removing the extension clears that storage.
5. To suspend or uninstall, disable or remove the extension from its card and refresh Gmail.

[Chrome installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world) and [Edge installation guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading).

### Automatic Forms Mode in Windows Chrome

The native helper is installed per Windows user and registered for the selected unpacked extension ID. To set it up on another machine, run `native\Install-FormsHost.ps1 -ExtensionId <id from chrome://extensions>` from PowerShell, then reload Gmail for JAWS and refresh Gmail. The helper can enter JAWS Forms Mode from a focused editor or activate supported Gmail buttons such as Expand all. It checks the foreground Chrome window and accessible control and receives no email content.

To unregister the helper, remove the `com.gmail_for_jaws.forms` key under `HKCU\Software\Google\Chrome\NativeMessagingHosts`. The executable and manifest are under `%LOCALAPPDATA%\GmailForJAWS\FormsHost`.

## Keyboard reference

- **Message list** — Up and Down move one conversation. Home and End move to the first and last loaded items. Page Up and Page Down move ten items. Enter opens, Space toggles selection, and Shift plus Up or Down selects a range when JAWS passes the keystroke through. **Gmail commands → Select a range from this conversation** also selects a range. **Delete** trashes and **E** archives from the focused list without an extra extension dialog. These shortcuts act on Gmail's selected set or the current row when nothing is selected. Escape exits the list. Tab leaves it.
- **Reading** — Use normal JAWS document commands. **Read message body** focuses the native body again if needed. **Escape** from a regular message returns to the same conversation row, including when Gmail moves focus to its toolbar. When you opened the message directly, the extension uses the originating folder or Gmail's Back control and matches the conversation in that list.
- **Dialogs** — **Escape** activates the dialog's Close or Cancel action. In the save-draft prompt, Escape chooses **Keep editing** and returns focus to the draft field.
- **Recovery** — After **Restore standard Gmail**, activate **Enable Gmail for JAWS**. Refresh the tab if you disabled the extension at Chrome level or if a Gmail layout change disrupts operation.

The listbox selection tracks the navigation item. A “Selected” indicator in the option label represents Gmail's checkbox. Summaries include sender, subject, date, and recognized status indicators.

The **Gmail commands** button is an optional way to open the same commands. It is hidden by default. Everything in it is available from the keyboard reference below. **Folders and labels** supports Up and Down, Home and End, Left and Right for branches, and Enter to open.

Use plain **R** for Reply or **F** for Forward from the focused message body. With the native JAWS keymap installed, **Ctrl+R** replies in Gmail and reloads elsewhere in Chrome.

### Delete in each folder

- **Inbox, All Mail, Sent, Starred, regular labels, and search results** — Delete moves the selected messages to Trash when Gmail offers Delete. If nothing is selected, it acts on the focused row.
- **Spam and Trash** — Gmail may offer **Delete forever** in place of Delete. The shortcut opens a confirmation for the exact selected messages. It never activates Delete all or Empty Trash.
- **Drafts** — Delete confirms any unrecoverable draft removal. If Gmail has no folder-level button, the shortcut opens a single draft and offers Save draft, Discard draft, or Keep editing.

### Keyboard layer

- **Alt+Shift+G** or **JAWS Key+Space**, then **Ctrl+Shift+G** opens the command layer. Press the keys in the tables below. **.** is the regular Period key, pressed and released before the next key. **/** searches all available commands by name.
- **Alt+Shift+C** composes, **Alt+Shift+L** focuses the list or returns from reading, and **Alt+Shift+H** opens attachments. Chrome exposes these assignments at `chrome://extensions/shortcuts`.
- **Alt+2** opens folders, **Alt+3** focuses the body, and **Alt+4** opens attachments from the message list or reader where applicable.
- **Ctrl+A** selects the loaded rows from the message list. **Ctrl+Q** marks read. **Ctrl+Comma** and **Ctrl+Period** move to the previous or next conversation from the reader. **Ctrl+Enter** opens Send confirmation in the draft editor.
- In the list, **Shift+Arrow**, **Shift+Home**, and **Shift+End** extend a selection. Reverse direction to shrink it. **Ctrl+Arrow** moves focus without changing the selection and **Ctrl+Space** toggles the focused row. **Delete** trashes the selection. **Ctrl+D** does the same if Chrome delivers the key to the list. Chrome can handle Ctrl+D as Bookmark first.
- **Right Arrow** on a conversation expands the Gmail thread and opens its message chooser. Use Up/Down and Enter to read a message. From the reader, **Alt+Up/Down** moves to the previous or next message within the same conversation. After choosing a message or moving within the thread, **Escape** opens the chooser on the message you were reading. **Escape** from there returns to the original conversation row. **Alt+Shift+H** lists attachments across the conversation, including attachments on older messages.
- With the native Outlook keymap installed, **Ctrl+N** composes, **Ctrl+R** replies, **Ctrl+Shift+R** replies to all, and **Ctrl+F** forwards in Gmail. The regular Chrome bindings remain available elsewhere.

### Native Outlook keys for JAWS 2027

Load the browser extension, run `native\Install-OutlookKeys.ps1`, and restart JAWS. The installer compiles the Freedom Scientific Gmail script installed on this computer together with the new bindings. It leaves the Chrome, Edge, and Default keymaps alone. To remove the Gmail overrides, run the same installer with `-Uninstall` and restart JAWS.

The native keymap also assigns **Ctrl+D** Trash, **Ctrl+Shift+A** Archive, **Ctrl+Q/U** Mark read/unread, **Ctrl+Shift+V** Move to, **Ctrl+E** Search, and **Ctrl+Shift+I** Inbox. In a conversation, **Alt+Up** reads the previous message and **Alt+Down** reads the next message. **JAWS Key+Space, then Ctrl+Shift+G** opens the command layer. The extra modifiers keep the existing JAWS Key+Space, G command available.

| Anywhere in the command layer | Keys after opening it |
|---|---|
| Focus message list, Compose, Search, Clear search | . L / . C / . S / . X |
| Inbox, Folders and labels, Undo | . I / . G / . U |
| Restore standard Gmail, Settings, Keyboard help | . V / . O / . K |
| Choose among multiple open drafts | . 9 |

| Message list actions | Keys after opening the layer |
|---|---|
| List, Compose, Search, Inbox, Folders | L / C / S / I / G |
| Toggle selection, Select a range, Select all, Clear selection | T / R / A / X |
| Archive, Trash, Undo | E / D / U |
| Mark read, Mark unread, Star, Importance | . Q / . W / . T / . J |
| Move to, Labels, Report spam, Snooze | . M / . B / . P / . Z |

| Reading actions | Keys after opening the layer |
|---|---|
| Reply, Reply All, Forward, Attachments | R / A / F / H |
| Choose a message, Next, Previous, Quoted content, Return to list | M / N / P / Q / L |
| First, Last, Expand all, Collapse all, Toggle current | . 1 / . 2 / . 3 / . 4 / . 5 |
| Conversation information, Read in order, Download all attachments | . 6 / . 7 / . 8 |
| Archive, Trash | E / D |
| Mark read, Mark unread, Star, Importance | . Q / . W / . T / . J |
| Move to, Labels, Report spam, Snooze | . M / . B / . P / . Z |

| Draft actions | Keys after opening the layer |
|---|---|
| Focus body, Check recipients, Add CC, Add BCC | B / R / C / D |
| Attach a file, Send, Save or discard, Focus subject | A / S / V / U |
| Read subject, Read draft, Draft attachments | . F / . Y / . H |
| Close and keep, Discard prompt | . R / . D |

**Settings** controls list and body focus, summary order and verbosity, the initial thread message, removal follow-up, standard Gmail navigation, quote visibility, confirmation, diagnostics, and supported list keys. Automatic JAWS Say All is pending. Start it with your normal JAWS command after the extension hands focus to the message.

## Backup and restoration

The active JAWS settings directory is under %APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu. The verified backup of 223 files is under %LOCALAPPDATA%\GmailForJAWS\Backups\JAWS2027-enu-20261202-130359\enu. Extension removal requires no JAWS restoration. To recover a separately changed JAWS file, exit JAWS, preserve the current file under a backup name, copy the corresponding snapshot file into Settings\enu, and restart JAWS.

## Troubleshooting and acceptance

If no supported list is found, use Gmail navigation. The adapter expects a standard list with visible subject and thread ID markers. If loading times out, use **Return to message list** or continue in Gmail.

Test Down, Enter, read, Escape, Down, Enter with a test message and JAWS. Check headings, links, tables, Say All, braille routing, and agreement between browser focus and the virtual cursor. Repeat for search, labels, two accounts, two tabs, and both installed browser script sets. Check dialog, compose, and attachment-preview focus separately. Avoid sending, trashing, or discarding during this test.

For automated testing, install Playwright in a development environment, run its Chromium installation, and run `node tests/browser-fixture.mjs`. Set `GFJ_BROWSER=msedge` to use installed Edge. The harness serves synthetic HTML under the Gmail URL.

[Acceptance checklist](docs/acceptance-checklist.txt) · [Architecture and verification](docs/architecture.md) · [Keyboard conflict report](docs/keyboard-conflicts.md) · [Changelog](CHANGELOG.md)






