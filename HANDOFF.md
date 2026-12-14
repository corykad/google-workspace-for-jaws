# Current handoff

## Final Release Candidate 1.1.41 — Laptop & Calendar Acceptance Sprint Complete (Dec 13, 2026)

**Google Workspace for JAWS 1.1.41 (Final Release Candidate)** has completed **220 / 249** acceptance tests (**+19 new live passes** under JAWS 2027's active `KeyboardType=Laptop` configuration: 100% of Calendar Laptop, Virtual, and Common Keys + Calendar Create/Save/Delete/Undo UAT + `HELP-04`/`HELP-05` + 6 Gmail Laptop Keys), resolved the inline-reply `Ctrl+Enter` sending defect, resolved the `"Label-as"` vs `"Label as"` hyphen match bug in `GfjBack()`, added `Alt+Shift+F1` Workspace Help inside the optional Results Viewer email reader, passed all 7 offline regression groups across JAWS 2026 & 2027, and rebuilt final `1.1.41` Setup and Portable packages.

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (includes inline-reply `Ctrl+Enter`, optional RV Help, and `"Label-as"` Escape fix; restart JAWS 2027 cleanly — `PID 30276` became unresponsive on `Escape` from `Label-as menu open`):
  - `Gmail.jsb`: SHA256 `23C2E4B9AB8F31397BF19B61896AF17CC3D710F56EF4D7D8B3EA6D91C149AB4C`
  - `calendar.google.com.jsb`: SHA256 `128ACE829E6D1CD6B64BC9E592575D4F4F40F280F8CE4A00F8054A97C4ECF857`
  - `myExtensions.jsb`: SHA256 `C6D2AE9EA587E221083B8FB06D2FE9C0C37A712D95FB4484019791623F9BBC6D`
- **Packaged `1.1.41` Final RC artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-1.1.41-Setup.exe`: `2,215,490` bytes, SHA256 `F146F17BD4B4D216BF08D392390C5F763EF9C3CE105C08EE19AE49D8E14719B0`
  - `GoogleWorkspaceForJAWS-1.1.41-Portable.zip`: `570,923` bytes, SHA256 `F24F1811913775AA9F6602BA0E19A877AF069DEA3D3609F7E1B15C8D3E17399A`
- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases — 220 Pass, 1 superseded historical Fail (`SRCH-03`, replaced by `SRCH-21`), 28 Not tested** (13 remaining Gmail Laptop Keys, 7 Gmail Virtual Keys, 4 Gmail Common Keys, `HELP-01`/`02`/`09` `Insert+F6` item enumeration + `Say All` speech capture, `SRCH-11` network-failure simulation). Preserve untracked root `Test-Standalone.ps1`.

### Remaining Physical/Post-Restart Items

1. **Restart JAWS 2027 cleanly** (needed to recover wedged elevated `PID 30276` and load the `"Label-as"` fix) — once restarted, the remaining 24 Gmail Laptop/Virtual/Common keys can be run automatically in ~2 minutes if desired.
2. Hardware/environment items requiring your direct participation: physical Braille display reading & cursor routing, live JAWS 2026 Gmail runtime, authenticated Gmail/Calendar in Microsoft Edge, and final public-release approval.
