## Priority Gmail reading blocker and browser reuse

Reuse the user's existing Gmail, Calendar and Contacts windows. The new developer-only `jaws-only/mcp/Select-ExistingApplicationTab.ps1` enumerates existing Chrome contexts and checks account, domain, selected tab and foreground, with an explicit window handle for ambiguous matches. It never creates a tab or window. Tested selecting the existing verified Gmail work window. Avoid closures of unrelated tabs.

JAWS 2027 initially ran stock Gmail with both application customizations disabled. The user re-enabled Chrome, Gmail, Calendar, and Contacts. Reproduced silent or intermittent physical arrows with the loaded 1.2.0 standalone profile and the original 2.0.0 build while VPC was on, Forms Mode off, and the same body restricted. The native verifier rejected the MainRegion wrapper in Chrome's restricted XML and repeatedly reapplied the restriction, resetting the cursor. The candidate removes that false rejection and retains the existing body and chrome checks. The first repaired live trial produced speech on both physical arrows with zero traced recovery, post-move relock, or timer reapplication. The active binary was restored to 1.2.0, SHA256 0280D324839260C6FE5BD53F798330F91F59F215377859A69F90B88C111F1B83.

READ-06 remains open while exact line and transition tests are completed. Current Workspace totals are 219 Pass, 37 Not tested, and 2 Fail (READ-06 active and SRCH-03 superseded). Contacts remains 13 Pass and 12 Not tested. Neither open mailbox yielded the ALPHA FIRST / BRAVO MIDDLE / CHARLIE LAST fixture. The personal mailbox has an older GFJQA41K8Q self-test thread in Trash. Asked for a test recipient before any delivery. The latest offline suite includes isolated install, update, edit protection, and exact rollback for Gmail, Calendar, and Contacts. No production package has been created.

## Latest cross-application reader regression

Current JSB `D4E798CF...`: reader started on Twin 1. Contacts → Calendar → Contacts had reader and VPC off on return; Enter explicitly reopened Twin 1 and read both correct emails. Contacts → Gmail → Calendar → Contacts also ended with reader/VPC off. One bridge observation in the latter path took 7.5 seconds; earlier same-window observations were 132–311 ms. Keep the broader timing and isolation gates open. Edge requires authenticated Google access, and JAWS 2026 is unavailable on this machine.

## December 15 Gmail mode and Edge checks

Gmail Search/Help initially appeared to fail because the live profile was in Standard Gmail navigation mode. Temporarily enabling standalone mode allowed the OS Insert+F1 Gmail Search Field overlay and dismissal back to Search mail; the original Standard Gmail navigation mode was then restored. Full Help and send/read workflows remain open. Edge Beta launched Google Accounts sign-in rather than an authenticated Contacts page. Testing signed-in Edge requires signing into the intended browser profile. Continue primary authenticated Chrome acceptance independently. An explicitly approved recipient is required for actual Gmail delivery testing.

## December 15 latest build checkpoint

Contacts `D4E798CF1B4F056E0AC18C92DEC91CE18E9CE4872C7A082170E1077DF570CF11` is compiled, installed and live on JAWS 2027 English. Both OS draft shortcuts refused the malformed fictional ImportTwo email accepted by Google, with no account or draft opened. Restored the valid ImportTwo email and read it back. Twin 1 still offered its two valid addresses in order. Verified the advanced Add email option created and focused a second empty editor field, then left without saving. The regression suite passed in this batch and actual JAWS 2027 compilation/installation succeeded. The suite output's 2026 claim is generic and does not establish JAWS 2026 coverage.

Before the Gmail regression review, Contacts had 13 Pass / 12 Not tested and Workspace had 225 Pass / 31 Not tested / 1 historical superseded Fail. Continue the mandatory live reader/identity/training matrix and incomplete Gmail and Calendar regressions before packaging.

## December 15 unsaved editor checkpoint

Contacts **13 Pass / 12 Not tested**. On JSB `85C12B01...`, ImportTwo passed Keep editing, Cancel, Save changes and Discard changes, verified through the actual Notes value. Restored empty Notes. Blank Ctrl+S retained First name and said Nothing to save. Google accepted and persisted a malformed fixture email, and the exact original email was restored. That test did not establish a negative server save. Delayed/failed save checks still needed. The malformed draft address safeguard is separate from Google's save policy.

## December 15 deletion and practice checkpoint

Current installed/loaded JAWS 2027 Contacts JSB `85C12B014F0E1DE1C6C942308D2F7A543C53F2F88FEE9976C7C82FD85D46B2B2`. All nine offline groups passed with JAWS 2027. Confirming Delete on ImportOne initially could not locate Delete. Scope to the confirmed row, verify tab/browser/path/fingerprint again after the modal, and match native More actions labels. Live Cancel restored the exact row. The repaired route opened that row's native menu and confirmed deletion. Undo reported Undone and restored the exact address. The fixture remains available. Contacts **12 Pass / 13 Not tested**.

ImportTwo's search-result editor focused First name and all nine direct commands landed in the expected controls. Advanced chooser open/cancel and native/streamlined switch passed. Remaining advanced action branches and read-only directory are open. Contacts practice start on ImportTwo followed by switch to Calendar announced pause; returning restored ordinary list status. Broader training isolation remains open.

## December 15 checkpoint

CORYLONOVO, interactive session 1, JAWS 2027 English, Chrome 159 and Edge 160 installed. Only the JAWS 2027 compiler is present. Work and personal Chrome profiles were authenticated. Codex discovered the native loopback JAWS MCP tools. Its server was already running from this checkout with Gemini's atomic key dispatch. Browser activation can lose focus to Codex between calls. Use a guarded batch with an explicit test window and verify actual focus before sending each key.

Gemini's five tracked changes are preserved at `da3766e`; incoming build/installed Contacts SHA256 was `95EBD0D1B9B3641AE689D467CDDB9A89B33F2D2A1754B80FB78FC41734EBFFB4`. Current build/installed Contacts SHA256 is `106D9143F8A96C19350863643F901D246D2919B760F4272D326CAE95DA907F59`. The latest Help behavior confirms the new binary was loaded. The native reader now closes when leaving its owning tab. Enter can reopen it on the contact document. Only Help dismissal can schedule restoration, with an exact tab, browser and path check. JAWS returned zero from GetTabID; observed BrowserTabChangedEvent IDs were nonzero, distinct and stable on repeated switches in the verified window.

The latest build passed three reader-to-list transitions, manual reopen, direct email and Help return. The preceding candidate also passed separate work/personal window isolation for direct email and same-tab Escape for Twin 2. Broader rapid transition, closing-tab, consequential command, duplicate reordering and training isolation checks remain open. Calendar editor smoke passed on Ctrl+N, Title, forward/reverse Tab and untouched Escape. Gmail shortcut smoke was inconclusive. The offline nine groups passed with JAWS 2027 and isolated install/update/rollback coverage.

Contacts 11 Pass / 14 Not tested. Workspace 225 Pass / 31 Not tested / one superseded historical Fail. Continue with latest-build reader isolation and contact identity, editor and training, then the outstanding Workspace cases. Keep the disposable fixtures until dependent checks finish. No production packages built.

## Reader ownership reconsideration

JAWS 2027's installed `C:\ProgramData\Freedom Scientific\JAWS\2027\Scripts\Chrome.jss` defines `BrowserTabChangedEvent(int tabID, handle hWnd)` and declares `GetTabID()`. This is a supported tab-change signal worth testing as an alternative to inferring current tab from UserBuffer state and document path. The user-facing goal is to keep the dedicated reader bound to its original contact and restore native list navigation in every other tab, without stale cached data crossing accounts. Before implementation, instrument whether the site profile receives that event on both exit and return, whether tab IDs and window handles remain stable, and how `GetDocumentPath` behaves while UserBuffer is active. Compare fail-closed cancellation against parking/restoration, test multiple same-domain tabs/accounts/windows, and preserve Help return. No tab-event repair has yet been implemented.

## Open reader ownership blocker

Despite a successful earlier two-tab test, the current `59546616...` build later opened a fresh Contacts list with `virtual 1, details 1`; the stale-reader guard is incomplete, likely because it deliberately returns while a UserBuffer is active. Reader state may be shared across tabs. This is a release blocker and must be investigated for wrong-contact consequences. Two candidate adjustments have been attempted: first cleared stale state but failed return, second restored return in one run but missed a later switch. Reconsider the shared UserBuffer/document ownership mechanism and supported alternatives before further changes; do not claim CONT-BUG-009 fixed.

## Latest integration verification

Contacts matrix now **11 Pass / 14 Not tested**; Workspace unchanged. After closing an unintended empty Feedback window, OS Insert+Q and Ctrl+E worked again. On installed JSB `59546616...`, fictional Twin 1's alternate email opened a Gmail draft after explicit unverified-account selection; verified Perkins account, exact recipient and Subject focus. Calendar draft used the alternate email; verified Perkins account, Title focus and guest hover's exact email; discarded unsaved event without invitations. At least three unsent fictional-address Gmail drafts remain for carefully verified cleanup. Intermittent chooser/foreground dispatch and broader live isolation remain open.

## Compatibility guidance checkpoint

Corrected Version 2 root/standalone README, user guide and portable extraction guidance to identify existing 2.0.0 packages as stale, restrict current evidence to partial JAWS 2027/Chrome testing, and mark current-source JAWS 2026 compilation/runtime unverified. Portable backup, copy and rollback instructions now include Contacts. Nine offline groups passed after the initial documentation edits; a final wording-only clarification followed. No new package was built. See prior section for current installed JSB, counts, live-input limitation and open gates.

## Current source and runtime checkpoint — December 14, 2026

Prior checkpoint `c2d6afb`; account validation and documentation are in the following checkpoint. Run `git log -1` for HEAD. Contacts matrix **9 Pass / 16 Not tested**, after returning CONT-18 to Not tested until its latest numeric-account-validation build is live-verified; prior successful draft evidence is retained. Workspace remains 225 Pass / 31 Not tested / 1 historical superseded Fail.

Current source was compiled and installed to JAWS 2027 enu; build and installed JSB SHA256 `595466167DA10C2F838C3F790B87BB4B155E435E4ED01E6678FB9E4116171D7A`. It adds numeric validation for detected account indexes and updates the Contacts help, guide, quick reference and commands.json. All nine offline groups passed using JAWS 2027. Actual loading and integration behavior of this exact binary remain unverified. Prior build `0DF0E1F4...` was live-loaded and verified selected-only export.

Live input is currently unreliable: after navigation the bridge sometimes failed to dispatch JAWS shortcuts, Insert+Q affected a Gmail chat search, and a direct JAWS search sequence landed in Chrome Feedback. No message, invitation, event, or real-contact mutation was intentionally submitted. Avoid consequential actions until actual foreground, JAWS profile, OS key dispatch and modifier state are re-established; do not confuse COM success with keyboard proof. No JAWS restart or Windows restart was performed.

The project remains unreleased: identity after reordering, additional editor/save/escape cases, live isolation across account/window changes, full help and Workspace cases, final Gmail/Calendar regressions, current JAWS 2026 compatibility, package rebuild and hashes all remain open. Preserve fixtures and the root untracked Test-Standalone.ps1.

## Latest live status — December 14, 2026

JAWS 2027 current installed JSB `0DF0E1F44FC27E1C7435C120FFA2E304B16FF54A77CEB5E6C5E796F19019F82C`; Contacts 10 Pass / 15 Not tested; Workspace 225 Pass / 31 Not tested / 1 historical superseded Fail. Merge & fix showed one duplicate suggestion containing exactly the fictional Twin 1 (two example.com emails) and Twin 2; left unmerged for identity tests. After navigating from Merge & fix to imported label, JAWS shortcuts and direct Contacts scripts intermittently stopped responding/appeared unloaded; investigate profile/foreground and bridge dispatch before asserting a product defect. Avoid repeated ReloadAllConfigs.

All seven Contacts lessons were completed via OS-level steps after confirming the active profile; simulated Save/Delete/Merge/Email/Invite did not perform real actions in successful runs, and switching from Contacts practice to Gmail announced pause. Full cross-account/window isolation and inconsistent chooser-return dispatch remain open. Two empty-subject unsent Gmail test drafts remain; one contained a nonempty message body (likely signature), so it was not deleted. The two imported contacts and label, two Twins, Alpha, Beta and two test CSV exports remain for acceptance and later safe cleanup.

## Selected export checkpoint — December 14, 2026

Current installed and live-loaded Contacts JSB SHA256 `0DF0E1F44FC27E1C7435C120FFA2E304B16FF54A77CEB5E6C5E796F19019F82C`; nine offline groups passed with JAWS 2027. Contacts matrix 10 Pass / 15 Not tested. Imported `gconqa2026_codex_import.csv` with only fictional ImportOne and ImportTwo, verified their names and example.com emails. Scripted Export initially failed when rows selected because Google moved Export under selection toolbar More actions. Added bounded menu job; live scripted chooser opened Export scoped to `Selected contacts (2)`, then actual exported CSV contained exactly those two records. Both `Downloads/contacts.csv` and `Downloads/contacts (1).csv` are test-only exports, SHA256 `227DC3397BA1E84BD4C3FF2F2F7D7B8AEC03078D25272004883B6F3BBC454445`. The test-created `Imported on 12/14` label contains those two records; preserve until tests finish, then safely clean up.

A separate full-address-book Export dialog was opened accidentally during testing and immediately canceled; no full-book export was performed.

## Cross-tab reader checkpoint — December 14, 2026

Current installed and live-loaded JAWS 2027 Contacts JSB SHA256 `06F5EDF53B0C09B3D531C66BDB9C86A16EDB5F5FC04979858DA08B232476A589`. All nine offline groups passed against current code with JAWS 2027. Reproduced stale reader state on a separate Contacts list tab. First context guard restored list navigation but failed to restore the original reader. Second candidate parks the reader when switching to another Contacts document and restores its cached UserBuffer on return to the same person path and browser window. Live test: new list reported virtual 0/details 0 and Down navigated; returning to fictional Twin 2 spoke its reader, Down read Name and Employment, Alt+2 read its correct email. Escape returned to Twin 2 but announced nearby-position fallback; identity restoration after reordering remains open. Further account/window/tab regressions are needed.

Training: all seven lessons now completed with OS-level step keys after confirming profile; hints, pause/cancel and a Contacts-to-Gmail tab switch that paused practice were observed. Inconsistent post-dialog key dispatch without profile confirmation remains unresolved; keep CONT-21/22 open until full live isolation and other context switches are verified.

## Account and training checkpoint — December 14, 2026

Installed current Contacts JSB SHA256 `0B3D31AE6D85862744144501BDEA6201A9619A143399522B6EBD4C0CDB9B49C0` after nine offline groups passed on JAWS 2027. Removed the silent unknown-account-to-0 fallback; when no index can be detected, a chooser asks for account 0–3 or offers copy-only/manual account selection. Live Gmail flow showed the unknown-account chooser and cancellation, then in a detected-account context opened a fictional-address draft in the verified Perkins account, with exact recipient and Subject focus. Calendar chooser cancellation also verified; exact Calendar guest address remains unproven. Regress all branches and document this behavior before release.

Learning mask now 127 (7/7); lessons 4–7 completed in this session, with direct COM used for one action in lessons 3 and 4. Simulated Merge/Delete/Undo and Email/Invite remained in the fictional search. UserBuffer and key-dispatch isolation is NOT fully established: after a JAWS chooser, synthetic Shift sometimes remained down, and even after clearing it Ctrl+N reached Chrome and paused practice. No live contact was created; observed helper behavior needs isolation from product behavior. Do not claim CONT-21 or CONT-22 pass. The experimental bridge edit was reverted; loopback server PID 27884. Original Gmail/Calendar progress requires full comparison.

Two unsent test Gmail drafts exist (fictional twin1 and twin1.alt); delete only after verifying each recipient. Test event was discarded without inviting.

## Copy and integration checkpoint — December 14, 2026

Contacts matrix now 9 Pass / 16 Not tested. Twin 1 has `gconqa.twin1@example.com` and `gconqa.twin1.alt@example.com`. CONT-05: double Alt+2 chooser Cancel preserved a sentinel; second selection copied the exact alternate email; original clipboard restored. CONT-18: selected alternate email opened an unsent Gmail draft in verified Perkins account, recipient chip exact, Subject focused. Draft remains in browser/account for later cleanup. CONT-19 partial: alternate-email URL opened unsaved Calendar editor in verified Perkins account, Title focused and Twin guest visible; UIA exposed name but not address, so exact guest remains unproven. Event discarded without saving.

A bridge-driven Shift modifier became stuck and caused Chrome Task Manager to open; released synthetic Shift via key-up and confirmed state zero. Check modifier state if subsequent shortcuts behave unexpectedly.

## Post-save repair checkpoint — December 14, 2026

Installed and live-loaded JAWS 2027 Contacts JSB SHA256 `766FF2B15A37A8A62758CF9541BFA3CB20349ADD6C8C49775C3664C3804705FE`; all nine offline groups passed before deployment (JAWS 2027 only). Repaired CONT-BUG-007 by waiting, after positive save confirmation, for the editor's saved email and company values to appear in Details before caching the reader, with bounded timeout. Verified by editing only Twin 1 after checking its email, saving company `GCONQA Twin One Updated`, and immediately hearing the correct email and company in the opened reader. Further field combinations and timeout behavior remain untested.

## Later live fixture checkpoint — December 14, 2026

Current Contacts matrix: 7 Pass, 18 Not tested. Fresh list/search exposed both fictional contacts; CONT-02 passed Home/End/PageUp/PageDown and arrow navigation with correct identities; CONT-14 passed actual two-contact selection/status and deselection. Created additional same-name fictional `GCONQA2026 Twin` fixtures, `gconqa.twin1@example.com` and `gconqa.twin2@example.com`. Each opened and restored its own search row; edited Twin 1 company to `GCONQA Twin One` after checking editor email; Twin 2 company remained empty. Continue duplicate/reorder/consequential tests.

Confirmed additional post-save defect: after editing Twin 1 and announcing save, the immediately opened reader omitted its email and company; reopening the exact row showed both. The details-ready check accepts a Back button plus Edit/heading before all fields load. Investigate and repair without relying on a fixed delay; no repair yet. Preserve all four test-owned fixtures for remaining acceptance and clean up afterward.

## Live editor follow-up — December 14, 2026

Recorded Alpha URL from earlier handoff now says Contact not found in the Perkins account; GCONQA2026 search initially returned no results. Created two fictional records in that account: `GCONQA2026gconqa2026 CodexAlphacodexalpha` and `GCONQA2026 CodexBeta`. Preserve until acceptance/cleanup; verify identity before changes. Search initially showed only the first even after Beta save; investigate indexing/refresh before multi-row tests.

Reproduced Alt+7 Notes unavailable and streamlined Tab skipping Notes and birthday Month. JAWS XML identifies Notes as case-sensitive `MultilineEdit` and month as an unlabeled `ComboBox` class `rHGeGc-TkwUic`; targeted selectors corrected in GconCore.jss. Offline nine groups passed with JAWS 2027, installed current no-diagnostic Contacts JSB SHA256 `2D917DC99E814E0546BAE884BA0552804A0ACF0D2D8226C4D5AA7DC8CC947745`. Live loaded Alt+6 focused Month, Alt+7 focused Notes, Shift+Tab/Tab moved Year/Notes and enabled Save. Ctrl+Enter saved CodexBeta; delayed history captured one Contact saved and its reader, Alt+1 confirmed the name. OS Enter on first fictional search row opened matching Details; Escape restored exact row. Insert+H from CodexBeta reader opened semantic heading help; JAWS heading scripts read h1/h2 and UpALevel returned to a reader whose Alt+1 confirmed CodexBeta. Full cases remain open.

A temporary diagnostic was removed before final install. Continued testing and cleanup are required; existing 2.0 packages remain stale.

## Latest checkpoint correction — December 14, 2026

HEAD `477eb7a` (`v2-google-contacts`); uncommitted Batch 4e/5 source and matrix changes remain in the working tree. Preserve untracked root `Test-Standalone.ps1`. The prior seven-pass summary below is historical. After reviewing acceptance evidence, Contacts has **5 Pass, 20 Not tested, 0 Fail**: CONT-07, 09, 10, 11, 14, 15, 22 and 23 retain useful partial evidence but lack one or more required criteria. Workspace remains 225 Pass, 31 Not tested, 1 historical superseded Fail.

Current source includes the Batch 5 Notes selector, create/edit, help, learning and keymap changes. `jaws-only/build/contacts.google.com.jsb` and installed JAWS 2027 enu binary both hash `76CEC71B66128F8E9C921774EE76B85CF594F78FC1B0CBAA8CC9DAE971E7A233`; their timestamp follows the modified source. Installed and source keymaps both hash `56A4E613D73350002BEF2C69A410462D33C630C79D4D0D8CD9C7DEFCD22DA75B`. This is evidence of compilation and installation, not proof that each Batch 5 change is loaded or verified. Latest-build Contacts Enter regression remains pending.

Offline `jaws-only/Test-Standalone.ps1` passed all nine groups on December 14; only JAWS 2027 is installed. Its generic “2026 + 2027” output does not establish current-source 2026 compilation. The old 2.0.0 packages contain Contacts binaries dated 09:42, preceding the latest changes, and are not release candidates.

Loopback MCP server PID 17360 was started in session 1 on `127.0.0.1:8765`; Codex global MCP registration `jaws-live-test` was added using `codex mcp add`. HTTP MCP tools/list and preflight succeeded on WinSta0/Default with JAWS 2027 responding. Chrome activation, OS Insert+Q, direct `GfjProfileCheck`, focus and speech history worked in Gmail. Registration may require a new Codex session for native tool discovery; current session used the supported local HTTP interface. Continue with disposable Contacts fixtures, complete outstanding and partial cases, live isolation and regressions, then package only after acceptance. Do not claim final release readiness.

# Current handoff

## Version 2.0.0 (`v2-google-contacts`) — New Machine Bootstrap Complete & Priority-One `Enter` Contact Reader Fixed (Dec 14, 2026)

**Version 1 Protection:** `master` remains cleanly frozen at Version `1.2.0` (`e859808`), and both `GoogleWorkspaceForJAWS-1.2.0-Setup.exe` and `GoogleWorkspaceForJAWS-1.2.0-Portable.zip` remain untouched in `jaws-only/dist/`. Version 1 checklist is preserved in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md); Version 2 tracking is in [RELEASE_CHECKLIST_V2.md](RELEASE_CHECKLIST_V2.md).

### Current Development Machine (`CORYLONOVO` — Replaces Previous `H:\` Machine)

- **Computer / User / OS:** `CORYLONOVO`, user `ckadl`, Windows NT `10.0.26340.0`
- **Repository:** `J:\My Drive\gmail scripts` (on Google Drive; sandboxed commands cannot access `J:`, so `run_command` requires `BypassSandbox: true` for repo/JAWS/MCP operations)
- **JAWS Runtime & Compiler:** JAWS **2027** `enu` active (`jfw.exe` PID `25664`, `Responding: True`), compiler `C:\Program Files\Freedom Scientific\JAWS\2027\scompile.exe`, user settings `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu` (330-file pre-dev backup saved in `%LOCALAPPDATA%\GmailForJAWS\Backups\corylonovo-bootstrap-20261214`). *(Note: JAWS 2026 compiler is not installed on `CORYLONOVO`; only JAWS 2027 is installed.)*
- **Browsers & Dev Tools:** Chrome `159.0.8154.58` (authenticated Gmail & Google Contacts open), Edge `160.0.4443.13`, Python `3.13.17`, Node `v24.23.0`, Git `2.56.1`.
- **Portable MCP Server (`jaws-live-test`):** Listening on `http://127.0.0.1:8765/mcp` (`WinSta0\Default`, `Ready=true`, `JawsApi=true`). Configured in `C:\Users\ckadl\.gemini\config\mcp_config.json`. Upgraded `jaws-only/mcp/JawsBridge.ps1` + `server.mjs` with dynamic JAWS discovery, removal of old `H:\` fallback, and deadlock-free Win32 `jaws_activate_window` (multi-window Chrome support). Reusable bootstrap script added at `jaws-only/Bootstrap-DevEnvironment.ps1`.

### Priority-One Defect & Key Batch 1–3 Fixes

1. **`CONT-BUG-001` (Priority One `Enter` Defect — Fixed & Live-Verified):**
   - **Root Cause:** `Script Enter` activated empty non-interactive spacer `JcPRM` instead of real focusable `Button Class="d5NbRd-EScbFb-JIbuQc dgqZp"`; `GconCleanText` hit an infinite `while StringContains(s, "  ")` loop on Google's employment line (`pgIK8e` bullet/NBSP), aborting both `GconHandleDetailsOpen` and `Alt+4`; and native webpage DOM restriction exposed page clutter (`Press question mark`, `Main menu`, `Search`, toolbar, `History`).
   - **Solution:** Activated `gconRowOpenBtn` (`dgqZp`), bounded `GconCleanText` with Unicode NBSP/bullet normalization, and implemented a **Dedicated Structured Contact Details Virtual Reader** (`UserBufferActivate()` inside `contacts.google.com.jsb` — zero `ResultsViewer.exe`/`myExtensions` dependency, zero webpage clutter, empty sections omitted, `Up`/`Down`, `H`/`Shift+H` section jumping, 0ms `Alt+1`–`Alt+9`, `Ctrl+Shift+E`/`Alt+Shift+W`/`Alt+Shift+K`/`Delete`/`Insert+H`/`Insert+F1` active, Help restores Details card on `Escape`, and `Escape` closes and returns to the exact originating contact).
2. **`CONT-BUG-002` & `CONT-BUG-003` (Fixed & Live-Verified):** Modern Contacts `W7Nbnf` email buttons, `Copy address` `@fsText` extraction, empty `"Add birthday"`/`"Manage labels"` filtering, removal of premature `CopyToClipboard` in `Alt+Shift+W` (verified `Cancel` preserves clipboard), and account-aware `authuser` URLs.
3. **Identity, Save, Isolation & CSV Integrity (Batch 1–3):** Full row fingerprint + disambiguated restoration (never silently picking last duplicate), `/person/` URL + heading positive save verification + disabled-Save guard, Birthday Day/Year editor slots, tab-level `gsGconLearnDocPath`/`gsGconLearnWinTitle` Safe Practice isolation, and fixed malformed CSV rows (`CONT-17`, `CONT-20`, `CONT-23` + `TEST_MATRIX.csv` blank row) with automated CSV validation in `Test-Standalone.ps1`.
4. **Batch 3 Compiled & Installed (`9EC1AD21...`):** Updated `GconCore.jss`/`GconActions.jss` with `Ctrl+N` menu-button selector (`gNYdCf` -> `Create a contact`), blank-line removal in Contact Reader, `Ctrl+Space` duplicate live-region mute, and `Escape` return speech timing; `Test-Standalone.ps1` **9/9 groups PASS** and installed to JAWS 2027 `enu`.

### Build Identity & Test Counts

- **Installed JAWS 2027 `enu` Binary (Batch 3):** `contacts.google.com.jsb` SHA256 `9EC1AD21446D3F6BEBFA8434A70F0DAA4074B312D76B452ECA82D58FE14DD867` *(Batch 2 `1DF0049B...` was live-verified; reload tip: switching `Contacts -> Gmail (Insert+Q) -> Contacts` reloads updated `contacts.google.com.jsb` cleanly in JAWS 2027 with zero JAWS restart)*.
- **`CONTACTS_TEST_MATRIX.csv` (25 valid cases, 0 malformed):** **7 Pass** (`CONT-01`, `CONT-04`, `CONT-12`, `CONT-14`, `CONT-22`, `CONT-23`, `CONT-25`), **0 Fail**, **18 Not tested** (several with verified partial live evidence).
- **`TEST_MATRIX.csv` (257 valid cases):** **225 Pass**, **1 superseded historical Fail (`SRCH-03`)**, **31 Not tested** (including `LEARN-06`–`LEARN-08`).
- **Active Disposable Fixture:** `GCONQA2026 Alpha` (`https://contacts.google.com/person/c6813257577119393290`); additional CSV fixtures ready in scratch (`gconqa2026_fixtures.csv`).

### Immediate Next Steps

1. Run `jaws-only\Test-Standalone.ps1` and install Batch 3 `contacts.google.com.jsb` (`-Mode InstallOrUpdate -Component Contacts -JawsVersion 2027 -Force`).
2. Live-verify remaining Contacts cases (`CONT-06` `Ctrl+N`, `CONT-07`–`CONT-11` Editor/Save/Edit/Smart Escape, `CONT-03` duplicate-name twins, `CONT-05` double-tap copy chooser, `CONT-13`, `CONT-15`–`CONT-21` including Help restore & tab-switch training isolation), then clean up all `GCONQA2026` fixtures.
3. Run `LEARN-06`–`LEARN-08` and representative Gmail/Calendar/Laptop-layout regressions, then rebuild final verified `2.0.0` packages via `Build-Installer.ps1`.
