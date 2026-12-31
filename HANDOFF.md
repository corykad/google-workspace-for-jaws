# Google Workspace for JAWS — Current Handoff (`dev` = `1.5.0-dev.1`, `main` = `v1.4.12`)

**Updated:** December 31, 2026 | **Branch:** `dev` | **Public `main`:** `f5e1261` (`v1.4.12`, Latest on GitHub Releases) | **Active Work:** Google Drive for JAWS (`1.5.0-dev.1`) on `dev`

## Standing Release / Push Preference (Always Offer Options!)

Whenever Cory is ready to push changes to `dev` or release, **always present these options clearly before publishing**:
1. **Commit & push to `dev` only** (source checkpoint, no GitHub release yet).
2. **Publish a `dev` Snapshot pre-release (`1.5.0-dev.N`)** via `jaws-only/installer/Publish-DevSnapshot.ps1` (runs `Test-Standalone.ps1`, builds `Setup.exe` + `Portable.zip`, publishes `--prerelease` targeting `dev` — Stable users stay untouched).
3. **Run the full pre-`main` Release Gate** (`Test-Standalone.ps1` + `Run-LiveSmokeTests.ps1` + `Check-BugReports.ps1`) and promote a clean Stable release to `main` (via `PublicMainWorktree2`, never merging `dev` directly into `main`).

## What's New Since `v1.4.10`

- **`v1.4.11` – `v1.4.12` (Current Stable on `main` `f5e1261`):**
  - Deferred 400 ms double-tap `Ctrl+Alt+Shift+D` Flight Recorder toggle + menu option `8. Turn ON/OFF Flight Recorder` across all apps.
  - Pure-JAWS interactive checkboxes in Discard Draft & Spam/Trash Permanent Delete dialogs + `16. Confirmation Dialog Preferences` in `Alt+Shift+F1`.
  - Fixed Alt-Tab focus announcement out of `Ctrl+Alt+Shift+G` Launcher and fixed Calendar `Ctrl+Left`/`Ctrl+Right` (`SayPriorWord`/`SayNextWord`) hotfix in Chrome Address Bar.
  - Added `jaws-only/Run-ReleasePipeline.ps1` one-command QA/packaging runner.
- **`1.5.0-dev.1` (Current `dev`, installed locally in JAWS 2027):**
  - Removed Google Tasks from Workspace Launcher (`GfjRvShared.jss`, `GmailHelp.jss`, `GoogleWorkspaceLauncher.ps1`, `USER_GUIDE.html`).
  - Added **Google Drive for JAWS (`drive.google.com.jsb`)** — 5th first-class pure-JAWS script app with Windows-Explorer-style navigation and zero layered commands (`Up/Down/Home/End`, `Enter` with auto-VPC on file previews + `Escape` back to File List, `Backspace` up folder via `Folder Path` breadcrumb, `Alt+1`–`Alt+6` instant sidebar view jumps via inner `Hyperlink` Invoke, `Alt+0` path announce/copy, `Alt+Shift+G`/`B` list/sidebar focus, `Ctrl+E`/`Escape` Search, `F2` Rename, silenced `Ctrl+Shift+N` New Folder + `Escape` list return, `Delete` + list return, `Ctrl+C`/`X`/`V`, `Ctrl+Shift+S` Share, `Ctrl+Shift+D` Download, `Ctrl+Shift+L` Copy link, `Alt+Shift+U`/`F` Upload, `Alt+Enter` Details toggle, Help Center, and deferred Bug Reporter / Flight Recorder).
  - Wired `[Domains] drive.google.com=drive.google.com` in `ConfigNames.ini` across `Manage-GmailStandalone.ps1`, `GoogleWorkspaceForJAWS.iss`, and `GfjGlobalPortableUpdate` (`GfjRvShared.jss`) so `drive.google.com` loads Google Drive scripts instead of Freedom Scientific's `Google Docs` mapping while leaving `docs.google.com` untouched.
  - Updated `jaws-only/drive/GdriveHelp.jss`, `jaws-only/DRIVE_SHORTCUTS.txt`, and `jaws-only/docs/USER_GUIDE.html`.

## Verification Status

- Live non-destructive Drive physical-key tests verified on JAWS 2027 (`Ctrl+Shift+F12`, `Alt+0`, `Alt+Shift+G`, `Up/Down`, `Backspace` up folder, `Alt+1`–`Alt+5` view jumps, `Ctrl+E`/`Escape`, `F2`/`Escape`, `Alt+Enter` toggle, `Ctrl+Shift+S`/`Escape`, `Alt+Shift+F1`).
- Latest 6 Drive polish fixes + file-preview auto-VPC compiled & installed in JAWS 2027; awaiting Cory's hands-on soak test (especially file previews, `Ctrl+Shift+D` download, `Ctrl+Shift+L` copy link, `Home`/`End`, and silenced `Ctrl+Shift+N` + `Escape`).
- `jaws-only/Test-Standalone.ps1 -SkipLauncherKeyboard` verified passing across all 5 apps on JAWS 2026 & 2027.

## Next Recommended Steps

1. Finish hands-on soak testing of Google Drive (`1.5.0-dev.1`) on Cory's machine.
2. When ready, offer the 3 release options (push `dev`, publish `v1.5.0-dev.1` pre-release, or run full Release Gate for Stable `v1.5.0` on `main`).
