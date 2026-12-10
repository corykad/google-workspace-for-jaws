# Post-send observation checker

The post-send verdict consumes structured observations from a live test operator or harness. It does not collect them or send mail. Capture the expected origin before entering the editor and the actual state after sending. IDs in the example are synthetic. Store real observations in the ignored logs directory.

Run `powershell -NoProfile -File tests/Test-PostSendObservation.ps1 -SelfTest` to check the verdict logic. For a real observation, pass `-ObservationPath` a JSON file containing an expected and actual object. Each object has semantic fields for account, view, row, message, line, VPC, restriction, Forms Mode, next action, Escape target and verified send. Use explicit null for inapplicable identities. Count exact status announcements in the isolated speech segment.
