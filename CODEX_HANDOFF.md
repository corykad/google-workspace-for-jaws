# Operational Guide for Cross-Agent Handoff (`CODEX_HANDOFF.md`)

> **Authoritative Status:** Always check [HANDOFF.md](HANDOFF.md) for current build version, binary SHA256 hashes, test counts, and remaining acceptance gates. This file is the concise operational runbook for compiling, testing, and safely interacting with JAWS. *(Historical 1.1.38 investigations have been archived in Git history and `CHANGELOG.md`.)*

## 1. Repository & Strict Deployment Rules

- **Workspace:** `h:\My Drive\gmail scripts` (production scripts live in `jaws-only/`).
- **Preserve untracked files:** Never delete or stage untracked root `Test-Standalone.ps1`.
- **Script-only production requirement:** Ordinary production Gmail, Calendar, and Semantic HTML Help must work by extracting JAWS scripts into `%APPDATA%\Freedom Scientific\JAWS\<ver>\Settings\<lang>\` with zero companion executables, WebView2, browser extensions, Leasey, or mandatory PowerShell.

## 2. Build, Test, Install & Packaging Commands

Run all PowerShell commands with `-NoProfile -ExecutionPolicy Bypass`:

- **Full 7-group offline regression & JAWS 2026/2027 compile suite:**
  ```powershell
  powershell -NoProfile -ExecutionPolicy Bypass -File "jaws-only\Test-Standalone.ps1"
  ```
- **Install/Update to JAWS 2027 `enu` (including optional Results Viewer):**
  ```powershell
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

- **Verify runtime health first:** Call `jaws_preflight` before sending keys. Confirm `ready: true`, `jawsApiClearSpeechOk: true`, and `installedScript`.
- **Never call `FreedomSci.JawsApi.RunFunction("ReloadAllConfigs")` repeatedly:** Hot COM reloads are known to wedge elevated `jfw.exe` (`Responding = False`). Prefer a clean JAWS restart by the user after installing updated `.jsb`/`.jkm` files.
- **High-integrity JAWS dialogs & Results Viewer (UIPI):**
  - `#32770` JAWS dialogs (`DlgSelectItemInList`, e.g., Thread Chooser / Help Center) cannot receive medium-integrity `jaws_send_keys`; use `jaws_select_dialog` (`action: "ok"` / `"cancel"`).
  - Elevated `ResultsViewer.exe` windows (used by `GmailHelp.jss` / `GcalHelp.jss`) can be navigated via `jaws_run_script("MoveToNextHeading")`, `MoveToPriorHeading`, `Tab`, `Enter`, and dismissed cleanly via `jaws_run_script("UpALevel")`.
- **Test data safety:** Never delete, archive, or modify real emails or calendar events, and never send invitations to real recipients. Use only approved disposable self-addressed fixtures (e.g., `GFJQA41K8Q`) and disposable test drafts/events.
- **JSL pitfalls:**
  - Never use `obj != Null()` in JSL (evaluates false on objects); bind `var object x = ...; if x`.
  - Never use UTF-8 em-dashes (`—`) or en-dashes (`–`) in `.jss` files (`scompile.exe` compiles as ANSI Windows-1252, producing `â€”`). Use pure ASCII `-` (enforced by `Test-Standalone.ps1`).
