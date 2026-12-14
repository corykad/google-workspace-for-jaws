# Current handoff

## Final Release Candidate 1.1.41 — Inline Send Fix & Production Completion (Dec 13, 2026)

**Google Workspace for JAWS 1.1.41 (Final Release Candidate)** resolves the inline-reply `Ctrl+Enter` sending defect reproduced from Codex's `GFJQA41K8Q` audit, adds `Alt+Shift+F1` Workspace Help inside the optional Results Viewer email reader (with automatic email restoration on `Escape`), modernizes `CODEX_HANDOFF.md`, passes all 7 offline regression groups across JAWS 2026 & 2027, and rebuilds synchronized `1.1.41` Setup and Portable packages. Strict script-only ordinary production deployment is preserved.

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (restart JAWS 2027 cleanly to load the updated inline-send + RV Help binaries):
  - `Gmail.jsb`: SHA256 `3141D81E471BA868B3B172200E1F9583DE5C824C7C570A38C17313FACA1F9082`
  - `calendar.google.com.jsb`: SHA256 `128ACE829E6D1CD6B64BC9E592575D4F4F40F280F8CE4A00F8054A97C4ECF857`
  - `myExtensions.jsb`: SHA256 `C6D2AE9EA587E221083B8FB06D2FE9C0C37A712D95FB4484019791623F9BBC6D`
- **Packaged `1.1.41` Final RC artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-1.1.41-Setup.exe`: `2,215,462` bytes, SHA256 `27E772D1FDD61C649FA94A09C7A8DA3334AEF47237B80EEBACF41A142F8584A3`
  - `GoogleWorkspaceForJAWS-1.1.41-Portable.zip`: `570,885` bytes, SHA256 `E5FA8927853C1C406FEA6469E2656D2188E91AC854445F43FE424E40F9BC0956`
- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases — 201 Pass, 47 Not tested, 1 superseded historical Fail (`SRCH-03`, replaced by `SRCH-21`)**. Preserve untracked root `Test-Standalone.ps1`.

### Inline Reply `Ctrl+Enter` Root Cause & Fix

- **Reproduced live on `GFJQA41K8Q`:** Opening message 1 (`8:45 PM`), pressing OS-level `Ctrl+R`, and checking `Ctrl+Shift+F12` inside `Message Body` (`:yd`) showed `subtype 6, virtual 1, forms 0, vpcOpt 1, restricted 1` — `GfjHandleInlineDraftFocus()` skipped devirtualization because `GfjInInlineDraft()` required an `h7` thread-message ancestor before checking `GfjInEditor()`. OS-level `Ctrl+Enter` was then intercepted by `Default.JKM`'s `Control+Enter=ControlEnter` (`GfjSendTraceDump` empty), whereas direct `GfjSend` delivered the reply cleanly, spoke **exactly one `"Message sent."`**, and restored the exact original message (`8:45 PM`, `"GFJQA41K8Q disposable reader body."`).
- **Fixed in `GmailStandalone.jss`, `GmailActions.jss`, `GmailStandalone.jkm`, `Test-Standalone.ps1`:**
  1. `GfjHandleInlineDraftFocus()` now checks `(!GfjInEditor() && !GfjInInlineDraft())` so inline reply editors immediately devirtualize (`virtual 0, restricted 0`) even outside `h7` containers.
  2. Added `Script ControlEnter ()` delegating to `GfjSend()` in Gmail, and added `Control+Enter=GfjSend` to `[Desktop Keys]` in `GmailStandalone.jkm` (all 4 keymap sections now bind `Control+Enter=GfjSend`).
  3. Added `Alt+Shift+F1=GfjRvHelp` in `ResultsViewer.jkm` + `Script GfjRvHelp ()` in `GfjRvShared.jss` so optional Results Viewer email reader users have Workspace-specific semantic HTML help that restores the open email on `Escape`.

### Remaining Physical Verification Before Public Release

1. **Restart JAWS 2027 cleanly** and verify physical `Ctrl+R` -> type reply -> physical **`Ctrl+Enter`** on `GFJQA41K8Q` delivers immediately with `"Message sent."` and restores the original message.
2. Spot-check `Alt+Shift+F1` Workspace Help inside the optional Results Viewer email reader + `Escape` restoring the email, plus `Insert+F6` Headings List & `Say All` inside `Insert+H`/`Insert+F1`.
3. Capture physical JAWS speech right after committing a file in `Alt+Shift+A` native file picker.
4. Remaining secondary/hardware checks: Laptop keyboard layout spot check, live JAWS 2026 runtime, authenticated Gmail/Calendar in Edge, Braille reading/routing, `SRCH-11` isolated network-failure simulation, and final public-release approval.
