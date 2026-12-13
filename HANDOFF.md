# Current handoff

## Checkpoint

Improved Native Gmail Reader is now the verified primary default (`UseResultsViewer=0`), with the complete Results Viewer preserved as an opt-in fallback (`Alt+Shift+R` / `GfjToggleReaderMode`, recoverable checkpoint `4aa5790`). Strict script-only deployment remains permanent (`AGENTS.md`, `GEMINI.md`, `ACCESSIBILITY_CONTRACT.md`, `RELEASE_PLAN.md`, `READER_ARCHITECTURE_EVALUATION.md`, `jaws-only/PORTABLE_INSTALL.txt`).

JAWS 2027 `enu` in Chrome (`WinSta0\Default`) runs 1.1.37 (`Gmail.jsb` SHA256 `B4F7DE668C551ACB48DD7433245A35E8D4BEEC493A9BD2C708A91BB27C50EDBF`, `myExtensions.jsb` SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`):
- **4.0× faster message opening**: Live 3-trial benchmark on JAWS 2027 `enu`: **396 ms mean** (`449 / 367 / 373 ms`) vs **1,603 ms mean** (`1605 / 1595 / 1608 ms`) for Results Viewer; Escape-to-Inbox **855 ms mean** vs **984 ms**; Header `Alt+2` **0 ms**; Reply editor **413 ms** vs **1,385 ms**.
- **Native reader hardening (`GmailStandalone.jss`, `GmailReaderRv.jss`, `GmailActions.jss`, `GmailStandalone.jkm`)**:
  - `GfjRememberComposeOrigin` / `GfjRestoreComposeOrigin`: captures origin even when VPC is off, persists `[NativeOrigin]` to `GmailForJAWS.ini` (surviving external modal focus switches) and clears atomically on consume, normalizes `?compose=...` via `GfjNormalizeConversationPath()`, normalizes `U+00A0`/`U+202F` spaces to ASCII in `GfjRvMessageFingerprint()` for lossless Win32 INI round-trip, enforces fail-closed non-empty account/path, and requires unambiguous `GfjRvResolveVerifiedShell()` with **no fallback to volatile `fsID:` identifiers**.
  - `GfjIsNativeRestrictionHolding()` + `GfjRelockNativeReaderBody()` + `GfjEnforceBodyLockAfterMove()`: restricts directly to `bodyID` on open (never shell-first), rejects shell-level header chrome (`More message options`/`Add reaction`) and sidebar tabs (`Calendar`), re-locks automatically on `virtualCursorRestrictedEvent(0)` and before/after `Up`/`Down` arrows if restriction drops, and caches all 5 headers (`GfjCacheMessageHeaders`) on open so `Alt+1..5` is 0 ms instant. Zero continuous focus forcing.
  - Added `Alt+Shift+R=GfjToggleReaderMode` to toggle between Native Reader (default) and optional Results Viewer.
- **Live verified on Improved Native Reader (JAWS 2027 `enu`, Dec 13, 2026)**:
  - **`RICH29` rich HTML & containment (`NAT-01`)**: Full native headings (`ALPHA HEADING`), list (`list of 2 items`), table (`2 columns and 2 rows`, `SAMPLE TABLE`, `COLUMN ONE`), and strict top-to-bottom body boundary (`Extension-free rich reader control` -> `CHARLIE TARGET`, zero Gmail chrome exposed).
  - **`SEND-02` across all 3 confirmation modes (`NAT-02`, Outcome B body-start recovery)**:
    - *Confirmation disabled* (`AUD26` Message 1): Restored Message 1 (`ALPHA FIRST / BRAVO MIDDLE / CHARLIE LAST`), `Alt+2` = `Dec 11, 2026, 2:42 PM`, `Escape` -> Inbox row.
    - *External confirmation* (`GmailConfirmSend.ps1`, `RICH29` Message 1): Survived external WinForms modal focus switch via ASCII-safe `[NativeOrigin]` + `GfjNormalizeConversationPath`, restored Message 1 (`Fri, Dec 11, 10:47 PM`), `Alt+2` = `Dec 11, 2026, 10:47 PM`.
    - *Built-in JAWS confirmation* (`#32770` / `jfw`, `GmailConfirmSend.ps1` hidden, zero PowerShell, `RICH29` Message 1): Hit native JAWS `"Send this Gmail draft?"` dialog (`Proc='jfw'`), sent, and automatically restored focus to Message 1 (`Dec 11, 2026, 10:47 PM`).
    - Observed Chrome/JAWS nuance: immediately after sending a brand-new reply, Gmail's live-ticking `0 minutes ago` timestamp node can appear as 1 trailing line at the bottom of Chrome's restricted virtual buffer while blocking all other messages and Gmail chrome.
  - **`SEND-03` empty-recipient regression (`NAT-03`)**: `GfjCompose` -> empty To -> `GfjSend` -> Gmail `Error` dialog (`OK`), zero `Message sent.` announcements.
- **Minimal clean-profile deployment & rebuilt packages (`NAT-04`)**:
  - `jaws-only/Test-Standalone.ps1` (all 6 groups PASS) verified minimal Gmail-only install copies ONLY `Gmail.jsb` + `Gmail.jkm` (zero `myExtensions`, `ResultsViewer.jkm`, `GfjRvShared.jss`, PowerShell, or Leasey dependencies).
  - Rebuilt packages with Improved Native Reader default & `Alt+Shift+R`:
    - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.37-Setup.exe` (`2,180,036` bytes, SHA256 `3533308C8143B3E8735F3D8540B3F288118B6B74655698B83304AD3A514E502A`)
    - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.37-Portable.zip` (`414,248` bytes, SHA256 `FE91002070E274F3C10EE39F8DF59F9A416F608190C4518689609DD469CF970A`, verified `Prebuilt\JAWS-2026` + `Prebuilt\JAWS-2027`).
  - Preserve untracked root `Test-Standalone.ps1`.

`TEST_MATRIX.csv` now has **211 cases**: **34 Pass** (`READ-01`..`READ-05`, `SEND-02` via Results Viewer, `RV-01`..`RV-07`, `NAT-01`..`NAT-04`, plus 17 Phase 3 `KEY-*` workflows), **0 Fail**, and **177 Not tested**.

## Preserved Results Viewer & Phase 3 verified gates (JAWS 2027 `enu`, Dec 12, 2026)

- **Results Viewer opt-in fallback**: All 3 `SEND-02` confirmation modes passed (`RV37off2`, `RV37ext2`, `RV37built`), `RvNegSuite` 8/8 passed, `RvSecSuite` 5/5 passed, `RV-02` in-viewer headers preserve reading position, `RV-03` `RICH29` + trimmed-content rejection, `RV-07` Reply All & Forward, and cooperative `Manage-GmailStandalone.ps1 -IncludeResultsViewer` merge/rollback.
- **Phase 3 Gmail workflows**: Fixed `GfjInbox` (`Ctrl+Shift+I`) DevTools trap; live-verified `GfjPlainDown/Up`, `GfjListHome/End`, `GfjListPageDown/Up`, `GfjToggleSelection`, `GfjExtendDown/Up`, `GfjSearch` + `GfjBack`, `GfjHeaderOrFolders`, `GfjThreadChooser`, `GfjPriorThreadMessage`/`GfjNextThreadMessage`, `GfjAttachments`.

## Next work & items requiring physical / user verification

1. **Physical keyboard / Braille / JAWS 2026 / Edge checks (require user hardware/session)**:
   - Physical `Enter`, reading navigation (`Up`/`Down`, Say All, `H`, `T`, `Ctrl+Alt+Arrows`), `Alt+1..5` headers, `Ctrl+R` + send, and `Escape` feel on the Improved Native Reader default (`UseResultsViewer=0`) and optional `Alt+Shift+R` toggle.
   - Braille display and cursor routing verification.
   - Live JAWS 2026 runtime verification (JAWS 2026 compilation and isolated install/rollback already pass) and Edge browser verification.
2. **Remaining stabilization**:
   - Disposable message with real attachment (`GfjAttachments` open/download), live Google Calendar session check (non-mutating), remaining `KEY-*` matrix cases, and final version bump when user approves release cut.
