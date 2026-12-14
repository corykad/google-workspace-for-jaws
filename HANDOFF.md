# Current handoff

## Release Candidate 1.1.41 — Independent Sign-off In Progress (Dec 13, 2026)

**Google Workspace for JAWS 1.1.41** is the current packaged release candidate. On top of checkpoint `e3044ff`, independent QA reproduced all seven offline groups for JAWS 2026/2027 and verified the final Gmail diagnostic on JAWS 2027 English with Chrome after a clean restart. Historical workflow evidence remains in `TEST_MATRIX.csv`. The public release gate remains open.

### Build Identity & Verified SHA256 Checksums

- **Installed JAWS 2027 `enu` binaries** (equal to the corresponding Portable entries; Ask Gmail help independently verified after restart):
  - `Gmail.jsb`: SHA256 `FEFDBEC292E92A27E01B48A1D561BE3AFAB914ACB94AEA7D1F79128AB0CB1C31`
  - `calendar.google.com.jsb`: SHA256 `128ACE829E6D1CD6B64BC9E592575D4F4F40F280F8CE4A00F8054A97C4ECF857`
  - `myExtensions.jsb`: SHA256 `9228F26961C3DCEA83EFA34289E646317A8CC0E6313D6142E94398AC10F89A16`
- **Packaged `1.1.41` Final RC artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-1.1.41-Setup.exe`: `2,215,229` bytes, SHA256 `31A1203A6418CEE162868E5BE33133C40649F9622F34E4A5054F579780ECA4C2`
  - `GoogleWorkspaceForJAWS-1.1.41-Portable.zip`: `567,534` bytes, SHA256 `1E404098FFC6CD5328EA9117CD5ADC9CADC04546781BAA5AC016413D27E4FFDD` (includes `GmailHelp.jss`, `calendar/GcalHelp.jss`, `docs/USER_GUIDE.html`, `docs/QUICK_START.txt`, `docs/commands.json`, and `Prebuilt/JAWS-2026` + `Prebuilt/JAWS-2027`)
- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases, 201 Pass, 47 Not tested, and one superseded historical Fail (`SRCH-03`, replaced by `SRCH-21`)**. This follow-up passed two Virtual message-navigation keys and stock Help passthrough. Preserve untracked root `Test-Standalone.ps1`.

### Independent verification

- Ctrl+E reached Ask Gmail. Actual Insert+F1 opened Gmail Search Field Help. JAWS-dispatched heading navigation announced an h1 and opened Heading List; the bridge did not enumerate its items or capture Say All speech. JAWS-dispatched UpALevel restored the same Ask Gmail field. Insert+F1 from the disposable draft body opened Message Body Help, returned to that field, and SaySelectedText confirmed the unsaved marker. The marker was removed and the test draft closed.
- Actual Alt+Shift+A opened the native Open dialog and focused File name. Escape returned to the disposable draft body, and invoking the command again reopened the picker. Actual Ctrl+P on the Inbox row opened the print preview; Escape restored row `:uo`. No file was attached or downloaded and nothing was printed.
- Seven offline groups passed, including exact upgrade/rollback and 53 Gmail plus 35 Calendar command checks. The Portable contains the prebuilt JAWS 2026 and 2027 profiles, all three docs and zero executable files. The guide has 13 resolving internal links, semantic headings and no JavaScript.
- Extraction-only trial copied six core Portable entries into the JAWS 2026 English profile without overwriting any file. JAWS 2026 started, but the bridge returned only Chrome's top-level window and captured no Gmail version speech. All six test files were rolled back and all 178 pre-existing script hashes matched. After the user restored JAWS 2027, an OS-level Ctrl+Shift+F12 on the Gmail page again spoke `Gmail standalone 1.1.41 diagnostic`. The follow-up made no JAWS version or layout changes.
- Follow-up attachment test on JAWS 2027/Chrome: OS-level Alt+Shift+A opened the native picker, JAWS spoke the exact synthetic filename, and Enter added it. Gmail exposed the named attachment and the added status. Activating the draft attachment produced a second local file with matching SHA256, and Notepad opened the downloaded copy. The Gmail Remove attachment control removed it and put focus in Message Body. Only the test draft was discarded. JAWS speech during the focus transition immediately after file selection was not captured. The prior Escape path verified picker cancellation and return to Message Body.
- The 43 pending shortcut rows match the relevant shipped Common, Laptop, and Virtual maps. This is source inspection. Edge with JAWS 2027 opened the local manual, spoke its heading list and began Say All. Authenticated Workspace pages in Edge remain unverified.

- The live Calendar diagnostic confirmed 1.1.41. Physical Insert+H and Insert+F1 opened the editor reference and Title Field help. JAWS script dismissal restored the exact Title and spoke the unsaved marker. Physical Escape from the editor opened the modified-event prompt and the test appointment was discarded. On non-Workspace Chrome Help, physical Insert+H and Insert+F1 exposed stock JAWS guidance and Escape returned to the same field.
- The `GFJQA41K8Q` self-message was delivered with physical Ctrl+Enter. The Native Reader spoke its first line. Physical Ctrl+R opened the same-account reply. The physical send chord left the inline reply open, and direct JAWS `GfjSend` dispatch delivered it. Gmail reported both sends. No JAWS positive send speech was captured. The resulting thread verified Alt+Down and Alt+Up in a restricted Virtual PC Cursor session.

### Remaining gates

1. Complete the remaining integrated Help contexts, physical H/Shift+H and Escape, Insert+F6 list items, Say All, double-press and Help over the optional email reader. Use the verified `GFJQA41K8Q` self-thread. Its Results Viewer reopened the original body after stock Help. Workspace-specific Help was not observed from that viewer.
2. Capture JAWS speech directly at the native attachment-picker commit focus transition. Finish delayed/failed-search testing in an isolated tab. The Chrome DevTools connector had no active endpoint. No network condition was applied globally.
3. Complete independent Laptop and Virtual cases, live JAWS 2026 and Edge, physical Braille reading and routing, and final public-release approval. Keep compilation and actual runtime evidence separate.
