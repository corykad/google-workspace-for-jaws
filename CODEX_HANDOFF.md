# Codex Operational Handoff — Google Workspace for JAWS

**Current Release Candidate: `1.1.39`** (synchronized across Gmail, Google Calendar, Launcher, Installer, and Docs; `TEST_MATRIX.csv`: **239 cases — 155 Pass, 1 Fail [`SRCH-03`], 83 Not tested**; `Test-Standalone.ps1`: 6/6 groups PASS). Read [HANDOFF.md](HANDOFF.md) for exact `1.1.39` binary/package SHA256 hashes and live verification results (`SEND-01`–`SEND-10`, `SEARCH-01`/`SRCH-04`, `SEARCH-02`, `SEARCH-03` preview snippets, `SRCH-09`, `SRCH-10`). The operational commands and JAWS MCP / freeze-avoidance instructions below remain valid for `1.1.39`.

## 1. Current Baseline (Dec 13, 2026)

- **Workspace:** `h:\My Drive\gmail scripts` (standalone scripts live in `jaws-only/`).
- **Current Version:** `1.1.38` (Release Candidate), built and installed into JAWS 2027 `enu`.
- **Git Checkpoint:** `b4fee31` (plus this handoff commit). Preserve untracked root `Test-Standalone.ps1`.
- **Installed JAWS 2027 `enu` binaries** (`%APPDATA%\Freedom Scientific\JAWS\2027\Settings\enu\`):
  - `Gmail.jsb` — `308,292` bytes, SHA256 `3EBFB1D2B7CD580A63EC3449F98A50595E14BE666C4A2BD553DA540CC364A8EF`
  - `calendar.google.com.jsb` — `90,800` bytes, SHA256 `3F0832AA9EC05C10C135F1066D32FC8D70457589ABEEC44F9EC62E15D32955DE`
  - `myExtensions.jsb` — `14,280` bytes, SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`
- **Built 1.1.38 packages** (`jaws-only/dist/` — do not rebuild until code changes warrant a version bump):
  - `GoogleWorkspaceForJAWS-1.1.38-Setup.exe` — `2,184,733` bytes, SHA256 `5E709ED2B9E19C9EA86F46615AA8EE7438FF27F7D782B077275D2B6DA45128BF`
  - `GoogleWorkspaceForJAWS-1.1.38-Portable.zip` — `441,739` bytes, SHA256 `FCC0F9D070FA029FAB1267E1C11AF40D6663CEC73170E548D0AB60A9062CF889`
- **Test Matrix (`TEST_MATRIX.csv`):** **219 cases — 137 Pass, 0 Fail, 82 Not tested**.
- **Offline Suite (`jaws-only/Test-Standalone.ps1`):** **6/6 groups PASS** (JAWS 2026 + 2027 native compilation, isolated install/update/rollback, Launcher, static JSL call-graph audit, synthetic JAWS 2027 vendor-merge compile).

## 2. Commands: Compile, Test, Install & Live JAWS MCP

Always run PowerShell scripts with `-NoProfile -ExecutionPolicy Bypass` (system execution policy blocks direct `&`).

```powershell
# Run full 6-group offline regression suite (JAWS 2026 + 2027)
powershell -NoProfile -ExecutionPolicy Bypass -File "h:\My Drive\gmail scripts\jaws-only\Test-Standalone.ps1"

# Compile & install Gmail, Calendar, or All into JAWS 2027 enu
powershell -NoProfile -ExecutionPolicy Bypass -File "h:\My Drive\gmail scripts\jaws-only\Manage-GmailStandalone.ps1" -Mode InstallOrUpdate -Component All -JawsVersion 2027 -Language enu -Force

# Build Setup.exe + Portable.zip (only after bumping version across all synchronized files)
powershell -NoProfile -ExecutionPolicy Bypass -File "h:\My Drive\gmail scripts\jaws-only\installer\Build-Installer.ps1"
```

### Live JAWS Testing (`jaws-live-test` MCP server)
- `jaws_preflight`: verifies `WinSta0\Default`, UIA, `FreedomSci.JawsApi`, Chrome windows, and installed version.
- `jaws_activate_gmail`: brings Chrome Gmail window to foreground.
- `jaws_send_keys`: sends real OS-level `SendInput` chords (`Down`, `Up`, `Enter`, `Escape`, `Tab`, `Shift+Tab`, `Alt+1..9`, `Ctrl+N`, `Ctrl+S`, `Ctrl+E`, `Ctrl+Shift+F12`), returning UIA focus timeline + actual JAWS Speech History.
- `jaws_run_script`: invokes a JAWS script by name via `FreedomSci.JawsApi.RunScript` (e.g., `GfjProfileCheck`, `GcalProfileCheck`, `UpALevel`).
- `jaws_select_dialog`: safely interacts with focused high-integrity JAWS `#32770` dialogs (`OK` / `Cancel` / `itemPattern`) without deadlocking UIA.
- `jaws_get_focus` / `jaws_read_speech_history`: read-only focus and speech inspection.

### CRITICAL: JAWS Freeze Hazard & Restart Procedure
- **What freezes JAWS:** Repeated hot `FreedomSci.JawsApi.RunFunction("ReloadAllConfigs")` calls while switching between Gmail and Calendar caused `jfw.exe` to hang (`Responding = False`; observed on PID `32428` and PID `26504`, causing `JawsBridge` 30s timeouts).
- **Current runtime state:** `jfw.exe` (PID `26504`) is currently `Responding = False`.
- **Safe restart procedure:** Because JAWS runs at high integrity (`UIAccess`), ask the user to restart JAWS (or exit via `JAWSKey+F4` / Task Manager and relaunch JAWS 2027) before running live MCP tests. After restart, verify `Gmail standalone 1.1.38` and `Google Calendar standalone 1.1.38` via `Ctrl+Shift+F12`. During development, batch script edits before deploying to minimize hot reloads.
- **Note on JAWS `#32770` dialogs:** Medium-integrity `SendInput` cannot drive high-integrity JAWS dialogs; use `jaws_select_dialog` or `jaws_run_script("UpALevel")` for automation, and record physical Escape/chooser verification separately.

## 3. Gmail Search Reconnaissance (`SEARCH-01` — Ready for Codex)

The user reports that Gmail searches (e.g., searching for `Cory`) frequently fail to surface the newest expected messages because Gmail defaults to **Most relevant** sorting instead of **Most recent**.

### Current Implementation Findings
1. **Shortcut & Entry (`GmailStandalone.jkm:13`, `GmailActions.jss:1109–1124`)**:
   - `Control+E=GfjSearch` (in `[Common Keys]`).
   - When `GfjCanNavigate()` is true: remembers originating list row (`GfjRememberRow()`), stores `ghGfjSearchDocument = GetFocus()`, devirtualizes & turns off VPC, and sends native `TypeKey("/")` to focus Gmail's `Search mail` box. Otherwise forwards `Control+E`.
2. **Query Submission**:
   - Handled 100% natively by Gmail's `Search mail` input (typing + `Enter`). Note: when `Ctrl+E` focuses `Search mail`, Chrome/Gmail immediately opens the `Suggestions` listbox (observed live: `Search for "kim" 5 of 6`).
3. **Search Results Recognition (`GmailList.jss:1710, 2324`)**:
   - Recognized solely by window title matching `"search"` (`GfjTitleMatchesFolder(title, "search")`) for Delete/empty-list handling (`No messages matched your search.` tested in `Test-Standalone.ps1:340`).
   - Otherwise uses the exact same `btb` message-list grid navigation as Inbox.
4. **Conversation Grouping & Result Ordering**:
   - **Zero script handling today.** The scripts do not inspect, announce, or toggle Gmail's `Most relevant` vs `Most recent` sort control, nor do they inspect `Top results` vs `All results` sections in Gmail's search DOM.
5. **Advanced Search Controls**:
   - No dedicated shortcut or script currently targets Gmail's `Show search options` (`Search options`) button or filter chips (`From`, `Any time`, `Has attachment`, `To`, `Is unread`, etc.) in search results.
6. **Return to Originating Folder (`GmailStandalone.jss:1938–1947`)**:
   - `Escape` (`GfjBack`) checks `ghGfjSearchDocument == GetFocus()` while focus is still inside the `Search` / `Ask Gmail` edit box, sends `Escape`, and schedules `gfjResumeList` to restore the remembered row.
   - Once a query is submitted and focus moves into the Search Results list, `Escape` does NOT automatically return to the originating folder (user uses `Ctrl+Shift+I` for Inbox or `Alt+2` for Folders).
7. **Existing Tests & Known Defects**:
   - Only 1 offline XML fixture exists (`Test-Standalone.ps1:340` empty search list). No live search-ordering or `Most recent` test exists yet in `TEST_MATRIX.csv`.

### Recommended Next Experiments for Codex (After JAWS Restart)
1. **Live DOM/UIA inspection on a live Gmail Search Results page** (e.g., search `Cory` or `RICH29` in Chrome):
   - Dump all interactive UIA controls above the search results `DataGrid` (`Most relevant` / `Most recent` radio/button/combobox, `Top results` section vs `All results`, `Show search options`, filter chips).
   - Check whether Gmail persists `Most recent` across searches or resets to `Most relevant` per query.
2. **Design minimal, non-intrusive Outlook-like UX** (strictly script-only):
   - Option A: Add a dedicated non-conflicting shortcut (or auto-option in `GmailForJAWS.ini`) to toggle/select **Most recent** sorting in Search Results and announce the active sort mode (`Sorted by Most recent` / `Sorted by Most relevant`).
   - Option B: Expose accessible jump to **Search options / filters** without cluttering ordinary arrow navigation.
   - Verify whether Gmail's `Most recent` control is reliably reachable via UIA/FSXMLDOM and does not regress Search Results arrow latency.

## 4. Prioritized Next Technical Actions for Codex

1. Confirm JAWS 2027 is restarted and reports `1.1.38` (`Ctrl+Shift+F12` in Gmail & Calendar).
2. Run live Gmail Search Results DOM/UIA reconnaissance (`SEARCH-01`) and implement/verify `Most recent` sort access + regression test.
3. Verify the remaining high-value `SEND-*` live cases (`SEND-01`, `SEND-03`, `SEND-04`, `SEND-05`, `SEND-06`, `SEND-07`, `SEND-08`) on `1.1.38` and real attachment download/open (`gfj-attach-test.txt`) on disposable threads.
4. Keep `TEST_MATRIX.csv`, `HANDOFF.md`, and `BUG_TRACKER.md` updated after each verified batch; bump to `1.1.39` and rebuild packages only when ready for the next release cut.
