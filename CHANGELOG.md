# Changelog

## 1.4.8 (December 30, 2026)

- **Rapid Back-to-Back Delete Safety (`GmailList.jss`)**: Disabled blind deletion when focus is not on a verified `wt_row` and blocked premature repeat `Delete`/`Archive` presses while a prior delete or focus recovery is still settling (or while focus is still on the just-deleted row ID), preventing wrong-message deletions during rapid deleting.
- **Instant `Escape` on Empty Accidental Compose (`GmailActions.jss`)**: Pressing `Escape` in an untouched blank Compose dialog (no recipients, blank Subject, blank Body) now discards it immediately without prompting.
- **Spam/Trash Permanent Delete Remember Choice (`GmailList.jss`)**: Added `"Delete forever and remember my choice"` (`SkipPermanentDeleteConfirm=1`) to the Spam/Trash permanent-delete dialog while keeping `Cancel` as the safe default.

## 1.4.7 (December 30, 2026)

- **Fixed Bug Report Upload Abort (`GfjBugCollectDomSkeleton`)**: Replaced `uia.ControlViewWalker` / `GetParentElement()` with JAWS's native `FSUIAGetFocusedElement()` + `FSUIAGetParentOfElement()` calls and removed `http.SetTimeouts()` so `Ctrl+Alt+Shift+D` -> `8. Send Bug Report to Developer` reliably collects the 8-level sanitized DOM skeleton, uploads over HTTPS, speaks the 4-character Report Code, and triggers Pushover notifications.

## 1.4.6 (December 30, 2026)

- **Self-Contained Bug Reporting & Portable Updater (`GfjBugReport.jss`)**: Inlined `GfjSendBugReportDialog()` and `GfjPortableScriptUpdate()` directly into all four domain apps (`Gmail`, `Calendar`, `Contacts`, `Chat`) so `Ctrl+Alt+Shift+D` -> `8. Send Bug Report to Developer` and `Alt+Shift+F1` -> Portable script-only update work reliably even without `myExtensions.jsb` (Portable, Leasey, and standalone installs).

## 1.4.5 (December 30, 2026)

- **Fixed "What's New" Guide Activation**: Deferred `GfjShowWhatsNewBugReportGuide()` through `GfjOpenPendingHtmlHelp` so choosing Option 1 in the one-time What's New dialog opens the HTML guide cleanly after modal dialog teardown.
- **Fixed Automatic JAWS Restart After Updates**: Added automatic `RestartWithoutDump` to the Zero-EXE Portable script-only updater and a `jfw.exe /Restart` fallback to `Setup.exe` auto-updates (`/GFJAUTOUPDATE`).

## 1.4.4 (December 30, 2026)

- **Privacy-Safe Bug Reporting & Flight Recorder (`Ctrl+Alt+Shift+D` / `Ctrl+Alt+Shift+G`)**: Added opt-in diagnostic report collection and upload across all four apps (Gmail, Calendar, Contacts, Chat) and the Global Launcher. Collects zero private email/chat/contact prose—only JAWS version/language, browser, installed `.jsb` sizes, app settings, an 8-level sanitized UIA DOM skeleton, and recent Flight Recorder lines (now version-stamped `[v1.4.4]`)—with Virtual Viewer preview before sending and a spoken 4-character Report Code.
- **Zero-EXE Portable Script-Only Auto-Updater**: Added a `Portable script-only update (No .exe - best for locked-down work PCs)` option in Check for Updates (`Ctrl+Alt+Shift+G` and `Alt+Shift+F1`) that downloads `Portable.zip` and updates scripts straight into the user's JAWS settings folder using built-in Windows COM without running any `.exe` or PowerShell, while preserving `myExtensions.jss` and `default.jkm` (Leasey-safe).
- **One-Time What's New Notice**: Interactive `Setup.exe` installs and first-load Gmail sessions after silent/portable updates show a one-time accessible explanation of the new Bug Reporting system and Zero-EXE Portable Updater.

## 1.4.3 (December 28, 2026)

- **Instant, Stable Left-Arrow Labels Sidebar Navigation (`GfjMoveList`)**: Added a zero-XML instant passthrough for non-row controls in `GfjMoveList()` (eliminating full-DOM lag when arrowing `Up`/`Down` in Gmail's left Labels sidebar) and guarded unnamed group wrappers inside `NavigationRegion`/`Tree`/`TreeItem`/`ComplementaryRegion` so arrowing through labels never yanks focus back to the message list.

## 1.4.2 (December 28, 2026)

- **Gmail Empty-Folder Post-Send Recovery (`gfjResumeList`)**: Sending or deleting the last draft/message in a folder (e.g. `#drafts`) now detects an empty list after 3 quick polls and announces `"No messages in this folder."` instead of timing out with `"JAWS could not restore the original conversation row."`.
- **Chrome Profile Switcher (`Ctrl+Shift+M`) During Gmail Compose**: Added `GfjChromeProfileSwitcher` to invoke Chrome's `AvatarToolbarButton` via UIA so `Ctrl+Shift+M` opens the Chrome Profile Switcher even inside Gmail Compose (with native passthrough in Edge or outside Gmail), and updated `GfjThreadChooser` (`Alt+Shift+T`) to pass through when inside editors.

## 1.4.1 (December 28, 2026)

- **Gmail Reader Buffer-Scan Freeze Fix (`GfjFindLineInRestrictedBuffer`)**: Replaced the synchronous 400-line top-down scan with an outward search from `preferredRow` (`±1..25`), early exit on exact match, a `150`-line fallback cap, and a hard 250 ms `GetTickCount()` budget so reader boundary recovery cannot stall JAWS during thread/DOM transitions.
- **Inno Setup 7 & Build Pipeline Improvements**: Added Inno Setup 7 + 6 path detection in `Build-Installer.ps1`, replaced deprecated `FileCopy` with `CopyFile` in `GoogleWorkspaceForJAWS.iss`, and added `-WhatIf`-safe `Cleanup-Artifacts.ps1` (co-authored with Zuhair Mahmoud).
- **Version Bump (`1.4.1`)**: Synchronized all four apps, Global Launcher, installer, updater, and documentation to `1.4.1` so machines running earlier `1.4.0` builds cleanly receive this update.

## 1.4.0 (December 28, 2026)

- **Google Chat & Spaces for JAWS (`chat.google.com`)**: Added first-class standalone Google Chat & Spaces support with a unified MSN/AIM-style Conversation List (`Up`/`Down`/`Home`/`End`), fast `Enter`/`Escape` open and return, `Alt+1`–`Alt+9`/`Alt+0` recent message reader with sender attribution and double-tap clipboard copy, auto-speak toggle (`Alt+Shift+M`), transcript viewer (`Alt+Shift+H`), last-message viewer (`Alt+Shift+V`), quick switchers (`Ctrl+K`, `Alt+Shift+D`, `Alt+Shift+S`, `Ctrl+Shift+U`), Search (`Ctrl+E`), New Chat/Space (`Ctrl+N`), Browse Spaces (`Alt+Shift+B`), Options menu (`Shift+F10`/`Applications`), standard JAWS keymap overrides (resolving Chrome Address Bar "Unknown script call" errors), and full `Setup.exe`/`Portable.zip`/Updater packaging.
- **Native JAWS-Style Help Across All Four Apps**: Reworked `JAWSKey+H`, `JAWSKey+F1`, and `Alt+Shift+F1` across Gmail, Calendar, Contacts, and Chat with semantic `h1`/`h2` headings (`H`/`Shift+H`/`JAWSKey+F6`), clickable TOC and footer links, beginner-friendly formatting, and 1st-press `Escape` restoration; fixed Contacts Help `H`/`Shift+H` heading detection (`GconIsHelpHeadingLine`).
- **Alt-Tab / Electron Freeze Mitigation & 4-App Timer Teardown**: Enforced a strict `Chrome_RenderWidgetHostHWND` whitelist across all four apps, canceled pending timers/jobs on `AutoFinishEvent()` when switching windows, and added focus/restriction re-checks in Gmail native reader buffer/relock routines, resolving the reproduced Electron/Alt-Tab freeze in live testing.
- **Gmail, Calendar & Contacts Reliability & Speed**: Verified `Ctrl+Enter` sending directly from Gmail Subject with a single `Message sent.` announcement and Inbox focus restoration; tightened Gmail instant/fallback deletion timings (78–125 ms normal deletes); fixed Calendar `Ctrl+N` leaking a browser window after tab switches; verified Contacts duplicate-name identity protection and Merge & Fix review/cancel/merge; aligned the Global & In-App Workspace Launcher (`Ctrl+Alt+Shift+G`) across all four apps.
- **Verification Scope**: Live-verified end-to-end on JAWS 2027 (`enu`) + Google Chrome; JAWS 2026 prebuilt binaries verified for compilation, binary parity, and Setup/Uninstall rollback (live JAWS 2026, Microsoft Edge, JAWS 2024–2025, embedded Gmail `#chat`, enterprise read-only directory, and tactile Braille checks deferred).

## 1.3.0 (December 25, 2026)

- **Gmail `Ctrl+Enter` Send Freeze & Subject-Send Focus Fix**: Eliminated the ~30-second JAWS freeze after `Ctrl+Enter` by using a fast zero-XML UIA draft check first, spacing/capping send UIA and XML fallbacks, raising `GfjInvokeUiaDraftButton` and `GfjUiaDraftContainer` ancestor bounds to 18 (fixing `Alt+4` Subject and deep Compose fields), matching browser HWND in send-status and list-recovery checks, and automatically recovering Inbox row focus whenever a send drops focus onto an unnamed Inbox group.
- **Google Contacts `Enter` Contact Details Fix & Fast Row Cache**: Fixed two bugs that prevented `Enter` from opening the Contact Details Virtual Reader (`GconCurrentTabIdentity` now falls back to live render-widget HWND before the first tab-switch event, and `GconFocusRowByIndex` / `GconFocusedRowIndex` recover virtual-scrolled rows when Chrome leaves focus on `RootWebArea`). Added a live-ID-validated row cache so routine `Up`/`Down` arrowing skips full-DOM XML extraction.
- **Gmail `Ctrl+K` Insert Link & Reader Refresh `Escape` Fixes**: Kept Virtual PC Cursor off inside Gmail web dialogs (`GfjHasDialogAncestorFast`) and passed `Enter` directly through dialog edit fields; synced `giGfjReaderShellID` on redraw and recognized verified restricted readers after `Refresh()` so first-press `Escape` exits immediately.
- **Polling Hardening & Browser-Shortcut Leak Guards**: Spaced full-document retries across Gmail, Calendar, and Contacts with matched timeout budgets, and prevented `Ctrl+N`, `Ctrl+R`, `Ctrl+Shift+I`, `Ctrl+Shift+J`, `Ctrl+Shift+A`, `Ctrl+D`, `Ctrl+E`, and `Ctrl+S` from leaking destructive Chrome/Edge shortcuts while tabs settle or inside editors.
- **Opt-In Zero-Lag Flight Recorder (`Ctrl+Alt+Shift+D`)**: Added a privacy-safe diagnostic flight recorder (off by default; toggle via double-tap `Ctrl+Alt+Shift+D` or Global Launcher `Ctrl+Alt+Shift+G`) that logs expected-vs-actual mismatches, stalls, and manual bug snapshots to `%LOCALAPPDATA%\GmailForJAWS\flight-recorder.log` with zero private email/contact/calendar prose.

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
