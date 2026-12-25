
## Unreleased hardening candidate

- Spaced selected Gmail, Calendar and Contacts retries, skipped an unused Calendar details snapshot, and extended bounded Gmail compose-container lookup to find Subject in a deeper tree. The full standalone suite passed. Live coverage and open defects are recorded in HANDOFF.md and BUG_TRACKER.md.

# Changelog

## 2.0.2 — Launcher hotkey

- Changed the global Google Workspace Launcher shortcut to Ctrl+Alt+Shift+G because Google Drive for desktop registers Ctrl+Alt+G for search. Verified that the replacement registers successfully and opens the launcher with a physical keypress on Windows with JAWS 2027.
- Setup and portable launcher starts now restart an existing listener so the new shortcut takes effect immediately.

## 2.0.1 maintenance release

- Preserved Gemini's Gmail message-opening changes and avoided incomplete native reader indexes for large HTML messages. Restricted documents can resolve the focused message shell directly.
- Added optional automatic updates for Setup installations using public GitHub Releases, SHA-256 asset verification and the existing exact JAWS component/version installation records. Portable packages support verified update downloads.
- Reduced repeat Gmail heading-to-body latency from 4.2 seconds to 563–813 milliseconds in JAWS 2027 Chrome by using direct focus for a verified single-message shell. Installer compilation and isolated updater success, failure and retry passed. Fixed optional viewer backup integrity when adding viewer files during an upgrade and preserved original files during rollback. Wider live acceptance and public release are pending.

## After-release 2.0.0 maintenance patch (local verification)

- Gmail native message reading skips long, wholly invisible HTML preview-padding lines made of grapheme joiners, soft hyphens and spacing, while preserving visible content and ordinary blank lines. Physical Up and Down verified on the reported rich message in JAWS 2027 English with Chrome.
- Existing released packages remain unchanged. Package release of this patch is pending.

## Unreleased — Final 2.0.0 Acceptance, Edge Support, Learning/Search Fixes & Scoped Installer Rollback (December 20, 2026)

- **Workspace (`TEST_MATRIX.csv`) reached 256/259 Pass (98.8%)** and **Contacts (`CONTACTS_TEST_MATRIX.csv`) reached 21/25 Pass (84.0%, 0 Fail)** on `CORYDESKTOP` JAWS 2027 across Chrome and Microsoft Edge (`159.0.4402.72`).
- **Microsoft Edge compatibility**: Added resilient domain/path/title fallbacks in `jaws-only/calendar/GcalCore.jss` and `jaws-only/contacts/GconCore.jss` (handling Edge's zero-width-space title and Google Calendar's Contacts side-panel iframe) and added `msedge.JCF` / `contacts.google.com.JCF` `AppSettingsEnabled=0` detection to `jaws-only/Manage-GmailStandalone.ps1`.
- **Safe Practice `Enter` fix (`LEARN-06`)**: Added `GfjLearnSyncVpcForStep()` in `jaws-only/GmailLearn.jss` so all 3 Gmail Safe Practice `Enter` steps (L1S3, L2S2, L4S2) are intercepted cleanly without binding `Enter=` in `GmailStandalone.jkm`. Live-verified all 10 Safe Practice lessons (Gmail 1–6 + Calendar 7–10) and fresh-profile First-Run Welcome (`LEARN-08`).
- **Empty search results fix (`SRCH-11`)**: Un-gated `GfjCheckSearchResultFocus()` from `subtype == wt_row` and hardened `GfjExitSearchResults()` / `GfjUpdateSearchSort()` in `jaws-only/GmailStandalone.jss` and `jaws-only/GmailActions.jss`.
- **Contacts Help Center restoration (`CONT-20`) & Views/Labels (`CONT-13`)**: Fixed Contact Details identity preservation across `Alt+Shift+F1` Help Center modals in `jaws-only/contacts/GconCore.jss` & `GconHelp.jss`, and live-verified all 8 `Alt+Shift+V` Views & Labels destinations.
- **Exact per-`(Component, JAWSVersion)` installer rollback**: Replaced version-only `RestoreCsv` in `jaws-only/installer/GoogleWorkspaceForJAWS.iss` with pair tracking (`PreviousPairs`, `ReadPairs()`, `RememberPair()`, `RestorePairs()`) and matching assertions in `jaws-only/Test-Standalone.ps1`.
- **Final 2.0.0 packages (`jaws-only/dist/`)**: `GoogleWorkspaceForJAWS-2.0.0-Setup.exe` (`2,251,160 B`, SHA256 `5EECBEA8...`) and `GoogleWorkspaceForJAWS-2.0.0-Portable.zip` (`817,801 B`, SHA256 `56A17936...`, 62 entries with `Prebuilt/JAWS-2026` + `Prebuilt/JAWS-2027`, 0 `.ini`/`.log`).

## Unreleased — JAWS 2027 verification, tab-return lag fix & 2.0.0 packages (December 20, 2026)

- Live-verified the JAWS 2027 production 2.0.0 build on `CORYDESKTOP` (`HWND 4915352`): Gmail native body reading (`READ-06` -> Pass, 31 ms pure-native arrowing, zero relock loops, reversible speech, Calendar+Contacts tab round trips, Inbox negative control) and in-process `UserBuffer` Help (`HELP-01` & `HELP-02` -> Pass, `ResultsViewer.exe = 0`, 1st-press physical `Escape` across Gmail, Calendar, and Contacts).
- Eliminated a ~2.8 s redundant tab-return verify-job lag in `jaws-only/GmailStandalone.jss` (`GfjReclaimVerifiedReaderRestriction` single-jump anchor restore + `giGfjJob` guard in `GfjVerifyNativeReaderBoundary`), verified with a static lag audit (0 `Pause()`, only 2 `Delay(2)` inside `Alt+Shift+A` Attach Files) and the 9-group offline suite.
- Rebuilt unified `GoogleWorkspaceForJAWS-2.0.0-Setup.exe` (`1A63A490...`) and `GoogleWorkspaceForJAWS-2.0.0-Portable.zip` (`1D1289A9...`, 62 entries with BOTH `Prebuilt\JAWS-2026` and `Prebuilt\JAWS-2027`).

## Unreleased — reader return recovery

- Fixed three additional native Gmail message-body reading root causes on top of `42cef96`: (1) `GfjInGmail()` and `GfjReaderPathMatches()` now handle transient `GetDomainName()` drift (e.g. `contacts.google.com` from a sibling tab or Gmail side-panel iframe) and `#inbox` -> `#inbox/<threadId>` hash-lag on open; (2) `GfjRunJob()` now clears Forms Mode / enables Virtual PC Cursor on any tick once the message has focus when `GetFSXMLDomDocUnrestricted()` is unavailable (preventing the intermittent `forms 1 / no document` open timeout), and `GfjPositionAtBody()` refuses to complete while Forms Mode is active; (3) `GfjReclaimVerifiedReaderRestriction()` proactively reclaims verified reader restriction on return and across all reader navigation keys (`Up`/`Down`/`Home`/`End`/`PageUp`/`PageDown`/`RightArrow`/`Ctrl+Up`/`Ctrl+Down`/`Shift+Up`/`Shift+Down`), with expanded `Link`/`Heading`/`Paragraph` anchor indexing and full reader-ID cleanup in `GfjForgetConversation()`. Verified on JAWS 2027 candidate `B741B3A8...`; full everyday-use, CORYLONOVO, and `GFJ-BUG-HELP-ESC-01` acceptance remain open.
- Reclaim the native Gmail body restriction on the first arrow after an application return only when the saved account, document path, title, message and reader mode still match. JAWS can clear its vendor virtualization flag on return while leaving the reader's own position state intact. The December 19 desktop build passed repeated Contacts/Calendar returns on two already-read messages and an Inbox ownership negative control; full everyday-use and CORYLONOVO acceptance remain open.

## Unreleased 2.0.0 stabilization — December 19, 2026

- Recorded the ordinary Gmail body-boundary failure and two unsuccessful, reverted repairs. READ-06 remains release blocking.
- Scoped Setup uninstall to JAWS versions installed by this Setup across upgrades, with a fallback for older packages without the version manifest. Inno Setup compilation passed; live uninstall behavior remains to be verified.

## Google Workspace for JAWS 2.0.0 (v2-google-contacts — Outlook-Inspired Google Contacts)

- Gmail native reading verifies the target body ID and rejects exposed foreign body text while accepting empty browser XML wrappers. Standard navigation restores the configured Virtual PC Cursor option when leaving a reader. Physical Inbox arrows and older-message reply restoration were verified on JAWS 2027. Final acceptance remains in TEST_MATRIX.csv.
- Development browser testing reuses existing verified application tabs, supports handle-disambiguated activation and guards physical key dispatch against foreground changes and held modifiers.
- Gmail native line anchors now preserve individual lines in a single LF-delimited text node and restore the verified same-message anchor after a virtual-buffer refresh. JAWS 2027 live READ-01 through READ-05 passed.
- Contact Details closes when changing browser tabs or applications. Explicit Enter reopens the original contact. Repeated same-window and cross-account isolation tests passed, including training interception of a simulated Delete.
- The unified installer routes each selected component independently. Fresh release packages remain pending final acceptance.

- **Outlook-Inspired Google Contacts (`jaws-only/contacts/GconCore.jss`, `GconActions.jss`, `GconHelp.jss`, `GconLearn.jss`, `contacts.google.com.jkm`, `CONTACTS_SHORTCUTS.txt`):**
  - Built directly from a live UIA accessibility audit of authenticated `contacts.google.com` and `contacts.google.com/new` using 100% native JAWS scripts (zero companion executables, extensions, WebView2, or local contact databases).
  - **List & Identity:** Automatic VPC off in contact list, single-spoken concise summaries (`Up`/`Down`/`Home`/`End`/`Page Up`/`Page Down`), `Ctrl+Space` selection, `Alt+Shift+S` status, and fingerprint-based identity (`GconRowFingerprint`) distinguishing contacts with identical names.
  - **Contact Details Reader & Direct Fields:** `Enter` opens a restricted native Virtual PC Cursor reader (`Escape` returns to exact originating contact row). `Alt+1`–`Alt+9` read Name, Email, Phone, Company/Title, Address, Birthday, Notes, Labels, and Website (double-tap copies to clipboard with explicit user action only).
  - **Streamlined Outlook Contact Editor:** `Ctrl+N` (New Contact) and `Ctrl+Shift+E` (Edit Contact) land directly in `First name` with streamlined `Tab`/`Shift+Tab` (`First -> Last -> Company -> Job title -> Email -> Phone -> Address -> Birthday -> Notes -> Save`, `Alt+Shift+T` Full Native Tab toggle, `Alt+0`/`Alt+Shift+O` Advanced Options, `Alt+1`–`Alt+9` direct field jumps). Positive-evidence `Ctrl+S`/`Ctrl+Enter` save + smart `Escape` (`Keep editing | Save changes | Discard changes`).
  - **Search, Organization & Workspace Integration:** `Ctrl+E` Quick Search, `Alt+Shift+V` Views & Labels chooser (`Contacts`, `Frequent`, `Other contacts`, `Merge & fix`, `Trash`, and custom labels), `Alt+Shift+M` native Merge & fix duplicate review, `Alt+Shift+I` Import/Export/Print, confirmed `Delete`/`Ctrl+D` (never hijacks text `Delete` inside input fields), `Alt+Shift+U` Undo, `Alt+Shift+W` confirmed Gmail Compose draft (never auto-sends), and `Alt+Shift+K` confirmed draft Calendar meeting (never auto-invites).
  - **Semantic HTML5 Help & 7-Lesson Interactive Contacts Learning Center:** Real `<h1>`/`<h2>` + TOC `JAWSKey+H`, granular `JAWSKey+F1`, 12-chapter `Alt+Shift+F1` Help Center, and 7 Safe Simulated Practice lessons (`Alt+Shift+F2`) with strict HWND ownership isolation and separate `[Learning] ContactsCompletedMask` preserving Version 1 Gmail/Calendar progress.
- **Installer, Portable Packaging & 9-Group Regression Suite (`2.0.0`):**
  - Added selectable `contacts` component to `GoogleWorkspaceForJAWS.iss`, `Manage-GmailStandalone.ps1 -Component Contacts`, `Build-Installer.ps1` (`Prebuilt\JAWS-2026` & `Prebuilt\JAWS-2027`), `docs/commands.json` (119 total commands verified), `CONTACTS_TEST_MATRIX.csv`, and `Test-Standalone.ps1` (**9/9 groups PASS** across JAWS 2026 & 2027, 0 unresolved JSL calls, 0 dangling prototypes).
  - Earlier development packages `GoogleWorkspaceForJAWS-2.0.0-Setup.exe` and `GoogleWorkspaceForJAWS-2.0.0-Portable.zip` predate the current repairs. Fresh production packages remain pending. Version 1 (`1.2.0`) artifacts are preserved.

## Google Workspace for JAWS 1.2.0 (First Public Release Candidate)

- **Interactive First-Run Onboarding & 10-Lesson Learning Center (`jaws-only/GmailLearn.jss`, `jaws-only/calendar/GcalLearn.jss`, `GmailStandalone.jkm`, `calendar.google.com.jkm`):**
  - Added pure native JAWS script-only **Interactive Learning Center** reachable via **`Alt+Shift+F2`** in both Gmail and Google Calendar (zero companion apps, zero WebView2, zero external runtimes, zero `myExtensions` dependency, zero navigation overhead when inactive).
  - Implemented **First-Run Onboarding** (`GfjLearnCheckFirstRun` / `GcalLearnCheckFirstRun`): presents an accessible 4-option Welcome dialog once for fresh users (Start Interactive Training, Quick Introduction for Experienced Users, Explore Lessons 1–10, Skip), while silently detecting existing `GmailForJAWS.ini` upgraders (`OnboardingDone=1`) so upgraders are never interrupted.
  - Implemented **Safe Simulated Practice Mode** across a unified 10-lesson curriculum (Lessons 1–6 Gmail, Lessons 7–9 Calendar, Lesson 10 Independent Productivity) with representative fictional inbox/calendar data, real-keystroke recognition, wrong-key coaching, instant hints via `JAWSKey+F1`, Training Controls via `Alt+Shift+F2` (Repeat, Hint, Previous, Skip, Pause, Restart, Lesson Chooser, Exit), and compact numeric progress tracking in `GmailForJAWS.ini` (`[Learning]`, zero private email/calendar prose).
  - Enforced **strict Safe Practice ownership isolation** (`GfjLearnIsOwned` / `GcalLearnIsOwned` checking active flag + exact Chrome focus/browser HWND + `AutoFinishEvent` auto-pause) across every mutating Gmail and Calendar command (`GfjSend`, `GfjDelete`, `GfjDeleteOutlook`, `GfjArchive`, `GfjReportSpam`, `GfjCompose`, `GfjReply`, `GcalSaveEvent`, `GcalDeleteEvent`, `JAWSDelete`, `GcalRsvp`, `GcalNewEvent`, `GcalEditEvent`) — live-verified blocking `Delete` on a real Inbox row with zero data mutation.
- **Documentation, Drift Suite, V2 Roadmap & Release Packaging (`1.2.0`):**
  - Expanded `jaws-only/Test-Standalone.ps1` to **8 / 8 offline regression groups PASS** across JAWS 2026 & JAWS 2027 (54 Gmail + 36 Calendar = 90 commands verified in `docs/commands.json`, Group 8 Learning Center & Safe Practice isolation assertions, 0 unresolved calls, 0 dangling prototypes).
  - Updated `GmailHelp.jss`, `calendar/GcalHelp.jss`, `docs/USER_GUIDE.html`, `docs/QUICK_START.txt`, `SHORTCUTS.txt`, `CALENDAR_SHORTCUTS.txt`, `PORTABLE_INSTALL.txt`, `README.md`, and `jaws-only/README.md` to `1.2.0` with Learning Center documentation.
  - Added `ROADMAP_V2_CONTACTS.md` (Version 2 Google Contacts roadmap; not implemented in Version 1) and branched `v2-google-contacts` from the `1.2.0` release checkpoint.
  - Built and checksum-verified `GoogleWorkspaceForJAWS-1.2.0-Setup.exe` (`2,223,621` B) and `GoogleWorkspaceForJAWS-1.2.0-Portable.zip` (`633,399` B). `TEST_MATRIX.csv`: **257 cases — 225 Pass, 1 superseded historical Fail (`SRCH-03`), 31 Not tested**.

## Google Workspace for JAWS 1.1.41 (Final Release Candidate)

- **Genuine Semantic HTML5 Integrated Help System (`GmailHelp.jss`, `calendar/GcalHelp.jss`, `GmailStandalone.jkm`, `calendar.google.com.jkm`):**
  - Replaced plain-text virtual help buffers with structured semantic HTML5 documents rendered via JAWS's built-in Results Viewer HTML APIs (`UserBufferAddTextResultsViewer`, `UpdateResultsViewerTitle`, `UserBufferActivate`) — works on minimal native script-only installs without requiring `myExtensions.jss` or `ResultsViewer.jkm`.
  - Exposes real `<h1>`/`<h2>` headings (`H`, `Shift+H`, `JAWSKey+F6` Headings List), `<nav aria-label="Table of Contents">` with internal `<a href="#...">` anchor links, `Ctrl+F` find, `Say All`, Braille support, and native `Escape` closing/focus restoration.
  - Upgraded the interactive **Help Center** to 12 structured semantic HTML chapters reachable directly via **`Alt+Shift+F1`** (or double-pressing `JAWSKey+H`/`JAWSKey+F1`, now intercepted cleanly even while the help viewer is open).
  - Fixed all four `1.1.40` physical-test Help defects: eliminated `â€”` ANSI mojibake (pure ASCII dashes enforced in `Test-Standalone.ps1`), fixed Gmail Search field context detection (never mislabels Search or non-draft inputs as Compose), fixed `Escape` focus recovery from Help back to the message list, and fixed double-tap Help Center interception.
- **Documentation & Acceptance Reconciliation (`RELEASE_CHECKLIST.md`, `SHORTCUTS.txt`, `CALENDAR_SHORTCUTS.txt`, `docs/commands.json`, `TEST_MATRIX.csv`):**
  - Reconciled stale `1.1.39` checklist entries to `1.1.41` (7/7 offline groups PASS, 53 Gmail + 35 Calendar = 88 commands verified in `docs/commands.json`).
  - Added `SRCH-21` (`Pass`, formally documenting persistent native `Most recent` via `Alt+Shift+E` while preserving `SRCH-03` as historical evidence) and `HELP-09`. Corrected outdated Results Viewer default wording in `SHORTCUTS.txt`.
  - Fixed inline-reply physical `Ctrl+Enter` regression (live-verified post-restart on `GFJQA41K8Q`: `virtual 0, restricted 0`, single `"Message sent."`, exact original-message restoration), fixed `"Label-as"` hyphen match in `GfjBack()`, added `Alt+Shift+F1=GfjRvHelp` Workspace Help inside the optional Results Viewer reader (live-verified restoring the open email on `Escape`), completed 19 additional live Laptop/Virtual/Common/Help acceptance cases (`TEST_MATRIX.csv`: **220/249 Pass, 1 superseded historical Fail [`SRCH-03`], 28 Not tested**), modernized `CODEX_HANDOFF.md`, and rebuilt synchronized `GoogleWorkspaceForJAWS-1.1.41-Setup.exe` and `GoogleWorkspaceForJAWS-1.1.41-Portable.zip`.

## Google Workspace for JAWS 1.1.40 (Final Release Candidate)

- **Integrated JAWS Help Center & Context-Sensitive Help (`GmailStandalone.jss`, `calendar/GcalActions.jss`):**
  - Upgraded `JAWSKey+H` (`HotKeyHelp`) in both Gmail and Google Calendar to a clean, single-command-per-line Keyboard Reference with explicit context-dependent shortcut sections (`Alt+1`–`Alt+5` in Gmail list vs reader vs compose; `Alt+1`–`Alt+9` in Calendar grid vs Event Editor).
  - Upgraded `JAWSKey+F1` (`ScreenSensitiveHelp`) to granular context-sensitive help covering Search field, Advanced Search, Recipients, Subject, Message Body, Ambiguous search conversations, Native Reader, Search Results, Drafts/Trash/Spam/Inbox in Gmail, and every Event Editor field (Title, Start/End Date, Start/End Time, All Day, Location, Guests, Description, Save), Search, Go to Date, Event Details, and Calendar Grid in Google Calendar.
  - Added an interactive 8-chapter **Help Center** (`GfjShowHelpCenter` / `GcalShowHelpCenter` via `DlgSelectItemInList`) reachable by double-pressing `JAWSKey+H` or `JAWSKey+F1`. Uses safe line-by-line `UserBufferAddText` output and zero navigation overhead.
- **Comprehensive Offline Documentation & Automated Drift Protection (`jaws-only/docs/`, `Test-Standalone.ps1`, `README.md`, `jaws-only/README.md`):**
  - Added self-contained semantic HTML5 manual `jaws-only/docs/USER_GUIDE.html` (12 chapters, 24 step-by-step tutorials [12 Gmail + 12 Calendar], 22 troubleshooting FAQs, honest compatibility matrix, zero JavaScript or external assets) and plain-text `jaws-only/docs/QUICK_START.txt`.
  - Added canonical command inventory `jaws-only/docs/commands.json` (52 Gmail + 34 Calendar commands) with automated drift assertions in `jaws-only/Test-Standalone.ps1` (7/7 groups PASS across JAWS 2026 & 2027).
  - Replaced obsolete `0.5.4` browser-extension root `README.md` and cleaned up `jaws-only/README.md`.
- **Packaging & Release Candidate 1.1.40 (`installer/GoogleWorkspaceForJAWS.iss`, `installer/Build-Installer.ps1`):**
  - Bundled `docs/USER_GUIDE.html`, `docs/QUICK_START.txt`, and `docs/commands.json` into both `GoogleWorkspaceForJAWS-1.1.40-Setup.exe` (with Start Menu icons and optional post-install launch) and `GoogleWorkspaceForJAWS-1.1.40-Portable.zip`.
  - `TEST_MATRIX.csv`: **247 cases — 190 Pass, 1 Fail (`SRCH-03`), 56 Not tested**.

## Google Workspace for JAWS 1.1.39 (Release Candidate)

- **Gmail Search & Matching-Message Discovery (`GmailActions.jss`, `GmailStandalone.jss`, `GmailStandalone.jkm`, `SHORTCUTS.txt`):**
  - Retained `Ctrl+E` (fixed stray `/` after `search.SetFocus()`) and Gmail's native query syntax. Added `Alt+Shift+O` for Gmail's native Advanced search options and `Alt+Shift+E` for native Sort options (`Most relevant` / `Most recent`). Announces active sort order, reminds `"Alt Shift E opens sort options."` if a search differs from saved preference, and live-verified that Gmail persists `Most recent` across subsequent searches and Inbox navigation (`SRCH-04` Pass; `SRCH-03` automatic silent radio click remains a documented Chrome/Gmail UIA limitation).
  - Added search-origin row tracking (`Escape` returns to exact originating Inbox row in `+252 ms`, `SRCH-09`), opaque `[NativeOrigin]` `Path` hashing (zero plaintext search queries in INI), ambiguous multi-message search-thread choice guard (`gbGfjSearchNeedsMessageChoice` blocking `Ctrl+R`/`Ctrl+Shift+R`/`Ctrl+F` until chosen via `Alt+Shift+T`), and concise ~72-char body preview snippets (`GfjRvBodySnippet`) + highlight detection in `GfjShowThread` on search routes.
- **SEND-10 & Complete Send Acceptance (`SEND-01` through `SEND-09`):**
  - Fixed JSL `!= Null()` bug in `GfjUiaDraftContainer()` (`GmailActions.jss`) with proper JSL truthiness + `fallbackBodyContainer` for inline replies and tolerant `"message sent"` prefix matching in `GfjObserveSendStatus`.
  - Added `Control+Enter=GfjSend` to `[Virtual Keys]` and `[Laptop Keys]` in `GmailStandalone.jkm` (fixing `SEND-03` list-reply VPC edge case).
  - Live-verified `SEND-01`, `SEND-02`, `SEND-03`, `SEND-04`, `SEND-05`, `SEND-06`, `SEND-07`, `SEND-08`, `SEND-09`, `SEND-10`, and `SEARCH-02` (`RICH29` open `+326 ms`, zero timeout) on JAWS 2027 `enu`: `Alt+5` jumps `To -> Message Body` in `+144 ms`, every valid send delivers with a single `"Message sent."` announcement and exact focus restoration.
- **Test Coverage & 1.1.39 RC Packages:**
  - `TEST_MATRIX.csv`: **239 cases — 155 Pass, 1 Fail (`SRCH-03`), 83 Not tested**. All 6 groups of `jaws-only/Test-Standalone.ps1` PASS across JAWS 2026 & 2027. Rebuilt synchronized `1.1.39` `Setup.exe` and `Portable.zip`.

## Google Workspace for JAWS 1.1.38 (Release Candidate)

- **Outlook-style Google Calendar Appointment Editor & Responsiveness (`calendar/GcalCore.jss`, `calendar/GcalActions.jss`, `calendar/calendar.google.com.jkm`, `CALENDAR_SHORTCUTS.txt`, `Test-Standalone.ps1`):**
  - Implemented streamlined Outlook-style `Tab` / `Shift+Tab` field navigation (`GcalEditorTabStep`, mapped via built-in `Tab`/`ShiftTab` so Chrome UI never triggers unknown script calls): `Title -> Start date -> Start time -> End date -> End time -> All day -> Location -> Guests -> Description -> Save -> Title`, skipping Start/End time automatically when `All day` is checked, ignoring Google Calendar's auto-expanded empty `Guests` combobox unless typed/highlighted, and passing native `Tab` through on active menus, popups, dialogs, or advanced controls (zero keyboard traps).
  - Added `Alt+Shift+T` (`GcalToggleEditorTabMode`) to toggle between Streamlined Outlook Tab order and Full Google Calendar Tab order, plus `Alt+0` / `Alt+Shift+O` (`GcalAdvancedOptions`) opening an accessible chooser for all available advanced controls (Recurrence, Time zone, Google Meet, Calendar, Event color, Notifications, Availability, Visibility, Attachments, Guest permissions, Find a time).
  - Added dedicated `Alt+8` (End date) and `Alt+9` (All day) direct editor shortcuts alongside preserved `Alt+1`–`Alt+7`.
  - Upgraded `Escape` in Event Editor (`GcalCaptureEditorSnapshot`, `GcalEditorHasUnsavedChanges`): closes immediately with zero confirmation dialog when untouched, and prompts `Keep editing / Save event / Discard event` only when modified (suppressing duplicate discard confirmations).
  - Upgraded `Ctrl+S` / `Ctrl+Enter` (`gcalJobConfirmSaveDone`): requires positive completion evidence (editor closed + calendar active or save live-region confirmed), surfaces guest-invitation (`Send`/`Don't send`), recurring-edit, and validation/error alerts without false `"Event saved."` announcements, and focuses the saved event on return (`+460 ms` live).
  - Fixed physical `Enter` on Calendar events (`Enter=Enter` mapped to built-in `Enter` in `calendar.google.com.jkm`) and silenced trailing modal chatter on native restricted Event Details open (`+341 ms` live, `Down` reads next line cleanly, `Escape` restores originating event in `+428 ms`).
  - Added live-ID-validated event-chip and editor-slot caches (`GcalTryCachedMoveEvent`, `GcalPopulateEditorSlotCache`) and eliminated redundant full-DOM XML extractions in `GcalShouldKeepVirtualCursor()` / `GcalFocusedEventIndex()` / `GcalMoveEvent()` — speeding Calendar `Down`/`Up` from `313 ms` to `127–128 ms` (2.5× faster) and `Ctrl+N` to `263–392 ms` with crisp single speech (`New event. Title edit.`).
- **Gmail Compose Reliability (`GmailActions.jss`):**
  - Fixed `GfjUiaDraftContainer()` and `GfjFindUiaDraftFieldByType()` so `Alt+4` (Subject) and `Alt+5` (Message Body) resolve reliably even when focus is on the bottom compose toolbar (`Send (Ctrl-Enter)`) or when a field is scrolled offscreen.
- **Verification & Packaging:**
  - `TEST_MATRIX.csv` expanded to **219 cases: 137 Pass, 0 Fail, 82 Not tested** (all 6 groups of `Test-Standalone.ps1` passing across JAWS 2026 + 2027, strict script-only deployment preserved).

The 1.1.37 architectural investigation added a zero-effect viewer dispatch witness and regression controls for a replacement viewer and an older receiver arriving during a new grant. See TEST_RESULTS.md for the observed failures.


## 1.1.26–1.1.27 development candidates

- 1.1.26 restores a lost Gmail message-body restriction on Up or Down when the live reader still matches its saved body line.
- 1.1.27 keeps that recovery available after navigation temporarily leaves the matching body line. SEND-02 remains open.

## Google Workspace for JAWS 1.1.3

- **Clean post-send speech (`GmailActions.jss`, `GmailList.jss`, `GmailStandalone.jss`, `Test-Standalone.ps1`):**
  - Added `gfjSendConfirmed` (and send-mode `gfjDraftActivate`) to `GfjInQuietManagement()` to silence `"Send (Ctrl-Enter) Button"` when activating Send.
  - Added `GfjArmSendFeedback()` (`gbGfjSendFeedbackQuiet`, 8-second window) invoked on send start and send finish (`GfjStartConfirmedSend`, `GfjFinishDraftAction`) to silence both the post-send `wt_document` redraw (`... - Mail document`) and Gmail's trailing send-toast live regions (`Sending...`, `Sending... Cancel`, `Cancel`, `Undo`, `View message`, duplicate `Message sent`), leaving only a crisp single `"Message sent."` (plus any real Gmail validation errors if sending fails).

## Google Workspace for JAWS 1.1.2

- **Automatic recipient readout in `To`, `CC`, and `BCC` (`GmailActions.jss`, `Manage-GmailStandalone.ps1`, `SHORTCUTS.txt`, `Test-Standalone.ps1`):**
  - Added `GfjSpeakDraftRecipientsContext()`, `GfjGetFocusedRecipientChips()`, `GfjCountRecipientInputsInContainer()`, and `GfjCleanRecipientChipName()`, hooked at the end of `SayObjectTypeAndText(nLevel == 0)`.
  - Focusing `To recipients`, `CC recipients`, or `BCC recipients` via `Tab`, `Shift+Tab`, `Alt+1`–`Alt+3`, or `JAWSKey+Tab` now automatically announces existing recipient chips (e.g., `cory kadlik (ckadlik@gmail.com)` or `2 recipients: Alice; Bob`) with zero Left/Right arrowing, stays silent when empty with zero bleed between `To`/`CC`/`BCC`, leaves Left/Right chip navigation unchanged, and exits in `< 0.01 ms` on all non-recipient controls.
  - Live-verified on Chrome Gmail + JAWS 2027 (`Shift+Tab` `+140 ms`, `Alt+1` `+138 ms`, empty `CC` `Alt+2` `+159 ms`, `LeftArrow` chip `+140 ms`).

## Google Workspace for JAWS 1.1.1

- Bumped release version to **`1.1.1`** across all Gmail, Google Calendar, Launcher, installer (`Setup.exe` + `Portable.zip`), shortcut guides, and added automated cross-file version-consistency checks in `Test-Standalone.ps1` + versioning policy in `AGENTS.md`.
- Includes all live-verified post-`1.1.0` fixes: sub-200 ms `Delete` (`136–153 ms` with zero-shift `jk`/`kj` `btb` refocus and zero `RootWebArea` chatter), zero-IPC arrowing & Braille hot paths, window-switch message body & draft `Message Body` focus restoration, `Ctrl+Alt+N` new browser window in Gmail & Calendar, native Confirm Send `"Do not show this dialog again"` checkbox with PowerShell-blocked fallback and `Alt+Shift+C` toggle, newer JAWS 2027 vendor override auto-merging, inline Reply/Reply All `To`/`CC`/`BCC` access + `Alt+1`–`Alt+5` draft field jumps, and the portable ZIP package.

## Google Workspace for JAWS 1.1.0

- **Gmail for JAWS 1.1.0:**
  - Added Outlook-style header readouts inside open messages (`Alt+1` From, `Alt+2` Date/Time [still opens Folders & Labels in message list], `Alt+3` To, `Alt+4` CC, `Alt+5` Subject) with double-tap to copy to clipboard.
  - Added direct `Ctrl+R` (Reply), `Ctrl+Shift+R` (Reply All), and `Ctrl+F` (Forward) straight from a focused Inbox list row.
  - Added `Alt+Up`/`Alt+Down` to step between messages in an open thread and `Ctrl+,`/`Ctrl+.` to jump to adjacent conversations without leaving the reader.
  - Added `Ctrl+Shift+U` (jump to next unread message with wrap), `Alt+Shift+S` (folder/row/unread/selection or conversation status summary), `Ctrl+Shift+S` (single-spoken Star/Unstar), `Ctrl+Shift+J` (single-spoken Report Spam), `Ctrl+Shift+L` (Labels menu with `Escape` restoration), `Alt+Shift+A` (Attach files in Compose + double-tap to list attached filenames), and `Ctrl+P` (Print conversation).
  - Added concise Braille display row formatting (`BrailleAddObjectName`) and a one-time Keyboard Shortcuts hint when Gmail's `btb` cursor is absent.
  - Replaced FSXMLDOM-polled `Shift+Up`/`Shift+Down` and `Ctrl+Up`/`Ctrl+Down` selection with instant direct-UIA `GfjFastExtendArrow` / `GfjFastKeepArrow` + per-row `GfjIsSpecificUiaRowChecked`, dropping live selection latency from `600–1,000+ ms` down to **`134–153 ms`** with exact extend/shrink range tracking and zero live-region leaks.
  - Fixed inline Reply / Reply All / Forward recipient navigation (`GfjInInlineDraft` in `GmailStandalone.jss`, `GmailCompat.jss`, and `Manage-GmailStandalone.ps1`): prevented conversation-message virtualization (`HandleConversationMessageFocus`) and `TurnOnFormsMode()` from forcibly re-enabling Virtual PC Cursor (`virtual=1, restricted=1`) when pressing `Shift+Tab` / `Tab` inside an inline reply, fixed direct list `Ctrl+R`/`Ctrl+Shift+R` settling (`gfjListCompose`), and added direct draft field jumps (`Alt+1` To, `Alt+2` CC, `Alt+3` BCC, `Alt+4` Subject, `Alt+5` Message Body) that automatically expand Gmail's collapsed recipients bar and CC/BCC links in both inline replies and standalone Compose.
  - Added automatic vendor-override conflict merging in `Manage-GmailStandalone.ps1` (`AutoStartEvent`, `AutoFinishEvent`, `DocumentLoadedEvent`, `FormsModeEvent`, `BrailleAddObjectName`, `Enter`, `HotKeyHelp`, `ScreenSensitiveHelp`, and all live-region/focus/name event hooks) plus dynamic forward-prototype generation so newer JAWS 2027+ vendor `Gmail.jss` builds that already define `AutoStartEvent()` (or other standard events) compile cleanly with zero duplicate-definition errors (`Error: Ignoring previous definition of AutoStartEvent()`).
  - Upgraded the `Ctrl+Enter` `"Send this Gmail draft?"` confirmation prompt (`GmailConfirmSend.ps1`, `GmailActions.jss`, `GmailStandalone.jss`, `GmailStandalone.jkm`) to a native accessible Windows dialog with a real Win32 `"Do not show this dialog again"` (`Alt+D`) checkbox persisted to `GmailForJAWS.ini`, reload-safe handoff back to Chrome, automatic built-in JAWS fallback on PowerShell-blocked computers, plus `Alt+Shift+C` (`GfjToggleConfirmSend`) to toggle send confirmation back on or off anytime.
  - Silenced transient `"Inbox (N) - ... - Gmail document"` chatter during post-delete/archive/mark-read unread-count redraws (`GfjQuietListSpeech(nLevel)`, `GfjHandleInstantDeleteFocus`, `GfjSuppressNameChanged`, and `Manage-GmailStandalone.ps1`).
  - Added `Ctrl+Alt+N` (`GfjNewBrowserWindow` / `Alt+Control+N`) across `[Common Keys]`, `[Laptop Keys]`, and `[Virtual Keys]` to open a new browser window (`TypeKey("Control+N")`) while keeping `Ctrl+N` for Compose.
  - Eliminated arrowing and delete lag across hot focus/speech/Braille paths (`GmailStandalone.jss`, `GmailList.jss`, `calendar/GcalCore.jss`): replaced `GetFSXMLDomDocUnrestricted()` + UIA in `GfjHandleBrailleObjectName(wt_row)` with zero-IPC cached `GetObjectName(SOURCE_CACHED_DATA)`, removed cross-process UIA calls from `GfjQuietListSpeech(nLevel)`, `GfjInEditor()` (short-circuiting non-editor subtypes), `GfjCheckConversationHeading()` (running `GfjHandleInstantDeleteFocus()` first and exiting immediately on `wt_row` without disk/UIA checks), `GfjHandleInlineDraftFocus()`, `GfjShouldKeepVirtualCursor()`, and `GfjFastUiaArrow()` (zero-UIA fast path when `btb` is synced or in IA2 cache), and stopped `GfjRestoreManageSpeech()` from wiping `gbGfjGmailCursorSynced` after `GfjMoveByBtb()`/`GfjFocusListRow()`.
  - Restored message body focus when switching away from Gmail and returning (`GfjRestoreReturnFocus`, `GfjOnAutoFinish`, `GfjHasOpenDraft`, `GfjFocusOpenDraftBody` in `GmailStandalone.jss`, `GmailActions.jss`, `GmailList.jss`, `GmailCompat.jss`, and `Manage-GmailStandalone.ps1`): returning to an open email automatically re-virtualizes, re-restricts VPC, and repositions into the message body (remembering the exact thread message across `AutoFinishEvent`), while returning to an open Compose or inline Reply protects and restores focus to `Message Body` without `GfjVerifyListFocus()` ever pulling focus back onto the Inbox list.
  - Fixed 1.2-second delete stall (`GmailList.jss`): reordered `GfjHandleInstantDeleteFocus()` to check `gsGfjInstantResult` before post-delete focus verify so mid-delete `wt_document` flashes are silenced cleanly without firing `GfjVerifyListFocus()` (`GetFSXMLDomDocUnrestricted()` + `GfjArmQuietList()`), prevented `GfjQuietListSpeech()` from swallowing `wt_row` focus during pending instant deletes, tightened `GfjInstantDeleteFallback` from 12 to 6 ticks, removed redundant UIA focus lookups in `GfjIsUiaRowChecked()`, and sped up open-conversation `Delete`/`Archive` via `TypeString("#")` / `TypeString("e")`.
  - Live-verified sub-200 ms delete (`136–153 ms` on both read and unread emails with zero `RootWebArea` chatter and exact surviving-row focus) via `GfjHandleInstantDeleteFocus()` placed first in `FocusRedirectedOnFocusChangedEventEx` (`Manage-GmailStandalone.ps1`), pre-captured surviving UIA sibling (`GfjFindSurvivingUiaSibling`), net-zero `jk`/`kj` `btb` refocus (`GfjRefocusBtbZeroShift`), rapid-fire delete/arrow support during `RootWebArea` redraw blips (`rapidDocDelete`), and `GfjGoBackToList()` ordering fix so `Escape` never races `DevirtualizeConversationMessage()`.
- **Portable Package (`GoogleWorkspaceForJAWS-1.1.0-Portable.zip`):** Updated `Build-Installer.ps1` to also produce a self-contained portable ZIP containing prebuilt compiled binaries for JAWS 2026 & 2027 (pure copy-and-paste into `%APPDATA%\Freedom Scientific\JAWS\<ver>\Settings\enu\`), `Install-Portable.cmd` / `Uninstall-Portable.cmd` for JAWS 2024–2027, `Start-Launcher.cmd`, and `PORTABLE_INSTALL.txt`.
- **Google Calendar for JAWS 1.1.0:**
  - Added `Alt+Shift+D` spoken Schedule Briefing (opens full list in JAWS Virtual Viewer when `>5` events or double-tapped), `Alt+Shift+N` Jump to Next Upcoming Event, and `Alt+Shift+Y` Copy meeting link or event details to clipboard.
  - Added direct Event Editor field jumps (`Alt+1` Title, `Alt+2` Start Date, `Alt+3` Start Time, `Alt+4` End Time, `Alt+5` Location, `Alt+6` Guests, `Alt+7` Description) while keeping `Alt+1`–`Alt+5` for views outside the editor.
  - Added concise Braille display event formatting (`BrailleAddObjectName`) and Keyboard Shortcuts hint on editor timeout.
  - Added `Ctrl+Alt+N` (`GcalNewBrowserWindow` / `Alt+Control+N`) across `[Common Keys]`, `[Desktop Keys]`, `[Laptop Keys]`, and `[Virtual Keys]` to open a new browser window (`TypeKey("Control+N")`) while keeping `Ctrl+N` for New Event.
- **Google Workspace Launcher 1.1.0:**
  - Added existing Chrome/Edge tab focus switching via UIAutomation (switches straight to open Gmail/Calendar/Drive/Contacts/Tasks tabs instead of opening duplicates).
  - Expanded Launcher to 5 Google Workspace apps: Gmail (`M`), Calendar (`C`), Drive (`D`), Contacts (`O`), and Tasks (`T`).
  - Added accessible Browser & Chrome Profile picker (`P` / `&Profile...`) reading local Chrome profiles from `Local State` and persisting profile + tab-reuse preferences.
- **Build & Verification:** Updated `Build-Installer.ps1` to read version dynamically from `GoogleWorkspaceForJAWS.iss` (`GoogleWorkspaceForJAWS-1.1.0-Setup.exe`) and expanded `Test-Standalone.ps1` with `Braille.jsd` call-graph checks and 5-app Launcher keyboard tests.

## Google Workspace for JAWS 1.0.0 (Gmail + Google Calendar + Launcher)

- Added **Google Calendar for JAWS 1.0.0** (`jaws-only/calendar/GcalCore.jss`, `GcalActions.jss`, `calendar.google.com.jkm`, `CALENDAR_SHORTCUTS.txt`): standalone Outlook-style JAWS domain scripts (`calendar.google.com.jsb`) supporting all 5 views (`Alt+1`–`Alt+5`), period navigation (`PageUp`/`PageDown`/`Ctrl+Left`/`Right`/`Alt+Home`/`Ctrl+Shift+T`), single-spoken event navigation (`Up`/`Down`/`Home`/`End`), restricted Event Details reader (`Enter` + `Down` + `Escape`), Event Chooser (`RightArrow`/`Alt+Shift+E`), Go to Date (`Ctrl+G`), Search (`Ctrl+E`), New/Edit/Save/Discard (`Ctrl+N`/`Ctrl+Shift+E`/`Ctrl+S`/`Escape`), Delete + recurring-event preservation + Undo (`Delete`/`Ctrl+D`/`Alt+Shift+U`), RSVP (`Alt+Shift+R`), Join Meeting (`Alt+Shift+J`), Calendars visibility picker with automatic event-list focus return (`Alt+Shift+C`), and built-in script overrides (`SayPriorLine`, `SayNextLine`, `JAWSHome`, `JAWSEnd`, `JAWSPageUp`, `JAWSPageDown`, `SayNextCharacter`, `UpALevel`, `JAWSDelete`, `Enter`) so Chrome's Omnibox/Tabs/Bookmarks never emit `"unknown script call"`.
- Added **Google Workspace Launcher** (`jaws-only/launcher/GoogleWorkspaceLauncher.cs`, `Build-Launcher.ps1`, `Manage-LauncherShortcut.ps1`): tiny native WinForms chooser (`10 KB`, zero background process) bound to `Ctrl+Alt+G` allowing instant keyboard selection of Gmail (`M`/`G`/`1`) or Google Calendar (`C`/`2`) or `Up`/`Down`+`Enter` in the user's default browser.
- Extended `jaws-only/Manage-GmailStandalone.ps1` with `-Component Gmail|Calendar|All` and independent Calendar SHA-256 receipts (`calendar-active-<ver>-<lang>.json`) for JAWS 2024–2027.
- Added automatic Virtual PC Cursor disable on launch and tab entry (`AutoStartEvent`, `DocumentLoadedEvent`, and multi-pass guards) in both Gmail and Google Calendar (preserving VPC inside open emails and Event Details popups).
- Added full in-app Help system: `JAWSKey+H` (`HotKeyHelp`) and `JAWSKey+F1` (`ScreenSensitiveHelp`) in both Gmail and Google Calendar via JAWS Virtual Viewer, plus `F1` / `Help` dialog inside the Google Workspace Launcher.
- Upgraded `GoogleWorkspaceLauncher.ps1` with Win32 `RegisterHotKey` (`-Listen` / `-StopListener`, auto-started via `HKCU\...\Run` under Microsoft-signed `powershell.exe`) so `Ctrl+Alt+G` works immediately from Desktop or any app without OneDrive `.lnk` hotkey lag or unsigned-EXE AV quarantine.
- Fixed Gmail post-delete `RootWebArea` focus drop during Inbox unread-count redraws (`GfjScheduleFocusVerify(6, 3)` + immediate silent re-attachment onto the active `btb` row), added `Ctrl+Space` multi-select count tracking (`giGfjManualSelectedCount`), direct multi-select `Ctrl+Shift+V` Move-to in any folder, and `link_undo` + auto-focus recovery in `Alt+Shift+U` Undo.
- Fixed Google Calendar `Ctrl+N` and `Delete` keymap precedence across `[Common Keys]`, `[Desktop Keys]`, `[Laptop Keys]`, and `[Virtual Keys]` (mapping `Delete`/`ExtendedDelete` to built-in `JAWSDelete` so Chrome UI still never emits `"unknown script call"`), and switched `HotKeyHelp` in both Gmail and Calendar to `UserBufferAddText` + `UserBufferActivate`.
- Added unified accessible Inno Setup 6 installer (`jaws-only/installer/GoogleWorkspaceForJAWS.iss`, updated `Build-Installer.ps1`) producing `jaws-only/dist/GoogleWorkspaceForJAWS-1.0.0-Setup.exe` with component checkboxes (Gmail, Google Calendar, Launcher), JAWS 2024–2027 CheckListBox, `Ctrl+Alt+G` shortcut setup, Start Menu shortcut guides, and full uninstall restoration.
- Fixed per-user Inno Setup 6 JAWS 2024–2027 detection (`GoogleWorkspaceForJAWS.iss`, `GmailForJAWS.iss`, `Manage-GmailStandalone.ps1`): enabled `ArchitecturesInstallIn64BitMode=x64compatible`, replaced `{autopf64}`/`{pf}` checks (which resolved to `%LOCALAPPDATA%\Programs` and `Program Files (x86)` under `PrivilegesRequired=lowest`) with `HKLM64`/`{commonpf64}`/`ProgramW6432`/`HKLM32`/`{commonpf32}` lookups in both Inno Setup and `Get-JawsProgramDir` (verified under both 64-bit and 32-bit `SysWOW64` PowerShell and live Setup wizard run).
- Fixed runtime `unknown function call to: getxmldomdocitemtext` on JAWS 2024–2026 and earlier JAWS 2027 builds (`GmailStandalone.jss`, `calendar/GcalCore.jss`, `Manage-GmailStandalone.ps1`): replaced all `GetXMLDomDocItemText` calls with self-contained `GfjXmlText()` in Gmail and `node.text` in Calendar, removed the dangling prototype, audited all remaining calls against JAWS 2026's minimal baseline, and added a regression check in `Test-Standalone.ps1`.
- Fixed Chrome `Ctrl+Shift+M` Profile dialog `Enter` regression permanently (`GmailStandalone.jkm`, `GmailList.jss`, `GmailStandalone.jss`, `calendar/GcalActions.jss`): removed `Enter=Enter` from `GmailStandalone.jkm` `[Common Keys]` completely (matching `Default.JKM`/`Chrome.jkm`), added `GfjMoveByBtb()` in `GmailList.jss` so `Home`/`End`/`PageUp`/`PageDown` sync Gmail's native `btb` cursor directly, updated `Script Enter ()` to avoid `EnterKey()` outside VPC/JAWS dialogs, and added a static JSL call-graph & dangling-prototype verifier plus `Enter=` keymap ban in `Test-Standalone.ps1`.
- Expanded `jaws-only/Test-Standalone.ps1` to verify Calendar bindings/XML fixtures, native JAWS 2026 + 2027 `scompile.exe` install/update/rollback for both Gmail and Calendar, Launcher compilation/Win32 ListBox/keyboard/CLI tests, and 64-bit/32-bit installer JAWS detection.

## Standalone 1.0.0 (Gmail)

- Added multi-version JAWS **2024, 2025, 2026, and 2027** support in `jaws-only/Manage-GmailStandalone.ps1` (`ListVersions`, `InstallOrUpdate`, `-JawsVersion`, `-Language`, `-All`, `-Force`, per-version receipts & backups while preserving legacy `active.json` for `2027\enu`).
- Added automatic build-time compatibility for JAWS 2024–2026 vendor `Gmail.jss` (missing `common.jsm`, `FSXMLDomFunctions.jsd`, `SayObjectTypeAndText`, `GMailAppendContextPart`), JAWS 2024 runtime shims via `default.jsd` feature detection (`GetFSXMLDomDocUnrestricted`, `GetObjectIA2Attribute`), and explicit `prototype` declarations so user-shadowed `DEFAULT.JSD` files (such as Leasey) compile cleanly.
- Added accessible per-user Inno Setup 6 installer (`jaws-only/installer/GmailForJAWS.iss`, `jaws-only/installer/Build-Installer.ps1`, and `jaws-only/SHORTCUTS.txt`) producing `jaws-only/dist/GmailForJAWS-1.0.0-Setup.exe` with native JAWS-version CheckListBox, local `scompile.exe` compilation, Start Menu shortcut guide, and automatic script restoration on uninstall.
- Verified native `scompile.exe` compilation and isolated install/update/rollback on both JAWS 2026 (with shadowed Leasey `DEFAULT.JSD`) and JAWS 2027.

## Standalone 0.3.44 – 0.3.45

- Replaced sequential `TypeKey("x"); TypeKey("Shift+3")` with `TypeString("x#")` / `TypeString("#")` / `TypeString("xe")`, eliminating JAWS's ~180–200 ms inter-`TypeKey` delay and bringing live single-row `Delete` down to `162–201 ms` and multi-select `Delete` down to `137–144 ms`.
- Added early exit at `ROLE_SYSTEM_TABLE` / `wt_Main_Region` in `GfjHasDialogAncestorFast()` and skipped it when `gbGfjGmailCursorSynced` is true.
- Streamlined non-`btb` `Delete`/`Archive` (e.g. immediately after `Home`/`End`/`PageUp`/`PageDown`) to check `ToggleState` first, hand off immediately to focus-event speech (`~194 ms`) using saved `giGfjFastRowID` (preventing old-row speech), and guard against duplicate taps while a row is mid-delete.

## Standalone 0.3.40 – 0.3.43

- Eliminated multi-select and single-row `Delete`/`Ctrl+D`/`Ctrl+Shift+A` polling lag: already-selected rows send native `#`/`e` directly (~136–215 ms vs ~1,270 ms), single unchecked `btb` rows skip cross-process UIA when `gbGfjGmailCursorSynced` is set and send native `x` + `#`/`e` with immediate focus-event speech (`GfjHandleInstantDeleteFocus()`) and zero dropped rapid taps, and open-conversation `Delete`/`Archive` dispatches native `#`/`e` directly without flashing `"Delete Button"`.
- Silenced intermediate conversation announcements during `RightArrow` (`gfjThread` and single-message `gfjReturn` in `GfjInQuietManagement`) and stopped appending the row header when bouncing back from a 1-message conversation so `RightArrow` speaks only `"This conversation has only one message."` (and multi-message threads open `"Messages in this Gmail conversation"` without extraneous chatter).

## Standalone 0.3.36 – 0.3.39

- Bound `Enter=Enter` in `GmailStandalone.jkm` `[Common Keys]` and guarded `Script Enter ()` with `!InHJDialog() && !UserBufferIsActive()` using `PerformScript Enter()` / `EnterKey()` so physical `Enter` opens the exact UIA-focused non-`btb` Inbox row while JAWS modal dialogs (`Close this Gmail draft?`, `Gmail folders and labels`, `Discard this Gmail draft?`), Drafts, Compose `Message Body`, and Chrome UI work natively.
- Added live UIA/IA2 row verification across `GfjFocusedGridRow`, `GfjFocusListRow`, `GfjRestoreRow`, and `GfjFinishDraftAction` so Compose Save/Discard auto-recovers Inbox Row 1 cleanly even when Chrome drops focus onto an empty `Group("")` or `RootWebArea`.
- Fixed `Alt+2` folder picker Cancel on first `"More labels"` expansion by setting `gbGfjWaitForBrowser = true` before resuming list focus.
- Added `GfjVerifyListFocus()` in `GmailList.jss` so `Home` or list recovery onto dynamically re-inserted rows lacking `tabindex` (e.g. immediately after `Archive`/`Delete`/`Ctrl+D` + `Alt+Shift+U` Undo or new mail arrival) automatically re-attaches Gmail focus via quiet native `k` instead of dropping focus onto `RootWebArea`.
- Verified end-to-end live on JAWS 2027 + Standard Gmail in Chrome via `jaws-live-test` MCP.

## 0.5.4

- Return to the original list on Escape even when Gmail moves focus outside the message body or replaces the reader markup.
- Route Escape through the Gmail keymap and use the same close action for every Gmail for JAWS dialog.

## 0.5.3

- After choosing a message or moving within a thread, Escape opens the thread chooser with the current message focused. A second Escape returns to the original conversation row.

## 0.5.2

- Wait for Gmail to expose every grouped message before opening the thread chooser. Use the native Expand all control when Gmail ignores the extension's first activation.
- Open the exact message selected by its Gmail ID and restore its body focus after moving within the thread.
- Add Gmail-specific Alt+Up and Alt+Down bindings to the JAWS 2027 keymap.

## 0.5.1

- Read Gmail's collapsed message rows, expand grouped messages before showing the thread chooser, and navigate individual messages with Alt+Up/Down.
- List attachments across all loaded messages in the conversation and recognize Gmail's unlabeled native preview links.
- Accept new composer editors after Gmail changes its compose URL and keep Forward's Escape prompt available when unrelated listboxes are present.

## 0.5.0

- Offer the selected-item Delete forever action in Spam and Trash with explicit confirmation. Confirm unrecoverable draft deletion as well.
- Give each command a documented keyboard sequence and hide the extra command button by default.

## 0.4.14

- Activate Gmail's verified Discard draft control after confirmation and check that the selected drafts disappear.

## 0.4.13

- Locate the Save & close button in Gmail's compose header and preserve inline reply saving.
- Open Drafts in the native editor, restore the list on close, and offer a separate explicit discard choice when Gmail offers no reversible Trash action.

## 0.4.12

- Expose selection state only for selected conversations so arrowing through ordinary rows after Delete does not announce “Not Selected.”

## 0.4.11

- Detect stale Gmail tabs after an extension reload before Delete selects a conversation.
- Report a refresh requirement when an extension update interrupts a Trash command.

## 0.4.10

- Keep the JAWS Delete speech filter active through duplicate focus notifications, and announce the result once without option selection wording.
- Preserve the same result label if Gmail briefly takes focus back after deletion.

## 0.4.9

- Filter Gmail's intermediate JAWS focus announcements during keyboard Trash and speak the deletion result with the next message header.

## 0.4.8

- Re-find the focused conversation by ID on every Delete, including when Gmail replaces the row without changing its summary.
- Put the deletion confirmation and the next header in the same focus announcement.

## 0.4.7

- Wait for Gmail to remove the row and finish its focus transition, then put focus on the next conversation. Keep the focused row available for another Delete.
- Quiet Gmail's temporary selection announcements during automatic Trash selection.

## 0.4.6

- Return focus to the next conversation after Gmail removes a deleted row, even if Gmail temporarily puts focus on another row.
- Try to activate Gmail's Delete button without focusing it and quiet the Gmail alert during the action.

## 0.4.5

- Activate Gmail's focused Delete button through the Windows helper after confirming the intended row selection.

## 0.4.4

- Added a Gmail-scoped JAWS relay for Delete on focused conversation rows.
- Kept Gmail for JAWS enabled through temporary gaps in the rendered message list and improved reporting when Gmail does not select the focused row.

## 0.4.3

- Made Delete recognize a focused conversation row in Gmail's native list as well as the custom list.

## 0.4.2

- Added a compiled Gmail-specific JAWS keymap for classic Outlook shortcuts and a layered command binding.
- Included an installer and hash-checked removal path that preserve the installed vendor files and other JAWS keymaps.

## 0.4.1

- Exposed Gmail's actual multi-selection to assistive technology independently of list focus.
- Added Ctrl+Arrow and Ctrl+Space for noncontiguous selection, Shift+Home and Shift+End for range selection, and a scoped Ctrl+D Trash handler when Chrome delivers it.
- Added Right Arrow on conversations to open the message chooser.

## 0.4.0

- Added a browser keyboard layer with contextual letter commands and searchable access to every command.
- Added direct shortcuts for Compose, the message list, folders, attachments, marking read, selecting loaded rows, and opening adjacent conversations.

## 0.3.1

- Updated the Windows Forms Mode helper to recognize Gmail recipient fields and focused Forward on the recipient when available.
- Added Send confirmation for Gmail's recognized Send button and Ctrl+Enter while editing.
- Added a focused-list Archive shortcut, made Delete immediate, and added a range picker for JAWS users.
- Announced readable attachment counts and exposed a direct Attachments button.
- Added an explicit Enable Gmail for JAWS button after returning to standard Gmail.

## 0.3.0

- Added per-message Reply All and Forward fallback through Gmail's message menu.
- Added a chooser for multiple open drafts and a draft text reader.
- Improved attachment discovery and restored message focus after recognized in-page previews close.
- Added the JAWS acceptance checklist to the release.

## 0.2.13

- Return from directly opened conversations to recognized folder, label, category, or search routes while preserving the account and collection path.
- Keep the reader available while returning from a directly opened message, and avoid a separate search count announcement on return.

## 0.2.12

- Restore message-body focus after Gmail closes an inline draft and leaves focus on the page or subject heading.
- Offer the draft prompt when Escape reaches a focused subject or recipient field in the same draft.
- Use a uniquely matching subject as a fallback when a directly opened conversation does not have a matching row ID.

## 0.2.11

- Removed intermediary button focus and verbose list instructions when returning to the conversation list.

## 0.2.9

- Fixed draft actions for Gmail's inline editor layout and accessible tooltip labels.
- Added scoped Reply and Forward shortcuts on the focused message body while preserving Chrome's reload shortcut.

## 0.2.8

- Added an optional Windows helper that requests JAWS Forms Mode only when a Gmail message editor has focus.

## 0.2.7

- Added Save draft, Discard draft, and Keep editing options when Escape reaches a focused Gmail draft.

## 0.2.5

- Return directly opened Inbox conversations to the Inbox route on Escape or Return to message list.

## 0.2.2

- Focus the message body when Gmail opens a conversation directly, including when Gmail initially focuses the subject heading.
- Expose the native message body as a focusable document and provide an explicit Read message body control.

## 0.2.1

- Addressed Chrome focus returning to the Gmail conversation heading after opening. The extension restores body focus once if Gmail moves it during the transition and the user has not moved.
- Recognized Gmail's separate date column in inbox announcements.

## 0.2.0

- Added context-sensitive command dialogs, saved keyboard and reading preferences, and nested folder and label navigation.
- Added thread and attachment pickers, quote controls, search, Gmail selection, message management, and compose helpers.
- Routed email actions through Gmail's own controls. Send and discard require explicit confirmation through the extension.

## 0.1.0

- Added a Gmail-only conversation list, native body focus, and identity-based return with a neighboring conversation fallback.
- Added browser regression coverage, installation and recovery instructions, and keyboard conflict reporting.

## Standalone 0.3.25 (2026-12-05)
Retry draft lookup after dialogs, check identity before fallback activation, prioritize body text, and stop the audit on failed reply cleanup. Use per-run draft subjects.

## Standalone 0.3.30 (2026-12-05)
- Added verified same-editor UIA discard fallback for inline Reply, Reply All, and Forward when Chrome withholds FSXML immediately after a JAWS dialog.
- Intercepted `Script Enter ()` strictly on focused Gmail message rows (leaving `Enter` unbound in `GmailStandalone.jkm`), refreshed a stale virtual buffer once outside editors, and verified autonomous restricted body reading (`restricted 1`, Quick Nav locked inside the message) in a full 49-step live audit.
- Normalized whitespace in audit Undo restoration verification and verified Reply/Reply All/Forward discard, Read/Unread/Move/Archive/Delete+Undo, Compose Save draft, and Drafts Delete Keep/Confirm Discard end to end.

## Standalone 0.3.31 (2026-12-05)
- Recovered plain list navigation (`Up`/`Down`/`Home`/`End`/`PageUp`/`PageDown`) when Chrome drops focus onto the Gmail list `Document` root (e.g., when new mail arrives mid-jump or after closing Compose).
- Bypassed the conversation body reader when pressing `Enter` in Drafts and cancelled `gfjReadConversation` immediately if focus enters an editor.
- Omitted the misleading `"Selected"` prefix when `Escape` from `Ctrl+Shift+V` (`Move to`) restores the Inbox row and clears its temporary selection.

## Standalone 0.3.32 (2026-12-05)
- Cleared any lingering `giGfjQuietListTimer` and restored manage speech before fast `Up`/`Down` UIA/native arrow moves (`GfjFastUiaArrow`), fixing silent row movement within 1.2 seconds of selection clearing or list actions.
- Refreshed `GfjArmQuietList()` after `PerformActionOnElementWithID(Action_setFocus)` in `GfjFocusListRow`, preventing double-spoken rows (summary + raw snippet) when Chrome focus delivery is slow (e.g., `Ctrl+Up`).
- Added `GfjFinishDraftAction()` so saving, discarding, or sending a draft always announces confirmation (`"Draft saved."`, `"Draft discarded."`, `"Message sent."`) and automatically restores Inbox row focus if Chrome drops focus onto `RootWebArea` after closing Compose.
- Armed delete/temporary-selection live-region suppression before unchecking the temporary selection on Move-to `Escape` cancel and after fast Archive.

## Standalone 0.3.33 (2026-12-05)
- Updated `Alt+2` (`GfjFolders`) to match Gmail's live `aria-label="More labels"` toggle (`gfjMoreLabelsButton`), exposing `All Mail`, `Spam`, and `Trash` in the folder picker.
- Excluded hidden `<H3>` headings in `gfjSenderHeading` and skipped leading NBSP (`\u00A0`) text nodes in `GfjPositionAtBody` and `GfjMovePastMessageHeader`.
- Added `starts-with(@description,'Back to ')` to `gfjBackButton` to match Chrome's accessibility mapping of Gmail's `<div role="button" title="Back to Inbox">Back</div>`.

## Standalone 0.3.34 (2026-12-05)
- Fixed `Enter` and `RightArrow` (`GfjOpenInboxRow`) on non-`btb` rows (after `End`/`Home`/`PageDown`/`PageUp`): clicks the focused row's `.bog` subject `gridcell` directly instead of falling back to native `Enter` (which opened Gmail's stale `btb` row).
- Fixed silent `Up`/`Down` navigation between non-`btb` rows in `GfjFastUiaArrow` by arming quiet-list suppression and explicitly announcing `neighbor.name`.
- Expanded Compose-close and list-navigation focus recovery (`GfjFinishDraftAction`, `GfjMoveList`) to recover Inbox Row 1 when Chrome drops focus onto an empty wrapper `Group("")` as well as `wt_document`.
- Hardened `jaws-only/mcp/JawsBridge.ps1` and `server.mjs` (`jaws_run_audit` isolated output redirection, `jaws_get_inbox_rows` UIA typing, `jaws_preflight` readiness, and worker timeout recycling).

## Standalone 0.3.35 (2026-12-05)
- Added `GfjFocusedGridRow()` resolving live UIA focused row `@id` first (bypassing stale vendor FSXMLDOM row focus after UIA `SetFocus()`), and updated `GfjOpenInboxRow()` to click `.bog` / `gridcell` on non-`btb` rows without ever falling back to native `Enter`.
- Updated `GfjFinishDraftAction()` to schedule `gfjResumeList` with `gsGfjReturnPrefix = status` when `docRoot` is null during Compose teardown, restoring Inbox Row 1 focus + status speech once Chrome's DOM settles (with clean status speech fallback in empty folders).
- Fixed `Invoke-GetInboxRows` in `jaws-only/mcp/JawsBridge.ps1` using `TreeWalker` child iteration.

## Standalone 1.1.6 candidate
Capture the originating message and reading anchor before Compose changes VPC, then request restoration after Send in the same script session. Live verification found a remaining next-line failure. See TEST_RESULTS.md.


## 2.0.0 acceptance fixes

JAWS now recognizes the title and sections in all three in-process Help references. Portable install and restore prefer Windows PowerShell modules when launched from PowerShell 7.


Enter on a command reference contents link now moves to the corresponding heading inside Help.
