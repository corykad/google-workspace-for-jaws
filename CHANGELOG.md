# Changelog

## 1.2.2 (December 22, 2026)

- **Hands-Free Spoken Auto-Updater & Automatic JAWS Restart**: Upgraded the pure-JAWS one-click updater (`Ctrl+Alt+Shift+G` and `Alt+Shift+F1`) and native Inno Setup installer so automatic updates clearly announce downloading, download complete, installing, and completion through JAWS, then automatically restart JAWS when finished — 100% native JAWS + Inno Setup, zero PowerShell.

## 1.2.1 (December 22, 2026)

- **Gmail Reader Cursor-Reset Fix**: Fixed intermittent jump-to-top-of-message when Gmail lazy-loads images or mutates the DOM while reading an email. Reader restriction recovery (`GfjRelockNativeReaderBody`, `GfjVerifyNativeReaderBoundary`, `GfjReclaimVerifiedReaderRestriction`) now captures the live reading line (including blank-line offsets) before re-restricting, avoids poisoning saved rows with unrestricted full-page row numbers, and scans the restricted virtual buffer directly so mixed text/link lines and SayAll/quick-key positions stay anchored instead of resetting to line 1.

## 1.2.0 (December 22, 2026)

- **One-Click Pure-JAWS Auto-Updater (Zero PowerShell)**: Upgraded **Check for Updates (GitHub)** across the Global Workspace Launcher (`Ctrl+Alt+Shift+G`), Gmail, Google Calendar, and Google Contacts (`Alt+Shift+F1`) to download `GoogleWorkspaceForJAWS-<version>-Setup.exe` directly via built-in Windows COM (`WinHttp` + `ADODB.Stream`) and run it automatically (`/SILENT /NORESTART`), or open the interactive Setup wizard / GitHub release page on demand.

## 1.1.0 (December 22, 2026)

- **Gmail Compose & Editor `Right Arrow` Speech Fix**: Fixed `Script GfjOpenThread ()` in `GmailStandalone.jss` so pressing `Right Arrow` inside Compose/Reply `Message Body`, `Subject`, `To`, `Search`, and other non-VPC edit fields delegates to `PerformScript SayNextCharacter()` instead of `TypeCurrentScriptKey()`. Previously, arrowing right through a word read only 1–3 letters before going silent until another key reset it.
- **Regression Coverage**: Added a `Test-Standalone.ps1` assertion ensuring `GfjOpenThread` always delegates non-row `Right Arrow` presses to `PerformScript SayNextCharacter()`.

## 1.0.0 (December 21, 2026)

Initial public release of **Google Workspace for JAWS** — a 100% native, zero-PowerShell JAWS script suite for **Gmail**, **Google Calendar**, and **Google Contacts** in Google Chrome and Microsoft Edge (JAWS 2024–2027).

- **Gmail for JAWS**: Improved Native Reader with strict body lock and exact row restoration, instant Alt+1–Alt+5 header reading, Outlook Compose/Reply/Forward with native JAWS send confirmation and draft safety, Thread Chooser, Search/Sort, Folders/Labels, Attachments, Undo, and optional Results Viewer fallback (Alt+Shift+R).
- **Google Calendar for JAWS**: Streamlined Outlook appointment editor (Ctrl+N, Tab/Shift+Tab, Alt+1–Alt+9, Alt+Shift+T, smart Escape, positive-evidence Ctrl+S), Day/Week/Month/4-Day/Schedule views, Schedule briefing, Next Upcoming Event, RSVP/Join Meeting, and fast native Event Details reader.
- **Google Contacts for JAWS**: Clean contact list with duplicate-name identity protection, dedicated Contact Details reader (Alt+1–Alt+9 with double-tap copy), streamlined Contact editor (Ctrl+N/Ctrl+Shift+E), Views & Labels (Alt+Shift+V), native Merge & fix duplicate review (Alt+Shift+M), and confirmed Gmail/Calendar draft integration.
- **Global Pure-JAWS Workspace Launcher (Ctrl+Alt+Shift+G)**: Optional non-destructive global JAWS launcher (Leasey-safe myExtensions.jss + default.jkm integration, plus in-app fallback) for instant access to Mail, Calendar, Contacts, Drive, Tasks, native GitHub Check for Updates, and User Guide from anywhere in Windows — zero PowerShell.
- **Built-In Semantic Help Center & Safe Practice Learning Center**: Heading-navigable Help (JAWSKey+F1, JAWSKey+H, Alt+Shift+F1) with native Check for Updates and 17 Safe Practice lessons (Alt+Shift+F2).
- **Zero-PowerShell Packaging**: Native Inno Setup installer (GoogleWorkspaceForJAWS-1.0.0-Setup.exe) with exact per-(Component, JAWSVersion) backup/rollback and zero-PowerShell GoogleWorkspaceForJAWS-1.0.0-Portable.zip.
