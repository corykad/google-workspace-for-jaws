# Google Workspace for JAWS 1.4.0 — Release Notes

**Release Date:** December 28, 2026  
**Screen Reader Support:** Live-verified on **JAWS 2027** (`enu`); prebuilt binaries compiled, parity-checked, and install/rollback-verified for **JAWS 2026** and **JAWS 2027** (live JAWS 2026 runtime deferred). Source files are also included for JAWS 2024–2025 (unverified in this release cycle; require local compilation).  
**Browser Support:** Live-verified on **Google Chrome**. **Microsoft Edge** (Chromium) shares the same `Chrome_RenderWidgetHostHWND` architecture and is targeted for compatibility, with live Edge runtime verification deferred.  
**Deployment:** Script-only runtime — ordinary usage works by extracting the JAWS scripts into your JAWS user settings folder with no browser extensions, companion executables, administrator privileges, Leasey dependency, or mandatory PowerShell execution.

---

## What's New in 1.4.0

### 1. Google Chat & Spaces for JAWS (`chat.google.com`)
A fast, calm, MSN Messenger / AIM-inspired desktop experience for standalone Google Chat and Spaces:
- **Unified Conversation List:** `Up` / `Down` / `Home` / `End` navigate Direct Messages and Spaces in one list with concise single-spoken summaries and unread status.
- **Fast Open & Return:** `Enter` opens the focused conversation into the Message input box; `Escape` returns to your originating row in the Conversation List.
- **Recent Message Reader & Copy:** `Alt+1` through `Alt+9` and `Alt+0` read the 10 most recent messages with sender attribution (`You` vs other participants, including grouped continuation messages). Double-tap `Alt+1`–`Alt+0` to copy that message to the clipboard.
- **Auto-Speak & Transcript Inspection:** Toggle incoming message announcements with `Alt+Shift+M`, review conversation history in the Virtual Viewer with `Alt+Shift+H`, inspect the last message with `Alt+Shift+V`, or hear status with `Alt+Shift+W`.
- **Quick Switchers & Creation:** `Ctrl+K` (all chats & spaces), `Alt+Shift+D` (Direct Messages), `Alt+Shift+S` (Spaces), `Ctrl+Shift+U` (next unread), `Ctrl+E` (Search chat), and `Ctrl+N` (Start a new Direct Message, Create a Space, or Browse Spaces).
- **Browse Spaces (`Alt+Shift+B`):** Focuses `Search spaces`, supports arrow-key navigation through results (`Up` from item 1 returns to Search), provides a Preview / Join Action Picker, and returns cleanly with `Escape`. *(See Deferred Verification below for org-account multi-space preview and live join status on 1.4.0.)*
- **Conversation Actions:** `Applications` / `Shift+F10` / `Alt+Shift+O` open the Options menu; `Delete` prompts for confirmation before deleting, leaving, or hiding a conversation.
- **First-Class Packaging:** Included in both `Setup.exe` (selectable `Google Chat and Spaces` component with Start Menu/Desktop shortcuts and uninstall rollback) and `Portable.zip` (with `CHAT_SHORTCUTS.txt` and 37 Chat commands in `docs/commands.json`).

### 2. Native JAWS-Style Help System Across All Four Apps
- Reworked `JAWSKey+H` (Command Reference), `JAWSKey+F1` (context-sensitive Help), and `Alt+Shift+F1` (Help Center) across Gmail, Calendar, Contacts, and Chat to match Freedom Scientific's native JAWS Help style.
- Beginner-friendly layout: one command per line, no redundant `"Section: "` prefixes, real semantic `h1`/`h2` headings navigable via `H`, `Shift+H`, and `JAWSKey+F6`, clickable Table of Contents and footer links, and 1st-press `Escape` restoration.

### 3. Reliability, Freeze Prevention & Performance Improvements
- **Alt-Tab & Electron Freeze Mitigation:** Enforced a strict `Chrome_RenderWidgetHostHWND` whitelist across all four apps, canceled pending background timers and jobs on `AutoFinishEvent()` when switching away from the browser, and added focus/restriction re-verification inside `GfjFindLineInRestrictedBuffer()`, `GfjRelockNativeReaderBody()`, `GfjVerifyNativeReaderBoundary()`, and `GfjRestoreKnownReaderBody()`. This resolved the reproduced Electron/Alt-Tab freeze in live testing (verified across a 140-step multi-app switching pass with 0 freezes).
- **Standard JAWS Keymap Overrides in Chat:** Refactored Chat's core navigation/action keys (`Enter`, `Escape`, `Up`, `Down`, `Home`, `End`, `Delete`) to standard built-in JAWS script overrides, resolving "Unknown script call" errors when typing and pressing `Enter` or `Escape` in the Chrome Address Bar.
- **Faster Gmail Deletion:** Instant Inbox deletions measured at ~78–125 ms; tightened fallback deletion timers to 300 ms and reduced non-`btb` checkbox fallback waits from 3 polls to 1 poll.
- **Gmail Compose & Reader Fixes:** Verified `Ctrl+Enter` sending directly from the Subject field with a single `Message sent.` announcement and Inbox focus restoration; resolved `Ctrl+K` Insert Link dialog `Enter` handling, deep compose `Alt+4` Subject lookup (depth 18), `Refresh()` restriction recovery + 1st-press `Escape`, and post-draft unnamed Inbox group auto-recovery.
- **Google Calendar Fixes:** Prevented `Ctrl+N` from leaking a new browser window after tab switches and added enterprise Workspace Calendar title recognition.
- **Google Contacts Fixes:** Fixed `H`/`Shift+H` heading navigation in Contacts Help (`GconIsHelpHeadingLine`), verified duplicate-name identity protection (`CONT-03`) and Merge & Fix review/cancel/merge (`CONT-16`) on disposable fixtures, and preserved Contact Details identity across Help dialogs.
- **Global & In-App Workspace Launcher (`Ctrl+Alt+Shift+G`):** Aligned all four apps' launchers to include Google Chat and synchronized version `1.4.0` across scripts, launcher, installer, updater, and documentation.
- **Privacy-Safe Flight Recorder (`Ctrl+Alt+Shift+D`):** Opt-in diagnostics (OFF by default for public users; logs no message prose, contact details, or private URLs) to assist with troubleshooting timing issues.

---

## Verification Scope & Deferred Checks

### Verified Live on 1.4.0 (JAWS 2027 `enu` + Google Chrome)
- **Gmail:** Native message reader on ordinary rich HTML messages (links, graphics, invisible preview-padding skip, `Alt+1`–`Alt+5` cached headers, `Ctrl+Right` word nav, 1st-press `Escape`), `Ctrl+Enter` sending directly from Subject with verified delivery and single announcement, fast Inbox deletion (78–125 ms), `Ctrl+K` link dialog, `Refresh()` relock, Help (`Insert+H`, `H`/`Shift+H`, `Insert+F6`, 1st-press `Escape`), and Launcher.
- **Google Calendar:** `Ctrl+N` after tab switch, streamlined `Tab`/`Shift+Tab`, `Alt+0`, `Alt+Shift+T`, untouched `Escape`, view switching, and Help.
- **Google Contacts:** List navigation, Contact Details reader, `CONT-03` duplicate-name identity protection after list reordering & editing, `CONT-16` Merge & Fix review, cancel without mutation, confirmed merge preserving all fields, Help (`H`/`Shift+H`/`Escape`), and safe delete/cleanup.
- **Google Chat (`chat.google.com`):** Conversation List navigation, opening into Message input, actual message send & delivery (`CHAT-20`, zero duplicates, post-send input focus, `Alt+1`–`Alt+3` ordering), `CHAT-05` double-tap `Alt+1` clipboard copy, `Ctrl+N` & New DM dropdown arrowing, `Ctrl+E` Search chat, `Ctrl+K` switcher, `Alt+Shift+B` Browse Spaces focus/Escape, `Alt+Shift+H`/`V`/`W`/`M`, `Shift+F10`, Chrome Address Bar `Alt+D` -> `Escape`/`Enter` (0 unknown script calls), Help, and Flight Recorder.
- **Automated & Packaging Gates:** Full 10-group `Test-Standalone.ps1` (including interactive Launcher Win32 ListBox keyboard tests), JAWS 2026 & 2027 native compilation, 10/10 byte-for-byte binary parity, isolated Inno Setup install/uninstall exact rollback, and `Update-GoogleWorkspace.ps1` 4-app + Launcher component verification.

### Deferred / Not Live-Verified on 1.4.0
- **Embedded Gmail `#chat` (`CHAT-15`):** Requires enabling Google Chat inside Gmail Settings (`Settings → Chat and Meet`); standalone `chat.google.com` is live-verified, while embedded `#chat` remains unverified live on 1.4.0.
- **Chat Delete/Leave/Hide (`CHAT-11`), Org Multi-Space Browse Preview (`CHAT-13`), and Live Space Join (`CHAT-14`):** Deferred pending authorized disposable conversation/Space fixtures and an organization account with browsable Spaces (prior dev build verified `CHAT-11` and `CHAT-13` on Dec 26).
- **Gmail Report Spam (`KEY-033`, `KEY-069`):** Deferred (no disposable spam-safe sender available).
- **Enterprise Read-Only Directory Contacts (`CONT-11`):** Deferred (no enterprise Google Workspace directory on the test account).
- **Platform & Hardware Checks:** Live Microsoft Edge runtime, live JAWS 2026 runtime (compile/packaging/rollback verified), JAWS 2024–2025 local compilation/runtime, and physical tactile Braille display verification.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.0-Setup.exe` (`2,359,620` bytes): `1BBB8330D3270CC923921651917B7CC02247CC7C7D1EA7231C47688CAACFF48B`
- `GoogleWorkspaceForJAWS-1.4.0-Portable.zip` (`804,038` bytes): `AFC83AE5628FA0C25609715BC25A31C3CF396441D2A477D2E1E76933591AA7D0`
