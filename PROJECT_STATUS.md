# Google Workspace for JAWS 2.0.0 acceptance

Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. Workspace has 244 Pass, 14 Not tested and one historical Fail (superseded SRCH-03). Contacts has 20 Pass, 5 Not tested and 0 Fail. SEND-02, READ-07, HELP-09, LEARN-07, 13 Laptop/Virtual KEY-* cases, CONT-09, CONT-20 and CONT-21 passed live on JAWS 2027 (DD2095F8 / 0422B987 / A6D18A1A). User approved leaving the newest 2.0.0 binaries installed and deferred physical Braille.

Commit 58b9187 supplies heading control types in the in-process Help buffers. On CORYDESKTOP JAWS 2027 English and Chrome, physical Insert+Q identified each 2.0.0 profile. Insert+H, H and Shift+H produced heading levels 1, 2 and 1. Insert+F6 opened native lists with 13 Gmail, 10 Calendar and 9 Contacts entries. The bridge canceled each list, Say All read the reference and one Escape returned to the application. Contacts list focus was restored. Heading List selection through the bridge was inconclusive. The follow-up restored native contents links. Enter reached the first destination in all three references and the third in Contacts. Direct Contacts Help, Help Center (Alt+Shift+F1), and Gmail open-reader Help (Insert+H from BRAVO) all restore exact reading positions on 6D33EE9D / FBA06145. HELP-09, SEND-02, READ-07, CONT-09 and CONT-20 are Pass.


See HANDOFF.md for remaining reader, installer, hardware and tutorial work. Previous checkpoints are preserved in Git and TEST_RESULTS.md.


All three prior application JSBs were restored by hash after temporary tests. Permission to leave the candidate installed is pending. Final package hashes and test limitations are in TEST_RESULTS.md.
