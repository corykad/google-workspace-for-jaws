# Google Workspace for JAWS 1.4.11-dev.8 (Standalone JAWS Scripts)

Pure JAWS script-only productivity suite for Standard Gmail (`mail.google.com`) and Google Calendar (`calendar.google.com`) in Google Chrome and Microsoft Edge, plus an optional `Ctrl+Alt+Shift+G` Google Workspace Launcher and optional Results Viewer fallback.

## Documentation

- **Complete Offline User Manual:** [docs/USER_GUIDE.html](docs/USER_GUIDE.html) (semantic HTML5, 12 chapters, 24 step-by-step tutorials, 22 FAQs, zero external assets or JavaScript)
- **Quick-Start Guide:** [docs/QUICK_START.txt](docs/QUICK_START.txt)
- **Gmail Keyboard Reference:** [SHORTCUTS.txt](SHORTCUTS.txt)
- **Google Calendar Keyboard Reference:** [CALENDAR_SHORTCUTS.txt](CALENDAR_SHORTCUTS.txt)
- **Portable Extraction Guide:** [PORTABLE_INSTALL.txt](PORTABLE_INSTALL.txt)
- **Integrated Help & Learning Center:** Press `JAWSKey+H` (Semantic HTML Keyboard Reference), `JAWSKey+F1` (Context Help), `Alt+Shift+F1` (12-chapter Help Center), or `Alt+Shift+F2` (10-lesson Interactive Learning Center with Safe Practice Mode). First-time users also receive an accessible Welcome onboarding dialog on first launch.

## Installation & Rollback

**Development status:** Version 1.4.11-dev.8 is a maintenance candidate. JAWS 2027 Chrome opening latency reduction is verified. Wider live acceptance remains pending.

- **Setup Installer:** Run `dist\GoogleWorkspaceForJAWS-1.4.11-dev.8-Setup.exe` (build with `.\installer\Build-Installer.ps1`). Installs Gmail, Calendar, documentation, and optional Launcher without administrator rights and backs up existing user scripts automatically.
- **Portable ZIP:** Extract `dist\GoogleWorkspaceForJAWS-1.4.11-dev.8-Portable.zip` and follow `PORTABLE_INSTALL.txt` (candidate package; live acceptance pending).
- **CLI Manager (Developer / PowerShell):**
  - Install/Update: `.\Manage-GmailStandalone.ps1 -Mode InstallOrUpdate -Component All -All`
  - Build only: `.\Manage-GmailStandalone.ps1 -Mode Build -Component All`
  - Clean Restore / Rollback: `.\Manage-GmailStandalone.ps1 -Mode Restore -Component All -All`
- **Verification:** Restart JAWS, enable **Keyboard shortcuts** in Gmail Settings and Google Calendar Settings, and press `JAWSKey+Q` or `Ctrl+Shift+F12` (`Gmail standalone 1.4.11-dev.8` / `Google Calendar standalone 1.4.11-dev.8`).

## Updates

Starting with the first updater-enabled Setup release, select **Automatically install verified stable Google Workspace for JAWS updates** during installation. Windows checks public [GitHub Releases](https://github.com/corykad/google-workspace-for-jaws/releases) at sign-in and daily at 10 AM. Updates verify the release asset's SHA-256 digest, preserve installed JAWS component/version pairs, and run without administrator rights. Restart JAWS when convenient to activate updated scripts.

The Start menu group includes Check for Updates, Install Available Update, Enable Automatic Updates and Disable Automatic Updates. The update log is in %LOCALAPPDATA%\GoogleWorkspaceForJAWS\Updates\update.log. Portable users can run Update-GoogleWorkspace.ps1 with -Mode Check or -Mode Download and follow PORTABLE_INSTALL.txt.

Publish each stable release with a matching vMAJOR.MINOR.PATCH tag, the versioned Setup and Portable assets, and GitHub-provided SHA-256 asset digests. Increment the version before releasing changes.

## Gmail for JAWS 1.4.11-dev.8

- **Navigation:** `Up`/`Down`, `Home`/`End`, `Page Up`/`Page Down` clear selection and announce each conversation header cleanly. `Shift+Up`/`Down`, `Ctrl+Up`/`Down`, and `Ctrl+Space` support multi-message selection.
- **Improved Native Reader (Default):** `Enter` opens the conversation and restricts Virtual PC Cursor to the message body while keeping JAWS Quick Navigation (`H`, `K`, `T`, `L`, `1`–`6`) active. `Alt+1`–`Alt+5` announce cached From, To, Cc, Date, and Subject headers (double-press copies to clipboard). `Escape` returns to the originating conversation row.
- **Conversations & Threads:** `Right Arrow` (from list) or `Alt+Shift+T` (in an open conversation) opens the Thread Chooser with message senders, dates, and body previews.
- **Composition & Sending:** `Ctrl+N`, `Ctrl+R`, `Ctrl+Shift+R`, `Ctrl+F` open compose/reply/forward in Forms Mode with streamlined `Tab`/`Shift+Tab` and direct jumps (`Alt+1`–`Alt+5`). `Ctrl+Enter` confirms and verifies positive Gmail send completion. `Escape` prompts `Save / Discard / Keep editing` when modified.
- **Search:** `Ctrl+E` focuses and selects Search mail. `Alt+Shift+E` opens Gmail's native Sort menu (`Most recent` / `Most relevant`, which Gmail persists across searches). `Alt+Shift+O` opens Advanced Search. On multi-message search results, ambiguous replies are blocked until you choose the matching message with `Alt+Shift+T`.
- **Management & Attachments:** `Delete`/`Ctrl+D`, `Ctrl+Shift+A` (Archive), `Ctrl+Q`/`Ctrl+U` (Read/Unread), `Ctrl+Shift+V` (Move to), `Alt+2` (Folders/Labels), `Alt+Shift+H` (Attachments), `Alt+Shift+U` (Undo), `Alt+Shift+R` (toggle optional Results Viewer fallback), `Alt+Shift+L` (Suspend/Resume scripts).

## Google Calendar for JAWS 1.4.11-dev.8

- **Views & Navigation:** `Alt+1`–`Alt+5` switch Day, Week, Month, 4-Day, and Schedule views. `Up`/`Down`/`Home`/`End` browse visible events with single-spoken titles and positions. `Page Up`/`Page Down` move periods, `Alt+Home` jumps to Today, `Ctrl+G` goes to Date, `Ctrl+E` searches, `Alt+Shift+D` reads a Schedule Briefing, `Alt+Shift+N` jumps to the next upcoming event, and `Alt+Shift+C` toggles calendar visibility.
- **Event Details:** `Enter` opens Event Details in a fast native restricted Virtual Cursor reader. `Alt+Shift+Y` copies meeting links or details; `Alt+Shift+R` opens RSVP; `Alt+Shift+J` joins online meetings.
- **Outlook-Style Event Editor:** `Ctrl+N` creates a new event focused in Title; `Ctrl+Shift+E` edits the selected event. `Tab`/`Shift+Tab` moves in streamlined Outlook order (`Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save`, skipping times for All Day; `Alt+Shift+T` toggles full native order). `Alt+1`–`Alt+9` jump directly to fields, and `Alt+0`/`Alt+Shift+O` open Advanced Options. `Ctrl+S`/`Ctrl+Enter` verifies save completion; `Escape` closes immediately if untouched or prompts `Keep / Save / Discard` if modified.

## Automated Offline Regression Suite

Run `.\Test-Standalone.ps1` to verify:
1. Version synchronization and documentation drift checks (`docs/commands.json`, `USER_GUIDE.html`, `QUICK_START.txt`, `.jkm`, `.jss`)
2. Static JSL call-graph and JAWS 2026 compatibility audit
3. Compilation against JAWS versions installed on the test machine (currently JAWS 2027 only)
4. Isolated clean install, upgrade, and rollback verification
5. Accessibility XML fixture assertions
