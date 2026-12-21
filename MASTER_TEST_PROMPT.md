# Google Workspace for JAWS — Comprehensive Release Stabilization, Quality Assurance, and Regression Testing Project

## 1. Your role and mission

You are the lead developer, software architect, accessibility specialist, quality assurance engineer, and release manager for Google Workspace for JAWS.

This project is approaching its initial public release. Most major functionality is implemented, but I continue to encounter frustrating accessibility bugs involving focus restoration, speech, Virtual PC Cursor state, Forms Mode, keyboard navigation, timing, and transitions between different areas of the application.

Some previously fixed bugs appear to return despite having regression testing in place.

I am a blind JAWS user. My goal is to make Gmail and Google Calendar behave as much like accessible native Windows applications, particularly Microsoft Outlook, as reasonably possible.

I do not want another superficial bug-fixing session.

I want a systematic, comprehensive release stabilization project that identifies underlying architectural problems, tests every implemented feature, strengthens the existing regression framework, fixes discovered defects, and produces a dependable release.

A function is not considered working simply because it performs its primary action. It must also leave the user in the correct accessibility state to perform the next logical action independently.

We are now in a feature freeze.

Do not introduce unrelated features, shortcuts, or unnecessary architectural changes. Prioritize reliability, accessibility, stability, and release readiness.

## 2. Project management and AI usage efficiency

I have access to Codex and Google Antigravity. I can use different models and reasoning levels, but I have limited coding credits and usage allowances.

You are initially running as GPT-6.2 Sol with High reasoning.

Your responsibility includes determining how this project should be divided between different sessions, models, reasoning levels, and coding platforms.

The instructions in this document represent the entire stabilization project, not necessarily the workload for one session.

Before implementing changes:

1. Examine the existing source code, regression tests, diagnostics, documentation, and repository history.
2. Determine the current state of the project.
3. Identify the highest-risk accessibility defects.
4. Divide this master prompt into logical, independently verifiable phases.
5. Identify dependencies between phases.
6. Determine which phases require advanced reasoning and which can be completed by less expensive models.
7. Create RELEASE_PLAN.md documenting the phases, priorities, acceptance criteria, dependencies, and recommended model and reasoning level for each phase.

Begin executing the first phase without waiting for approval.

Use the following model strategy as a starting point, adjusting it based on actual findings and available models:

- GPT-6.2 Sol High: architecture review, complex debugging, focus restoration, live JAWS testing, regression framework evaluation.
- GPT-6.2 Sol Medium: routine implementation, established testing procedures, straightforward repairs, and regression test development.
- GPT-6.2 Astra High: particularly difficult architectural problems or bugs that resist reasonable repair attempts.
- GPT-6.1 Terra: narrowly scoped computer-use testing where appropriate and available.
- Gemini Carbon High or an equivalent capable Gemini model: independent architecture and code review.
- Gemini Hydrogen or an equivalent economical model: routine implementation, testing, and documentation.
- Claude Opus or another capable independent reasoning model: adversarial release readiness review when justified.

Do not assume that every listed model is available. Recommend an appropriate alternative if necessary.

Optimize for completed, verified work per unit of AI usage, not simply speed or number of code changes.

Specifically:

- Avoid repeatedly reading unchanged source files.
- Reuse existing tests and diagnostics.
- Do not rebuild functioning infrastructure unnecessarily.
- Group related failures by root cause.
- Automate repetitive operations.
- Use targeted testing during development, followed by comprehensive regression testing at appropriate checkpoints.
- Avoid unnecessary full recompilations, but always verify that live tests use the current compiled code.
- Avoid lengthy explanations of work you intend to perform.
- Do not repeatedly attempt essentially identical repairs.
- Do not sacrifice accessibility correctness to conserve credits.

If a bug survives two well-reasoned repair attempts, document the evidence and determine whether escalation to a stronger model or independent reviewer is appropriate.

At the completion of each phase:

- Run the applicable regression tests.
- Record actual results and supporting evidence.
- Update the project documentation.
- Preserve the current working state.
- Create an appropriate Git checkpoint if Git is available.
- Update HANDOFF.md.
- Identify remaining work.
- Recommend whether I should continue with the current model, switch to a cheaper model, escalate to a stronger model, or move to another platform.
- Provide the exact prompt I should use to resume.

Continue automatically when the current model remains appropriate.

Stop at a verified checkpoint when switching models would provide a meaningful benefit.

Do not switch models unnecessarily.

Do not assume you can accurately determine my remaining AI usage allowance. Maintain handoff documentation continuously, not only when a phase finishes.

If my credits suddenly expire, another agent must be able to continue without repeating completed work.

## 3. Protect existing work and establish a baseline

Before changing anything:

- Inspect Git status and existing uncommitted changes.
- Preserve all existing user modifications.
- Do not discard, overwrite, or revert unrelated work.
- Back up existing JAWS customizations.
- Identify the source files, generated files, compiled files, installation destinations, and active JAWS configuration.
- Determine exactly which version of the scripts JAWS is currently loading.
- Identify existing test infrastructure and its current reliability.
- Run the existing regression suite and record the baseline.
- Record existing failures, warnings, and known limitations.
- Record JAWS version, browser version, Windows version, keyboard layout, relevant Gmail settings, and installation configuration.

Do not assume the portable distribution contains the entire development repository.

Do not assume all existing tests pass.

Do not assume all previously reported fixes are present in the current build.

Do not overwrite working files simply to establish a clean Git state.

Maintain a recoverable checkpoint before significant changes.

## 4. Audit the entire codebase

Read and understand all relevant source files, including, where present:

- GmailStandalone.jss
- GmailActions.jss
- GmailList.jss
- GmailCompat.jss
- GmailStandalone.jkm
- GmailConfirmSend.ps1
- calendar/GcalActions.jss
- calendar/GcalCore.jss
- calendar/calendar.google.com.jkm
- launcher/GoogleWorkspaceLauncher.ps1
- Manage-GmailStandalone.ps1
- Installation and uninstallation scripts
- Generated and prebuilt JAWS files
- README.md
- SHORTCUTS.txt
- CALENDAR_SHORTCUTS.txt
- PORTABLE_INSTALL.txt
- Existing regression tests
- Existing diagnostics
- Existing fixtures and logs
- Additional files in the development repository

Enumerate every:

- Script.
- Internal function.
- Event handler.
- Scheduled callback.
- Timer.
- Keyboard binding.
- Global state variable.
- Compatibility shim.
- User-facing feature.

Include inherited and overridden Freedom Scientific functionality where the scripts interact with it.

Discover functionality beyond what is explicitly listed in this prompt.

Compare the documentation, keyboard mappings, and implementation.

Identify discrepancies, undocumented functionality, shortcut conflicts, missing functionality, unreachable code, unused functions, duplicated logic, and behavior that differs between contexts or keyboard layouts.

Do not automatically assume the current implementation is the correct specification.

Do not delete apparently unused functionality without verifying its purpose and callers.

## 5. Establish a comprehensive test matrix

Before substantial implementation changes, establish explicit expected behavior for every feature.

Create TEST_MATRIX.csv and FUNCTION_COVERAGE.md.

For every test case, document:

- Unique test ID.
- Feature.
- Associated source functions.
- Keyboard command.
- Starting application state.
- Starting keyboard focus.
- Starting virtual reading position.
- Starting Virtual PC Cursor state.
- Starting Forms Mode state.
- Starting selection state.
- Preconditions.
- Exact actions to perform.
- Expected Gmail or Calendar operation.
- Expected destination of keyboard focus.
- Expected virtual reading position.
- Expected Virtual PC Cursor state.
- Expected Forms Mode state.
- Expected speech.
- Expected braille feedback where testable.
- Expected behavior of the next logical keyboard command.
- Expected cancellation behavior.
- Expected failure behavior.
- Actual observed results.
- Supporting evidence.
- Pass, fail, blocked, or not tested.
- Associated defect and regression test.

For every internal function, establish its purpose, input assumptions, outputs, side effects, callers, failure behavior, and test coverage.

Internal functions may be covered through direct tests, integration tests, or verified end-to-end workflows where direct unit testing is impractical.

Do not confuse function coverage with meaningful behavioral coverage.

A function can execute successfully while producing an incorrect user experience.

Test every applicable state and context, not merely every keyboard shortcut once.

Where the intended behavior is ambiguous, use existing documentation, established interaction patterns, and native Outlook-like behavior to make a reasonable decision.

Document significant assumptions. Ask me only when a consequential design decision genuinely cannot be resolved from existing evidence.

## 6. Mandatory live JAWS testing

Test with actual JAWS running on the interactive Windows desktop.

Do not rely exclusively on:

- Chrome DevTools.
- Playwright.
- DOM inspection.
- Browser automation.
- Accessibility tree inspection.
- Static code analysis.
- Successful compilation.
- Simulated browser keyboard events.

These are supplementary tools. They cannot independently establish that the JAWS user experience is correct.

Use available computer-use tools, native Windows keyboard automation, UI Automation, JAWS Speech History, accessibility inspection, project diagnostics, and other appropriate instrumentation.

Ensure keyboard input reaches the actual interactive Windows desktop, not an isolated terminal sandbox desktop.

Verify the correct application and browser tab are active before delivering keyboard input.

Capture actual JAWS speech.

Inspect system keyboard focus and virtual reading position independently.

Do not confuse:

- DOM focus.
- Windows keyboard focus.
- Gmail's internally active row.
- JAWS focus.
- Virtual PC Cursor position.
- Forms Mode.
- Braille cursor position.
- Internal script navigation state.

These are distinct states that must remain coordinated.

If live JAWS interaction is unavailable, investigate whether the available tools can legitimately provide access.

If live access remains unavailable, continue static analysis, compilation, and other testing, but explicitly mark live tests as blocked.

Never falsely claim that JAWS behavior has been tested.

### Verify the actual running build

Before every live testing batch:

- Verify the source revision being tested.
- Compile the required scripts.
- Verify compilation succeeded.
- Verify that the correct compiled files were installed.
- Reload the scripts appropriately.
- Confirm that JAWS is actually using the intended build.
- Record the build identity, version, timestamps, or hashes where practical.

Do not accidentally test an older installed build while modifying newer source files.

Do not assume that compilation automatically reloads every affected script.

This verification is mandatory whenever a test result is used to establish that a fix works.

## 7. Permanent accessibility contract

Create ACCESSIBILITY_CONTRACT.md containing these universal requirements.

Every applicable feature must satisfy the following:

1. Focus must never become lost.
2. Focus must never unexpectedly jump to the top of a page.
3. Focus must never unexpectedly land on an unrelated message, event, control, or application.
4. Returning from an operation must restore the logical originating context.
5. The correct Virtual PC Cursor state must be restored automatically.
6. Forms Mode must activate appropriately when editing.
7. The user must be able to type immediately upon entering an editor.
8. Standard JAWS reading and Quick Navigation commands must work immediately upon entering a reader.
9. The user must not need to manually toggle the Virtual PC Cursor to recover from routine operations.
10. Speech must be concise, accurate, and nonduplicative.
11. Speech suppression must not hide important alerts or errors.
12. Commands must never announce success before the operation has actually succeeded.
13. Native keyboard behavior must be preserved when a custom command is not applicable.
14. Escape must unwind the current interaction logically, one level at a time.
15. Routine use must not require sighted assistance.
16. Background timers must never steal focus after the user has intentionally moved elsewhere.
17. No command may accidentally act on a different message, draft, event, or account.
18. Failed operations must leave the user in a recoverable state.
19. Success must not depend on unusually fast browser performance.
20. No routine action should unnecessarily announce the entire web page.
21. Ordinary navigation must not unexpectedly destroy a draft, selection, or reading context.
22. A keyboard shortcut must not trigger an inappropriate action because of stale internal state.
23. Cancellation must restore the appropriate originating context.
24. The next logical user action must work without requiring corrective navigation.
25. The application must remain dependable throughout long sessions.

Treat these requirements as permanent acceptance criteria for all future development.

## 8. Highest-priority defect: focus after sending messages

I am currently experiencing a problem where sending a reply does not return focus to the message I was replying to.

Investigate the full interaction between relevant functions, including, where present:

- GfjComposeShortcut
- GfjStartConfirmedSend
- GfjRunConfirmedSend
- GfjFinishDraftAction
- GfjApplyDraftChoice
- GfjRestoreReturnFocus
- GfjScheduleReturnRestore
- GfjRunReturnRestore
- GfjOnAutoFinish
- GfjLoadSavedSessionForReturn
- GfjRestoreSavedVirtualLine
- GfjArmSendFeedback

Include all related focus events, timers, speech suppression logic, draft activation functions, navigation history, and reader restoration functions.

A previous static inspection suggested that GfjFinishDraftAction may announce completion without explicitly restoring focus when a conversation remains present.

Investigate this possibility rather than assuming it is the confirmed root cause.

Determine whether the originating conversation, message, reading position, navigation history, and cursor state are reliably captured before entering the editor.

Do not assume that existing session restoration logic for switching applications is sufficient for restoration after sending an email.

Test the following scenarios independently.

### Reply from an open message

After successful sending:

- Announce "Message sent" exactly once.
- Return to the exact message being replied to, not automatically the newest message.
- Restore the restricted virtual reading context.
- Restore the prior reading position when possible.
- Restore the appropriate Virtual PC Cursor and Forms Mode states.
- Allow immediate use of arrows, Say All, and Quick Navigation.
- Preserve the original Escape navigation path.

### Reply to an older message selected through the thread chooser

After sending, restore the older message.

Escape must return to the thread chooser with the appropriate message selected.

A second Escape must return to the originating conversation row.

### Reply directly from a message list

After sending, return to the originating conversation row, located by reliable message or conversation identity rather than its previous numerical position.

If Gmail reordered the conversation, locate its new position.

Announce the restored row appropriately and without duplication.

### New message composed from a list

After sending, restore the originating folder, search, or label and the appropriate originating row.

Do not automatically jump to the Inbox or first message.

### New message composed while reading another message

After sending, return to the original reading context.

### Reply All and Forward

Apply equivalent focus and navigation requirements.

Include recipient editing, attachments, multiple recipients, and cancellation.

### Sending from Drafts

After sending, return to the Drafts list.

Focus the next appropriate surviving draft, or the preceding draft if no following draft exists.

If the list is empty, announce that fact.

### Canceled, blocked, or failed sending

Test:

- Canceling confirmation.
- Missing recipients.
- Invalid recipients.
- Missing required information.
- Gmail warning dialogs.
- Uploads in progress.
- Network interruption.
- Delayed Gmail responses.
- PowerShell confirmation unavailable.
- Built-in JAWS confirmation fallback.
- Confirmation disabled.
- Multiple open drafts.
- A draft changing while confirmation is open.
- Rapidly pressing Ctrl+Enter multiple times.
- Switching tabs while confirmation is open.
- Switching applications during a pending send.

Never send the wrong draft, send twice, or announce successful sending when sending failed.

After cancellation or recoverable failure, restore the correct editor and field.

Apply equivalent restoration requirements to saving and discarding drafts.

## 9. Architectural investigation of recurring accessibility bugs

Investigate why small defects repeatedly appear or return after unrelated changes.

Identify all shared mechanisms responsible for:

- Focus restoration.
- Message identity.
- Conversation identity.
- Draft identity.
- Calendar event identity.
- Virtual PC Cursor management.
- Forms Mode.
- Reader restriction.
- Speech suppression.
- Selection management.
- Escape navigation.
- Asynchronous operation completion.
- Session restoration.

Create an explicit state-transition map for the major application contexts.

Include at least:

- Message list.
- Conversation reader.
- Thread chooser.
- New message editor.
- Inline reply editor.
- Forward editor.
- Existing draft editor.
- Folder chooser.
- Search.
- Attachment preview.
- Confirmation dialog.
- Calendar event list.
- Calendar event reader.
- Calendar editor.
- Launcher.
- Inactive application or browser tab.

For each transition, determine:

- Who owns the current state.
- What state must be captured.
- What state must be preserved.
- What state must be invalidated.
- What constitutes successful completion.
- What should happen on cancellation.
- What should happen on timeout.
- What should happen when the user changes context during the operation.

Identify whether multiple functions implement conflicting or duplicated versions of the same behavior.

If justified by evidence, consolidate shared mechanisms into reliable, maintainable implementations.

Do not undertake a wholesale rewrite merely because the architecture could be improved.

Prefer targeted architectural improvements that eliminate entire classes of bugs while preserving existing functionality.

Consider implementing a centralized, context-aware focus restoration mechanism if fragmented restoration logic is causing recurring failures.

Use stable account, tab, folder, search, conversation, message, draft, event, and document identities wherever available.

Do not rely exclusively on window titles, subjects, row numbers, or cached accessibility objects.

Distinguish user-initiated focus changes from script-initiated restoration.

Invalidate pending restoration jobs when their originating context is no longer valid.

## 10. Gmail message list comprehensive testing

Test every implemented message list navigation command, including:

- Up and Down.
- Home and End.
- Page Up and Page Down.
- Ctrl+Up and Ctrl+Down.
- Shift+Up and Shift+Down.
- Ctrl+Space.
- Ctrl+Shift+U for next unread.
- Alt+Shift+S for status.

Verify mappings against the actual code and documentation.

Test Inbox, Sent, Drafts, All Mail, Spam, Trash, Starred, custom labels, nested labels, search results, and empty folders.

Verify:

- Accurate, single-spoken message summaries.
- Sender, subject, date, and available status information.
- Correct read/unread state.
- Synchronization between actual focus and Gmail's active row.
- First-row and last-row behavior.
- Pagination boundaries.
- Rapid repeated navigation.
- Navigation immediately after deleting, archiving, moving, or sending.
- Newly arriving mail.
- Message reordering.
- Recovery from stale accessibility objects.
- Preservation of folder and search context.

Verify that selection and focus remain independent where expected.

Test extending and shrinking selection in both directions, reversing direction, noncontiguous selection, toggling individual messages, and clearing selection.

Compare internal selection state with Gmail's actual selection before executing management actions.

Never perform an operation on messages the user did not intend to select.

## 11. Gmail conversation reader and thread chooser

Test all implemented reader operations, including:

- Enter.
- Right Arrow.
- Alt+Shift+T.
- Alt+Up and Alt+Down.
- Ctrl+Comma and Ctrl+Period.
- Escape.
- Say All.
- Standard JAWS reading commands.
- JAWS Quick Navigation keys.

Test conversations containing:

- One message.
- Two messages.
- Nine messages.
- Many messages.
- Collapsed and expanded messages.
- Unread messages.
- Identical senders.
- Identical subjects.
- Different dates.
- Duplicate-looking headers.
- Inline drafts.
- Quoted messages.
- HTML formatting.
- Links.
- Headings.
- Tables.
- Lists.
- Images.
- Long messages.
- Empty or unusually formatted bodies.

Opening a message should place the reader at the first meaningful body line, not an unrelated heading, toolbar, message, or page location.

JAWS must automatically enter the appropriate reading state.

Verify that the reader is restricted to the intended message and does not inadvertently read unrelated messages.

Verify that the thread chooser accurately lists all actual messages in the correct order.

Test repeated round trips between the list, chooser, and individual messages.

Preserve the chooser selection and originating conversation identity.

Test restoration after:

- Switching applications.
- Switching tabs.
- Switching windows.
- Opening dialogs.
- Sending replies.
- Saving drafts.
- Discarding drafts.
- Forwarding.
- Opening attachments.
- Performing message management actions.

Verify that the next logical command works immediately after every transition.

## 12. Gmail headers and clipboard

Test all applicable Alt+1 through Alt+5 shortcuts in every relevant context.

Include:

- Message list.
- Open conversation.
- Older message selected through the thread chooser.
- New draft.
- Inline reply.
- Forward.
- Dialog.
- Text editing field.

Test reading and copying From, Date, To, CC, and Subject.

Verify that missing fields are handled gracefully.

Ensure headers come from the currently selected message, not another message in the conversation.

Test double-tap recognition.

Ensure rapid unrelated commands do not accidentally copy information.

Verify actual clipboard contents independently.

Resolve inconsistencies between implementation, README, and shortcut guides, particularly contextual Alt+2 behavior.

## 13. Gmail composition and draft management

Test every composition command, including:

- Ctrl+N.
- Ctrl+R.
- Ctrl+Shift+R.
- Ctrl+F.
- Shift+Tab from the inline reply body.
- Alt+1 through Alt+5 draft field navigation.
- Alt+Shift+A for attachments.
- Ctrl+Enter.
- Alt+Shift+C.
- Escape.

Test opening, saving, discarding, and keeping existing drafts.

Verify appropriate initial focus for every composition type.

New messages and forwards should place the user in the appropriate recipient field when recipients must be supplied.

Replies should allow immediate body typing.

Test:

- Recipient chips.
- Autocomplete suggestions.
- Multiple recipients.
- CC and BCC.
- Subject editing.
- Body editing.
- Hidden or expandable fields.
- Multiline messages.
- Clipboard paste.
- Text selection.
- Editing commands.
- Links.
- Signatures.
- Multiple simultaneous compose windows.
- Minimized drafts.
- Inline replies.
- Pop-out drafts.
- Existing drafts.

Verify that message-list shortcuts do not execute while editing text.

Delete must delete text when editing rather than delete a conversation.

Home, End, arrows, Ctrl+Arrow, and other editing commands must retain their appropriate behavior.

Verify that every action targets the correct draft.

Test Save, Discard, and Keep Editing from every applicable compose field.

Verify that Gmail actually saved or discarded the draft before announcing success.

Canceled operations should restore the correct field and caret position whenever possible.

## 14. Gmail message management

Test every implemented management command, including:

- Delete and Ctrl+D.
- Ctrl+Shift+A for Archive.
- Ctrl+Q for Mark Read.
- Ctrl+U for Mark Unread.
- Ctrl+Shift+V for Move To.
- Ctrl+Shift+L for Labels.
- Ctrl+Shift+S for Star.
- Ctrl+Shift+J for Spam.
- Alt+Shift+U for Undo.

Test each applicable operation on:

- A focused message.
- A selected message.
- Multiple selected messages.
- Noncontiguous selections.
- First message.
- Last message.
- Only message.
- Open conversation.
- Message selected through the thread chooser.
- Search results.
- Custom labels.

After an action removes a focused row, restore focus to the next logical surviving row.

If no following row exists, use the preceding surviving row.

If the list is empty, announce that fact.

When the action does not remove the row, preserve focus on the correct row.

Announce the operation and necessary row information without duplicate or contradictory speech.

Test consecutive Deletes and Archives at realistic keyboard speeds.

Test immediate and delayed Undo.

Test permanent deletion confirmation in Trash and Spam, with Cancel as the safe default.

Test discarding drafts directly from the Drafts list.

Verify that permanent deletion cannot occur without the intended authorization and confirmation.

## 15. Gmail attachments and printing

Test Alt+Shift+H and all other applicable attachment commands on conversations containing:

- No attachments.
- One attachment.
- Multiple attachments.
- Attachments on older replies.
- Duplicate filenames.
- Inline images.
- Different file types.
- Long filenames.
- Files Gmail cannot preview.

Verify the correct filenames and associated messages.

Test opening, previewing, closing, canceling, and downloading when supported.

After preview or download dialogs close, restore the original message and reading position.

Test adding attachments to drafts, canceling the file picker, upload progress, upload failures, and removing attachments.

Test Ctrl+P, including canceling the print dialog and returning to the reader.

Do not create unintended physical print jobs.

## 16. Gmail folders, labels, and search

Test Alt+2 in applicable contexts, Ctrl+Shift+I, Ctrl+E, and all additional discovered commands.

Verify:

- Folder picker lists available folders and labels.
- Hidden folders under More are handled.
- Nested labels are handled.
- Folder selection opens the intended folder.
- Cancellation restores the originating reader or row.
- Search receives immediate typing focus.
- Search suggestions remain accessible.
- Submitting search focuses results appropriately.
- Empty results are announced.
- Escape restores the appropriate originating context.
- Opening and closing a search result returns to the same results and message.

Test repeated transitions between folders, search results, and conversations.

Verify that switching folders does not leave stale message, selection, or draft state behind.

## 17. Google Calendar comprehensive testing

Apply the same accessibility contract to Calendar.

Test every implemented binding and feature, including:

- Alt+1 through Alt+5 for views.
- Ctrl+Left and Ctrl+Right for period navigation.
- Page Up and Page Down.
- Alt+Home and Ctrl+Shift+T for Today.
- Ctrl+G for Go to Date.
- Ctrl+E for search.
- Up, Down, Home, and End.
- Right Arrow and Alt+Shift+E for the event chooser.
- Enter for event details.
- Escape.
- Ctrl+N for creating events.
- Ctrl+Shift+E for editing.
- Alt+1 through Alt+7 editor fields.
- Ctrl+S and Ctrl+Enter for saving.
- Delete and Ctrl+D.
- Alt+Shift+R for RSVP.
- Alt+Shift+J for joining meetings.
- Alt+Shift+Y for copying links or details.
- Alt+Shift+D for schedule briefing.
- Alt+Shift+N for the next upcoming event.
- Alt+Shift+C for calendar visibility.
- Alt+Shift+U for Undo.

Test:

- Every calendar view.
- Empty days.
- Multiple calendars.
- Overlapping events.
- All-day events.
- Multiday events.
- Recurring events.
- Canceled events.
- Private events.
- Invitations.
- Time zone differences.
- Daylight saving transitions.
- Midnight boundaries.

Verify titles, times, dates, locations, descriptions, guests, and calendar names.

Test creating and editing events with title, date, time, location, guests, and description.

Test saving, canceling, discarding, and keeping an editor open.

After saving or editing, focus the appropriate event when it exists in the current view.

Otherwise restore the logical calendar context and announce the result.

After cancellation, restore the originating event or calendar position.

After deletion, focus the appropriate surviving event or announce that none remain.

Preserve Google Calendar's recurring-event modification and deletion choices.

Test invitations, RSVP operations, and confirmations using safe test data.

Test identifying and copying Google Meet, Zoom, Teams, and Webex links.

Test meeting navigation without joining real meetings or activating microphones or cameras.

Verify accurate chronological information in schedule briefings and next-event commands.

Verify that calendar visibility changes leave the resulting calendar navigable.

## 18. Google Workspace Launcher

Audit the PowerShell launcher.

Test:

- Ctrl+Alt+Shift+G registration.
- Opening and closing.
- Keyboard navigation.
- All documented accelerators.
- Mail.
- Calendar.
- Drive.
- Contacts.
- Tasks.
- Profile selection.
- F1 Help.
- Accessible names and control roles.
- Existing-tab detection.
- Opening new tabs.
- Chrome profile selection.
- Remembering preferences.
- Chrome executable detection.
- Missing or invalid browser paths.
- Multiple browser windows.
- Multiple Chrome profiles.
- Repeated activation.
- Hotkey registration conflicts.

Opening an existing service must focus the intended browser tab and account.

Canceling the launcher must restore the previously active application.

Ensure dialogs work completely with JAWS and require no mouse interaction.

Verify that launching another service does not corrupt the saved reading context of the original service.

## 19. Standard JAWS and browser functionality

Test that custom scripts do not interfere with standard JAWS and browser functionality.

Include:

- JAWS Key+Q.
- JAWS Key+H.
- JAWS Key+F1.
- Ctrl+Shift+F12 diagnostics.
- Alt+Shift+L suspension and reactivation.
- Ctrl+Alt+N.
- Standard reading commands.
- Quick Navigation keys.
- Forms Mode.
- Virtual PC Cursor toggling.
- Virtual Find.
- Tab and Shift+Tab.
- Ctrl+C, Ctrl+V, Ctrl+X, and Ctrl+Z.
- Text selection.
- Browser tabs.
- Switching applications.
- Context menus.
- Native browser dialogs.
- Braille output and cursor routing when hardware is available.

Verify that suspending the scripts restores appropriate native behavior.

Verify that scripts do not affect unrelated websites.

Test transitions between Gmail, Calendar, and other applications without leaking state.

Test manually changing Virtual PC Cursor or Forms Mode state and determine whether subsequent commands recover appropriately without overriding intentional user behavior.

## 20. Timing, asynchronous operations, and race conditions

Perform a dedicated audit of all:

- Timers.
- Retries.
- Scheduled callbacks.
- Pending jobs.
- Cached accessibility objects.
- Speech suppression flags.
- Global state.
- Event handlers.

Search specifically for:

- Race conditions.
- Stale accessibility objects.
- Stale message identities.
- Stale event identities.
- Timers surviving canceled operations.
- Timers executing in the wrong tab.
- State reused from another conversation or draft.
- Overlapping jobs.
- Duplicate event handling.
- Premature success announcements.
- Speech suppression remaining active too long.
- Virtual PC Cursor changes occurring after the user moved.
- Unnecessary fixed delays.
- Failure to restore focus after timeouts.
- Unbounded retry loops.
- Wrong-target operations.
- State surviving when it should be reset.

Test fast and slow browser responses, delayed accessibility tree updates, rapid repeated commands, temporary network failures, and switching tabs during pending operations.

Prefer observing actual state transitions over arbitrary sleep durations.

Retries must be bounded and context-aware.

Do not attempt to solve all timing problems by increasing delays.

Use deterministic delay injection in isolated test environments where practical.

Test asynchronous operations completing in different orders.

Verify that abandoned jobs cannot unexpectedly modify the current accessibility state.

## 21. Full workflow and transition testing

Individual command testing is not sufficient.

Test complete realistic workflows that combine multiple features.

For example:

### Workflow A: Reading and replying

Open Inbox, select a conversation, open the thread chooser, select an older message, read it, reply, send, resume reading, return to the chooser, return to the message list, and navigate to the next conversation.

Verify every intermediate and final accessibility state.

### Workflow B: Searching and management

Search for messages, open a result, read it, archive it, verify the appropriate surviving result receives focus, undo, and reopen the restored conversation.

### Workflow C: Draft recovery

Open a message, start a reply, type content, cancel sending, continue editing, save the draft, locate it in Drafts, reopen it, and send it.

### Workflow D: Attachments

Open a conversation, select an older message containing attachments, preview an attachment, close it, resume reading, forward the message, and restore the correct context after sending.

### Workflow E: Cross-application restoration

Read a message, switch to Calendar, inspect an event, create or edit a test event, save it, switch back to Gmail, and resume reading the original message.

### Workflow F: Interrupted operations

Begin an operation that schedules asynchronous work, immediately switch tabs or applications, wait for the pending job to complete or expire, and verify that it did not steal focus.

Generate additional workflows from the discovered command inventory and state-transition map.

For every workflow, verify not only that the action succeeds, but that the next logical command works immediately.

This is especially important after sending, saving, deleting, archiving, closing dialogs, and returning from other applications.

## 22. Long-session, randomized, and combination testing

Do not restart JAWS or refresh Gmail between every test.

Many defects only appear after a series of operations in the same session.

Perform long sequential workflows involving:

- Reading.
- Thread choosers.
- Replying.
- Forwarding.
- Sending.
- Draft management.
- Searching.
- Folder switching.
- Selection.
- Deleting.
- Archiving.
- Undo.
- Attachments.
- Switching browser tabs.
- Switching applications.
- Moving between Gmail and Calendar.
- Creating and editing events.

Run reproducible randomized sequences of valid keyboard operations against disposable test data.

Use a state-aware generator so randomized destructive actions cannot escape the designated test environment.

Record the random seed, starting state, and exact sequence whenever a failure occurs.

Test interrupting operations with Escape and switching applications while jobs are pending.

Look for memory growth, crashes, hangs, progressive slowdown, unexpected speech, and corruption of internal state.

Test repeated execution of particularly sensitive workflows, including sending replies and restoring older conversation messages.

Use a meaningful number of repetitions for timing-sensitive tests and report the actual counts.

A workflow must remain reliable throughout repeated use, not merely immediately after restarting JAWS.

## 23. Audit the regression framework itself

I already have regression testing, yet bugs continue to return.

Do not assume that existing regression tests are meaningful merely because they pass.

Audit the tests for:

- Weak assertions.
- Missing assertions.
- Incomplete coverage.
- Excessive mocking.
- False positives.
- Tests that never exercise the actual defective code.
- Tests that verify implementation details rather than user-facing behavior.
- Tests that only verify compilation.
- Tests that only search source code for expected strings.
- Tests that only verify that functions execute.
- Tests that ignore focus.
- Tests that ignore cursor state.
- Tests that ignore speech.
- Tests that ignore message identity.
- Tests that ignore the next logical action.
- Tests that automatically reset state and therefore hide long-session defects.
- Tests that accidentally run against stale compiled files.

Source-text checks can supplement behavioral tests, but they must not substitute for them.

For example, finding a call to a focus restoration function in the source code does not prove that focus was actually restored.

A test that verifies that an email was sent but does not verify where focus landed afterward is incomplete.

Review every previously fixed defect that can be identified from repository history, existing documentation, and bug reports.

Determine whether a corresponding regression test would actually detect the original failure.

Record gaps and strengthen the relevant tests.

## 24. Mutation testing: prove that the tests detect bugs

Perform controlled mutation testing in an isolated working copy or dedicated test environment.

Deliberately introduce representative defects and verify that the regression framework detects them.

Include mutations such as:

- Disable focus restoration after sending.
- Restore the wrong conversation.
- Restore the newest message instead of the original older message.
- Leave the Virtual PC Cursor disabled after opening a reader.
- Leave Forms Mode active in an inappropriate context.
- Announce success twice.
- Suppress a required announcement.
- Announce success before completion.
- Restore the wrong row.
- Use stale message identity.
- Break selection synchronization.
- Break Escape navigation.
- Allow an old timer to steal focus.
- Introduce an asynchronous timing failure.
- Reuse state from the wrong draft.
- Allow a canceled operation to continue.
- Restore focus to the wrong calendar event.
- Execute the same operation twice.

If the tests still pass when a representative defect is introduced, the relevant tests are inadequate.

Strengthen them until they detect the defect or document the specific technical limitation preventing effective automated detection.

Report:

- Number of meaningful mutations attempted.
- Number detected.
- Number that escaped detection.
- Number that were invalid or equivalent.
- Tests responsible for detection.
- Improvements made to the framework.
- Remaining limitations.

Do not manipulate production data or deploy intentionally defective builds into my ordinary JAWS environment.

If safe isolation for live mutation testing cannot be established, use an isolated test environment or mark those cases blocked.

Restore the unmodified implementation after every mutation.

Verify that the original tests pass again after restoration.

## 25. Permanent regression framework

Build or expand the existing framework rather than replacing it unnecessarily.

Include, where technically practical:

- Static source checks.
- Keyboard mapping coverage checks.
- Documentation consistency checks.
- JAWS compilation tests.
- Accessibility XML fixtures.
- Mocked state-transition tests.
- PowerShell tests.
- Installation and rollback tests.
- Automated live keyboard workflows.
- UI Automation focus logging.
- JAWS Speech History assertions.
- Virtual reading position verification.
- Before-and-after state comparisons.
- Workflow tests.
- Timing tests.
- Long-session tests.
- Mutation testing.
- Previously reported bug reproductions.

The portable README references Test-Standalone.ps1 and Watch-GmailSession.ps1.

Determine whether these exist in the development repository. If they are missing, determine whether suitable replacements are needed.

Every discovered defect should receive an effective regression test whenever technically possible.

For each defect, demonstrate that the regression test fails against the defective behavior and passes after the fix.

Where this cannot be automated, create a reproducible manual acceptance test.

Avoid invasive diagnostics that destabilize JAWS.

Do not log private message contents, recipients, credentials, or other sensitive information unnecessarily.

Provide a documented way to enable detailed diagnostic logging and disable it during normal use.

Create convenient test entry points so future coding agents can efficiently run:

- Quick smoke tests.
- Targeted tests for a particular feature.
- Tests for shared accessibility mechanisms.
- The complete regression suite.
- Live JAWS integration tests.
- Mutation tests.
- Release verification tests.

Clearly distinguish which tests require a particular environment, test account, JAWS version, or hardware.

## 26. Bug-fixing methodology

For every failure:

1. Reproduce it reliably.
2. Capture the starting state.
3. Capture the actual failure.
4. Establish the expected behavior.
5. Identify the root cause.
6. Identify other features using the same underlying mechanism.
7. Create a regression test that detects the failure when possible.
8. Implement a targeted, maintainable repair.
9. Compile the scripts.
10. Verify the correct build is running.
11. Retest the original failure.
12. Test related operations.
13. Run the appropriate regression suite.
14. Document the fix and supporting evidence.

Do not fix symptoms by indiscriminately:

- Adding delays.
- Suppressing more speech.
- Forcing the Virtual PC Cursor off.
- Sending extra keystrokes.
- Refreshing the browser.
- Resetting all internal state.
- Restarting JAWS.
- Moving focus to arbitrary controls.

These approaches may conceal defects without actually correcting them.

Do not introduce regressions while fixing another feature.

Do not remove functionality to make tests pass.

Do not weaken test assertions to obtain passing results.

Do not change documented expected behavior simply because the current implementation fails to meet it.

When changing a shared function, identify all its callers and relevant workflows.

Retest those workflows, not just the workflow that originally exposed the bug.

## 27. Compatibility, installation, and packaging

Verify claimed compatibility with JAWS 2024, 2025, 2026, and 2027 in Chrome and Edge.

Verify which environments are actually available.

Clearly distinguish live verification, compilation-only verification, and unavailable environments.

Test desktop and laptop keyboard layouts.

Audit:

- Vendor script merging.
- Compatibility definitions.
- Duplicate functions.
- Function signatures.
- Version-specific APIs.
- Keyboard map generation.
- Installation.
- Updates.
- Existing customization backups.
- Restore.
- Uninstall.
- Portable installation.
- Manual prebuilt installation.
- PowerShell-restricted environments.
- Failed compilation.
- Partial installation.
- Interrupted installation.
- Version detection.
- Language detection.

Ensure restoring the previous installation preserves existing user customizations.

Do not modify unrelated JAWS scripts.

Verify that source files, compiled scripts, generated files, keyboard mappings, version announcements, documentation, and distribution packages correspond to the corrected implementation.

Do not patch only generated or compiled files while leaving the primary source broken.

Test installation and upgrade scenarios on controlled environments or copies where practical.

Verify that the distribution does not include personal logs, credentials, private test data, temporary files, or unrelated development artifacts.

Test the final distribution itself rather than assuming successful testing of the development installation guarantees that the release package works.

## 28. Testing safety and privacy

Use a dedicated test account or explicitly identified disposable test messages, drafts, and calendar events.

Do not:

- Send test messages to real contacts without approval.
- Delete personal emails.
- Permanently delete real data.
- Modify real appointments.
- Send real invitations.
- Join real meetings.
- Activate microphones or cameras unnecessarily.
- Change unrelated system settings.
- Modify unrelated JAWS customizations.
- Expose private email or calendar content.
- Publish credentials or personal information in diagnostic logs.

Test actual sending only using an approved test recipient or controlled test account.

Do not automatically choose a real recipient merely because the mailbox contains their address.

Confirm the account and target before executing destructive or external actions.

If a test requires an unavailable resource or potentially destructive action that has not been authorized, mark that specific test blocked and continue with other work.

Maintain recoverable backups.

Do not request unnecessary confirmations for ordinary, safe development activities.

## 29. Persistent project documentation and cross-platform handoff

Create or maintain the following files:

### RELEASE_PLAN.md

Project phases, priorities, dependencies, acceptance criteria, model recommendations, and current progress.

### MASTER_TEST_PROMPT.md

Preserve this entire master prompt as the permanent project specification.

### ACCESSIBILITY_CONTRACT.md

Universal focus, speech, navigation, cursor-state, and reliability requirements.

### TEST_PLAN.md

Comprehensive feature coverage and testing methodology.

### TEST_MATRIX.csv

Individual test cases, expected behavior, results, and evidence.

### FUNCTION_COVERAGE.md

Every source function and its associated test coverage.

### STATE_TRANSITIONS.md

Application contexts, state ownership, focus transitions, restoration requirements, and cancellation behavior.

### BUG_TRACKER.md

Defects, severity, reproduction steps, root causes, affected features, fixes, and regression tests.

### REGRESSION_TESTS.md

Instructions for executing the regression framework.

### MUTATION_RESULTS.md

Mutation testing findings and improvements to test effectiveness.

### TEST_RESULTS.md

Actual verified results, evidence, environments, build identity, and verification status.

### AGENTS.md

Permanent instructions for Codex and other coding agents.

### GEMINI.md

Instructions for Gemini referencing the shared project specifications and acceptance criteria.

### HANDOFF.md

Current progress, verified checkpoint, working-tree state, outstanding defects, next tasks, environment details, commands, known blockers, and recommended next model.

### RELEASE_CHECKLIST.md

Release acceptance criteria and current readiness.

Preserve and extend existing equivalent documentation where appropriate. Avoid maintaining multiple contradictory sources of truth.

Update these files incrementally as work progresses.

Do not leave all documentation until the end.

If coding credits expire, another agent must be able to resume without needing the previous conversation history.

At every meaningful checkpoint, record:

- What changed.
- Why it changed.
- What was tested.
- Which build was tested.
- What passed.
- What failed.
- What remains untested.
- Which files are involved.
- The exact commands needed to resume.
- The next recommended task.
- The recommended model and reasoning level.

Keep HANDOFF.md concise enough for a new agent to understand quickly without consuming excessive credits rereading the entire project.

## 30. Independent adversarial review

Before release, recommend an independent review by another capable coding model or platform.

The independent reviewer must not merely confirm that the existing tests pass.

Instruct the reviewer to actively search for:

- Incorrect assumptions.
- Incomplete test coverage.
- Weak assertions.
- False-positive tests.
- Focus restoration failures.
- Cursor-state failures.
- Race conditions.
- Wrong-target operations.
- Data-loss risks.
- Speech defects.
- Previously fixed bugs that could return.
- Packaging problems.
- Undocumented limitations.

The reviewer should independently inspect high-risk implementation areas, select representative live workflows where possible, and challenge the validity of existing test evidence.

Do not instruct the reviewer to trust earlier claims of correctness without evidence.

Have the reviewer record findings before undertaking extensive modifications.

Where practical, separate independent review from implementation so that defects are identified without introducing unnecessary competing architectural changes.

Use the independent review results to establish the next prioritized repair phase.

## 31. Recommended release stabilization phases

Use the following as the initial project structure, adjusting it based on findings.

### Phase 1: Baseline and regression framework audit

Recommended model: GPT-6.2 Sol High.

- Establish the baseline.
- Inspect existing tests.
- Inventory all functions and bindings.
- Identify test gaps.
- Establish expected behavior.
- Create the release plan.
- Identify why previous defects may have escaped detection.
- Preserve the master specification and accessibility contract.

### Phase 2: Shared accessibility architecture

Recommended model: GPT-6.2 Sol High.

- Reproduce the post-send focus restoration defect.
- Audit shared focus and cursor mechanisms.
- Establish state transitions.
- Address underlying causes of recurring defects.
- Add behavioral regression coverage.
- Test related workflows.

### Phase 3: Comprehensive Gmail verification

Recommended model: GPT-6.2 Sol Medium or High as justified.

- Execute the Gmail test matrix.
- Repair defects.
- Verify all user-facing functionality.
- Test complete workflows.
- Strengthen regression coverage.

### Phase 4: Calendar and launcher verification

Recommended model: GPT-6.2 Sol Medium.

- Execute Calendar and launcher test matrices.
- Repair defects.
- Verify application switching and state restoration.

### Phase 5: Timing, long-session, and mutation testing

Recommended model: GPT-6.2 Sol Medium, escalating difficult findings to High or Astra.

- Exercise timing-sensitive operations.
- Run randomized workflows.
- Test long-session stability.
- Prove regression test effectiveness through mutation testing.

### Phase 6: Independent review

Recommended model: Gemini Carbon High, Claude Opus, or another capable independent model.

- Challenge previous implementation decisions.
- Challenge regression coverage.
- Look for remaining defects.
- Review actual test evidence.

### Phase 7: Resolve independent findings

Recommended model: GPT-6.2 Sol High, escalating to Astra only where justified.

- Reproduce independent findings.
- Repair confirmed defects.
- Add regression coverage.
- Retest affected features.

### Phase 8: Compatibility, packaging, and release candidate

Recommended model: GPT-6.2 Sol Medium or High.

- Verify installation and upgrade.
- Verify available compatibility environments.
- Build and test the actual distribution.
- Run the release regression suite.
- Synchronize documentation.

### Phase 9: Final release readiness review

Recommended model: a capable independent model, using stronger reasoning where necessary.

- Review remaining defects.
- Verify release acceptance criteria.
- Identify unsupported claims.
- Confirm that unresolved issues are documented.
- Produce a release recommendation.

Do not treat these model assignments as rigid requirements.

Recommend switching models only when it provides a meaningful improvement in capability, independence, or credit efficiency.

## 32. Release readiness and definition of done

The application is not considered fully verified merely because it compiles, launches, or completes primary operations.

Release readiness requires:

- Every custom keyboard binding inventoried.
- Every user-facing feature covered.
- Every internal function accounted for.
- Every applicable major workflow tested.
- Every known defect resolved or explicitly documented.
- Focus restoration verified.
- Virtual PC Cursor transitions verified.
- Forms Mode transitions verified.
- Spoken feedback verified.
- Selection and destructive-operation safety verified.
- Effective regression tests.
- Mutation testing results reviewed.
- Long-session testing completed.
- Available compatibility environments tested.
- Installation and rollback verified.
- Documentation synchronized.
- Updated distribution packages generated and verified.
- Independent review completed where available.

Known wrong-target operations, data-loss risks, crashes, inaccessible core workflows, and unrecoverable focus failures are release blockers.

Report actual test counts:

- Passed.
- Failed.
- Blocked.
- Not tested.
- Live JAWS verified.
- Automated behavioral verification.
- Static or compilation-only verification.

Do not combine these categories in a way that exaggerates confidence.

Do not claim that the software is bug-free.

Do not claim that all functionality has been tested when environmental limitations prevented verification.

Recommend at least 20 hours of normal real-world use without significant accessibility failures, restarting the target after substantial relevant fixes.

This real-world usage requirement must be based on actual user testing or recorded evidence, not an invented test result.

Recommend a small external beta involving experienced JAWS users with different configurations.

Collect beta findings, reproduce confirmed defects, and add regression tests.

Do not delay release indefinitely in pursuit of theoretical perfection. Distinguish genuine release blockers from minor, documented limitations.

## 33. Required format at the end of each phase or session

Provide a concise progress report containing:

1. Phase completed or current phase.
2. Verified accomplishments.
3. Defects discovered.
4. Defects corrected.
5. Tests added or improved.
6. Actual test results.
7. Current build and checkpoint.
8. Remaining problems.
9. Environmental blockers.
10. Next recommended task.
11. Recommended next model.
12. Recommended reasoning level.
13. Whether I should continue in Codex or switch platforms.
14. Exact resume prompt.

If there is no meaningful reason to switch models, continue automatically.

If a stronger or cheaper model would provide a meaningful benefit, stop at a verified checkpoint and explain the recommendation.

Do not wait until credits are nearly exhausted to preserve progress.

## 34. Immediate instructions

Begin now.

First, inspect the existing repository, current scripts, installed build, test infrastructure, documentation, and working-tree state.

Preserve existing work.

Save this master prompt in MASTER_TEST_PROMPT.md.

Create or update RELEASE_PLAN.md and the persistent accessibility contract.

Establish the baseline and investigate whether existing regression tests actually verify the user experience.

Determine whether tests would detect the exact post-send focus restoration defect I described.

Prioritize that defect and any shared architectural problems contributing to it.

Reproduce failures before repairing them whenever practical.

Then continue systematically through the project according to the release plan.

Do not stop after producing a plan.

Do not stop after fixing the first bug.

Do not stop merely because the existing regression suite passes.

Do not spend the entire session generating documentation without conducting meaningful technical investigation.

Continue until the current phase is complete, a model switch is justified, or a genuine technical blocker prevents further progress.

The ultimate goal is a production-quality accessibility application that a blind person can confidently use throughout an entire workday without constantly encountering small, disruptive accessibility failures.

I want to stop discovering bugs that should already have been caught by regression testing. I want permanent improvements to both the application and the development process.