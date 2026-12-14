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
- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases — 198 Pass, 1 superseded historical Fail (`SRCH-03`, replaced by `SRCH-21`), 50 Not tested**. QA added the Common print and attachment-picker passes and returned six Help cases with incomplete scope to Not tested. Preserve untracked root `Test-Standalone.ps1`.

### Independent verification

- Ctrl+E reached Ask Gmail. Actual Insert+F1 opened Gmail Search Field Help. JAWS-dispatched heading navigation announced an h1 and opened Heading List; the bridge did not enumerate its items or capture Say All speech. JAWS-dispatched UpALevel restored the same Ask Gmail field. Insert+F1 from the disposable draft body opened Message Body Help, returned to that field, and SaySelectedText confirmed the unsaved marker. The marker was removed and the test draft closed.
- Actual Alt+Shift+A opened the native Open dialog and focused File name. Escape returned to the disposable draft body, and invoking the command again reopened the picker. Actual Ctrl+P on the Inbox row opened the print preview; Escape restored row `:uo`. No file was attached or downloaded and nothing was printed.
- Seven offline groups passed, including exact upgrade/rollback and 53 Gmail plus 35 Calendar command checks. The Portable contains the prebuilt JAWS 2026 and 2027 profiles, all three docs and zero executable files. The guide has 13 resolving internal links, semantic headings and no JavaScript.
- Extraction-only trial copied six core Portable entries into the JAWS 2026 English profile without overwriting any file. JAWS 2026 started, but the bridge returned only Chrome's top-level window and captured no Gmail version speech. All six test files were rolled back and all 178 pre-existing script hashes matched. Normal shutdown and the 2027 launch did not restore the original runtime; the user has been asked to close 2026 and reopen 2027.

### Remaining gates

1. Complete the remaining help contexts, physical H/Shift+H, Insert+F6 list items, Say All, double-press, Calendar unsaved fields and optional Results Viewer email restoration. The active signed-in account lacked the prior approved RICH29 fixture; use a verified disposable corpus.
2. Finish attachment selection, download and opening with focus restoration. Finish delayed/failed-search testing in an isolated tab. The Chrome DevTools connector had no active endpoint, so no network condition was applied globally.
3. Complete independent Laptop and Virtual cases, live JAWS 2026 and Edge, physical Braille reading and routing, and final public-release approval. Keep compilation and actual runtime evidence separate.
