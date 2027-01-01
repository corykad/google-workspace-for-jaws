# Google Workspace for JAWS 1.5.0 — Release Notes

**100% Native JAWS Script-Only Deployment** (JAWS 2024–2027, Chrome & Edge) — zero companion executables, zero browser extensions, zero admin rights, zero mandatory PowerShell.

## Highlights in 1.5.0

### 1. New: Google Drive for JAWS (Windows Explorer Style, Zero Layered Chords)
Google Drive (`drive.google.com`) is now a first-class, pure-JAWS script application (`drive.google.com.jsb`) alongside Gmail, Google Calendar, Google Contacts, and Google Chat & Spaces:
- **Explorer-style File List (VPC automatically OFF):** `Up`/`Down`/`Home`/`End`/`Page Up`/`Page Down`, native `A`–`Z` first-letter jump, `Enter` to open folders or preview files, and `Backspace` to go up one folder via Drive's breadcrumb bar.
- **Automatic VPC on File Previews:** Opening PDF, text, and other accessible Drive previews automatically turns Virtual PC Cursor ON for native reading; pressing `Escape` closes the preview, turns VPC back OFF, and returns focus to the exact originating file.
- **Instant View Jumps:** `Alt+1` My Drive, `Alt+2` Shared with me, `Alt+3` Recent, `Alt+4` Starred, `Alt+5` Trash, `Alt+6` Shared drives / Home, `Alt+0` announce folder path (double-tap copies), `Alt+Shift+G` File List, `Alt+Shift+B` Folders sidebar, `Ctrl+E` Search (`Escape` returns to File List).
- **Explorer File Actions with Safety Guards:** `F2` Rename, silenced `Ctrl+Shift+N` New Folder (`Escape` returns to File List, not the New button), `Ctrl+C`/`Ctrl+X`/`Ctrl+V`, `Ctrl+A`/multi-select, `Delete` with complete un-truncated selection hashing (`GdriveMixHash`), settle guard, multi-select confirmation, and verified Trash-route permanent-delete confirmation, `Alt+Enter` Details toggle, `Ctrl+Shift+S` Share, `Ctrl+Shift+D` Download, `Ctrl+Shift+L` Copy Link with verified Google Drive/Docs URL check & clipboard protection, `Alt+Shift+U` / `Alt+Shift+F` File & Folder Upload.
- **Built-in Help & Diagnostics:** `JAWS Key+F1` Context Help, `JAWS Key+H` Keyboard Reference, `Alt+Shift+F1` Drive Help Center, `Alt+Shift+L` Suspend/Resume, `Ctrl+Alt+Shift+G` Workspace Launcher, `Ctrl+Alt+Shift+D` Privacy-Safe Bug Reporter (double-tap toggles Flight Recorder).

### 2. Clean Domain Mapping & Transactional Rollback
- Automatically maps `[Domains] drive.google.com=drive.google.com` in user `ConfigNames.ini` so JAWS loads Google Drive scripts instead of `Google Docs` while leaving `docs.google.com` and unrelated entries untouched.
- Exact transactional rollback across `Setup.exe`, `Manage-GmailStandalone.ps1`, and the Zero-EXE Portable updater (`GfjRestorePortableDriveMapping` in `Ctrl+Alt+Shift+G` Launcher), preserving file encoding (UTF-16 LE / UTF-8), preexisting custom mappings, and subsequent user edits.

### 3. Workspace Launcher & Build Tooling Improvements
- Streamlined the Workspace Launcher (`Ctrl+Alt+Shift+G`) to focus on Gmail, Calendar, Contacts, Drive, and Chat (removed unused Google Tasks entry).
- Added dual **Inno Setup 7 & Inno Setup 6** compiler support (verified on both Inno Setup `7.1.1` and `6.7.3`) and hardened `Cleanup-Artifacts.ps1` (credit: Zuhair Mahmoud `@zuhairmahd`, PR #1).

## Known Limitations & Disclosures
- **Native JAWS clipboard API:** Plain-text clipboard preservation is supported; non-text clipboard items (images/files) are never overwritten on Copy Link failure.
- **Optional compatibility passes not run on this build machine:** Signed-in live `1.5.0` Chat tab (offline compile & 37-command drift verified; prior `1.4.0` live acceptance 16/20 Pass), JAWS 2026 live browser runtime (JAWS 2026 native `scompile.exe` verified), Microsoft Edge live runtime, JAWS 2024–2025, physical laptop runtime, and tactile Braille.
