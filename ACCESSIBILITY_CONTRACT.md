# Accessibility contract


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
26. Ordinary production usage must remain strictly script-only (extractable into the JAWS user settings directory with no companion executables, WebView2 host, browser extensions, extra runtimes, administrator privileges, Leasey dependency, or mandatory external scripting runtime such as PowerShell). Optional enhancements must never block a native JAWS alternative.
