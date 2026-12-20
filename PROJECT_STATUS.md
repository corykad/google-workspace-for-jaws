# Google Workspace for JAWS 2.0.0 acceptance

Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. **Workspace (`TEST_MATRIX.csv`) has 256 Pass, 2 Not tested, and 1 historical Fail (`SRCH-03`) out of 259 cases (98.8% Pass).** **Contacts (`CONTACTS_TEST_MATRIX.csv`) has 21 Pass, 4 Not tested, and 0 Fail out of 25 cases (84.0% Pass).**

Newest 2.0.0 binaries (`Gmail.jsb` `5DC0131C`, `calendar.google.com.jsb` `0422B987`, `contacts.google.com.jsb` `A6D18A1A`) are installed and running in JAWS 2027 `enu` per user approval. Physical Braille is deferred by user request. Full 9-group `jaws-only/Test-Standalone.ps1` (including interactive Launcher Win32 ListBox keyboard checks) passed with exit code `0`.

Final private candidate packages in `jaws-only/dist/`:
- `GoogleWorkspaceForJAWS-2.0.0-Setup.exe`: `2,250,732 B`, SHA256 `54C3BC3278BBDE332A7BD4C5ADA7833F05A5175A28AF83C67AC54464CA82AA56`
- `GoogleWorkspaceForJAWS-2.0.0-Portable.zip`: `817,801 B`, SHA256 `B74D9E2815DAA804736504DCA024551C63B8E7F8D0E2FAE6DE702E8C692A7347`

See [HANDOFF.md](HANDOFF.md) for remaining open items (`KEY-033`/`069`, `CONT-03`/`11`/`16`/`24`) and [TEST_RESULTS.md](TEST_RESULTS.md) for full verification logs and rollback details.
