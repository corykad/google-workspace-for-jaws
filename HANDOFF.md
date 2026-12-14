# Current handoff

## Version 1.2.0 — First Public Release Candidate with Interactive Learning Center (Dec 14, 2026)

**Google Workspace for JAWS 1.2.0** completes the final authorized Version 1 feature — the **Interactive First-Run Onboarding & 10-Lesson Learning Center (`Alt+Shift+F2`)** with **Safe Simulated Practice Mode** and strict ownership isolation — alongside the full Outlook-inspired Gmail & Calendar suite, Semantic HTML5 Help Center (`Alt+Shift+F1`, `JAWSKey+H`, `JAWSKey+F1`), offline HTML5 User Manual (`docs/USER_GUIDE.html`), Version 2 Google Contacts roadmap (`ROADMAP_V2_CONTACTS.md`), and synchronized `1.2.0` Setup & Portable release packages.

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (restart JAWS 2027 cleanly to load — `PID 30276` became unresponsive after hot binary overwrite while Gmail was open):
  - `Gmail.jsb`: SHA256 `31383C077D6336A0551E666214942653AAA5A74972F4F0089B750C82A2C72110`
  - `calendar.google.com.jsb`: SHA256 `EEF758092042D35CC56AD17961F37F3ECACD165A9577B11C886FEDE75081E760`
  - `myExtensions.jsb`: SHA256 `C6D2AE9EA587E221083B8FB06D2FE9C0C37A712D95FB4484019791623F9BBC6D`
- **Packaged `1.2.0` Release Artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-1.2.0-Setup.exe`: `2,223,621` bytes, SHA256 `8E8A7DAE7410BA9BE2ED6993C1923202BF9BA0764F820A35F3C02340B9590FA3`
  - `GoogleWorkspaceForJAWS-1.2.0-Portable.zip`: `633,399` bytes, SHA256 `4D6587853321B0D804AF83AFAF62116262EDB90AC06140D8C3EBC0C46F6B150F`
- **Offline Regression Suite (`jaws-only/Test-Standalone.ps1`):** **8 / 8 groups PASS** across JAWS 2026 & JAWS 2027 (54 Gmail + 36 Calendar = 90 commands verified in `docs/commands.json`, Learning Center & Safe Practice isolation guards on all mutating scripts, 0 unresolved JSL calls, 0 dangling prototypes, minimal native install without `myExtensions`, clean install/upgrade/rollback).
- **Test Matrix (`TEST_MATRIX.csv`):** **257 cataloged cases — 225 Pass, 1 superseded historical Fail (`SRCH-03`, replaced by `SRCH-21` Pass), 31 Not tested** (`LEARN-01`–`LEARN-05` live-verified PASS on `1.2.0`; `LEARN-06`–`LEARN-08` + 24 Gmail Laptop/Virtual/Common keys + `HELP-01`/`02`/`09` + `SRCH-11` awaiting clean JAWS 2027 restart / physical hardware).
- **Version 2 Roadmap & Branch:** `ROADMAP_V2_CONTACTS.md` created; `v2-google-contacts` branch created from the `1.2.0` release commit (zero Google Contacts code in Version 1). Untracked root `Test-Standalone.ps1` preserved.

### Remaining Post-Restart / Physical Verification

1. **Restart JAWS 2027 cleanly** to recover `PID 30276` and load the final `1.2.0` binaries (`originFocus`/`originBrowser` fix).
2. Run a quick 2-minute physical verification in Gmail & Calendar (`Alt+Shift+F2` Lesson 1 & Lesson 7, `JAWSKey+F1` hint during practice, `Alt+Shift+F1` Help Center, and any desired Gmail Laptop keys) + hardware checks (physical Braille display routing, live JAWS 2026 runtime, authenticated Microsoft Edge) before public publication.
