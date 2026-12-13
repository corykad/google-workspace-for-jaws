# Current handoff

## Checkpoint

Improved Native Gmail Reader is now the verified primary default (`UseResultsViewer=0`), with the complete Results Viewer preserved as an opt-in fallback (`Alt+Shift+R` / `GfjToggleReaderMode`, recoverable checkpoint `4aa5790`). Strict script-only deployment remains permanent (`AGENTS.md`, `GEMINI.md`, `ACCESSIBILITY_CONTRACT.md`, `RELEASE_PLAN.md`, `READER_ARCHITECTURE_EVALUATION.md`, `jaws-only/PORTABLE_INSTALL.txt`).

JAWS 2027 `enu` in Chrome (`WinSta0\Default`) runs 1.1.37 (`Gmail.jsb` SHA256 `F5C08D4D88AD719C8E7BEE8F6BC5CF76F85DF06C0D09FE5CADC5CAED1EDD7A94`, `calendar.google.com.jsb` SHA256 `1777A11187338A5BF0AB8FDBA8BF812720AC99E55DE9BF81B3CAD8942336DE54`, `myExtensions.jsb` SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`):
- **4.0× faster message opening**: Live 3-trial benchmark on JAWS 2027 `enu`: **396 ms mean** (`449 / 367 / 373 ms`) vs **1,603 ms mean** (`1605 / 1595 / 1608 ms`) for Results Viewer; Escape-to-Inbox **855 ms mean** vs **984 ms**; Header `Alt+2` **0 ms**; Reply editor **413 ms** vs **1,385 ms**.
- **Native reader hardening (`GmailStandalone.jss`, `GmailReaderRv.jss`, `GmailActions.jss`, `GmailStandalone.jkm`)**:
  - `GfjRememberComposeOrigin` / `GfjRestoreComposeOrigin` / `GfjRvOpaqueHash`: captures origin even when VPC is off, hashes fallback sender/date/snippet into an opaque pure-JSL dual-hash (`h:<h1>:<h2>:<len>`) so **zero readable sender, date, or email body prose is ever written to `GmailForJAWS.ini`**, binds `[NativeOrigin]` to `BrowserHwnd` + `DocHwnd` + 5-min `SavedAt` TTL, clears atomically on consume/compose/leave, normalizes `?compose=...`, and requires unambiguous `GfjRvResolveVerifiedShell()` with **no fallback to volatile `fsID:` identifiers**.
  - `GfjIsNativeRestrictionHolding()` + `GfjRelockNativeReaderBody()` + `GfjEnforceBodyLockAfterMove()`: restricts directly to `bodyID` on open (never shell-first), rejects shell-level header chrome (`More message options`/`Add reaction`) and sidebar tabs (`Calendar`), tracks `DocumentUpdated` (`gbGfjReaderDocDirty`) and message shifts (`GetFocusedGMailThreadMessageID() != giGfjReaderShellID`) with 0 ms fast path when clean, re-locks on `virtualCursorRestrictedEvent(0)` and before/after `Up`/`Down` arrows, and caches all 5 headers (`GfjCacheMessageHeaders`) on open (0 ms measured across `Alt+1`–`Alt+5`). Zero continuous focus forcing.
  - Added `Alt+Shift+R=GfjToggleReaderMode` to toggle between Native Reader (default) and optional Results Viewer.
- **Live verified on Improved Native Reader (JAWS 2027 `enu`, Dec 13, 2026)**:
  - **`RICH29` rich HTML & containment (`NAT-01`)**: Full native headings (`ALPHA HEADING`), list (`list of 2 items`), table (`2 columns and 2 rows`, `SAMPLE TABLE`, `COLUMN ONE`), and strict top-to-bottom body boundary (`Extension-free rich reader control` -> `CHARLIE TARGET`, zero Gmail chrome exposed).
  - **`SEND-02` across all 3 confirmation modes (`NAT-02`, Outcome B body-start recovery)**:
    - *Confirmation disabled* (`AUD26` Message 1): Restored Message 1 (`ALPHA FIRST / BRAVO MIDDLE / CHARLIE LAST`), `Alt+2` = `Dec 11, 2026, 2:42 PM`, `Escape` -> Inbox row.
    - *External confirmation* (`GmailConfirmSend.ps1`, `RICH29` Message 1): Survived external WinForms modal focus switch via ASCII-safe `[NativeOrigin]` + `GfjNormalizeConversationPath`, restored Message 1 (`Fri, Dec 11, 10:47 PM`), `Alt+2` = `Dec 11, 2026, 10:47 PM`.
    - *Built-in JAWS confirmation* (`#32770` / `jfw`, `GmailConfirmSend.ps1` hidden, zero PowerShell, `RICH29` Message 1): Hit native JAWS `"Send this Gmail draft?"` dialog (`Proc='jfw'`), sent, and automatically restored focus to Message 1 (`Dec 11, 2026, 10:47 PM`).
    - Observed Chrome/JAWS nuance: immediately after sending a brand-new reply, Gmail's live-ticking `0 minutes ago` timestamp node can appear as 1 trailing line at the bottom of Chrome's restricted virtual buffer while blocking all other messages and Gmail chrome.
  - **`SEND-03` empty-recipient regression (`NAT-03`)**: `GfjCompose` -> empty To -> `GfjSend` -> Gmail `Error` dialog (`OK`), zero `Message sent.` announcements.
- **Minimal clean-profile deployment & rebuilt packages (`NAT-04`)**:
  - `jaws-only/Test-Standalone.ps1` (all 6 groups PASS) verified minimal Gmail-only install copies ONLY `Gmail.jsb` + `Gmail.jkm` (zero `myExtensions`, `ResultsViewer.jkm`, `GfjRvShared.jss`, PowerShell, or Leasey dependencies).
  - Rebuilt packages with Improved Native Reader default & `Alt+Shift+R`:
  - Last rebuilt packages (at `6e23379`; defer next rebuild until release milestone):
    - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.37-Setup.exe` (`2,180,299` bytes, SHA256 `5738289844BB2C48FCB76DB35D476673D0570AD9191D1015B9AF2A60D645D92C`)
    - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.37-Portable.zip` (`415,730` bytes, SHA256 `219475139C0D07566F8D1D64EEDF7D2F7EF9F5427ABE9ABFD46946494084A65E`, verified `Prebuilt\JAWS-2026` + `Prebuilt\JAWS-2027`).
  - Preserve untracked root `Test-Standalone.ps1`.

`TEST_MATRIX.csv` now has **211 cases**: **64 Pass** (`READ-01`..`READ-05` historical 1.1.24–1.1.27 baselines, `SEND-02` via Results Viewer, `RV-01`..`RV-07`, `NAT-01`..`NAT-04`, plus 47 Phase 3–5 `KEY-*` Gmail & Calendar workflows), **0 Fail**, and **147 Not tested**.

## Preserved Results Viewer & Phase 3–5 verified gates (JAWS 2027 `enu`, Dec 12–13, 2026)

- **Results Viewer opt-in fallback**: All 3 `SEND-02` confirmation modes passed (`RV37off2`, `RV37ext2`, `RV37built`), `RvNegSuite` 8/8 passed, `RvSecSuite` 5/5 passed, `RV-02` in-viewer headers preserve reading position, `RV-03` `RICH29` + trimmed-content rejection, `RV-07` Reply All & Forward, and cooperative `Manage-GmailStandalone.ps1 -IncludeResultsViewer` merge/rollback.
- **Phase 3–5 Gmail, Attachments, Calendar & Cross-App live workflows**: Fixed `GfjInbox` (`Ctrl+Shift+I`) DevTools trap; live-verified `Alt+1`–`Alt+5` (0 ms cached), expanded `RICH29` stress test (headings/list/table/link/paragraph/SayAll + 4s delay + `RefreshScreen` rebuild + 1.5s cross-app switch), 12× Down/Up body-lock on 1-line `SEND02 NAT37builtPass`, `GfjMarkUnread`/`GfjMarkRead`, `GfjToggleStar`, `GfjLabelsMenu`, `GfjArchive` + `GfjUndo` + `GfjDelete`, `GfjNextUnread`, `GfjStatusSummary`, `GfjCompose`, `GfjReplyAll`, `GfjForward` + `Alt+4` Subject / `Alt+5` Body jump, **real attachment `GfjAttachments` (`gfj-attach-test.txt` discovery `#32770`, `Escape` cancel, `Enter` preview `Displaying gfj-attach-test.txt.`)**, and full **Google Calendar** (`GcalProfileCheck`, `GcalViewDay/Week/Month/Schedule`, `GcalNextPeriod`/`GcalPrevPeriod`/`GcalToday`, `GcalScheduleBriefing`, `GcalNextUpcomingEvent`, and disposable event `GcalNewEvent` → `GcalSaveEvent` → `GcalDeleteEvent` verified removed). Note: `GfjAttachFiles` (`Alt+Shift+A`) was upgraded to UIA-first `SetFocus` + `Delay(2)` + `Space` for Chrome `<input type="file">`, but live COM dispatch still needs physical keyboard verification.

## Next work & items requiring physical / user verification

1. **Physical keyboard / Braille / JAWS 2026 / Edge checks (require user hardware/session)**:
   - Physical `Enter`, reading navigation (`Up`/`Down`, Say All, `H`, `T`, `Ctrl+Alt+Arrows`), `Alt+1..5` headers, `Ctrl+R` + send, and `Escape` feel on the Improved Native Reader default (`UseResultsViewer=0`) and optional `Alt+Shift+R` toggle.
   - Braille display and cursor routing verification.
   - Live JAWS 2026 runtime verification (JAWS 2026 compilation and isolated install/rollback already pass) and Edge browser verification.
2. **Remaining stabilization**:
   - Disposable message with real attachment (`GfjAttachments` open/download), live Google Calendar session check (non-mutating), remaining `KEY-*` matrix cases, and final version bump when user approves release cut.
