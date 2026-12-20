# Google Workspace for JAWS 2.0.0 acceptance

Acceptance is scoped to CORYDESKTOP only. Other computers are outside this release gate. Production approval is pending. Workspace has 227 Pass, 31 Not tested and one historical Fail (superseded SRCH-03). Contacts has 18 Pass, 6 Not tested and 1 Fail. CONT-21 passed. CONT-20 fails on Help Center selection from Details. The direct Help row repair passed. The December 20 working matrix included prior CONT-07, CONT-08 and CONT-22 results. Preserve the original evidence and verify advanced option activation before signoff.

Commit 58b9187 supplies heading control types in the in-process Help buffers. On CORYDESKTOP JAWS 2027 English and Chrome, physical Insert+Q identified each 2.0.0 profile. Insert+H, H and Shift+H produced heading levels 1, 2 and 1. Insert+F6 opened native lists with 13 Gmail, 10 Calendar and 9 Contacts entries. The bridge canceled each list, Say All read the reference and one Escape returned to the application. Contacts list focus was restored. Heading List selection through the bridge was inconclusive. The follow-up restored native contents links. Enter reached the first destination in all three references and the third in Contacts. Direct Contacts Help restores exact rows on the current build. Gmail open-reader return remains pending. HELP-09 and CONT-20 stay open.


See HANDOFF.md for remaining reader, installer, hardware and tutorial work. Previous checkpoints are preserved in Git and TEST_RESULTS.md.


All three prior application JSBs were restored by hash after temporary tests. Permission to leave the candidate installed is pending. Final package hashes and test limitations are in TEST_RESULTS.md.
