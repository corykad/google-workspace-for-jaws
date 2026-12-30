# Google Workspace for JAWS 1.4.4 — Release Notes

**Release Date:** December 30, 2026

## What's New in 1.4.4

### 1. Privacy-Safe Bug Reporting & Flight Recorder (`Ctrl+Alt+Shift+D`)
Easily send diagnostic bug reports straight to the developer whenever something freezes, lags, or behaves unexpectedly on your computer:
- **Send from any app:** Press **`Ctrl+Alt+Shift+D`** in Gmail, Calendar, Contacts, or Chat and choose **`8. Send Bug Report to Developer`** (or press **`Ctrl+Alt+Shift+G`** from anywhere in Windows and choose **`Diagnostics - Send Bug Report to Developer`**).
- **Optional Flight Recorder:** Double-tap **`Ctrl+Alt+Shift+D`** to turn continuous Flight Recorder logging ON or OFF (OFF by default; now includes `[v1.4.4]` version stamps on log entries).
- **Preview before sending:** Type an optional 1-sentence note and preview the complete sanitized report in the JAWS Virtual Viewer (or copy it to your clipboard) before anything is uploaded.
- **Short Report Code:** After sending, JAWS announces a 4-character report code (such as `4JW6`) and copies it to your clipboard so you can share it with the developer.
- **Zero private content:** Strictly opt-in; never uploads automatically; never collects email subjects, message bodies, senders, recipients, chat messages, contact names, calendar titles, or account email addresses. Only collects your JAWS version & language, browser name, installed `.jsb` file sizes, Gmail/app settings flags, an 8-level structural UI skeleton (roles and CSS classes only, no text), and recent Flight Recorder timing lines.

### 2. Zero-EXE Portable Script-Only Auto-Updater (For Locked-Down Work PCs)
- **Check for Updates** (`Ctrl+Alt+Shift+G` or `Alt+Shift+F1`) now includes **`Portable script-only update (No .exe - best for locked-down work PCs)`** alongside the standard `Setup.exe` updater.
- Downloads `Portable.zip` and extracts updated scripts directly into your JAWS user settings folder using built-in Windows COM (`WinHttp` + `ADODB.Stream` + `Shell.Application` ZIP extraction) — **zero `.exe` files, zero PowerShell, zero administrator privileges**.
- Never overwrites `myExtensions.jss` or `default.jkm`, keeping Leasey and your personal scripts untouched.

### 3. One-Time "What's New" Notice for Updaters
- Both interactive `Setup.exe` installs and silent/portable updates display a one-time accessible "What's New" dialog explaining how to use the new Bug Reporting & Flight Recorder system and the Zero-EXE Portable Updater.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.4-Setup.exe` (`2,368,619` bytes): `4E788C7FDEBC767610687F26A256A1843ECFF55D48A45CE6CE3636BC61E871D8`
- `GoogleWorkspaceForJAWS-1.4.4-Portable.zip` (`832,990` bytes): `E3036FECC9AB53AB117120C6126AB213BA7D59653632A26C2E7E6E098EE2F5CB`
