# Live JAWS Testing Infrastructure (Shared by Codex & Antigravity)

This document records how actual live JAWS 2027 testing works in this repository, what environment prerequisites it requires, and how to separate actual JAWS verification from offline fixture or Chrome DevTools checks.

## 1. Existing Live JAWS Harness (How Codex Tested Live)

Live JAWS testing does **not** use Chrome DevTools or `pywinauto`. It uses the PowerShell scripts already in `jaws-only/`:

- **`jaws-only/Run-GmailAudit.ps1`** (launched directly or via **`jaws-only/Run-Audit.cmd`**): Full 49-step automated live audit covering all standalone bindings, message reading, inline Reply/Reply All/Forward discard, Inbox actions + Undo verification, Compose, and Drafts delete confirmation.
- **`jaws-only/Watch-GmailSession.ps1`**: Passive, read-only observer that logs UIA focus transitions and captures JAWS Speech History to `jaws-only/logs/session-latest.txt` during manual testing.
- **Targeted ad-hoc runners** (kept private under `jaws-only/logs/`, e.g. `stage.ps1`, `range.ps1`): Reuse `Run-GmailAudit.ps1` helpers (`Invoke-JawsStep`, `Get-FocusInfo`, `Get-JawsHistory`, `Select-JawsDialogItem`, `Save-AuditTarget`, `Confirm-AuditUndo`) for focused repros.

### How the Harness Drives and Observes Real JAWS

1. **Chrome foreground activation:** Locates the open Gmail Chrome process (`Get-Process -Name chrome` matching `*Gmail*` `MainWindowTitle`) and activates it via `[Microsoft.VisualBasic.Interaction]::AppActivate($chrome.Id)`.
2. **JAWS script dispatch (`FreedomSci.JawsApi`):**
   - COM ProgID `FreedomSci.JawsApi` (`CLSID {CCE5B1E5-B2ED-45D5-B09F-8EC54B75ABF4}`, `InprocServer32` = `C:\Program Files\Freedom Scientific\Shared\FSAPI\1.0\FSAPI.dll`).
   - Invokes real compiled `Gmail.jsb` scripts via `$jawsApi.RunScript($ScriptName)` (e.g. `GfjProfileCheck`, `GfjInbox`, `GfjPlainDown`, `Enter`, `GfjBack`, `GfjReply`, `GfjDelete`, `GfjUndo`).
   - Drives JAWS modal `DlgSelectItemInList` dialogs via `$jawsApi.RunScript('SayNextLine')`, `$jawsApi.RunScript('Enter')`, and `$jawsApi.RunScript('UpALevel')` (never UIA `InvokePattern.Invoke()` on modal dialog buttons, which deadlocks JAWS).
3. **Actual JAWS speech capture:**
   - Before each step: `$jawsApi.RunFunction('ClearSpeechHistory')`.
   - After each step: writes sentinel `'GFJ_EMPTY_CLIP'` to the clipboard, calls `$jawsApi.RunScript('CopySpeechHistoryToClipboard')`, waits ~300 ms, reads `Get-Clipboard -Raw`, and restores the user's prior clipboard in `finally`.
4. **Live UIA focus & state verification (`UIAutomationClient`):**
   - Polls `[System.Windows.Automation.AutomationElement]::FocusedElement` every 100 ms to record millisecond timelines, `ControlType`, `Name`, `AutomationId`, `ClassName` (`btb`, `x7`), `TogglePattern`, ancestors, and top-level window titles (including JAWS modal dialogs).
   - Verifies Inbox rows via parent `DataGrid` children and confirms Archive / `Delete` / `Ctrl+D` restoration with `Save-AuditTarget` and `Confirm-AuditUndo`.
5. **Logs:** Written privately to `jaws-only/logs/audit-<timestamp>.txt` and `jaws-only/logs/audit-latest.txt` (gitignored; never commit).

## 2. Hard OS Prerequisite: Interactive Desktop (`WinSta0\Default`)

Every Windows API used for real JAWS testing requires the test process to run on the **same interactive Windows desktop (`WinSta0\Default`)** as `jfw.exe` and `chrome.exe`:

| Capability / API | On `WinSta0\Default` (Codex / User Desktop) | On Isolated Desktop (`WinSta0\exebox-*`) |
| --- | --- | --- |
| `FreedomSci.JawsApi` (`FSAPI.dll` in-proc) | Connects to `JFWUI2`; `RunScript` / `RunFunction` return `True`; captures real JAWS speech history | `FindWindow("JFWUI2")` returns `0`; `RunScript` / `RunFunction` return `False`; captures no speech |
| `UIAutomationClient` (`AutomationElement`) | Sees Chrome, Gmail controls, and JAWS modal dialogs | `RootElement` children count = `0` |
| Win32 `FindWindow` / `GetForegroundWindow` / `AppActivate` | Sees Chrome & JAWS HWNDs | Returns `0`; `Get-Process chrome` reports `MainWindowHandle = 0` |
| Win32 `SendInput` | Delivers real OS-level keystrokes that JAWS intercepts | Cannot inject input into inactive desktop (`WinSta0\Default`) |
| `pywinauto` | Uses UIA / Win32 (same as PowerShell above; not required and not installed) | Blocked by the identical desktop boundary |

### Quick Environment Preflight Check

Before attempting live JAWS testing from any agent shell, verify desktop access without modifying Gmail:

```powershell
Add-Type -AssemblyName UIAutomationClient
$rootCount = [System.Windows.Automation.AutomationElement]::RootElement.FindAll(
    [System.Windows.Automation.TreeScope]::Children,
    [System.Windows.Automation.Condition]::TrueCondition
).Count
$j = New-Object -ComObject FreedomSci.JawsApi
$jawsOk = $j.RunFunction('ClearSpeechHistory')
Write-Output "UIA_TopLevelWindows=$rootCount JawsApi_OK=$jawsOk"
```

- **`UIA_TopLevelWindows > 0` and `JawsApi_OK=True`**: Live JAWS testing is available — run `jaws-only\Run-GmailAudit.ps1` (or targeted steps reusing its functions).
- **`UIA_TopLevelWindows=0` or `JawsApi_OK=False`**: The shell is running on an isolated desktop (e.g. `WinSta0\exebox-*`). Do **not** attempt to bypass desktop isolation and do **not** claim browser DevTools checks as JAWS test results. Use the local `jaws-live-test` MCP server below (running on `WinSta0\Default`), or have the user launch `jaws-only\Run-Audit.cmd` on their interactive desktop and analyze `jaws-only\logs\audit-latest.txt`.

## 2b. Local `jaws-live-test` MCP Server (Bridges Antigravity & Codex to `WinSta0\Default`)

To let Antigravity (whose terminal runs on `WinSta0\exebox-*` even under **Turbo**) run actual live JAWS tests on `WinSta0\Default`, `jaws-only/mcp/` provides a zero-dependency local MCP server (`2025-03-26` Streamable HTTP + `--stdio` mode) bound strictly to `127.0.0.1`:

- **`jaws-only/mcp/JawsBridge.ps1`**: Persistent Windows PowerShell 5.1 worker exposing `FreedomSci.JawsApi`, `UIAutomationClient`, Win32 `SendInput` (real OS-level key chords that JAWS intercepts), deadlock-free Win32 multi-window activation (`EnumWindows` + `AllowSetForegroundWindow` + `SetForegroundWindow`), dynamic JAWS version discovery, deadlock-free JAWS modal dialog selection, and `Run-GmailAudit.ps1`.
- **`jaws-only/mcp/server.mjs`**: Node.js MCP server (`http://127.0.0.1:8765/mcp` + `GET /health`, or `node server.mjs --stdio`) exposing 10 tools: `jaws_preflight`, `jaws_activate_gmail`, `jaws_activate_window`, `jaws_get_focus`, `jaws_run_script`, `jaws_send_keys`, `jaws_select_dialog`, `jaws_get_inbox_rows`, `jaws_read_speech_history`, and `jaws_run_audit`.
- **`jaws-only/Bootstrap-DevEnvironment.ps1`**: Portable bootstrap script that discovers installed JAWS compilers, settings directories, browsers, and dev tools on any Windows machine and merges `jaws-live-test` into `~/.gemini/config/mcp_config.json` without overwriting unrelated servers.
- **`jaws-only/mcp/Start-JawsTestMcp.cmd`**: 1-click launcher to run on your interactive `WinSta0\Default` desktop.
- **Antigravity MCP config (`C:\Users\ckadl\.gemini\config\mcp_config.json`):**
  ```json
  {
    "mcpServers": {
      "jaws-live-test": {
        "url": "http://127.0.0.1:8765/mcp"
      }
    }
  }
  ```

### Startup & Verification Steps
1. Double-click or run `jaws-only\mcp\Start-JawsTestMcp.cmd` from your interactive Windows desktop (keep its window open during testing; close it when done). Confirm its console prints `Desktop=WinSta0\Default Ready=True`.
2. In Antigravity, open **Additional Options (...) → MCP Servers** and refresh/reconnect `jaws-live-test` (or start a fresh conversation if tools haven't loaded yet).
3. Call `jaws_preflight` via MCP and confirm `ready: true`, `isDefaultDesktop: true`, `jfwHwnd != 0`, and `jawsApiClearSpeechOk: true` before running live tests.

## 3. Distinguishing Test Levels (Never Conflate)

1. **Actual Live JAWS Testing (`WinSta0\Default`):**
   - Tools: `Run-GmailAudit.ps1`, `Watch-GmailSession.ps1`, `FreedomSci.JawsApi`, `UIAutomationClient`, or manual testing with JAWS 2027.
   - Verifies: Real `Gmail.jsb` execution, `Gmail.jkm` key bindings, Virtual PC Cursor & message restriction, JAWS modal dialogs, focus management, and actual JAWS speech output.
2. **Offline Compilation & XML Fixture Verification (Any Desktop):**
   - Tool: `jaws-only/Test-Standalone.ps1`.
   - Verifies: Keymap bindings, static regression guards, XPath XML fixtures, native JAWS `scompile.exe` compilation, isolated install/update, edit protection, and exact rollback. Does **not** verify runtime JAWS behavior or speech.
3. **Live Chrome DevTools DOM / Accessibility Inspection (Any Desktop with Chrome Remote Debugging):**
   - Tool: Chrome DevTools MCP connected to the user's running Chrome instance.
   - Verifies: Live Gmail DOM structure, CSS classes (`zA`, `zE`, `yO`, `btb`, `x7`), `aria-label` / `title` / `role` attributes, and Chrome's accessibility tree.
   - Does **not** invoke JAWS keyboard hooks, does **not** run `Gmail.jsb` scripts, does **not** test Virtual PC Cursor or JAWS dialogs, and does **not** capture JAWS speech.
