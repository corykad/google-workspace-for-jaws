# Post-send observation checker

The post-send verdict consumes structured observations from a live test operator or harness. It does not collect them or send mail. Capture the expected origin before entering the editor and the actual state after sending. IDs in the example are synthetic. Store real observations in the ignored logs directory.

Run `powershell -NoProfile -File tests/Test-PostSendObservation.ps1 -SelfTest` to check the verdict logic. For a real observation, pass `-ObservationPath` a JSON file containing an expected and actual object. Each object has semantic fields for account, view, row, message, line, VPC, restriction, Forms Mode, next action, Escape target and verified send. Use explicit null for inapplicable identities. Count exact status announcements in the isolated speech segment.

## Required live SEND-02 gate

Use a verified disposable self-thread only. Record the account, unique row, chooser entry and sender/date privately. Confirm loaded version and JSB hash. Choose the older three-line body and press Down from ALPHA FIRST to BRAVO MIDDLE. Verify the recipient before each send. Use a distinct token and check it appears in the delivered thread independently of speech.

Record separate external confirmations. Clear speech history before accepting. For A press physical Down as soon as restoration is announced. For B wait at least seven seconds, then press Down. Do not inspect or call JAWS between acceptance and Down in A or B. In C through F repeat B, adding only SayLine, only GfjProfileCheck, only speech history collection, then all probes respectively. Preserve raw speech after Down before clearing it. Missing speech is inconclusive. Repeat A and B with built-in and disabled confirmation.

For the instrumented trial run `powershell -NoProfile -File tests/Test-Send02Reader.ps1 -ObservationPath <private-json>`. Supply before, after and settled as raw GfjProfileCheck strings before Reply, after Send and after Down. Supply beforeLine, afterLine and settledLine from separate SayLine calls, down and up from physical key speech, afterUpWaitLine from a later SayLine and feedback from the isolated Send interval.

Keep partial observations marked `in-progress`, `incomplete`, `blocked`, `interrupted` or `not-tested` as applicable. Set `status` to `complete` only after collection ends. Record confirmation as external, builtin or disabled. Capture chooserBefore and chooserAfter using the same identity format and exclude the total count. Capture rowBefore and rowAfter with the same account, view and conversation identity. Set deliveryVerified, compiledBuildVerified, noManualCursorToggle and noUnexpectedFocusChange to JSON booleans backed by recorded observations. Store the verdict separately. A missing capture stays incomplete. A completed mismatched observation fails. Use `-ReaderOnly` when examining older evidence. It can emit a partial match and cannot emit a full pass.

Record `confirmationEvidence` as `WindowsDialog`, `JawsList` or `DisabledPreferenceAndNoPrompt` based on the actual confirmation UI or preference. For acceptance, start from a chooser entry in a multi-message thread. Record `bothEscapesPhysical` as true only when the two physical Escape presses return to that entry and then its original row. Include `delayedDown` after a wait at the restored line. Restore the initial confirmation preference.

Record `outcome` as A for exact restoration, B for the original body at its beginning, or C for failed restoration or unrelated content. A requires CHARLIE on immediate and delayed Down and BRAVO on Up. B requires BRAVO on both Down presses, ALPHA on Up, a recorded `fallbackReason`, and verification of ordinary JAWS commands. Both require the original message, restricted virtual cursor, Forms Mode off, no late focus changes and one Message sent. C fails the gate even if delivery is verified.

## SEND-03 blocked-send check

In the verified disposable account, open an empty compose and verify that no recipient is present. Invoke Send with confirmation disabled and capture the editor before, Gmail error window after, and isolated JAWS speech using the bridge. Run `powershell -NoProfile -File tests/Test-Send03Blocked.ps1 -ObservationPath <private-json>`. The check requires an error dialog and error feedback without a success announcement. Also test a valid self-reply and independently verify its unique token in a delivered message.

For status-only verification, run tests/Test-SendStatusObservation.ps1 with the private result JSON containing isolated speech history in the speech field. The result is independent of the full delivery, reader and Escape verdict. Use SEND-03 scenario EmptyContent when testing dismissal of Gmail's missing-subject-or-body warning.
