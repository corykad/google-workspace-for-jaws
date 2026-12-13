# Current handoff

## Checkpoint

Phase 2 reader stabilization gates and core Phase 3 Gmail live workflows are verified on JAWS 2027 enu. Strict script-only deployment is permanent (`AGENTS.md`, `GEMINI.md`, `ACCESSIBILITY_CONTRACT.md`, `RELEASE_PLAN.md`, `READER_ARCHITECTURE_EVALUATION.md`, `jaws-only/PORTABLE_INSTALL.txt`). WebView2, companion executables, browser extensions, extra runtimes, Leasey dependencies, and mandatory PowerShell are rejected.

JAWS 2027 enu in Chrome (`WinSta0\Default`) has 1.1.37 installed (`Gmail.jsb` SHA256 `63563853FCCF23A4C8FC01BE0E886159E36AD1FE90C5C8DEB00087B03009D130`, `myExtensions.jsb` SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`) with:
- Integrated `Enter`-to-Results-Viewer message opening (`GfjPositionAtBody` -> `GfjRvOpenMessageShell`) with silent fallback to the original reader for ineligible/trimmed-content messages.
- Hardened `Escape` (`GfjRvBack`) reliability: removed the fragile `gbGfjRvActiveSession` pre-gate in `GfjRvTryConsumeOnAutoStart`, stopped rejecting `"Back"` on transient `fsID`/title changes (while still requiring matching doc/browser/account/conversation path), and added `GfjRvResolveVerifiedShell` fallback when Chrome `curMsgID` momentarily lags on return from Results Viewer.
- Full reader management actions inside Results Viewer (`ResultsViewer.jkm` + `GfjRvShared.jss` + `GmailReaderRv.jss`, preserving Leasey `alt+n`/`alt+p` and native `Control+F`): `Delete` / `Control+D` (`GfjRvDelete`), `Control+Shift+A` (`Archive`), `Control+U` (`MarkUnread`), `Control+Shift+J` (`ReportSpam`), `Control+Shift+V` (`MoveTo`), `Control+Shift+L` (`LabelsMenu`), `Alt+Shift+H` (`Attachments`), `Alt+Shift+T` (`ThreadChooser`), `Alt+UpArrow`/`Alt+DownArrow` (`PriorMessage`/`NextMessage`), `Control+Period`/`Control+Comma` (`NextConversation`/`PriorConversation`), and `Control+P` (`Print`).
- Latency optimizations (O(1) `stringArray` serializer stack, `StringContains` escape fast-path, `Static` trimmed-content skip, eliminated duplicate full-DOM fetches, instant `StopSpeech()` on `Alt+1..5`, 200ms post-draft restore timer).
- `Build-Installer.ps1` and `GoogleWorkspaceForJAWS.iss` updated and rebuilt with verified 14,280-byte precompiled `myExtensions.jsb` (fixed JAWS 2026 `GetFSXMLDomDoc` prototype declaration in `GfjRvShared.jss` + staging inline compile):
  - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.37-Setup.exe` (SHA256 `53FE67F46DD9F20F347D154A029314398F6A94C2717247F31E328B753E1A69CD`)
  - `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.37-Portable.zip` (SHA256 `B59DC46D401B39AE2E6604188A4C6B7269670F8488D886AF0DCB6E7808A2737B`, includes `Prebuilt\JAWS-2026` and `Prebuilt\JAWS-2027` for extraction-only deployment).

User `ResultsViewer.jsb` (`80FBDA55...`) and `DEFAULT.jsb` (`40F115A3...`) are untouched; original `ResultsViewer.jkm` is backed up in `C:\Users\ckadl\AppData\Local\GmailForJAWS\Standalone\7404463d97bf4fed843d15ec733decbe`. All six standalone suite groups in `jaws-only/Test-Standalone.ps1` pass. Preserve existing local working-tree changes and untracked root `Test-Standalone.ps1`.

`TEST_MATRIX.csv` now has **207 cases**: **30 Pass** (`READ-01`..`READ-05`, `SEND-02` via opt-in Results Viewer Outcome B, `RV-01`..`RV-07`, plus 17 Phase 3 `KEY-*` workflows), **0 Fail**, and **177 Not tested**.

## Verified gates (JAWS 2027 enu, Dec 12, 2026)

- **SEND-02 (all 3 confirmation modes, Outcome B verified body-start fallback)**: Passed live on `AUD26 clean fixture` (`ALPHA FIRST / BRAVO MIDDLE / CHARLIE LAST`, from `BRAVO MIDDLE`) across Confirmation Disabled (`SEND02 RV37off2`), External Confirmation (`SEND02 RV37ext2`, full 3-level Escape back to exact Inbox row), and Built-in JAWS Confirmation (`SEND02 RV37built`, native JAWS `SysListView32` with `GmailConfirmSend.ps1` hidden, zero PowerShell, full 3-level Escape back to exact Inbox row). Confirmation restored to off; `GmailConfirmSend.ps1` restored.
- **SEND-03 empty-recipient regression**: Passed live after RV integration (`GfjCompose` -> empty To -> `GfjSend` -> Gmail `Error` dialog opened with zero `Message sent.` speech; cleanly discarded back to Inbox row).
- **Phase 3 live Gmail workflows & fixes**:
  - **Fixed `GfjInbox` (`Ctrl+Shift+I`) DevTools trap (`jaws-only/GmailActions.jss`)**: Previously forwarded `Control+Shift+I` to Chrome when `!GfjCanNavigate()` (such as in `Search mail`), opening Chrome DevTools and trapping focus in the DOM tree. Now guards `GfjInGmail()` / `!gbGfjSuspended` and never sends `Control+Shift+I` to Chrome in edit/dialog contexts; verified live + structural regression in `Test-Standalone.ps1`.
  - **Live-verified**: `GfjPlainDown/Up`, `GfjListHome/End`, `GfjListPageDown/Up`, `GfjToggleSelection`, `GfjExtendDown/Up`, `GfjSearch` + `GfjBack` return to exact Inbox row, `GfjHeaderOrFolders` + Cancel, `GfjThreadChooser` + Cancel, `GfjPriorThreadMessage`/`GfjNextThreadMessage`, `GfjAttachments`, `GfjRvReplyAll` (`Re:` `Message Body` on Message 1), and `GfjRvForward` (`Fwd:` `To recipients` on Message 1).
- **Identity, ownership & security**:
  - `GfjRvResolveVerifiedShell` rejects volatile `fsID:`-only keys (`resolve-rejected-volatile-fsid`) and ambiguous duplicate fingerprints (`matchCount != 1`).
  - `GfjRvDiagRunNegativeSuite`: **8/8 passed live**; `GfjRvDiagRunSecuritySuite`: **5/5 passed live**; `RV-02` in-viewer headers preserve `BRAVO MIDDLE` -> `CHARLIE LAST`; `RV-03` live `RICH29` + trimmed-content rejection.
- **Production dependency audit & portable deployment**:
  - Gmail + Results Viewer reader and Google Calendar (`GcalCore.jss`/`GcalActions.jss`, zero external calls) are 100% native JAWS script-only. Send confirmation (`GmailConfirmSend.ps1`) has a live-verified native JAWS `SysListView32` fallback. Workspace Launcher is an optional convenience utility.
  - `Manage-GmailStandalone.ps1 -IncludeResultsViewer` implements optional cooperative `myExtensions.jss` / `ResultsViewer.jkm` merge + exact receipt-tracked rollback (verified in `Test-Standalone.ps1`), while `PORTABLE_INSTALL.txt` documents the mandatory PowerShell-free manual backup/extraction/rollback path.

## Next work & items requiring physical / user verification

1. **Physical keyboard / Braille / JAWS 2026 checks (require user hardware/session)**:
   - Physical `Escape` on high-integrity JAWS chooser/draft dialogs (`Messages in this Gmail conversation`, `Close this Gmail draft?`) and 3-level Escape feel from Results Viewer -> Gmail message -> thread chooser -> Inbox row.
   - Physical Results Viewer table-cell navigation (`Ctrl+Alt+Arrows`) on `RICH29 fixture` and Braille display/cursor routing check.
   - Live JAWS 2026 runtime check (JAWS 2026 compilation and isolated install/rollback already pass) and Edge browser check.
2. **Remaining automated/live stabilization**:
   - Disposable message with real attachment (`GfjAttachments` open/download), live Google Calendar session check (non-mutating), remaining `KEY-*` matrix cases, and final version bump + portable/installer packaging when user approves release cut.
