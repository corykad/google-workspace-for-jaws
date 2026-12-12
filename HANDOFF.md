# Current handoff

## Checkpoint

Phase 2, feature freeze. JAWS 2027 enu in Chrome loaded diagnostic 1.1.37. It adds opt-in ownership and verified plain-fixture probes. The read-only bridge remains diagnostic. Reader behavior remains the production baseline. All six standalone suite groups passed. The installed hash is in TEST_RESULTS.md. Preserve the overlapping standalone working-tree changes and untracked root Test-Standalone.ps1. The private recovery patch is jaws-only/logs/reader-137-working-tree.patch. Prior evidence is in TEST_RESULTS.md and HANDOFF_HISTORY.md.

The matrix has 200 cases, five passing, one failing and 194 awaiting verification. SEND-02 is the failing case. None of the send captures qualifies for a full pass. SEND-03's positive-status gate and the late duplicate-announcement suppression remain in place. Verification for several warnings, stale notifications during a later active send and concurrent drafts remains open.

## Reader architecture

The 1.1.26–1.1.27 arrow recovery can restore a lost restriction when the reader still matches its saved body line. It cannot cover native commands that run before the arrow. Installed JAWS describes its restriction callback as focus-driven. The documented DocumentUpdated event can occur after a keyboard refresh, but the direct Refresh() lost scope without either callback. Restricted XML exposed the same Gmail document footprint for body, shell and unrestricted states. The setter returns void. The submitted ID and status flag alone do not verify the effective boundary.

Outlook Modern uses a semantic message document and its IA2 identity. The Gmail standalone reader targets a body descendant in a shared page. The browser control in tests/reader-modal-control.html used a native HTML modal. It kept native JAWS reading, headings, paragraph navigation and link enumeration scoped after refresh. It did not establish hardware Escape behavior or production Gmail integration. The next pilot must remain extension-free. See READER_ARCHITECTURE_EVALUATION.md for the native Results Viewer and MIME acquisition candidates. Preserve exact positioning when a stable anchor resolves. Prefer verified body start when exact positioning cannot be established. Use the same message identity and normal commands as acceptance in both outcomes.

## Current release gates

SEND-02 remains open. The 1.1.27 external send delivered once but the reader exposed unrelated content while reporting restriction on. Physical chooser Escape still needs separate verification because the standalone input harness cannot deliver keys to the higher-integrity JAWS dialog. Confirmation was restored to off. Preserve the older READ24SAVE draft and existing disposable messages. See TEST_RESULTS.md for historical captures.

## Extension-free feasibility

The JAWS Results Viewer displayed semantic HTML, including native heading, paragraph, list, table discovery, image alt, Links List, local-link activation, Say All and selection. Two cell-movement attempts reported Not in table. COM dismissal returned to Gmail. Hardware Escape and Braille remain unverified.

The delivered rich self-message returned CF_HTML with rich structure and the exact reference URL via a verified UIA selection. Its fixture endpoints omitted an extra leading line present in the downloaded MIME. The verified per-message EML supplied full HTML and a CID image. A sanitized in-memory Chrome tab rendered the downloaded fixture through refresh with no extension. Closing the tab returned to Gmail. The temporary EML was removed. The source decoder is fixture-scoped and is unsuitable for arbitrary mail. Details, tradeoffs and security gates are in READER_ARCHITECTURE_EVALUATION.md.
## Native viewer integration gate

The 1.1.33 trusted link crossed into Gmail and used the existing reader-ready transition. The 1.1.36 metadata route also read the original date and rejected replay after consumption. It accepted a simulated stale callback after ordinary dismissal. The 1.1.37 active-marker check rejected that stale callback and the valid handoff. The focus scheduler did not pass an embedded token argument. The next route must authenticate the trusted action before focus leaves the viewer. No Reply command is authorized. Ordinary UserBufferDeactivate left the Results Viewer foreground unchanged, and complete dismissal did not support reactivation without rebuilding.

The clipboard self-test checks CF_HTML UTF-8 byte boundaries and rejects disagreement with independently known plain body text. The follow-up raw UIA body range captured the previously omitted leading line and rich markup. The first message in a five-message thread passed exact body and clipboard validation without neighboring reply tokens. Normal reading must avoid downloads. Use the existing reader if clipboard completeness cannot be verified. A development-only rich verifier now checks independent text, structure and exact destinations. The live plain fixture passed. A rich fixture was rejected because the clipboard changed its local link to an absolute URL. Safe normalization requires independently verified local intent, matching source URL and a unique preserved target. The actual fixture lacked that target ID and still failed. Missing images and ambiguous anchors are ineligible. An independent runtime oracle for general rich messages and live trimmed-content handling remain open.

The verified plain clipboard fixture opened without a download and read ALPHA then BRAVO in one 1.1.35 trial. Once the original reader was ready, rebuilding from memory opened on ALPHA. The next command repeated ALPHA in the observed reconstruction, so this is not a verified body-start fallback. See TEST_RESULTS.md.

## Next work

Use Sol High for the bounded ownership problem. Identify a supported action-time token path that preserves the installed Results Viewer scripts and existing keymaps. Run tests/Test-ViewerRouteOwnership.ps1 with positive, dismissal and replay traces. Once the positive and negative cases coexist, verify read-only routing from a complete plain document, then integrate existing Reply and cancel before any send test. Validate the next native reading command on reconstruction. Use Sol Medium for established verification. No automatic downloads. Before deployment run jaws-only/Test-Standalone.ps1, bump all synchronized identities and verify the loaded profile.
