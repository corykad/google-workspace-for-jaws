# Current operations

**Updated January 1, 2027 (`1.5.0` Final Release Candidate):** Read `HANDOFF.md`, `PROJECT_STATUS.md`, `RELEASE_CHECKLIST.md`, `RELEASE_NOTES_1.5.0.md`, and `DRIVE_TEST_MATRIX.csv` before continuing. Active branch is `dev` (`1.5.0` RC, 5 apps: Gmail, Calendar, Contacts, Chat, Drive); public `main` is `f5e1261` (`v1.4.12`, untouched). Full `Test-Standalone.ps1` (incl. Launcher keyboard checks) passed on JAWS 2026 & 2027; fresh `1.5.0` live smoke tests passed on Gmail (`24/24`, exact `Down -> Down -> Up` body-line return), Calendar (`11/11`), Contacts (`11/11`), and Drive (`21/21`, `DRIVE_TEST_MATRIX.csv` 31/33 Pass, 0 Fail, incl. 14-file `>12` multi-select); final private `1.5.0` `Setup.exe` & `Portable.zip` built on Inno Setup `7.1.1` with 5/5 SHA-256 parity (`jaws-only/dist/`). Preserve untracked root `Test-Standalone.ps1`. The following records are historical.

## December 20 `CORYS-SURFACE` JAWS 2026 comparison, 2.0.0 fixes, and live deployment

Backed up working JAWS 2026 `1.1.5` setup on `CORYS-SURFACE` (`%LOCALAPPDATA%\GmailForJAWS\Backups\SURFACE-WORKING-20261219-212600\`, `Gmail.jsb` `8FCC1231...`) and compared against `v2-google-contacts` HEAD (`7454f51`). Isolated and fixed: (1) JAWS 2027 vendor `Gmail.jss` merge parity gaps in `jaws-only/Manage-GmailStandalone.ps1` and `jaws-only/GmailCompat.jss` (`!GfjOpeningReader()` mid-open devirtualization guard, same-shell focus short-circuit with `IsVirtualDocumentViewRestricted()`, `RestoreConversationMessageRestriction` -> `GfjRestoreKnownReaderBody()`, and level-0 `wt_listItem` guard in `GfjHandleInlineDraftFocus()`); (2) real-world wrapped-paragraph (`> 160` char) node/line anchoring, `GotoLineNumber` fallback before `targetBodyID`, volatile `.a3s` `@fsID` in-place update + NBSP snippet normalization, and 0 ms arrowing without `DocumentUpdated` full-DOM scans in `jaws-only/GmailStandalone.jss` and `jaws-only/GmailReaderRv.jss`; (3) converted `jaws-only/GmailHelp.jss`, `jaws-only/calendar/GcalHelp.jss`, and `jaws-only/contacts/GconHelp.jss` from external `ResultsViewer.exe` (`UserBufferAddTextResultsViewer`) to structured in-process JAWS `UserBuffer` with `H`/`Shift+H` section jumping and guaranteed single-press physical `Escape` (`GFJ-BUG-HELP-ESC-01`); (4) made `jaws-only/Test-Standalone.ps1` auto-detect `$primaryJawsVer` (`2027` -> `2026` fallback) so all 9 offline groups + synthetic JAWS 2027 vendor `scompile.exe` run portably on JAWS-2026 machines. Full 9-group `Test-Standalone.ps1` passed (`0` exit code). Installed and live-verified 2.0.0 on `CORYS-SURFACE` JAWS 2026 (`Gmail.jsb` `3AEFF076...`, `calendar.google.com.jsb` `E2DAD2F6...`, `contacts.google.com.jsb` `C4770D7E...`, `myExtensions.jsb` `C6D2AE9E...`, Leasey `ResultsViewer.jsb` `80FBDA55...` untouched): passed physical `Enter`/`Down`/`Up` on 2 real-world already-read messages (0 relock loops), 3x Contacts round trips (`restricted 1`, identical body lines), 1st-press physical `Escape` + `H`/`Shift+H` across Contacts/Gmail/Calendar Help (`ResultsViewer.exe = 0`), and Calendar `Ctrl+N`/`Tab`/`Shift+Tab`/`Escape`. Rebuilt `jaws-only/dist/GoogleWorkspaceForJAWS-2.0.0-Setup.exe` (`2,249,674 B`, SHA256 `F7A1D2AD39AA0AC0FCDE7489A6B8D59AC4CCA9FD6F030B10F8FE8EEFC0411911`) and `jaws-only/dist/GoogleWorkspaceForJAWS-2.0.0-Portable.zip` (`512,116 B`, SHA256 `C7E58A32D71BC32C1D8B780843CB66AD704D9B20A39F6B8286B0719373F112F2`). Verify on JAWS 2027 (`CORYDESKTOP` / `CORYLONOVO`) before closing `READ-06` and `HELP-02` (and re-run `Build-Installer.ps1` on `CORYDESKTOP` to bundle both `Prebuilt\JAWS-2026` and `Prebuilt\JAWS-2027` in `Portable.zip`).

## December 19 Gemini reader-fix continuation (after `42cef96`)

Live JAWS 2027 verification on CORYDESKTOP (`HWND 1903250`, bridge `8766`) isolated and fixed three additional root causes in `jaws-only/GmailStandalone.jss` and `jaws-only/GmailList.jss`: (1) `GetDomainName()` transiently returning `contacts.google.com` inside Gmail (canceling `gfjReadConversation` on tick 1 and blocking return recovery) plus `#inbox` -> `#inbox/<threadId>` hash-lag path mismatch; (2) intermittent `forms 1, virtual 0, no document` opening deadlock when Chrome focuses the message after tick 55; (3) proactive return reclaim via `GfjReclaimVerifiedReaderRestriction()` across `GfjRestoreReturnFocus()`, `GfjRecoverReaderRestriction()`, and `Home`/`End`/`PageUp`/`PageDown`/`RightArrow`/`Ctrl+Up`/`Ctrl+Down`/`Shift+Up`/`Shift+Down`, plus `Link`/`Heading`/`Paragraph` anchor indexing and full reader-ID cleanup in `GfjForgetConversation()`. Candidate JAWS 2027 JSB `B741B3A8...` passed all 9 offline groups (`-SkipLauncherKeyboard`, JAWS 2026/2027 + synthetic vendor compile) and live physical open (`open-clear-forms` -> `body-start:1`), Contacts/Calendar returns (Calendar return `restricted 1` before any key), `End`/`Home`, and post-Escape Inbox negative control (`virtual 0, forms 0, restricted 0`). All seven starting 1.1.40 files (`C1732230...`) were restored by SHA256 and verified via physical `Insert+Q`. `READ-06` remains `Fail` pending CORYLONOVO, varied formats, and `GFJ-BUG-HELP-ESC-01`.

## December 19 historical reader and private guard trial

Read the first checkpoints in HANDOFF.md and TEST_RESULTS.md. A real native restriction loss after repeated Gmail→Contacts→Gmail tab returns reproduces in loaded 1.1.37, 1.1.40, stable 1.2.0, initial Contacts 2.0.0 and prior current Version 2. The rich email's `Image. Home icon` is in-message content, not an escape signal. A private diagnostic probe found vendor `gbConversationMessageIsVirtualized=0` after return despite matching reader owner. Release-branch commit `42cef96` adds a focused guarded reclaim; private branch `codex/reader-return-guard` at `1b7c06d` retains the diagnostic. Exact JAWS 2027 candidate JSB `BC21480B...` passed repeated Contacts/Calendar returns on three already-read message types and all nine offline groups; one linked-message diagnostic was silent/inconclusive. Inbox Down after Escape did not reclaim the old body. Physical Escape twice failed to dismiss context Help; two bounded private attempts failed (remove extra UserBufferActivate, temporarily map viewer Escape to UpALevel). Original ResultsViewer.jkm hash `CB394BAB...` was restored; no Help code merged. JAWS UpALevel did close Help. CORYLONOVO, varied everyday messages and full acceptance remain. All seven starting 1.1.40 files at `%LOCALAPPDATA%\GmailForJAWS\Backups\HISTREG-20261219-134003` were restored by SHA256; physical Insert+Q confirmed loaded 1.1.40 and Inbox ended VPC 0/Forms 0. Private current-source Setup/Portable previews at `%LOCALAPPDATA%\GmailForJAWS\ReleaseValidation\v2-current-7355943` have hashes `D23828FA...` / `5C6677F2...`; ZIP 2027 JSB matches `BC21480B...`. Workspace matrix 224 Pass / 32 Not tested / 3 Fail (READ-06 and HELP-02 active); Contacts 14 Pass / 11 Not tested. Preserve untracked root `Test-Standalone.ps1`. No production publication.

## Current desktop Contacts continuation

On CORYDESKTOP, loaded Contacts 2.0.0 opened Views and Labels with physical Alt+Shift+V; automated Down/Enter did not activate a view, but the user manually pressed Alt+Shift+V, Down, Enter and confirmed Frequent contacts opened. CONT-13 stays Not tested pending full option/label checks. The user cannot access CORYLONOVO right now. Do not claim laptop physical acceptance. See TEST_RESULTS.md and CONTACTS_TEST_MATRIX.csv.

## Current laptop Contacts regression

CORYLONOVO, JAWS 2027 English, loopback 8765. Current branch is newer than Gemini parking archive; da3766e preserves the untouched Gemini source checkpoint and ef1cc13 implements the simplified lifecycle. See HANDOFF.md and TEST_RESULTS.md for new account isolation, two physical tab round trips, reopening, and training Delete interception. The explicit-handle tab selector supports Contacts search views whose title is generic. The temporary work Contacts tab is closed. All temporary JCF changes were restored and the original Gmail tab selected.

## December 18 priority continuation

Read the first checkpoint in HANDOFF.md for CORYDESKTOP, final `13A39AF1...` native Gmail binary, new fictional fixtures, exact test evidence, restored profile hashes and outstanding aggregate READ-06/release checks. Current checkout's bridge requires explicit `-McpPort 8766` when the older local service occupies 8765. Use account and handle selection, and `expectedWindowHandle` on every physical key after checking focus. If Remote Incident Manager is foreground, avoid stealing its focus and continue independent offline work. Do not launch duplicate Chrome tabs/windows. The user's approved temporary enablement was restored on disk and physical Insert+Q verified the loaded stock Gmail profile after returning. No production package yet.

## Gmail reader repair checkpoint

The live JAWS 2027 comparison found a false MainRegion rejection in the native body verifier. HEAD removes that rejection. The tested JAWS 2027 English candidate Gmail.jsb is 8F7476A3968DB89FED4C68EB26BD9C47D44AD453127CBA6C8C5942811D256E14. The user's installed Gmail baseline is 1.2.0, 0280D324839260C6FE5BD53F798330F91F59F215377859A69F90B88C111F1B83. For temporary comparisons, verify and back up that exact file, change only Gmail.jsb, confirm loaded identity with GfjProfileCheck, and verify restoration of both the baseline hash and loaded profile. The candidate and baseline keymap matched during the comparison. Reuse the verified app windows. Read the rest of the open acceptance gates in HANDOFF.md and do not send to an unapproved recipient.

## Reuse existing browser contexts

From the repository, call `powershell -NoProfile -ExecutionPolicy Bypass -File jaws-only/mcp/Select-ExistingApplicationTab.ps1 -Application Gmail -Account <approved-address>`. Use Calendar or Contacts for the other apps. With more than one match, select the intended tab manually or disambiguate with `-WindowHandle` from JAWS preflight or `-ChromeProfile`. The script returns the window handle after verifying the domain and account. Before dispatching each key, check that the returned window remains foreground and the focus is appropriate for the operation. The helper only reuses existing tabs. If no suitable tab exists, verify the profile/account and open a single app tab only where the test requires it. Close temporary contexts by verified identity after their dependent tests.

## Latest loaded build

`D4E798CF1B4F056E0AC18C92DEC91CE18E9CE4872C7A082170E1077DF570CF11` verified via the new malformed-address speech and positive two-address picker on JAWS 2027. See HANDOFF.md for current gates.

## December 15 runtime note

Native Codex JAWS MCP tools are present and loopback preflight reports WinSta0/Default. Gemini's bridge process used the correct checkout and newest atomic key dispatch. Activate a fresh explicit Chrome profile/window in one shell batch and verify foreground by JAWS UIA before each key. Chrome Default is Cory Work, Profile 1 is personal. Only JAWS 2027 English compiler/runtime is available. Current binary and test evidence are at the top of HANDOFF.md.

## Current build and live-input limitation

Current installed/build Contacts JSB `595466167DA10C2F838C3F790B87BB4B155E435E4ED01E6678FB9E4116171D7A`; compiled on JAWS 2027, not live-verified. Account validation and documentation are checkpointed after `c2d6afb`; run `git log -1` for HEAD; see HANDOFF.md for latest counts and unreliable live-input observations.

## Current Contacts build

Installed live JSB is `0DF0E1F44FC27E1C7435C120FFA2E304B16FF54A77CEB5E6C5E796F19019F82C`; see HANDOFF.md for selected-export evidence and fixture cleanup.

## Most recent reader checkpoint

Current installed JSB is `06F5EDF53B0C09B3D531C66BDB9C86A16EDB5F5FC04979858DA08B232476A589`; see HANDOFF.md for live cross-tab results and caveats.

## Later live checkpoint — December 14, 2026

See top of HANDOFF.md for current Contacts JSB `0B3D31AE...`, 9 Pass / 16 Not tested, fictional fixtures, copy/Gmail results, unknown-account repair, and unresolved training dispatch. MCP server PID 27884 on loopback. Temporary bridge changes were reverted. After JAWS `jaws_select_dialog`, inspect Shift state before OS keystrokes: it was observed stuck down; `keybd_event` Shift key-up clears it. Ctrl+N also reached Chrome after Shift was cleared, requiring further investigation. Do not use consequential live keys on real data.

## Latest checkpoint — December 14, 2026

See the correction at the top of HANDOFF.md. Codex `jaws-live-test` global registration points to `http://127.0.0.1:8765/mcp`; server PID 17360 was started in interactive session 1, bound to loopback only. MCP HTTP tools/list and live Gmail activation, physical OS Insert+Q, direct `GfjProfileCheck`, focus and speech history succeeded. Native tool discovery in this already-running session was not established. Check the listener before starting another. Source/build/installed hashes and corrected acceptance counts are in HANDOFF.md.

# Operational Guide for Cross-Agent Handoff (`CODEX_HANDOFF.md`)

> **Authoritative Status:** Always check [HANDOFF.md](HANDOFF.md) for current build version, binary SHA256 hashes, test counts, and remaining acceptance gates, and [RELEASE_CHECKLIST_V2.md](RELEASE_CHECKLIST_V2.md) for Version 2 release status. *(Previous `H:\` machine notes and PID `30276` references are archived; current machine is `CORYLONOVO`.)*

## 1. Current Machine & Strict Deployment Rules

- **Current Machine:** `CORYLONOVO` (`ckadl`, Windows NT `10.0.26340.0`), repository at `J:\My Drive\gmail scripts` (production scripts live in `jaws-only/`).
- **JAWS Compiler & Settings:** JAWS `2027` (`enu`) at `C:\Program Files\Freedom Scientific\JAWS\2027\scompile.exe` and `%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu`. *(JAWS 2026 compiler is not installed on this machine.)*
- **Pre-dev Backup:** 330 files backed up at `%LOCALAPPDATA%\GmailForJAWS\Backups\corylonovo-bootstrap-20261214`.
- **Preserve untracked files:** Never delete or stage untracked root `Test-Standalone.ps1`.
- **Script-only production requirement:** Ordinary production Gmail, Calendar, Contacts, Help, and Learning Center must work by extracting JAWS scripts into `%APPDATA%\Freedom Scientific\JAWS\<ver>\Settings\<lang>\` with zero companion executables, WebView2, browser extensions, Leasey, or mandatory PowerShell.

## 2. Portable Bootstrap, Build, Test, Install & Packaging Commands

Run all PowerShell commands with `-NoProfile -ExecutionPolicy Bypass`:

- **Bootstrap / check new Windows machine & configure Gemini MCP (`~/.gemini/config/mcp_config.json`):**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\Bootstrap-DevEnvironment.ps1" -ConfigureGeminiMcp -CheckMcpHealth
  ```
- **Full 9-group offline regression, CSV integrity & JAWS compile suite:**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\Test-Standalone.ps1"
  ```
- **Install/Update Contacts (or All) to JAWS 2027 `enu`:**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\Manage-GmailStandalone.ps1" -Mode InstallOrUpdate -Component Contacts -JawsVersion 2027 -Force
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\Manage-GmailStandalone.ps1" -Mode InstallOrUpdate -Component All -JawsVersion 2027 -IncludeResultsViewer -Force
  ```
- **Clean Restore / Rollback:**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\Manage-GmailStandalone.ps1" -Mode Restore -Component All -All -Force
  ```
- **Build `Setup.exe` & `Portable.zip` (runs `Test-Standalone.ps1` first):**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\installer\Build-Installer.ps1"
  ```

## 3. Live JAWS Verification (`jaws-live-test` MCP) & Safety Hazards

- **Start MCP server on `WinSta0\Default`:** `jaws-only\mcp\Start-JawsTestMcp.cmd` (or `node jaws-only\mcp\server.mjs` listening strictly on `127.0.0.1:8765`). Configured for Gemini Antigravity in `C:\Users\ckadl\.gemini\config\mcp_config.json`.
- **Available MCP tools:** `jaws_preflight`, `jaws_activate_gmail`, `jaws_activate_window` (multi-window Chrome support via Win32 `EnumWindows` — use `titlePattern="Google Contacts"`, `"Search results"`, `"Google Calendar"`, etc.), `jaws_get_focus`, `jaws_run_script`, `jaws_send_keys`, `jaws_select_dialog`, `jaws_get_inbox_rows`, `jaws_read_speech_history`, `jaws_run_audit`.
- **Safe JAWS script reload without wedging `jfw.exe`:**
  - Never spam `FreedomSci.JawsApi.RunFunction("ReloadAllConfigs")` (known to wedge elevated `jfw.exe`).
  - For per-domain web scripts (`contacts.google.com.jsb`), switch focus to another domain (e.g., Gmail `mail.google.com`), install the updated `.jsb`, invoke `Insert+Q` in Gmail, then switch back to `contacts.google.com` to reload cleanly without restarting JAWS. If a full JAWS restart is ever needed, verify `jfw.exe` returns `Responding = True` and `FreedomSci.JawsApi.SayString` succeeds.
- **High-integrity JAWS dialogs & Results Viewer (UIPI):**
  - `#32770` JAWS dialogs (`DlgSelectItemInList`) cannot receive medium-integrity `jaws_send_keys`; use `jaws_select_dialog` (`action: "OK"` / `"Cancel"`).
  - Elevated `ResultsViewer.exe` windows can be navigated via `jaws_run_script("MoveToNextHeading")`, `MoveToPriorHeading`, `Tab`, `Enter`, and dismissed cleanly via `jaws_run_script("UpALevel")`.
- **Test data safety:** Never delete, archive, or modify real emails, calendar events, or contacts, and never send real invitations. Use disposable fictional fixtures only (e.g., Contacts `GCONQA2026` namespace with `@example.com` addresses; Gmail `GFJQA41K8Q`).
- **JSL pitfalls:**
  - Never use `obj != Null()` in JSL (evaluates false on objects); bind `var object x = ...; if x`.
  - Never write unbounded `while StringContains(s, "  ")` loops in JSL (caused a 30s hang on Google Contacts' `pgIK8e` bullet/NBSP string); always use a bounded pass counter and `MakeCharacterFromValue(...)`.
  - Never use unary minus (`-dist`) in JSL; use `0 - dist`.
  - Never use UTF-8 em-dashes (`—`) or en-dashes (`–`) in `.jss` files (`scompile.exe` compiles as ANSI Windows-1252, producing `â€”`). Use pure ASCII `-` (enforced by `Test-Standalone.ps1`).
