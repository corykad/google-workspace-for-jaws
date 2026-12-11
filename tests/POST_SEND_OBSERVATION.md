# Post-send observation checker

The post-send verdict consumes structured observations from a live test operator or harness. It does not collect them or send mail. Capture the expected origin before entering the editor and the actual state after sending. IDs in the example are synthetic. Store real observations in the ignored logs directory.

Run `powershell -NoProfile -File tests/Test-PostSendObservation.ps1 -SelfTest` to check the verdict logic. For a real observation, pass `-ObservationPath` a JSON file containing an expected and actual object. Each object has semantic fields for account, view, row, message, line, VPC, restriction, Forms Mode, next action, Escape target and verified send. Use explicit null for inapplicable identities. Count exact status announcements in the isolated speech segment.

## Required live SEND-02 gate

Use a verified disposable self-thread only. Record the account, unique row, chooser entry and sender/date privately. Confirm loaded version and JSB hash. Choose the older three-line body and press Down from ALPHA FIRST to BRAVO MIDDLE. Verify the recipient before each send. Use a distinct token and check it appears in the delivered thread independently of speech.

Record separate external confirmations. Clear speech history before accepting. For A press physical Down as soon as restoration is announced. For B wait at least seven seconds, then press Down. Do not inspect or call JAWS between acceptance and Down in A or B. In C through F repeat B, adding only SayLine, only GfjProfileCheck, only speech history collection, then all probes respectively. Preserve raw speech after Down before clearing it. Missing speech is inconclusive. Repeat A and B with built-in and disabled confirmation.

For the instrumented trial run powershell -NoProfile -File tests/Test-Send02Reader.ps1 -ObservationPath <private-json>. Supply before, after and settled as raw GfjProfileCheck strings before Reply, after Send and after Down. Supply beforeLine, afterLine and settledLine from separate SayLine calls, down from physical Down speech and feedback from the isolated Send interval. A reader pass alone cannot close the issue.

For every trial require exactly one Message sent, original native message, restricted virtual cursor with Forms Mode off, Down reading CHARLIE LAST and Up reading BRAVO MIDDLE. Wait again and confirm no jump. Escape must select the original chooser entry. Cancel the JAWS dialog with Escape and verify the original row and search/folder. Exercise intentional movement during pending work, cancel confirmation and ordinary reader navigation. Restore the initial preference.
