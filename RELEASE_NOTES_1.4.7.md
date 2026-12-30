# Google Workspace for JAWS 1.4.7 — Release Notes

**Release Date:** December 30, 2026

## What's Fixed in 1.4.7

- **Fixed Bug Report Upload Silently Aborting Before Sending:** Replaced the non-existent `uia.ControlViewWalker` / `walker.GetParentElement()` calls in `GfjBugCollectDomSkeleton()` (which caused JAWS to abort `GfjSendBugReportDialog()` before opening the note prompt or sending the HTTP POST) with JAWS's native `FSUIAGetFocusedElement()` + `FSUIAGetParentOfElement()` calls, and removed `http.SetTimeouts()` in favor of the proven `WinHttp` `Open`/`SetRequestHeader`/`Send` sequence.

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.7-Setup.exe` (`2,369,096` bytes): `00ECAD50DF47F15508724660A33D7A74D9C15F28BD91226CB22C5CC8D1DA5BFC`
- `GoogleWorkspaceForJAWS-1.4.7-Portable.zip` (`883,761` bytes): `EC3CB48DB73CBEBFBABE2527D99121BED3372640713688A02CB1091365DBD2D6`
