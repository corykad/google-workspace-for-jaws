# Mutation results

## M-SEND-01
In an isolated temporary source copy of the 1.1.5 working tree, inserted `if mode == gfjPromptSend return endIf` at the start of `GfjFinishDraftAction`. This bypasses completion speech and focus recovery on send while leaving the static markers in place. The existing suite still emitted all six PASS groups, including native compilation. The mutation survived. Evidence: private jaws-only/logs/mutation-send-return.txt. Source and installed profiles were left intact.

The new opt-in post-send observation checker rejected nine synthetic changes, including a target that changed from the older message to the newest. This validates the verdict logic. Live capture integration and killing a source-level focus mutation with actual behavioral evidence remain pending.
