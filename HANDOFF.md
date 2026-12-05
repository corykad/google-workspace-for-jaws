# Handoff — Gmail for JAWS Standalone (`0.3.24`)

## Current Objective
Standalone JAWS 2027 scripts for Standard Gmail in Chrome (`jaws-only/`) with fast Inbox navigation, quiet list actions, Virtual PC Cursor message reading, accessible draft/delete confirmations, and automated live verification (`jaws-only/Run-Audit.cmd`).

## Completed & Live-Verified (`0.3.15` → `0.3.23`)
Verified in live automated JAWS 2027 + Chrome audits (`jaws-only/logs/audit-latest.txt`):
1. **Inbox navigation (`145–166 ms`):** `Up`/`Down` use native `SayPriorLine`/`SayNextLine` when Gmail's `btb` cursor class is present and direct UIA sibling focus when `btb` is absent (after `Home`/`End`/`PageUp`/`PageDown`/selection clear). `Ctrl+Shift+I`, `Home`, `End`, `PageUp`, `PageDown` all verified.
2. **Zero-leak list selection & actions:**
   - `NameChangedEvent` / `DescriptionChangedEvent` row guard (matching JAWS 2027's `AzureDevOps.jss` pattern) + `ShouldProcessLiveRegion()` completely eliminated 300-character row snippet leaks across `Ctrl+Space`, `Shift+Down`, `Shift+Up`, `PlainDown` clearing selection, `Ctrl+U`, `Ctrl+Q`, `Ctrl+Shift+V`, `Ctrl+Shift+A`, `Delete`, and `Ctrl+D`.
   - `Ctrl+Space` (`160 ms`): speaks only `"Selected."` / `"Unselected."`.
   - `Ctrl+Q` Mark Read (`550 ms`): fast UIA path flips status, unchecks temporary selection, speaks `"Marked as read."`.
   - `Ctrl+U` Mark Unread: flips status, unchecks temporary selection, speaks `"Marked as unread."` cleanly.
   - `Ctrl+Shift+V` Move to + `Escape`: opens `"Move-to menu open"`, and `Escape` returns focus directly to the Inbox row and unchecks the temporary selection.
   - `Ctrl+Shift+A` Archive (`316 ms`), `Delete` (`323 ms`), `Ctrl+D` (`318 ms`): fast UIA path announces `"Message archived."` / `"Message deleted."` + next row with zero `"Selected"` leak; `Alt+Shift+U` Undo verified after all three.
3. **Search, Folders, Attachments, Thread Chooser, Compose/Reply prompts:**
   - `Ctrl+E` (`"Ask Gmail"`) + `Escape` returns cleanly to the Inbox row.
   - `Alt+2` folder picker deduplicates hrefs and restores row on Cancel.
   - `Alt+Shift+H` Attachments verified both with attachment dialog and attachment-free announcement.
   - `Alt+Shift+T` Thread chooser verified staying in single-message conversations (`"This conversation has only one message."`).
   - `Ctrl+R`/`Ctrl+Shift+R` guarded against Chrome reload in Inbox; `Ctrl+N` opens Compose; `Ctrl+Enter` opens `"Send this Gmail draft?"`; `Escape` opens `"Close this Gmail draft?"`; `Delete` in Drafts opens `"Discard this Gmail draft?"` without opening the editor.

## Latest Fixes Installed in `0.3.24` (Compiled & Unit-Tested; Awaiting Live Restart Verification)
1. **Message opening (`GfjPositionAtBody` / `GfjMovePastMessageHeader` in `jaws-only/GmailStandalone.jss`, `jaws-only/GmailCompat.jss`):**
   - Removed `JAWSTopOfFile()` from `GfjMovePastMessageHeader()` (which jumped to the Gmail sidebar `Snoozed`/`Sent`/`Drafts` in `0.3.23` when the document wasn't restricted).
   - Restored `MoveToElementWithUniqueID(bodyID)` / `MoveToElementWithUniqueID(id)` (which landed on body line 1 in `0.3.20`/`0.3.22`) plus local forward-only header stepping when the cursor lands on a message header in plain-text emails.
   - Restored `RestrictToConversationMessage()` to the `0.3.17` form (`RestrictToElementsWithUniqueIDs(ids, 1)`).
2. **Draft dialog audit harness deadlock fixed (`jaws-only/Run-GmailAudit.ps1`) + `GfjDraftRoot` diagnostic preservation (`jaws-only/GmailActions.jss`):**
   - Live diagnostic in `0.3.23` proved `draftDiag ch=0,m=0`: calling UIA `InvokePattern.Invoke()` on JAWS's modal `DlgSelectItemInList` `OK` button deadlocked JAWS and caused `DlgSelectItemInList` to return `0` (Cancel), leaving the inline Reply box open and causing `Ctrl+F` to open Chrome's Find bar (producing the 4 `"unknown script call to"` announcements in Steps 33b–36).
   - Updated `Select-JawsDialogItem` in `Run-GmailAudit.ps1` to press `Enter` / `UpALevel` via `FreedomSci.JawsApi` instead of UIA-invoking JAWS's modal dialog buttons.
   - `GfjApplyDraftChoice()` in `GmailActions.jss` invokes draft buttons (`Discard draft`, `Save & close`, `Send`) via UIA `InvokePattern` first, with focus + `Enter`, `Action_leftMouseClick`, and `Action_doDefaultAction` fallbacks.

## Modified Files
- `jaws-only/GmailCompat.jss`
- `jaws-only/GmailStandalone.jss`
- `jaws-only/GmailActions.jss`
- `jaws-only/GmailList.jss`
- `jaws-only/Manage-GmailStandalone.ps1`
- `jaws-only/Test-Standalone.ps1`
- `jaws-only/Run-GmailAudit.ps1` & `jaws-only/Run-Audit.cmd`
- Installed active JAWS 2027 scripts in `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu\Gmail.{jss,jsb,jkm}` (`0.3.24`, original clean backup receipt preserved in `%LOCALAPPDATA%\GmailForJAWS\Standalone\active.json`).

## Verification & Open Items
- **Verified (`0.3.24`):** `Test-Standalone.ps1` passed all XML fixture, static regression, native `scompile.exe`, isolated install/update, edit-protection, and rollback tests. `Run-GmailAudit.ps1` parsed with 0 errors (`37001` bytes). `Manage-GmailStandalone.ps1 -Mode Update` installed `0.3.24` cleanly.
- **Awaiting live check after JAWS restart (optional — user can verify manually or via `Run-Audit.cmd`):**
  1. Opening both HTML and plain-text emails with `Enter` lands on body line 1 (not the left sidebar).
  2. Pressing `Escape` → `Discard draft` (`Enter`) in inline Reply and `Escape` → `Save draft` (`Enter`) in Compose closes the draft cleanly.
  3. Confirming Drafts `Delete` → `Permanently discard draft` (`Enter`) removes a throwaway draft cleanly.

## 2026-12-05 follow-up, standalone 0.3.25
Supersedes the pending 0.3.24 note. The 13:00 audit recorded no-doc;changed after reply discard, followed by alignment and Chrome Find. Baseline f82b18e. Updated GmailStandalone, GmailActions, manager version, README, audit and Test-Standalone under jaws-only. See DECISIONS.md and CHANGELOG.md. Windows PowerShell tests passed including audit parsing, static checks, XML fixtures, native compilation, isolated install/update, edit protection and rollback. Live settings unchanged. No live testing. Next run Manage-GmailStandalone.ps1 -Mode Update when ready, restart JAWS and follow REGRESSION_TESTS.md. Check KNOWN_ISSUES.md before any full audit.
Deployment after 98894b1 succeeded via Update. Verified installed 0.3.25 source identity and nonempty JSB and JKM. Skip Update above. Restart JAWS and test manually.

## Live testing in progress, 2026-12-05
0.3.25 reproduced no-doc;changed and no speech on Enter. 0.3.26 explicit XML still timed out on Reply All. 0.3.27 added same-editor UIA discard and reader diagnostics. Live Reply All closed via editor discard invoked. Forward returned to the message. Reader reached body after diagnostic input. Verify autonomous reading separately. Archive Undo restored the row with changed sender whitespace, so normalize whitespace in audit comparisons. Logs under jaws-only/logs are private.

## 2026-12-05 follow-up, standalone 0.3.30 → 0.3.31
- **Live-verified in `0.3.30` (`jaws-only/logs/audit-20261205-132806.txt`):**
  - Autonomous message opening (`Script Enter ()` + single `Refresh()` at attempt 55): landed directly on body line 1 (`Link From Quin via Mastodon`) with `virtual 1, vpcOpt 1, restricted 1, reader positioned`, `Down` read body lines, Quick Nav `h` wrapped strictly inside the message (`heading level 3`), and `b` stayed inside the message (`Reply Button`).
  - Inline Reply (`Ctrl+R`), Reply All (`Ctrl+Shift+R`), and Forward (`Ctrl+F`) `Escape → Discard draft` all closed cleanly via same-editor UIA discard (`editor discard invoked`) and returned to the message; `Escape` returned cleanly to the exact Inbox row (`virtual 0`); `RightArrow` announced `"This conversation has only one message."` and bounced back cleanly.
  - All Inbox list actions passed cleanly with zero snippet leaks and verified Undo restoration: `Ctrl+U` (`578 ms`, `"Marked as unread."`), `Ctrl+Q` (`677 ms`, `"Marked as read."`), `Ctrl+Shift+V` + `Escape` back to row, `Ctrl+Shift+A` (`350 ms`) + Undo, `Delete` (`339 ms`) + Undo, `Ctrl+D` (`324 ms`) + Undo.
  - Compose `Ctrl+N` → `Ctrl+Enter` Send prompt Cancel → `Escape` Save draft closed Compose cleanly; Drafts `Delete` → Keep draft → Confirm permanently discard removed the unique test draft (`"Draft discarded. No messages left in this list."`).
- **Targeted edge-case fixes installed in `0.3.31` (compiled, unit-tested via `Test-Standalone.ps1`, deployed via `Manage-GmailStandalone.ps1 -Mode Update`; awaiting JAWS restart for live check):**
  1. **Inbox `Document` focus recovery (`GmailList.jss` `GfjMoveList`):** In `0.3.30` Steps 07–10 (when new mail arrived mid-PageDown) and Step 45b (after Compose `Save draft`), Chrome dropped focus onto `Document("RootWebArea")`, leaving `PageUp`/`PageDown`/`Home`/`End`/`Up`/`Down` stranded. Plain list navigation now detects `wt_document` outside conversations and recovers focus directly onto the first (or last, for `End`) visible message row.
  2. **Drafts `Enter` safety (`GmailStandalone.jss` `Script Enter ()` & `gfjReadConversation`):** Pressing `Enter` in the Drafts folder now passes directly to `EnterKey()` (Compose), and `gfjReadConversation` cancels silently if focus enters an editor (`GfjInEditor()`), preventing a 6-second timeout error over the Compose box.
  3. **Move-to `Escape` speech polish (`GmailList.jss` `GfjListSummary`):** Omits the misleading `"Selected"` prefix while `gfjResumeList` is immediately unchecking the temporary selection after cancelling `Ctrl+Shift+V`.
- **Next step:** Restart JAWS 2027 to load `0.3.31` and test normally (or run `jaws-only\Run-Audit.cmd` if you want a final automated verification of `0.3.31`).

## 2026-12-05 follow-up, standalone 0.3.32
- **Additional bugs identified from full line-by-line review of the `0.3.30` live audit log (`jaws-only/logs/audit-latest.txt`) and fixed in `0.3.32`:**
  1. **Silent `Up`/`Down` arrow within 1.2s of list actions (`GmailList.jss` `GfjClearQuietList` / `GfjFastUiaArrow`):** In `0.3.30` Step 18 (`18_PlainUp_ReturnRow1`), pressing `Up` immediately after Step 17's `GfjFocusListRow` produced `<no speech captured>` because `giGfjQuietListTimer` (1200 ms) from the prior move was still armed and swallowed the new row's focus speech. `GfjFastUiaArrow` now cancels `giGfjQuietListTimer` and restores manage speech before moving focus via `SayPriorLine`/`SayNextLine`/`neighbor.SetFocus()`.
  2. **Double-spoken `Ctrl+Up` / slow `Action_setFocus` (`GmailList.jss` `GfjFocusListRow`):** In `0.3.30` Step 13 (`13_KeepSelect_CtrlUp`), `PerformActionOnElementWithID(Action_setFocus)` took `1021 ms`, allowing `giGfjQuietListTimer` to expire before Chrome's raw focus event arrived and causing JAWS to speak both the concise summary and Chrome's full raw row + snippet. `GfjFocusListRow` now refreshes `GfjArmQuietList()` immediately after `Action_setFocus` returns.
  3. **Silent Compose close leaving focus stranded on `RootWebArea` + silent inline draft discard (`GmailActions.jss` `GfjFinishDraftAction`):** In `0.3.30` Step 45b (`Compose → Escape → Save draft`), Compose closed with `<no speech captured>` and left focus on `Document("RootWebArea")`, and Steps 31c/32c (inline Reply / Reply All `Discard draft`) gave no confirmation speech. `GfjFinishDraftAction()` now announces `"Draft saved."` / `"Draft discarded."` / `"Message sent."`, and automatically recovers focus to Inbox row 1 (announcing status + row summary) when Chrome drops focus onto `wt_document` outside a conversation.
  4. **Move-to `Escape` and Fast Archive live-region hygiene (`GmailStandalone.jss` `gfjResumeList`, `GmailList.jss` `GfjArmDeleteFeedback` & `GfjRunFastDelete`):** `GfjArmDeleteFeedback(optional int suppressTempSelection)` is now armed with `true` before unchecking the temporary selection on Move-to cancel (muting `"None selected"`), and fast Archive also arms `GfjArmDeleteFeedback()` to suppress Gmail's trailing `"Conversation archived."` live region.
- **Verification (`0.3.32`):**
  - Chrome DevTools read-only check confirmed live connection to the user's open Gmail tab (`Inbox (25) - ckadlik@gmail.com - Gmail`, full DOM and ~657-node accessibility tree accessible).
  - `Test-Standalone.ps1` passed all static checks (including 5 new assertions for `0.3.32`), XML fixtures, native JAWS `scompile.exe`, isolated install/update, edit protection, and exact rollback.
  - Deployed via `Manage-GmailStandalone.ps1 -Mode Update` (`Gmail standalone 0.3.32` verified in `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu\Gmail.{jss,jsb,jkm}`).
- **Live testing blocker in this shell:** Terminal commands here run on an isolated Windows desktop (`WinSta0\exebox-*`), so `UIAutomationClient` sees `0` windows and `FreedomSci.JawsApi.RunScript` returns `False` against JAWS on `WinSta0\Default`. Chrome DevTools alone cannot invoke JAWS `Gmail.jsb` scripts or capture JAWS speech history.
- **Next step:** Restart JAWS 2027 to load `0.3.32`, verify `Gmail standalone 0.3.32`, and run `jaws-only\Run-Audit.cmd` from the interactive desktop (or run the targeted manual checklist in `REGRESSION_TESTS.md`), then inspect `jaws-only\logs\audit-latest.txt` to confirm all `0.3.31` + `0.3.32` fixes live.

## 2026-12-05 follow-up, standalone 0.3.33
- **Live Chrome DOM & accessibility audit findings (on the user's open Gmail tab via Chrome DevTools MCP) fixed in `0.3.33`:**
  1. **Folder picker `"More labels"` toggle (`GmailList.jss` `gfjMoreLabelsButton` / `GfjFolders`):** Live Gmail hides `#trash`, `#spam`, and `#all` until expanded, and exposes the toggle as `<SPAN role="button" aria-label="More labels">More</SPAN>`. Previously `GfjFolders` only matched `'More'` / `'Show more labels'`, so `Alt+2` only listed 8 items and missed `Trash`, `Spam`, and `All Mail`. Added `@aria-label='More labels'`, `@fsPrompt='More labels'`, and `@fsText='More labels'` to `gfjMoreLabelsButton`.
  2. **Hidden sender `<H3>` and leading NBSP (`\u00A0`) nodes in message bodies (`GmailStandalone.jss` `gfjSenderHeading`, `GfjMovePastMessageHeader`, `GfjPositionAtBody`):** Live expanded messages expose a hidden `<H3 class="iw rapwed">` alongside visible `<H3 class="iw gFxsud">` and leading NBSP text nodes inside `.a3s` that XPath `normalize-space()` does not strip. Excluded hidden headings (`not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])`) and added `translate(..., NBSP, ' ')` in `GfjPositionAtBody` plus NBSP stripping in `GfjMovePastMessageHeader`.
  3. **`"Back to Inbox"` button `@description` fallback (`GmailStandalone.jss` `gfjBackButton`):** Live Gmail renders `<DIV role="button" title="Back to Inbox">Back</DIV>` (`aria-label=null`, `data-tooltip=null`, a11y `description="Back to Inbox"`). Added `starts-with(@description,'Back to ')` to `gfjBackButton`.
- **Live Chrome DOM invariants verified passing:** Inbox grid/rows (`tr.zA`), selection checkboxes (distinct from star buttons), thread/message IDs, multi-message collapsed/expanded shells, `"Expand all"`, inline Reply & inline Forward `GfjDraftRoot` uniqueness (`Send`/`Discard draft` with Unicode `\u202a`/`\u202c` bidi markers), inline Discard focus return to `role="listitem"`, and `"Back to Inbox"` returning cleanly to the exact `tr.zA.btb` row.
- **Pending live Chrome sub-checks (deferred when a `chrome_devtools/evaluate_script` permission prompt timed out):** Attachment preview links on an attachment email, and Compose dialog DOM / post-close `activeElement` verification.
- **Verification (`0.3.33`):** `Test-Standalone.ps1` passed all static checks, new XML fixtures (`More labels`, `@description` Back button, hidden `<H3>`, leading NBSP), native `scompile.exe`, isolated install/update, edit protection, and rollback. Deployed via `Manage-GmailStandalone.ps1 -Mode Update` (`Gmail standalone 0.3.33` installed).
- **Next step:** Either approve & finish the remaining two Chrome DevTools checks (attachment preview links + Compose dialog), and/or restart JAWS 2027 to load `0.3.33` and run `jaws-only\Run-Audit.cmd` on your desktop for live JAWS speech verification.
- **Live JAWS testing infrastructure documented (`jaws-only/LIVE_TESTING.md`):** Confirmed Codex ran `jaws-only/Run-GmailAudit.ps1` (and ad-hoc copies using `FreedomSci.JawsApi` / `FSAPI.dll` + `UIAutomationClient`) on `WinSta0\Default`. Verified from this Antigravity shell (`WinSta0\exebox-*`, even under Turbo + `BypassSandbox: true`) that `FindWindow("JFWUI2")=0`, `FindWindow("Chrome_WidgetWin_1")=0`, `GetForegroundWindow()=0`, `UIA RootElement children=0`, `FreedomSci.JawsApi.RunScript/RunFunction=False`, `SendInput` cannot target an inactive desktop, and `pywinauto` is both uninstalled and subject to the same OS desktop boundary.
- **Local `jaws-live-test` MCP server set up (`jaws-only/mcp/`):** Created `JawsBridge.ps1`, `server.mjs` (Streamable HTTP `http://127.0.0.1:8765/mcp` + `--stdio`, 9 tools covering `FreedomSci.JawsApi`, `UIAutomationClient`, Win32 `SendInput`, JAWS dialogs, and `Run-GmailAudit.ps1`), and `Start-JawsTestMcp.cmd`, and configured `C:\Users\ckadl\.gemini\config\mcp_config.json`. Verified live on `WinSta0\Default` (`uiaTopLevelWindows: 11`, `jawsApiClearSpeechOk: true`, real `SendInput` intercepted by JAWS 2027, actual JAWS Speech History captured).

## 2026-12-05 follow-up, standalone 0.3.34
- **Actual live JAWS 2027 verification of `0.3.33` via `jaws-live-test` MCP (`SendInput` + `FreedomSci.JawsApi` Speech History on `WinSta0\Default`):**
  - **Live-verified passing in `0.3.33`:**
    - `GfjProfileCheck`: `Gmail standalone 0.3.33 diagnostic... domain mail.google.com`.
    - `Ctrl+Shift+I` (`+147 ms` to Row 1), `Shift+Down` (`Selected, Unread...`, zero snippet leak), `Down` clearing selection, immediate `Up` speaking instead of silence (`0.3.32` fix verified), `Ctrl+Down` & `Ctrl+Up` (`+1108 ms`, single concise summary with zero snippet leak — `0.3.32` fix verified).
    - `Alt+2` folder picker expanded `More labels` (`1 of 16` instead of `1 of 8` — `0.3.33` fix verified) and Cancel returned cleanly to the row.
    - `Ctrl+Shift+V` → `Escape` returned cleanly to the row, cleared temporary selection, with no `"Selected"` or `"None selected"` leak (`0.3.31`/`0.3.32` fixes verified).
    - `Enter` on a `btb` read row (`:3rm`) opened the message (`virtual 1, restricted 1, reader positioned`) and spoke body line 1 (`"Link Original Source"`); `Down` read body lines; `H` wrapped inside the restricted message; `Ctrl+R` → `Escape` → `Discard draft` announced `"Draft discarded."` (`0.3.32` fix verified) and returned to the message; `Escape` returned cleanly to the exact Inbox row; `Ctrl+U` marked unread in `605 ms` (`"Marked as unread."`).
  - **Three real live bugs caught in `0.3.33` and fixed in `0.3.34`:**
    1. **Wrong email opened on `Enter`/`RightArrow` from non-`btb` rows (`GmailStandalone.jss` `GfjOpenInboxRow`):** Pressing `End` → `Up` (focus on non-`btb` row `:bi`) → `Enter` fell back to `TypeKey("Enter")` (because Standard Gmail rows lack `<Link>` inside `gridcell`), causing Gmail to open its stale `btb` cursor row (`Bed Bath & Beyond`) instead of `:bi`. When `!hasBtb`, `GfjOpenInboxRow` now clicks the focused row's own `.bog` subject `TableCell[@role='gridcell']` (`Action_makeVisible` + `Action_leftMouseClick` / `Action_doDefaultAction`) instead of sending native `Enter`.
    2. **Silent `Up`/`Down` between non-`btb` rows (`GmailList.jss` `GfjFastUiaArrow`):** Pressing `Up` after `End` moved UIA focus between two non-`btb` rows (`:bv` → `:bi`) with `<no speech captured>`, and moving from non-`btb` to `btb` leaked `document | MainRegion | 8 columns...`. `GfjFastUiaArrow` now arms `GfjArmQuietList()`, restores manage speech, calls `neighbor.SetFocus()`, and explicitly speaks `neighbor.name`.
    3. **Compose close focus landing on empty wrapper `Group("")` (`GmailActions.jss` `GfjFinishDraftAction`, `GmailList.jss` `GfjMoveList`):** Closing Compose (`Escape → Discard draft`) spoke `"Draft discarded."` cleanly, but Chrome dropped focus onto an empty `Group("")` under `Document` rather than `wt_document`. `GfjFinishDraftAction` now recovers Row 1 whenever `!GetGMailFocusedGridRow(docRoot)` outside conversations/editors, and `GfjMoveList` also recovers from empty `wt_groupBox`.
  - **MCP bridge fixes (`jaws-only/mcp/JawsBridge.ps1`, `server.mjs`):** Redirected `Invoke-RunAudit` stdout/stderr to temp files (`-WindowStyle Hidden`) so `Run-GmailAudit.ps1` cannot deadlock `JawsBridge.ps1`'s JSON-lines stdout pipe; fixed `Invoke-GetInboxRows` UIA typing; based `jaws_preflight` `ready` on `isDefault && uiaTopLevelWindows > 0 && jawsApiClearSpeechOk`; matched Workspace `Mail - Google Chrome`; recycled timed-out bridge workers automatically in `server.mjs`.
- **Verification (`0.3.34`):** `Test-Standalone.ps1` passed (4 new `0.3.34` assertions + native `scompile.exe` + isolated install/update/rollback); `JawsBridge.ps1` and `server.mjs` syntax verified; deployed via `Manage-GmailStandalone.ps1 -Mode Update` (`Gmail standalone 0.3.34` installed in JAWS 2027).
- **Next step:** Restart JAWS 2027 (to load `0.3.34`) and restart the `node jaws-only\mcp\server.mjs` window (to pick up the `JawsBridge.ps1`/`server.mjs` fixes), then verify all three `0.3.34` fixes live (`End → Up → Enter` opening the exact row + speaking, `Ctrl+N → Escape → Discard draft` landing directly on Row 1, and full `jaws_run_audit`).
