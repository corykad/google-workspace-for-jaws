# Release checklist
- [x] Current source, installer, shortcut references, runtime diagnostics and package hashes agree (1.1.38 RC, verified by `Test-Standalone.ps1`).
- [ ] Gmail, Calendar and launcher workflow matrix complete, including focus, cursor, Forms Mode and next commands (137/219 Pass, 0 Fail; 82 remaining — mainly Laptop/Virtual/Desktop key-layout duplicates and physical-hardware checks).
- [x] SEND-02/SEND-03/SEND-09 and Calendar Outlook editor/save/escape/details workflows verified on JAWS 2027 enu (Improved Native Gmail Reader default + optional Results Viewer fallback; no false success announcements).
- [x] Offline regression, static JSL call-graph, and synthetic JAWS 2027 vendor-merge checks passing (`jaws-only/Test-Standalone.ps1` 6/6 groups PASS).
- [ ] Supported environments and layouts verified, with limitations published (Chrome + JAWS 2027 live verified; JAWS 2026 compiles/installs/rolls back cleanly; live JAWS 2026, Edge, Braille display, and physical keyboard feel awaiting user hardware verification).
- [x] Setup (`GoogleWorkspaceForJAWS-1.1.38-Setup.exe`) and portable (`GoogleWorkspaceForJAWS-1.1.38-Portable.zip`) packages built and verified with clean-profile install, upgrade, rollback, and privacy checks (strict script-only deployment; zero readable email prose in INI).
- [ ] Real daily usage and external beta evidence reviewed (user final release decision).
- [x] Live SEND-02 gate passed across all 3 confirmation modes (disabled, external, built-in JAWS) on Improved Native Reader (Outcome B body-start recovery) and Results Viewer fallback.
