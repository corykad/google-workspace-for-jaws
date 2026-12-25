> December 22 hardening remains in progress. See HANDOFF.md and BUG_TRACKER.md for the current candidate, live results, search-return comparison and open send-focus issue. No release approval.

# Google Workspace for JAWS 2.0.0 acceptance

Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. **Workspace (`TEST_MATRIX.csv`) has 256 Pass, 2 Not tested, and 1 historical Fail (`SRCH-03`) out of 259 cases (98.8% Pass).** **Contacts (`CONTACTS_TEST_MATRIX.csv`) has 21 Pass, 4 Not tested, and 0 Fail out of 25 cases (84.0% Pass).**

Newest 2.0.0 binaries (`Gmail.jsb` `5DC0131C`, `calendar.google.com.jsb` `0422B987`, `contacts.google.com.jsb` `A6D18A1A`) are installed and running in JAWS 2027 `enu` per user approval. Physical Braille is deferred by user request. Full 9-group `jaws-only/Test-Standalone.ps1` (including interactive Launcher Win32 ListBox keyboard checks) passed with exit code `0`.

Final private candidate packages in `jaws-only/dist/`:
- `GoogleWorkspaceForJAWS-2.0.0-Setup.exe`: `2,251,160 B`, SHA256 `5EECBEA8DCEF0469B8327FEED72D99462462854F600ECCCFF84E2EAB0C4AD088`
- `GoogleWorkspaceForJAWS-2.0.0-Portable.zip`: `817,801 B`, SHA256 `56A17936F358ECD6C9AAA814E11ADEE16FD314ED499076011D2B9411C5985F47` (62 entries: 14 `Prebuilt/JAWS-2026`, 14 `Prebuilt/JAWS-2027`, 0 `.ini`/`.log`)

See [HANDOFF.md](HANDOFF.md) for remaining open items (`KEY-033`/`069`, `CONT-03`/`11`/`16`/`24`) and [TEST_RESULTS.md](TEST_RESULTS.md) for full verification logs and rollback details.
