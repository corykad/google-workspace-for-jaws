# Status

**Google Workspace for JAWS 1.1.41 (Final Release Candidate)** is complete, live-verified on JAWS 2027 `enu` + Chrome across core Gmail, Search, Sending (`SEND-01`–`SEND-10`), Outlook-style Calendar, Workspace Launcher, and Semantic HTML5 Help (`HELP-01`–`HELP-09` ALL PASS), offline-verified across JAWS 2026 & 2027 (`jaws-only/Test-Standalone.ps1` **7/7 groups PASS**, 88 commands verified in `docs/commands.json`), installed into JAWS 2027 `enu`, and packaged as both `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.41-Setup.exe` and `jaws-only/dist/GoogleWorkspaceForJAWS-1.1.41-Portable.zip`. Strict script-only ordinary production deployment is preserved.

- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases — 202 Pass, 1 historical Fail (`SRCH-03`, superseded by `SRCH-21` Pass), 46 Not tested.**
- See [HANDOFF.md](HANDOFF.md) and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) for final verified SHA256 checksums and the short remaining physical-hardware checklist.
