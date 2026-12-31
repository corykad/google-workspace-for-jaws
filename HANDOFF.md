# Google Workspace for JAWS — Current Handoff (`dev` = `1.4.11-dev.6`, `main` = `v1.4.10`)

**Updated:** December 30, 2026 | **Branch:** `dev` | **Public `main`:** `4a9e87c` (`v1.4.10`, Latest on GitHub Releases) | **Latest Dev Snapshot:** `v1.4.11-dev.6` (GitHub Pre-release targeting `dev`)

## Standing Release / Push Preference (Always Offer Options!)

Whenever Cory is ready to push changes to `dev` or release, **always present these options clearly before publishing**:
1. **Commit & push to `dev` only** (source checkpoint, no GitHub release yet).
2. **Publish a `dev` Snapshot pre-release (`1.4.x-dev.N`)** via `jaws-only/installer/Publish-DevSnapshot.ps1` (runs `Test-Standalone.ps1`, builds `Setup.exe` + `Portable.zip`, publishes `--prerelease` targeting `dev` — Stable users stay untouched).
3. **Run the full pre-`main` Release Gate** (`Test-Standalone.ps1` + `Run-LiveSmokeTests.ps1` + `Check-BugReports.ps1`) and promote a clean **`v1.4.x`** Stable release to `main` (via `PublicMainWorktree2`, never merging `dev` directly into `main`).

## What's New Since `v1.4.4`

- **`v1.4.5` – `v1.4.7`:** Built & deployed Home Assistant Green add-on `local_gfj_bug_receiver` v1.1.2 (`https://gfj-bugs.tail863c50.ts.net/submit` via isolated Tailscale Funnel + Pushover alerts + Ingress-only viewer), self-contained `GfjBugReport.jss` inlined into all 4 domain apps, Zero-EXE Portable script-only auto-updater, deferred What's New guide, and automatic JAWS restart after updates.
- **`v1.4.8`:** Rapid back-to-back Delete guard, instant `Escape` discard on blank Compose (`GfjDraftIsEmpty`), and Spam/Trash permanent delete `"Delete forever and remember my choice"`.
- **`v1.4.9` – `v1.4.10` (Current Stable on `main`):**
  - **Stable (`main`) vs. Dev Snapshots (`dev`) Update Channel Switcher** in `GfjRvShared.jss` and `GmailHelp.jss` (`[Updater] Channel=stable|dev`).
  - **Full What's New dialog** in `GmailLearn.jss` + `15. What's New` in `Alt+Shift+F1` Help Center.
  - **`Ctrl+Alt+Shift+D` direct bug reporting** across all 4 apps (options 1–6 send immediately with pre-filled note; option 7 saves locally only) + safe **24 KB** `TextStream.Skip()` log tail.
- **`v1.4.11-dev.1` – `v1.4.11-dev.6` (Current `dev` Snapshot, installed locally in JAWS 2027):**
  - **Fixed silent Delete drop (`#8VHN`):** `GfjStartFastUiaDelete()` only guards `giGfjFocusVerifyTimer` when focus actually dropped off the row (`curSub != wt_row`).
  - **Zero-XML & event-driven Delete/Archive from inside a message:** `GfjConversationAction()` skips pre-delete `GetFSXMLDomDocUnrestricted()`, clears `giGfjOriginRowID = 0`, sets `giGfjBackAttempts = 0`, and `GfjCheckConversationHeading()` completes `gfjReturn` instantly inside `FocusChangedEvent` (`row-restored-instant`).
  - **Fixed double full-DOM freeze on thread focus/return (`#MEQL`, `att=29`):** `GfjRestoreReturnFocus()` skips `GetFSXMLDomDocUnrestricted()` when already focused on a thread message with no `compose=` query.
  - **Attachment UX fixes:** `Alt+Shift+A` opens received message attachments inside an open email (in addition to `Alt+Shift+H`), and pressing `Escape` to close an attachment preview automatically restores the native restricted Gmail message reader.
  - **QA & Triage Tools:** Added 4 new static regression guardrails + clean-profile `scompile.exe` working-directory fix in `jaws-only/Test-Standalone.ps1`, `jaws-only/Run-LiveSmokeTests.ps1` (automated non-destructive physical-key smoke runner + `flight-recorder.log` release gate), and `jaws-only/Check-BugReports.ps1` (1-command HA Green report triage).

## Next Recommended Steps

1. Let **`v1.4.11-dev.6`** soak on Cory's machines and Dev Snapshots testers.
2. Before promoting **`v1.4.11`** to `main`, run:
   - `.\jaws-only\Test-Standalone.ps1`
   - `.\jaws-only\Run-LiveSmokeTests.ps1` (and/or `-LogOnly -SinceMinutes 60`)
   - `.\jaws-only\Check-BugReports.ps1 -Limit 10`
3. Present the 3 release options above when Cory is ready to promote.
