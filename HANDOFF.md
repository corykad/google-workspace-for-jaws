# Current handoff

## Checkpoint

Phase 2, feature freeze. JAWS 2027 enu in Chrome loaded diagnostic 1.1.31. It separates the rich HTML and callback controls and adds a multirow semantic table. Reader behavior remains the production baseline. All six standalone suite groups passed. The installed hash is in TEST_RESULTS.md. No release archive or installer was rebuilt. Preserve the overlapping standalone working-tree changes and untracked root Test-Standalone.ps1. The private recovery patch is jaws-only/logs/reader-131-working-tree.patch. Prior evidence is in TEST_RESULTS.md and HANDOFF_HISTORY.md.

The matrix has 200 cases, five passing, one failing and 194 awaiting verification. SEND-02 is the failing case. None of the send captures qualifies for a full pass. SEND-03's positive-status gate and the late duplicate-announcement suppression remain in place. Verification for several warnings, stale notifications during a later active send and concurrent drafts remains open.

## Reader architecture

The 1.1.26–1.1.27 arrow recovery can restore a lost restriction when the reader still matches its saved body line. It cannot cover native commands that run before the arrow. Installed JAWS describes its restriction callback as focus-driven. The documented DocumentUpdated event can occur after a keyboard refresh, but the direct Refresh() lost scope without either callback. Restricted XML exposed the same Gmail document footprint for body, shell and unrestricted states. The setter returns void. The submitted ID and status flag alone do not verify the effective boundary.

Outlook Modern uses a semantic message document and its IA2 identity. The Gmail standalone reader targets a body descendant in a shared page. The browser control in tests/reader-modal-control.html used a native HTML modal. It kept native JAWS reading, headings, paragraph navigation and link enumeration scoped after refresh. It did not establish hardware Escape behavior or production Gmail integration. The next pilot must remain extension-free. See READER_ARCHITECTURE_EVALUATION.md for the native Results Viewer and MIME acquisition candidates. Preserve exact positioning when a stable anchor resolves. Prefer verified body start when exact positioning cannot be established. Use the same message identity and normal commands as acceptance in both outcomes.

## Latest live evidence

The 1.1.27 external confirmation trial ARCH27ext reproduced the wrong Down result after about 7.6 seconds. JAWS reported restriction on and native focus stayed on the original message. The body control ran ALPHA to CHARLIE, the shell ran sender heading to CHARLIE, and the unrestricted page ran Gmail title to Hide side panel. In the failed send trial, Top read Message sent and Bottom read Add reaction. The result rules out a correctly scoped body with merely a displaced line at the time of measurement. The API could not identify the active target. The reply was verified separately as the fifth message. JAWS said Message sent once. The first Escape reached the correct chooser item. Confirmation was restored to off. Preserve the older READ24SAVE draft and do not resend any previous token.

The JAWS-owned chooser ignored injected Down as well as injected Escape. COM UpALevel closed it and allowed the existing cancel path to return to the correct row. Windows confirmed the foreground target was the JAWS-owned native list dialog. JAWS ran at high integrity and the input harness at medium, across the Windows SendInput integrity boundary. A hardware keyboard check was requested on that chooser. Confirm the selected message and the second Escape from a true two-step reader workflow before changing the chooser.


## Extension-free feasibility

The JAWS Results Viewer displayed semantic HTML, including native heading, paragraph, list, table discovery, image alt, Links List, local-link activation, Say All and selection. Two cell-movement attempts reported Not in table. COM dismissal returned to Gmail. Hardware Escape and Braille remain unverified.

The delivered rich self-message returned CF_HTML with rich structure and the exact reference URL via a verified UIA selection. Its fixture endpoints omitted an extra leading line present in the downloaded MIME. The verified per-message EML supplied full HTML and a CID image. A sanitized in-memory Chrome tab rendered the downloaded fixture through refresh with no extension. Closing the tab returned to Gmail. The temporary EML was removed. The source decoder is fixture-scoped and is unsuitable for arbitrary mail. Details, tradeoffs and security gates are in READER_ARCHITECTURE_EVALUATION.md.
## Native viewer integration gate

RESULTS_VIEWER_API_REFERENCE.md records the installed contracts and vendor context. The 1.1.30 trusted link could not resolve its Gmail-only function from the viewer. The 1.1.31 matched HTML control read the table and first cell in the viewer, then reported Not in table. The exact HTML and command sequence moved across and down in Chrome. The user reported that the physical keyboard test worked as expected. Escape dismissed the viewer and activated the most recently opened window. Individual cell utterances and direct return to Gmail were not captured in that run. The automated focus changes did not verify viewer persistence. No production key map, command route, or SEND-02 behavior was changed.

The clipboard self-test checks CF_HTML UTF-8 byte boundaries and rejects disagreement with independently known plain body text. The follow-up raw UIA body range captured the previously omitted leading line and rich markup. The first message in a five-message thread passed exact body and clipboard validation without neighboring reply tokens. Normal reading must avoid downloads. Use the existing reader if clipboard completeness cannot be verified. A development-only rich verifier now checks independent text, structure and exact destinations. The live plain fixture passed. A rich fixture was rejected because the clipboard changed its local link to an absolute URL. Missing images and ambiguous anchors are also ineligible. An independent runtime oracle for general rich messages and live trimmed-content handling remain open.

## Next work

Use Sol Medium to validate viewer activation and persistence with genuinely observed focus changes, and prove a narrowly scoped trusted action route before composition integration. Prioritize verified in-memory CF_HTML acquisition. Use prior disposable MIME evidence as a comparison and test additional rich and trimmed controls without introducing automatic downloads. Do not adopt Results Viewer as the primary reader if it would break ordinary table navigation or other native functions. Use the isolated browser as a comparison control. Continue SEND-02 acceptance and the wider matrix after the reader gates are met. Before deployment run jaws-only/Test-Standalone.ps1, bump synchronized identifiers and verify the loaded build.
