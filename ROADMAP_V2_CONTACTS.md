# Version 2 Roadmap — Google Contacts for JAWS

**Status:** Planned for Version 2 (`v2-google-contacts` branch created from Version `1.2.0` release baseline).  
**Important:** Google Contacts is **not implemented in Version 1 (`1.2.0`)**. Version 1 ships Outlook-style Gmail, Google Calendar, Semantic HTML Help Center, Interactive Learning Center, and the optional Workspace Launcher.

## 1. Product Vision

Extend **Google Workspace for JAWS** to `contacts.google.com` with the same Microsoft Outlook-inspired desktop productivity model, automatic Virtual PC Cursor management, fast responsiveness, and **strictly script-only native JAWS deployment** (zero companion executables, zero WebView2, zero browser extensions, zero OAuth/API credentials, zero administrator privileges).

## 2. Planned Script Architecture (`contacts.google.com.jsb`)

- Modular pure-JSL source under `jaws-only/contacts/`:
  - `GconCore.jss`: domain detection (`contacts.google.com`), automatic VPC management (off in contact list, restricted VPC in contact details), IA2/UIA fast-path navigation, and speech hygiene.
  - `GconActions.jss`: Outlook-style contact creation, editing, streamlined `Tab`/`Shift+Tab` field order, direct field shortcuts, search, labels/groups, merge/duplicates, delete with confirmation, and undo.
  - `GconHelp.jss`: semantic HTML `JAWSKey+H` Keyboard Reference, `JAWSKey+F1` Context-Sensitive Help, and `Alt+Shift+F1` Help Center integration.
  - `GconLearn.jss`: safe simulated practice lessons for Google Contacts integrated into the `Alt+Shift+F2` Interactive Learning Center.
  - `contacts.google.com.jkm`: consistent keybindings across `[Common Keys]`, `[Desktop Keys]`, `[Laptop Keys]`, and `[Virtual Keys]`.

## 3. Planned User Experience (Outlook People Parity)

| Workflow | Planned Shortcut | Planned Behavior |
|---|---|---|
| Browse contacts | `Up`/`Down`, `Home`/`End`, `Page Up`/`Page Down` | Single-spoken summary (Name, Email, Phone, Organization) with Virtual PC Cursor off |
| Open contact details | `Enter` | Restricted native Virtual Cursor reader on the contact card; `Escape` returns to exact list row |
| Copy contact fields | `Alt+1`..`Alt+5` (double-tap copies) | Read/copy Name, Primary Email, Primary Phone, Company/Title, Notes |
| Quick Search | `Ctrl+E` | Focus and select Contacts search box; `Escape` restores originating list row |
| New Contact | `Ctrl+N` | Open new contact form focused on First Name with streamlined `Tab`/`Shift+Tab` (`First -> Last -> Email -> Phone -> Company -> Job Title -> Notes -> Save`, `Alt+Shift+T` full-order toggle) |
| Edit Contact | `Ctrl+Shift+E` | Edit focused contact in streamlined field order |
| Save Contact | `Ctrl+S` / `Ctrl+Enter` | Positive save confirmation from Google Contacts |
| Delete Contact | `Delete` / `Ctrl+D` | Safe confirmation prompt before deleting; `Alt+Shift+U` Undo |
| Labels / Contact Groups | `Alt+2` or `Ctrl+Shift+L` | Accessible chooser for Frequently Contacted, Directory, Trash, and custom contact labels |
| Email / Call Action | `Ctrl+M` / `Alt+Shift+M` | Start a Gmail message to the focused contact (delegating cleanly to Gmail) |
| Multi-select | `Ctrl+Space`, `Shift+Up`/`Down` | Select multiple contacts for labeling, exporting, or deleting |

## 4. Packaging & Verification Plan for Version 2

1. Add `Contacts` component to `Manage-GmailStandalone.ps1`, `Build-Installer.ps1`, `GoogleWorkspaceForJAWS.iss`, and `Prebuilt\JAWS-2026` / `Prebuilt\JAWS-2027` in Portable ZIP.
2. Add automated offline structural, drift, JAWS 2026 call-graph, and Safe Practice isolation tests in `Test-Standalone.ps1`.
3. Live-verify all workflows against disposable test contacts (never modifying real contacts) in JAWS 2027 & Chrome, plus Edge and JAWS 2026 where available.
4. Update `USER_GUIDE.html`, `QUICK_START.txt`, `docs/commands.json`, and `TEST_MATRIX.csv` with `CONT-*` acceptance cases.
