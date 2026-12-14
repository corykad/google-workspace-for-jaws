# Current handoff

## Version 2.0.0 (`v2-google-contacts`) — Outlook-Inspired Google Contacts Implemented & Packaged (Dec 14, 2026)

**Version 1 Protection:** `master` remains cleanly frozen at Version `1.2.0` (`e859808`), and both `GoogleWorkspaceForJAWS-1.2.0-Setup.exe` and `GoogleWorkspaceForJAWS-1.2.0-Portable.zip` remain untouched in `jaws-only/dist/`.

**Version 2.0.0 (`v2-google-contacts` branch)** adds **Google Contacts for JAWS (`contacts.google.com.jsb`)** as the third major Outlook-inspired component alongside Gmail and Google Calendar, built strictly with pure native JAWS scripts (`jaws-only/contacts/GconCore.jss`, `GconActions.jss`, `GconHelp.jss`, `GconLearn.jss`, `contacts.google.com.jkm`) following a live UIA accessibility audit of authenticated `contacts.google.com` and `contacts.google.com/new`.

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries (restart JAWS 2027 cleanly to load — `PID 30276` needs restart):**
  - `Gmail.jsb`: SHA256 `3C1DF6E9D19D29B50B8F53D947E25225E29BD70D9E393FE73AE4A1ED3C15EDB9`
  - `calendar.google.com.jsb`: SHA256 `8022BC910080972C701BE1A78F2FF0EC0E8DB03B11EBFEFD39CD1D069AED893A`
  - `contacts.google.com.jsb`: SHA256 `81CEE0F146F3BDA3266DAC8EEE36C166A2FD85DF58ECD6359E083A4EAF784A10`
  - `myExtensions.jsb`: SHA256 `C6D2AE9EA587E221083B8FB06D2FE9C0C37A712D95FB4484019791623F9BBC6D`
- **Packaged `2.0.0` Release Artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-2.0.0-Setup.exe`: `2,237,273` bytes, SHA256 `16DB43F64D0E04105EDBEC6C6ECA8C23BD0054AB66FC8BF041A692212E4739DF`
  - `GoogleWorkspaceForJAWS-2.0.0-Portable.zip`: `742,103` bytes, SHA256 `6B1238B3E42B462FB6AF5306F1ACF390697637DAB3A87D21A3B62636AF9EBADD`
- **Offline Regression Suite (`jaws-only/Test-Standalone.ps1`):** **9 / 9 groups PASS** across JAWS 2026 & JAWS 2027 (54 Gmail + 36 Calendar + 29 Contacts = **119 commands verified** in `docs/commands.json`, Group 9 Google Contacts structural/Help/Safe Practice isolation checks, 0 unresolved JSL calls, 0 dangling prototypes, clean install/upgrade/rollback).
- **Test Matrices:**
  - `TEST_MATRIX.csv` (Gmail/Calendar/Help/Learning): **257 cases — 225 Pass, 1 superseded historical Fail (`SRCH-03`), 31 Not tested**.
  - `CONTACTS_TEST_MATRIX.csv` (Google Contacts): **24 cases — 3 Pass (offline isolation, JAWS 2026/2027 compile/rollback/call-graph, 2.0.0 packaging), 21 Not tested** (awaiting clean JAWS 2027 restart to execute live OS-level acceptance on disposable contacts).

### Immediate Next Steps After JAWS 2027 Restart

1. Restart JAWS 2027 cleanly to load `2.0.0` (`Gmail.jsb`, `calendar.google.com.jsb`, `contacts.google.com.jsb`).
2. Run live Google Contacts acceptance (`CONT-01` through `CONT-21`) on `contacts.google.com` using disposable fictional contacts only, plus post-restart verification of `LEARN-06`–`LEARN-08` and Gmail/Calendar regression smoke checks.
