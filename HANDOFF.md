# Current handoff

## Final Release Candidate 1.1.41 — Semantic HTML Help Center & Production Acceptance (Dec 13, 2026)

**Google Workspace for JAWS 1.1.41 (Final Release Candidate)** upgrades `JAWSKey+H`, `JAWSKey+F1`, and the 12-chapter interactive **Help Center** (`Alt+Shift+F1` or double-press `JAWSKey+H`/`JAWSKey+F1`) in both Gmail and Google Calendar to **genuine semantic HTML5 documents** rendered via JAWS's built-in Results Viewer HTML APIs (`UserBufferAddTextResultsViewer`, `UpdateResultsViewerTitle`, `UserBufferActivate`). This provides real `<h1>`/`<h2>` headings (`H`, `Shift+H`, `JAWSKey+F6` Headings List), internal `<nav>` TOC anchor links, `Ctrl+F` find, `Say All`, Braille support, and native `Escape` return — working on **minimal native script-only installations with zero `myExtensions.jss` or `ResultsViewer.jkm` required**.

### Build Identity & Verified SHA256 Checksums

- **Git Checkpoint:** Pending commit right after this handoff update (preserve untracked root `Test-Standalone.ps1`).
- **Installed JAWS 2027 `enu` binaries** (clean JAWS 2027 restart required — do **not** use COM `ReloadAllConfigs` which wedges `jfw.exe`):
  - `Gmail.jsb`: SHA256 `4E4193C9DC121D9BD111D7D97191C9B921324FC60544A34699F379B130AEC152`
  - `calendar.google.com.jsb`: SHA256 `128ACE829E6D1CD6B64BC9E592575D4F4F40F280F8CE4A00F8054A97C4ECF857`
  - `myExtensions.jsb`: SHA256 `7CB85495BB9A0595D4C531DF8E7BC15293982DFEF86792D4FA4BB03B8D5C7170`
- **Packaged `1.1.41` Final RC artifacts (`jaws-only/dist/`):**
  - `GoogleWorkspaceForJAWS-1.1.41-Setup.exe`: `2,215,170` bytes, SHA256 `504487EBF05FE4CEC4BBACDD297E61EB5DE8B2360D6BEFC1B19A362F5DCEB57A`
  - `GoogleWorkspaceForJAWS-1.1.41-Portable.zip`: `566,897` bytes, SHA256 `7FBF6B77721FDD434BA434A801A81E9F05237FD61378573AA5CC7B55AD1ECB2F` (includes `GmailHelp.jss`, `calendar/GcalHelp.jss`, `docs/USER_GUIDE.html`, `docs/QUICK_START.txt`, `docs/commands.json`, and `Prebuilt/JAWS-2026` + `Prebuilt/JAWS-2027`)
- **Offline Regression Suite (`jaws-only/Test-Standalone.ps1`):** **7 / 7 groups PASS** across JAWS 2026 & 2027 (including 53 Gmail + 35 Calendar = 88 commands verified in `docs/commands.json`, zero UTF-8 em-dashes in `.jss`, minimal native install without `myExtensions`, and 0 unresolved JSL calls against JAWS 2026 baseline).
- **Test Matrix (`TEST_MATRIX.csv`):** **249 cases — 191 Pass, 1 historical Fail (`SRCH-03`, superseded by `SRCH-21` Pass), 57 Not tested.**

### Physical Verification Required After Clean JAWS 2027 Restart

1. Restart JAWS 2027 cleanly and verify `JAWSKey+Q` / `Ctrl+Shift+F12` announces `Gmail standalone 1.1.41` and `Google Calendar standalone 1.1.41`.
2. Verify **Semantic HTML Help (`HELP-01`–`HELP-06`, `HELP-09`)** in Gmail (Inbox, Search field `Ctrl+E`, Compose `Ctrl+N`, Native Reader) and Google Calendar (Grid, `Ctrl+N` Event Editor Title & Start Date):
   - Press `JAWSKey+H` and `JAWSKey+F1`: verify clean ASCII `-` (zero `â€”`), `H` / `Shift+H` heading navigation, `JAWSKey+F6` Headings List, internal Table of Contents `<a href="#...">` links, `Say All`, and `Escape` returning cleanly to your exact message row / draft / Calendar field.
   - Press `Alt+Shift+F1` (and double-press `JAWSKey+H` / `JAWSKey+F1`): verify the 12-chapter Help Center opens cleanly with semantic HTML chapters.
3. Verify offline [USER_GUIDE.html](file:///h:/My%20Drive/gmail%20scripts/jaws-only/docs/USER_GUIDE.html), physical `Alt+Shift+A` file picker & attachment download, Braille display, Laptop layout, live JAWS 2026 runtime, and Microsoft Edge before final public-release approval.
