## GFJ-BUG-READ-06 — ordinary Gmail body reading remains release blocking

Historical regression check, December 19: loaded identities were confirmed before comparing 1.1.40 (`C1732230...`), stable 1.2.0 (`31383C07...`, `e859808`), initial Contacts 2.0.0 (`3C1DF6E9...`, `7c519ef`) and earliest native-default 1.1.37 (`CB5C6B1D...`, `5fb0c1e`). All spoke `Image. Home icon` at the top of the same rich email. UI Automation ancestry subsequently located that image inside the email body branch, near its visible body text and far from Gmail header controls. **Do not classify this speech as an escape or use it to bisect.** On a second ordinary message, 1.1.37 and restored 1.1.40 both produced audible, broadly reversible arrow speech. Five further fresh opens on 1.1.40 did not reproduce Forms Mode or silent arrows. No first bad commit or currently reproducible source regression is established. All seven starting files were restored by SHA256; physical Insert+Q/diagnostic confirmed loaded 1.1.40. Investigate the genuine intermittent Forms Mode/no-speech opening, earlier `Add reaction` header exposure, and the user's ordinary-reading failure. The user's week of reliable daily use remains relevant.

The user personally could not navigate message bodies with Up/Down on CORYLONOVO on December 18. Controlled three-line success does not close this defect. On December 19 CORYDESKTOP, installed Gmail.jsb is `3C1DF6E9...`; Gmail/Chrome JCF files have no explicit `AppSettingsEnabled` flag, and runtime enablement/loaded binary could not be established because JAWS reports unresponsive and the approved Gmail tab is not visible. The full nine-group offline suite passed, but no new live reader result was obtained. Test the latest `B7A801B3...` candidate on both computers across ordinary plain, rich, long, quoted, linked and attachment messages, with body bounds and Up/Down speech captured. Keep READ-06 Fail until ordinary usage is reliable; retain two focused repair attempts per manifestation.

December 19 later: the user approved the visible account and physical Insert+Q/GfjProfileCheck proved Gmail 2.0.0 customization active. Desktop source candidate `CA91CBED...` passed body Down/Down/Up/Up on three already-read messages. A fourth rich message first entered Forms Mode without reader ID or body speech, then reopened correctly. Physical Up from its first line spoke `Image. Home icon`, now identified by UIA ancestry as likely in-message image alt text. Attempts `593EAA74...` and `7C8065AD...` were based on the mistaken escape classification, compiled and passed offline tests, then were reverted. The genuine intermittent opening failure remains unaddressed. The starting installed/loaded profile was restored by hash and diagnostic after those attempts.

## GFJ-BUG-READ-06 — same-message refresh restoration

0C258D106 reproduced a BRAVO-to-ALPHA reset after physical Insert+Escape. Trace established an automatic read job with body-start after DocumentUpdated cleared restriction. Current B7A801B3 recognizes the exact same document, title, path and message ID and restores the saved anchor in that recovery path. Two physical refresh trials and READ-01–05 passed on JAWS 2027. Prior intermittent header exposure and current approved delivery test remain separately gated by READ-06/07.

## Installer selected-component routing

December 19 follow-up: uninstall still passed `-All` for every selected component, which would restore all active version receipts rather than only the JAWS versions selected in this Setup run. The `.iss` now saves the selected version list before script installation and reads it on uninstall to pass `-JawsVersion` to the manager; upgrades retain versions installed by earlier runs of this Setup while current install touches only current selections. `-All` remains only for older packages without the manifest. Inno Setup 6.7.3 compiled this source to a private temporary Setup.exe. Actual install/uninstall and exact rollback remain unverified.

The Version 2 setup wrapper selected Calendar alone when Calendar and Contacts were checked and used All for other mixed choices, potentially compiling files that were absent or restoring unselected apps. The corrected wrapper invokes the manager individually for the selected components and derives uninstall component scopes from installed source files. Isolated mock testing passed all seven generated install/restore combinations. Actual Inno compile, selected-version uninstall behavior and full installer acceptance are pending.

## GFJ-BUG-READ-06 — single-node line anchor fix

A single native Static in the user fixture contains all three lines with LF separators. The prior index treated the whole Static as one line, so all actual lines lost their anchors. Reproduced on 13A39AF1 by switching Contacts and Calendar: BRAVO returned to ALPHA although ordinary arrows worked. The candidate now indexes logical lines and restores the uniquely matched native line within its text node. Candidate 0C258D106 verified exact BRAVO restoration across both apps, physical Down and Up, and two physical reopen sequences. No unavailable-anchor or relock trace events. Earlier header exposure was not reproduced in the latest trials. Keep aggregate READ-06 open, and verify final-build native reply return, boundary, formats and Help.

## CONT-BUG-009 — cross-account and physical tab retest

Current Contacts D4E798CF on CORYLONOVO repeatedly invalidated the dedicated reader after context transitions. Work Twin 2 to personal Contacts to work left details 0 and exposed no cached Twin email from personal Alt+2. Physical Enter reopened the correct Twin. Two physical Ctrl+Tab/Ctrl+Shift+Tab Gmail round trips also cleared details state and reopened the verified Twin 2. Direct GetTabID was zero while BrowserTabChangedEvent supplied nonzero observed identifiers and advancing event counts. Training rejected physical Ctrl+D in the simulation, and after switching accounts the main chooser established training was stopped. Retain the same-domain, reordered-list, other-tab closure, and unresolved consequential isolation acceptance requirements.

## READ-06 retest

The same user fixture passed an uninterrupted Enter/Down/Down/Up/Up retest and later Ctrl+Home, idle and refresh trials. Earlier Add reaction exposure remains an intermittent unresolved observation. Diagnose conditions before changing the reader; verify actual body bounds and transitions.

## GFJ-BUG-READ-06 — New user fixture fails strict body containment

On candidate 13A39AF1, physical Enter on GFJQA READER TEST initially said ALPHA FIRST, but Say Current Line reached Add reaction, and Down/Down/Up/Up produced ALPHA FIRST, BRAVO MIDDLE, ALPHA FIRST, Add reaction. Ctrl+Home exposed the same header despite restricted 1. Trace showed no recovery, relock, or verifier reapplication, and the restricted snapshot contained one target Static for the multi-line body. Multiple `app-anchor-unavailable` events indicate per-node exact-line indexing cannot represent this fixture. Determine actual restricted bounds and cursor position with live evidence before changing architecture. The runtime stopped responding during Escape/reopen, so no fix has been attempted for this new manifestation. READ-06 is Fail and READ-07 is Not tested pending revalidation across both fixtures.

## December 18 update — GFJ-BUG-READ-06 and Standard cursor regression

On CORYDESKTOP, JAWS 2027 initially loaded stock Gmail because both Gmail and Chrome application settings were disabled. Physical Enter on the approved three-line Inbox fixture started at its heading, and Down/Up moved through Inbox label controls. With user-authorized temporary enabling, the earlier standalone candidate passed the single-message body arrows, but a real approved self-reply showed the original message's cursor repeatedly resetting at BRAVO. Trace recorded four `arrow-recover-body`, four `post-move-relock` and multiple `native-boundary-reapplied` events. A diagnostic build attributed repeated rejection to foreign message shells. Restricted XML contained two `a3s` bodies: target with three Static text descendants and foreign wrapper with zero, compared with six foreign text descendants when unrestricted. Shell counts, including counts of descendants with prompts, still falsely rejected the snapshot. The corrected verifier uses target body fsID plus actual foreign Static/Text content, retains the Chrome controls and initial snippet guards, and records rejection reasons without body prose.

Candidate SHA256 `13A39AF1DDA603303DD289F5896581959F71DFBDB028555CC15CE001DE069BF9` passed physical native Inbox open/reopen, exact body lines, boundary movement on the older selected message, exact BRAVO restoration after physical Ctrl+Enter, and Down/Up twice through CHARLIE/BRAVO. Exactly one Message sent was captured, with trace confirming late status suppression at 8125 ms. One earlier chooser trial spoke a timestamp on the first Say Current Line before recovery; continue testing boundary variants. Standard navigation also inherited the standalone list VPC-off setting when devirtualizing the reader. Updating the vendor saved VPC mode to the configured option when toggling into Standard fixed the tested close/reopen: VPC 1, Forms 0, normal unrestricted reading of ALPHA/BRAVO/CHARLIE and reverse movement on B78DE5A4. Final candidate repeats that source change. READ-07 records scoped Pass; READ-06 aggregate remains open for physical Help dismissal and remaining final-mode coverage.

## GFJ-BUG-READ-07 — Direct browser search route focus mismatch (open)

On the latest candidate, directly navigating the existing Chrome address bar to the exact fictional subject search occasionally left JAWS subtype 53 (document), while UIA reported the correct DataItem. Physical Home announced the correct row, but Enter did not open it. Ctrl+Shift+I returned to Inbox, physical Down selected the exact fixture, and Enter opened correctly. `GfjHandleEnter` requires `wt_row` before calling `GfjOpenInboxRow`, whereas `GfjFocusedGridRow` can resolve a UIA row by automation ID. Investigate through ordinary scripted Ctrl+E and external search route separately, then verify exact UIA/FSXML row identity before broadening Enter dispatch. Standard mode before its cursor fix also opened an unintended unrelated Inbox message despite UIA reporting the fixture; the unread mark was restored by selecting only that item, invoking Mark as unread and deselecting. Verified count restored to 16. Avoid Enter on ambiguous virtual focus and use exact unique fictional search results.

## GFJ-BUG-READ-06 — Gmail message-body arrows produce no reading speech

User reported being unable to arrow through a Gmail message. Reproduced in the existing work Gmail window on a previously read result by physical OS Enter, Down, Down, Up. Enter opened the message and all three arrows dispatched, but focus stayed Text and no reading speech was captured. On this session Insert+Q announced the stock Gmail profile and GfjProfileCheck was unavailable. Both Gmail.jcf and Chrome.jcf contained AppSettingsEnabled=0. Gmail.jsb on disk was `0280D324839260C6FE5BD53F798330F91F59F215377859A69F90B88C111F1B83` with installed Gmail.jss identifying 1.2.0. The earlier Version 2 artifact was `4910A45E...` and was not the running reader for this reproduction. VPC toggle speech was inconclusive; both toggle attempts were paired and no permanent setting was deliberately changed.

After the user re-enabled Chrome and app settings, physical arrows reached the enabled 1.2.0 and 2.0.0 standalone scripts with VPC on, Forms Mode off, and the same restricted native message. The original Version 2 build invoked recovery and post-move relock on all four arrows and reapplied the restriction another 15 times from its timer. A diagnostic build recorded 21 rejections of a restricted snapshot solely at the MainRegion check, including before the first arrow. Chrome's restricted XML can retain that wrapper. Removing this rejection stopped the observed timer loop and both physical arrows produced speech on the same previously read message. Existing checks for Gmail controls, other message shells, and the body snippet remain active.

The Version 2 repair is in source. The temporary binary was restored to the installed 1.2.0 after comparison and its loaded profile was verified. The initial stock-profile failure remains a separate observation. The exact three-line open/reopen and native post-send gates remain open. The archived READ-01 through READ-05 and SEND-02 results do not qualify the current candidate.

## CONT-BUG-012 — Incomplete email accepted as a draft recipient

Native Google Contacts allowed a fictional contact to store a malformed email. The draft picker previously accepted any text containing an at-sign. Current candidate validates that there is a single separator, a nonempty local part and domain, and no embedded spaces before offering a draft address. Exact JSB `D4E798CF...` rejected the malformed value for both integrations and still offered both valid Twin addresses. Restored and verified ImportTwo's valid address. Google's editor validation remains native.

## CONT-BUG-011 — Confirmed delete could not find the selected row action

The single unselected fictional ImportOne row exposed More actions but the shortcut reported that Delete was missing. JSB `85C12B01...` rechecks tab, window, document and row fingerprint after confirmation and opens the row's own native menu. Live Cancel, Move to trash and Undo succeeded on ImportOne. The exact restored email matched. Bulk and read-only variants require further coverage.

## CONT-BUG-009 — December 15 retest

The new candidate removes automatic tab-return restoration and invalidates cached reader data on departure. Exact tab, browser and person route are required for cached access. JAWS Chrome tab events supplied stable tab IDs where GetTabID returned zero. Contacts JSB `106D9143...` passed three same-window reader-to-list transitions and explicit reopening. A preceding candidate passed work-to-personal window isolation. Help now restores only to the owning document and was read successfully after dismissal. Keep the broader release gate open for cross-app, rapid transition and consequential-action checks.

## CONT-BUG-010 — Selected-contact Export unavailable (targeted repair live-verified)

When contacts were selected, the scripted Export chooser looked only for a sidebar Export button; Google exposes Export in the selection toolbar More actions menu. JAWS 2027 JSB `0DF0E1F4...` opens that menu, selects Export, and presented `Selected contacts (2)` for two fictional records. Actual exported CSV contained exactly those two records. Further UI variations remain untested.

## CONT-BUG-009 — Reader state leaks to another Contacts tab (open; candidate incomplete)

Reconsideration: installed JAWS 2027 Chrome.jss exposes `BrowserTabChangedEvent(int tabID, handle hWnd)` and `GetTabID()`. Instrument event delivery and ID/handle stability before choosing a tab-owned buffer or fail-closed approach; current path/UserBuffer inference is insufficient.

A second Contacts list tab inherited stale reader state and virtual cursor mode. Initial guard cleared the stale flag but lost arrow reading when returning. Current JAWS 2027 JSB `06F5EDF5...` parks the reader for a different document and restores the cached reader on return to its original person path and browser. Live list navigation, reader Down and correct Twin 2 email succeeded; Escape reached Twin 2 but announced nearby fallback. More tab/account/window and identity regression is required. On later JSB `59546616...`, opening another Contacts list again reported virtual 1 and details 1; the guard can miss a switch when UserBuffer remains active. Reconsider the shared UserBuffer and document ownership mechanism before another repair; do not claim this fixed.

## CONT-BUG-008 — Unknown Google account default (source repair, partial live verification)

The account detector silently returned `0` when it could not establish an index. Current source returns no index and requires the user to select an index or copy the address for manual account selection. JAWS 2027 JSB `0B3D31AE...` displayed the unknown-account chooser and canceled safely; a detected-account Gmail draft opened to the correct fictional recipient in the verified Perkins account. Full chooser and cross-account regressions remain open.

## Training shortcut dispatch uncertainty (open)

After JAWS lesson chooser selection, synthetic Shift sometimes remained down, and Ctrl+N reached Chrome even after Shift was cleared; practice then paused. No live contact was created. Direct JAWS simulation scripts worked, but do not establish OS-key isolation. The attempted bridge Shift mapping change did not resolve the entire issue and was reverted. Investigate JAWS dialog return, actual foreground and key dispatch before asserting a product defect or release readiness.

Post-save repair: JAWS 2027 JSB `766FF2B1...` waits for the saved editor email/company values before caching Details, bounded by the existing job timeout. Live retest of fictional Twin 1 announced one save and immediately read the correct email and updated company. Broader field combinations and timeout behavior remain pending.

## CONT-BUG-007 — Incomplete reader immediately after saving (targeted repair live-verified; broader regression pending)

JAWS 2027 JSB `2D917DC9...`: edited fictional Twin 1 and saved. Positive save was announced, but immediate reader reported email and company unavailable. Escape and reopening its verified row exposed `gconqa.twin1@example.com` and `GCONQA Twin One`. `GconIsDetailsPage` accepts Back plus Edit or heading before details fields are present; investigate save-to-reader readiness and positive field evidence.

## CONT-BUG-006 — Editor Notes and birthday Month selectors (repaired; broader regression pending)

On JAWS 2027 and Chrome, Alt+7 said Notes unavailable and streamlined Tab skipped Notes and Month although native controls existed. Live JAWS XML showed `MultilineEdit` (not `MultiLineEdit`) and an unlabeled Month ComboBox with class `rHGeGc-TkwUic`. Corrected selectors in GconCore.jss. After offline nine-group pass, installed JSB `2D917DC9...`; Alt+6 and Alt+7 focused the corresponding native controls, and Tab/Shift+Tab reached Notes and enabled Save. Full editor acceptance remains pending.

# Bug tracker

## SEND-01 · Post-send reply focus · [Historical — Resolved & live-verified in 1.1.39]
User-reported. Reproduce on an approved disposable older threaded message. Move to a known body line, Reply, send to an approved recipient, then measure Windows focus, exact message identity, virtual line, VPC, restriction, Forms Mode, speech count and the next Arrow/Escape actions.

Static trace on the 1.1.5 working tree. GfjComposeShortcut records VPC and devirtualizes before invoking the editor. GfjRunConfirmedSend proceeds when GfjUiaDraftContainer no longer resolves from current focus. GfjFinishDraftAction announces status and can schedule list recovery if there is no thread. Its open-conversation branch has no explicit exact-message or reading-line restoration. GfjRestoreReturnFocus and GfjLoadSavedSessionForReturn are part of application return. Their existence alone does not establish use for post-send restoration.

Competing causes to test separately are missing origin capture, script unload during modal confirmation, focus moving within an open draft, and completion inferred from transient UIA lookup failure. No root cause has yet been verified live. Test IDs SEND-01 through SEND-09.

### Phase 2 evidence
Candidate 1.1.6 captures the reader before devirtualization and requests exact-message restoration at send completion. Verified older message identity, restricted VPC, single success announcement and Escape path in the existing skip-confirmation mode. Down Arrow still read a header timestamp. A similar navigation failure occurred independently of Send when going to an older message. Investigate how GfjPositionAtBody and SayNextLine use the restricted virtual buffer and whether an event resets the reading position. The candidate snapshot is in memory and is not proven across external confirmation unload. No successful-send proof was added inside GfjRunConfirmedSend itself.

## Reader verification follow-up
1.1.11 remains a development candidate. See TEST_RESULTS.md for a successful multiline navigation run and two failed external confirmation runs. Investigate GfjRunJob gfjVerifyMessage, GfjFocusedMessage and GfjMessageKey across the Gmail redraw. The IA2 ID remained stable while the XML-based verification timed out. Instrument document presence, requested and actual key equality, and shell/body presence separately. Check for stale target capture and use real send success evidence before claiming completion. Do not infer an XML mismatch from the timeout alone.

## SEND-02 · Durable virtual position · [Historical — Resolved via Improved Native Reader Outcome B in 1.1.37–1.1.39]
The same native shell can coexist with unrelated virtual text. See STATE_TRANSITIONS.md and TEST_RESULTS.md. Capture after unrestricted XML and deriving shell identity from the virtual cursor both failed in live traces. Correcting those faults did not establish durable restoration.

On December 11, 1.1.16 reproduced the wrong line on physical Down after a 7.57 second wait with no COM calls, speech history collection or runtime traces between accepting the confirmation and the full Down, Up, Down sequence. The captured sequence was BRAVO MIDDLE, ALPHA FIRST, BRAVO MIDDLE. The original Windows focus and both logical Escape levels survived that run. A second send status appeared after the reader speech. In 1.1.15, another send finished on the newly sent reply and started list recovery before any probe. Investigate these two failure paths independently.

In 1.1.18, the opt-in trace showed one custom completion and a late native live-region speech callback while idle. The reader restriction callback followed, with native focus still on the original shell. The 1.1.19 suppression comparison blocked that late status and still reproduced wrong lines and a wrong chooser entry. This eliminates late speech handling as a necessary cause of reader displacement. The underlying browser or JAWS buffer update remains open. 1.1.20 cleared its send receipt from shared feedback cleanup before the late status. 1.1.21 separated receipt age from that cleanup and passed delayed external and immediate built-in speech checks while the reader still failed. Confirm disabled confirmation and repeat before treating duplicate speech as closed.

Job 15 is the list recovery branch. It requires an unsuccessful reader restore plus a fresh lack of native message focus, virtual cursor, editor, row and visible thread XML at post-send completion. A retained message key alone cannot satisfy those guards. Trace outcomes distinguish an empty snapshot, a changed document, missing thread XML, missing target key and failure to queue job 4. The job-15 route was not reproduced with active branch tracing in these runs.

Reader-only trials now reproduce the drift with no composition or send. During the idle failure, native message focus and the restricted flag persisted and no traced focus, document or restriction callback preceded the wrong keys. Reapplying the full message shell exposes headers. Reapplying the body can reset its line. A normal JAWS refresh removed the restriction while retaining the current text on one trial. Thus the JAWS flag and the stored shell ID cannot identify the effective browser virtual boundary.

The 1.1.24 candidate indexes unique short line anchors from the already loaded body and caches the title in Gmail. A matching application return uses job 4. The same-document, same-shell restore helper prefers the body and restores a matching line after reapplication. It falls back to the start of the body for an unavailable exact anchor. Application return, body restoration, and idle passed one trial each. The original idle defect is intermittent. The candidate leaves the same-shell focus shortcut unchanged and does not attempt periodic recovery. Exact stability across redraws, wrapped lines, and the complete SEND-02 workflow still needs verification.

The 1.1.26 arrow recovery covers a reported loss of restriction with a verifiable same-body anchor. 1.1.27 preserves eligibility when the current line temporarily fails that anchor check. The isolated eligibility test passed after the change. The 1.1.27 clean Inbox external-send trial again repeated BRAVO on Down. While JAWS reported restriction on, Top reached the send status and Bottom reached Add reaction. The active boundary exposed unrelated content and differed from the body, shell and unrestricted controls. Both physical Escape levels and the exact or documented body-start outcome remain release gates. See TEST_RESULTS.md.

The chooser independently ignored injected Escape and Down on 1.1.27. On 1.1.28, Windows UI Automation identified the foreground chooser as a JAWS-owned standard dialog with focus in its list. JAWS ran at high integrity with UIAccess. The harness ran at medium integrity without UIAccess. This crosses the documented SendInput integrity boundary. COM UpALevel closed the earlier chooser and let the existing cancel path return to the row. A hardware Escape is required to determine whether the dialog itself has a keyboard defect. [Microsoft SendInput reference](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-sendinput)

## SEND-03 · False success on draft focus loss · [Historical — Resolved & live-verified in 1.1.37–1.1.39]
On 1.1.16, invoke Send on an empty compose with no recipients. Gmail opens an Error dialog and JAWS says Message sent. GfjRunConfirmedSend had inferred success from a null focus-relative GfjUiaDraftContainer after activation. The lookup can also return null on a missing focused element, unavailable UIA condition, document/window ancestor or data grid.

1.1.17 requires a positive Gmail status in the active send job and document before announcing success. The blocked-case regression rejects 1.1.16 and passes 1.1.17. A valid external self-reply announced success and appeared in its own message. The test did not establish reliable reader restoration or the exact time of completion. The status string confirms Gmail's reported send, with no end-to-end delivery proof in production. The live test independently inspects the sent reply.

The 1.1.21 empty-recipient retest passed. The empty-content warning was spoken and canceled. The interrupted trial delivered while a different tab was active and a late callback outside the send gate did not restart the job. Verify multiple drafts, a late success status arriving during a different active send, remaining warnings, offline behavior and uploads before closing the defect. The status is scoped to a send job and document. It has no Gmail-generated transaction ID. Draft identity across reactivation and late notifications reused by another send in the same document remain open.

## Native viewer return and independent date identity · Resolved (live-verified)

Root cause established on JAWS 2027 enu, Gmail 1.1.37: `GfjFocusedMessage(doc)` called `GetFSXMLElementNode(level)`, whose underlying `GetElementXML` reads the Virtual PC Cursor rather than the native IA2 focus hierarchy. With VPC off (Forms Mode on the message `ListItem`), `GfjFocusedMessage(doc)` returned `Null()` and `GfjSpeakHeaderField` silently fell back to `[last()]` (Message 5 at `10:15 PM` instead of focused Message 1 at `2:42 PM`). Fixed in `jaws-only/GmailStandalone.jss` via `GfjMessageByIA2ID(doc, targetID)` matching `hexToDec(@fsID) == targetID`, refusing stale VPC fallback when `!IsVirtualPCCursor()`, and restricting `GfjSpeakHeaderField`'s fallback to unambiguous single-expanded-message threads. Verified live across two distinct messages in the same 5-message thread (`2:42 PM` and `2:45 PM`) plus structural regression check in `jaws-only/Test-Standalone.ps1`.

### BUG-003 (Fixed): `GfjInbox` (`Ctrl+Shift+I`) opened Chrome DevTools when invoked from `Search mail` or Gmail editors

`jaws-only/GmailActions.jss` (`Script GfjInbox`) fell through to `TypeKey("Control+Shift+I")` whenever `!GfjCanNavigate()` (including `Search mail` and compose editors), which Chrome interprets as Open DevTools, trapping screen-reader focus in the Elements DOM tree. Fixed in `jaws-only/GmailActions.jss` to guard `GfjInGmail()` / `!gbGfjSuspended` and never forward `Control+Shift+I` to Chrome while in Gmail edit or dialog contexts. Verified live on JAWS 2027 enu (`Gmail.jsb` `53553486...`) and added structural regression protection in `jaws-only/Test-Standalone.ps1`.

### BUG-004 (Fixed, awaiting post-restart live confirmation): Intermittent `Escape` landing on native Gmail message & missing `Delete` inside Results Viewer

1. **Intermittent `Escape`**: `GfjRvConsumeVerifiedIntent` rejected `"Back"` whenever Chrome reassigned volatile `fsID` (`currentMsgID != expMsgID`), `curMsgID` lagged momentarily on return from Results Viewer, or Gmail updated the browser tab title; additionally `GfjRvTryConsumeOnAutoStart` gated on a fragile Gmail-local `gbGfjRvActiveSession` flag that could be cleared by an intermediate `AutoStartEvent`. Fixed in `jaws-only/GfjRvShared.jss` and `jaws-only/GmailReaderRv.jss`: removed the fragile pre-gate, allowed `"Back"` when doc/browser/account/conversation path match (fail-closed), and resolved `GfjRvResolveVerifiedShell` when `curMsgID` momentarily lags for message-scoped actions.
2. **Missing `Delete` & reader commands inside Results Viewer**: Added `Delete`, `Control+D` (`GfjRvDelete`), `Control+Shift+A` (`Archive`), `Control+U` (`MarkUnread`), `Control+Shift+J` (`ReportSpam`), `Control+Shift+V` (`MoveTo`), `Control+Shift+L` (`LabelsMenu`), `Alt+Shift+H` (`Attachments`), `Alt+Shift+T` (`ThreadChooser`), `Alt+UpArrow`/`Alt+DownArrow`, `Control+Period`/`Control+Comma`, and `Control+P` (`Print`) to `jaws-only/ResultsViewer.jkm`, `jaws-only/GfjRvShared.jss`, and `jaws-only/GmailReaderRv.jss` (preserving native `Control+F` Find and Leasey `alt+n`/`alt+p`). Compiled cleanly into JAWS 2027 `enu` (`Gmail.jsb` `63563853...`, `myExtensions.jsb` `7CB85495...`); `jfw.exe` froze during hot `ReloadAllConfigs` and requires a JAWS restart to run live verification.

### BUG-005 (Fixed in 1.1.38): Calendar `Enter` bypassed Event Details reader & Compose `Alt+4`/`Alt+5` failed from `Send` button

1. **Calendar `Enter`**: `calendar.google.com.jkm` omitted `Enter=Enter`, causing Chrome to handle physical `Enter` natively when VPC was off instead of running `Script Enter()` -> restricted native Event Details reader. Fixed by mapping `Enter=Enter` (built-in script, zero Chrome UI risk) and silencing trailing modal chatter; verified live on JAWS 2027 (`+341 ms`).
2. **Gmail Compose `Alt+4`/`Alt+5` from bottom toolbar**: `GfjUiaDraftContainer()` matched the bottom toolbar group containing `Send` + `Discard draft` without `Subject`/`Message Body`, and `GfjFindUiaDraftFieldByType()` rejected offscreen fields. Fixed in `jaws-only/GmailActions.jss` (`1.1.38`).

### SEARCH-01 (Documented limitation / SRCH-03 Fail; user objective satisfied via SRCH-04 + Alt+Shift+E): Newest expected Gmail search result

Automatic silent radio invocation through UIA Invoke, keyboard replay, or accessible click did not confirm a changed mode in Gmail (`SRCH-03` remains `Fail` under strict automatic-invocation criteria). However, live verification on `1.1.39` confirmed that Gmail **persists `Most recent`** across subsequent searches and Inbox navigation (`SRCH-04` Pass) after a one-time accessible `Alt+Shift+E` -> `Down` -> `Enter` selection (`+255 ms`, reordered `GFJQA713` so newest `2:52 PM` appeared first). Whenever a search ever shows `Most relevant` while the user's saved preference is `Most recent`, `1.1.39` announces `"Showing most relevant. Alt Shift E opens sort options."` without adding latency or fragile menu automation.

### SEARCH-02 (Resolved in 1.1.39): Reader observation timed out when opening a search result

Live re-verified on `1.1.39` (JAWS 2027 `enu`, Dec 13, 2026): pressing `Enter` on the `RICH29` search result opened the expected conversation in `+326 ms` with zero bridge timeout, announced `"Gmail found a conversation. Use Alt Shift T to choose a message."`, opened `"Messages in this Gmail conversation"` via `Alt+Shift+T`, read Message 1 (`Extension-free rich reader control`) cleanly, and restored the `RICH29` search result row on `Escape`.

### SEND-10 (Resolved in 1.1.39): Compose shortcuts and send feedback from a search-origin draft

Root cause found and fixed in `jaws-only/GmailActions.jss`: `GfjUiaDraftContainer()` used JSL object comparison `!= Null()`, which evaluated false in JSL and caused `GfjUiaDraftContainer()` to return `Null()` across compose dialogs (breaking `Alt+5` from `To` and interfering with send completion). Fixed with proper JSL truthiness (`var object bodyEl = ...; if subjEl || bodyEl`) plus `fallbackBodyContainer` for inline replies and tolerant `"message sent"` prefix matching in `GfjObserveSendStatus`. Also added `Control+Enter=GfjSend` to `[Virtual Keys]`/`[Laptop Keys]` in `GmailStandalone.jkm` (fixing `SEND-03` list-reply VPC edge case) and fixed `GfjSearch` stray `/` after `search.SetFocus()`. Live-verified across `SEND-01`, `SEND-03`, `SEND-04`, `SEND-05`, `SEND-06`, `SEND-07`, `SEND-08`, and `SEND-10`: `Alt+5` jumped `To -> Message Body` in `+144 ms`, and every self-addressed send delivered with a single `"Message sent."` announcement and exact reader/list focus restoration.

### SEARCH-03 (Fixed + enhanced with preview snippets in 1.1.39): Conversation result can open a newer nonmatching reply

Preserves explicit message-choice protection (`gbGfjSearchNeedsMessageChoice` blocks `Ctrl+R`/`Ctrl+Shift+R`/`Ctrl+F` until a message is chosen via `Alt+Shift+T`). Enhanced `GfjShowThread` in `GmailStandalone.jss` so search-route thread chooser items include a concise ~72-character body preview snippet (`GfjRvBodySnippet`) and native highlight check (`.il`/`mark`) when present, allowing users to identify the matching message in multi-message search threads without opening each message individually.

---

## Version 2.0.0 — Google Contacts Defects (Dec 14, 2026, `CORYLONOVO` live JAWS 2027)

### CONT-BUG-001 (Priority One — Fixed & live-verified in Batch 2): `Enter` on contact row did not open Contact Details reader

- **Root Cause (3 compounding bugs found via live UIA + OS-key repro):**
  1. `GconActions.jss` (`Script Enter`) attempted to activate `.//*[contains(@class,' JcPRM ')]`, which live UIA proved is an empty, non-focusable, non-interactive spacer `<div>`. The actual focusable/invocable contact row button is `Button Class="d5NbRd-EScbFb-JIbuQc dgqZp"`.
  2. `GconCore.jss` (`GconCleanText`) used an unbounded `while StringContains(s, "  ")` loop that hung the JAWS script thread on Google Contacts' employment line (`pgIK8e`, containing Unicode bullet `•` / NBSP), aborting both `GconHandleDetailsOpen` and `Alt+4` (`GconField4`).
  3. Restricting the native webpage DOM via `RestrictToElementsWithUniqueIDs` on the same tick as `GconSilentlyToggleVPC(1)` exposed top-of-page clutter (`Press question mark`, `Main menu`, `Search`, toolbar buttons, `History`) instead of a dedicated reading experience.
- **Fix:** Activated `gconRowOpenBtn` (`dgqZp` / `d5NbRd-EScbFb-JIbuQc`); bounded `GconCleanText` with explicit NBSP/bullet normalization; replaced raw webpage restriction with a **Dedicated Structured Contact Details Virtual Reader** (`UserBufferActivate()` inside `contacts.google.com.jsb` — zero `ResultsViewer.exe`/`myExtensions` dependency, zero webpage clutter, empty sections omitted, `Up`/`Down`, `H`/`Shift+H` section jumping, 0ms `Alt+1`–`Alt+9`, `Ctrl+Shift+E`/`Alt+Shift+W`/`Alt+Shift+K`/`Delete`/`Insert+H`/`Insert+F1` active, Help restores Details card on `Escape`, and `Escape` closes and returns to the exact originating contact).
- **Live Verification:** Verified Dec 14, 2026 via physical OS keys on disposable `GCONQA2026 Alpha` (`contacts.google.com.jsb` `1DF0049B...`).

### CONT-BUG-002 (Fixed & live-verified in Batch 2): Modern Google Contacts emails (`W7Nbnf`) and addresses (`Copy address`) missed by `Alt+2`/`Alt+5`/`Alt+7`/`Alt+Shift+W`/`Alt+Shift+K`

- **Root Cause:** Modern `contacts.google.com` renders email addresses as `Button Class="W7Nbnf" Name="Email: ..."` (not `<a href="mailto:">`), renders addresses inside `urwqv`/`TU41jc` beside a `Button` with `@fsText="Copy address"` (not a Google Maps link), and displays `"Add birthday"` / `"Manage labels"` prompts when empty.
- **Fix:** Updated `GconCollectEmails`, `GconCollectAddresses`, `GconCollectBirthday`, `GconCollectNotes`, `GconCollectLabels`, and `GconRowSummary` to parse `W7Nbnf`, `TU41jc`, and `@fsText`/`@aria-label`/`@fsPrompt`, omitting empty prompts. Verified live across all 9 `Alt+1`–`Alt+9` fields on `GCONQA2026 Alpha`.

### CONT-BUG-003 (Fixed & live-verified in Batch 2): `GconEmailContact` (`Alt+Shift+W`) corrupted clipboard before user confirmation

- **Root Cause:** `GconEmailContact` called `CopyToClipboard(email)` prior to showing `DlgSelectItemInList`, overwriting the user's clipboard even when Cancel was selected.
- **Fix:** Moved `CopyToClipboard` strictly inside the explicit `"Copy email address only"` branch with `GetClipboardText()` verification, and added `authuser`/account-index detection (`GconDetectAccountIndex`). Verified live that canceling `Alt+Shift+W` and `Alt+Shift+K` preserved sentinel `PRIOR_CLIP_SENTINEL_999`.

### CONT-BUG-004 (Fixed in Batch 3 — awaiting compile & live retest): `Ctrl+N` failed with `"Create contact control not found."`

- **Root Cause:** Live UIA proved `Create contact` (`Class="... gNYdCf"`) is an `ExpandCollapse` menu button opening a 2-item popup menu (`Create a contact` / `Create multiple contacts`), and its FSXMLDOM tag did not match `self::Button or self::MenuButton`.
- **Fix:** Relaxed `gconCreateBtn` and `gconCreateOneItem` XPath selectors to match any tag with class `gNYdCf` / label `Create contact` and menu item `Create a contact`, chained through `gconJobCreateMenu -> gconJobOpenEditor`.

### CONT-BUG-005 (Fixed in Batch 1 & verified by `Test-Standalone.ps1`): Malformed CSV rows in `CONTACTS_TEST_MATRIX.csv` and blank row in `TEST_MATRIX.csv`

- **Fix:** Quoted `Feature` fields in `CONT-17`, `CONT-20`, `CONT-23`, removed blank row 251 in `TEST_MATRIX.csv`, and added automated CSV parser integrity validation to `jaws-only/Test-Standalone.ps1`.
