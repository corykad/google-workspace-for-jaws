# Google Workspace for JAWS 1.4.0 — Release Notes

**Release Date:** December 28, 2026  
**Supported Screen Readers:** JAWS 2024–2027 (prebuilt binaries included for JAWS 2026 & 2027)  
**Supported Browsers:** Google Chrome and Microsoft Edge  
**Deployment:** 100% native JAWS scripts — zero browser extensions, zero companion executables, zero administrator privileges, zero Leasey dependency, and zero PowerShell required on end-user computers.

---

## What's New in 1.4.0

### 1. Google Chat & Spaces for JAWS (`chat.google.com`)
A fast, calm, MSN Messenger / AIM-inspired desktop experience for Google Chat and Spaces:
- **Unified Conversation List:** `Up` / `Down` / `Home` / `End` navigate Direct Messages and Spaces in one clean list with single-spoken summaries and unread status.
- **Instant Open & Return:** `Enter` opens the focused conversation directly into the Message input box; `Escape` returns straight to your exact row in the Conversation List.
- **Classic Recent Message Reader:** `Alt+1` through `Alt+9` and `Alt+0` read the 10 most recent messages with accurate sender attribution (`You` vs other people, including grouped continuation messages). Double-tap any `Alt+1`–`Alt+0` to copy that message to the clipboard.
- **Auto-Speak & Transcript Inspection:** Toggle incoming message announcements with `Alt+Shift+M`, review conversation history in the Virtual Viewer with `Alt+Shift+H`, inspect the last message with `Alt+Shift+V`, or hear status with `Alt+Shift+W`.
- **Quick Switchers & Creation:** `Ctrl+K` (all chats & spaces), `Alt+Shift+D` (Direct Messages), `Alt+Shift+S` (Spaces), `Ctrl+Shift+U` (next unread), `Ctrl+E` (Search chat), and `Ctrl+N` (Start a new Direct Message, Create a Space, or Browse Spaces).
- **Accessible Browse, Search & Join Spaces (`Alt+Shift+B`):** Focuses `Search spaces`, lets you browse results by arrow keys (`Up` from item 1 returns to Search), preview or join via a clean JAWS Action Picker, and return cleanly with `Escape`.
- **Conversation Actions:** `Applications` / `Shift+F10` / `Alt+Shift+O` open the Options menu; `Delete` safely confirms before deleting, leaving, or hiding a conversation.
- **First-Class Packaging:** Included in both `Setup.exe` (selectable `Google Chat and Spaces` component with Start Menu/Desktop shortcuts and exact uninstall rollback) and `Portable.zip` (with `CHAT_SHORTCUTS.txt` and 37 Chat commands in `docs/commands.json`).

### 2. Native JAWS-Style Help System Across All Four Apps
- Reworked `JAWSKey+H` (Command Reference), `JAWSKey+F1` (context-sensitive Help), and `Alt+Shift+F1` (Help Center) across Gmail, Calendar, Contacts, and Chat to match Freedom Scientific's native JAWS Help style.
- Clean beginner-friendly layout (one command per line, zero `"Section: "` prefix clutter, real semantic `h1`/`h2` headings navigable via `H`, `Shift+H`, and `JAWSKey+F6`, clickable Table of Contents and footer links, and reliable 1st-press `Escape` restoration).

### 3. Reliability, Freeze Prevention & Performance Improvements
- **Alt-Tab & Electron Freeze Prevention:** Enforced a strict `Chrome_RenderWidgetHostHWND` whitelist across all 4 apps, canceled all pending background timers and jobs immediately on `AutoFinishEvent()` when switching to any other window, and added focus/restriction re-verification inside `GfjFindLineInRestrictedBuffer()`, `GfjRelockNativeReaderBody()`, `GfjVerifyNativeReaderBoundary()`, and `GfjRestoreKnownReaderBody()` so Alt-Tabbing to Electron apps (such as VS Code / Antigravity) or Windows dialogs never freezes JAWS.
- **Faster Gmail Deletion:** Instant Inbox deletions run in ~80–125 ms; tightened fallback deletion timers and reduced non-`btb` checkbox fallback waits from 3 polls to 1 poll.
- **Gmail Compose & Reader Fixes:** Resolved `Ctrl+K` Insert Link dialog `Enter` handling, deep compose `Alt+4` Subject lookup (depth 18), `Refresh()` restriction recovery + 1st-press `Escape` back to exact Inbox row, and post-draft unnamed Inbox group auto-recovery.
- **Google Calendar Fixes:** Prevented `Ctrl+N` from leaking a new browser window after tab switches and added enterprise Workspace Calendar title recognition.
- **Google Contacts Fixes:** Fixed `H`/`Shift+H` heading navigation in Contacts Help (`GconIsHelpHeadingLine`), improved virtual-scroll `Enter` reliability on startup, and preserved Contact Details identity across Help dialogs.
- **Global & In-App Workspace Launcher (`Ctrl+Alt+Shift+G`):** Aligned all four apps' launchers to include Google Chat and synchronized version `1.4.0` across all scripts, launcher, installer, updater, and documentation.
- **Privacy-Safe Flight Recorder (`Ctrl+Alt+Shift+D`):** Opt-in diagnostics (OFF by default for public users; logs zero message prose, contact details, or private URLs) to help diagnose rare timing issues rapidly.

---

## Known Limitations
- Embedded Gmail `#chat` requires turning on Google Chat inside Gmail Settings (`Settings → Chat and Meet`); standalone `chat.google.com` is recommended for the fullest MSN/AIM workflow.
- Enterprise read-only directory contacts (`CONT-11`) and tactile Braille display output have not been independently re-verified on hardware in this release cycle.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.0-Setup.exe` (`2,359,620` bytes): `1BBB8330D3270CC923921651917B7CC02247CC7C7D1EA7231C47688CAACFF48B`
- `GoogleWorkspaceForJAWS-1.4.0-Portable.zip` (`804,038` bytes): `AFC83AE5628FA0C25609715BC25A31C3CF396441D2A477D2E1E76933591AA7D0`
