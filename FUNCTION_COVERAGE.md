# Function coverage inventory

Working-tree definitions and bindings. Line numbers refer to the 1.1.5 baseline. A symbol entry is inventory only. See TEST_MATRIX.csv for behavioral evidence. Vendor originals are external. Review injected hooks in Manage-GmailStandalone.ps1.

| Kind | Source | Symbol |
| --- | --- | --- |
| Prototype | jaws-only/GmailActions.jss:3 | GfjFocusListRow |
| function | jaws-only/GmailActions.jss:23 | GfjSendOnControl |
| function | jaws-only/GmailActions.jss:33 | GfjShowAttachments |
| Scheduled callback | jaws-only/GmailActions.jss:66 | GfjRunJob |
| function | jaws-only/GmailActions.jss:69 | GfjOpenAttachment |
| Script | jaws-only/GmailActions.jss:91 | GfjAttachments |
| function | jaws-only/GmailActions.jss:99 | GfjDraftRoot |
| function | jaws-only/GmailActions.jss:146 | GfjHasOpenDraft |
| function | jaws-only/GmailActions.jss:151 | GfjFocusOpenDraftBody |
| function | jaws-only/GmailActions.jss:166 | GfjDraftKey |
| function | jaws-only/GmailActions.jss:171 | GfjIsSendConfirmSkipped |
| function | jaws-only/GmailActions.jss:175 | GfjSetSendConfirmSkipped |
| function | jaws-only/GmailActions.jss:179 | GfjConfirmSendScriptPath |
| function | jaws-only/GmailActions.jss:190 | GfjConfirmSendResultPath |
| function | jaws-only/GmailActions.jss:196 | GfjStartConfirmedSend |
| Scheduled callback | jaws-only/GmailActions.jss:202 | GfjRunJob |
| function | jaws-only/GmailActions.jss:205 | GfjRunConfirmedSend |
| function | jaws-only/GmailActions.jss:230 | GfjConfirmedSendTimedOut |
| function | jaws-only/GmailActions.jss:237 | GfjConsumePendingSendConfirm |
| function | jaws-only/GmailActions.jss:258 | GfjShowBuiltinSendPrompt |
| function | jaws-only/GmailActions.jss:272 | GfjLaunchSendConfirmDialog |
| Scheduled callback | jaws-only/GmailActions.jss:292 | GfjRunJob |
| function | jaws-only/GmailActions.jss:296 | GfjCheckSendConfirmResult |
| Scheduled callback | jaws-only/GmailActions.jss:314 | GfjRunJob |
| function | jaws-only/GmailActions.jss:321 | GfjDraftPrompt |
| Scheduled callback | jaws-only/GmailActions.jss:370 | GfjRunJob |
| function | jaws-only/GmailActions.jss:374 | GfjInvokeUiaDraftButton |
| function | jaws-only/GmailActions.jss:420 | GfjUiaDraftContainer |
| function | jaws-only/GmailActions.jss:464 | GfjDraftFieldNameMatches |
| function | jaws-only/GmailActions.jss:480 | GfjCleanRecipientChipName |
| function | jaws-only/GmailActions.jss:501 | GfjCountRecipientInputsInContainer |
| function | jaws-only/GmailActions.jss:529 | GfjGetFocusedRecipientChips |
| function | jaws-only/GmailActions.jss:596 | GfjSpeakDraftRecipientsContext |
| function | jaws-only/GmailActions.jss:610 | GfjFindUiaDraftFieldByType |
| function | jaws-only/GmailActions.jss:627 | GfjFindUiaDraftField |
| function | jaws-only/GmailActions.jss:636 | GfjFindUiaDraftLinkByType |
| function | jaws-only/GmailActions.jss:653 | GfjFindUiaDraftLink |
| function | jaws-only/GmailActions.jss:659 | GfjActivateUiaElem |
| function | jaws-only/GmailActions.jss:674 | GfjFocusUiaFieldNow |
| function | jaws-only/GmailActions.jss:692 | GfjTryDraftFieldJump |
| function | jaws-only/GmailActions.jss:747 | GfjRunDraftFieldJump |
| function | jaws-only/GmailActions.jss:780 | GfjDraftFieldTimedOut |
| function | jaws-only/GmailActions.jss:784 | GfjFinishDraftAction |
| function | jaws-only/GmailActions.jss:817 | GfjApplyDraftChoice |
| Scheduled callback | jaws-only/GmailActions.jss:840 | GfjRunJob |
| function | jaws-only/GmailActions.jss:897 | GfjRunDraftActivate |
| function | jaws-only/GmailActions.jss:952 | GfjDraftActivateTimedOut |
| Script | jaws-only/GmailActions.jss:959 | GfjSend |
| Script | jaws-only/GmailActions.jss:969 | GfjToggleConfirmSend |
| Script | jaws-only/GmailActions.jss:983 | GfjInbox |
| Script | jaws-only/GmailActions.jss:1002 | GfjSearch |
| Script | jaws-only/GmailActions.jss:1019 | GfjUndo |
| Script | jaws-only/GmailActions.jss:1045 | GfjAttachFiles |
| Script | jaws-only/GmailActions.jss:1083 | GfjPrint |
| Script | jaws-only/GmailActions.jss:1097 | GfjProfileCheck |
| Script | jaws-only/GmailActions.jss:1107 | GfjToggleStandalone |
| Prototype | jaws-only/GmailCompat.jss:4 | RestrictToElementsWithUniqueIDs |
| Prototype | jaws-only/GmailCompat.jss:5 | MoveToElementWithUniqueID |
| Prototype | jaws-only/GmailCompat.jss:6 | GfjOpeningReader |
| Prototype | jaws-only/GmailCompat.jss:7 | GfjBeginAutoBodyRead |
| Prototype | jaws-only/GmailCompat.jss:8 | GfjHandleQuickNavKeyMode |
| Prototype | jaws-only/GmailCompat.jss:9 | GfjRestoreManageSpeech |
| Prototype | jaws-only/GmailCompat.jss:10 | GfjOnAutoFinish |
| Prototype | jaws-only/GmailCompat.jss:11 | GfjHandleInlineDraftFocus |
| function | jaws-only/GmailCompat.jss:20 | GetGMailNodeAttribute |
| function | jaws-only/GmailCompat.jss:27 | IsFocusOnMenu |
| function | jaws-only/GmailCompat.jss:36 | SetFocusToGMailXMLDomElement |
| function | jaws-only/GmailCompat.jss:48 | GetGMailFocusedGridRow |
| function | jaws-only/GmailCompat.jss:57 | GetGMailFocusedMessageGrid |
| function | jaws-only/GmailCompat.jss:90 | IsGMailThreadMessageAtLevel |
| function | jaws-only/GmailCompat.jss:104 | GetFocusedGMailThreadMessageID |
| function | jaws-only/GmailCompat.jss:116 | SilentlyToggleVPC |
| function | jaws-only/GmailCompat.jss:130 | VirtualCursorChangedEvent |
| function | jaws-only/GmailCompat.jss:135 | RestrictToConversationMessage |
| function | jaws-only/GmailCompat.jss:143 | RestoreConversationMessageRestriction |
| function | jaws-only/GmailCompat.jss:151 | SetQuickNavKeyModeForConversationMessage |
| function | jaws-only/GmailCompat.jss:161 | VirtualizeConversationMessage |
| function | jaws-only/GmailCompat.jss:178 | DevirtualizeConversationMessage |
| function | jaws-only/GmailCompat.jss:190 | HandleConversationMessageFocus |
| function | jaws-only/GmailCompat.jss:217 | ProcessEventOnFocusChangedEventEx |
| function | jaws-only/GmailCompat.jss:225 | AutoFinishEvent |
| Prototype | jaws-only/GmailList.jss:3 | GfjBeginListFocus |
| Prototype | jaws-only/GmailList.jss:4 | GfjApplyRangeSelection |
| Prototype | jaws-only/GmailList.jss:5 | GfjToolbarActions |
| Prototype | jaws-only/GmailList.jss:6 | GfjDispatchManagement |
| Prototype | jaws-only/GmailList.jss:7 | GfjManagedListActionXml |
| Prototype | jaws-only/GmailList.jss:8 | GfjRestoreManagementFocus |
| Prototype | jaws-only/GmailList.jss:9 | GfjArmDeleteFeedback |
| Prototype | jaws-only/GmailList.jss:10 | GfjFolderDialog |
| Prototype | jaws-only/GmailList.jss:11 | GfjInvokeUiaCheckbox |
| Prototype | jaws-only/GmailList.jss:12 | GfjIsUiaRowChecked |
| function | jaws-only/GmailList.jss:110 | GfjListSubjectCell |
| function | jaws-only/GmailList.jss:116 | GfjListSender |
| function | jaws-only/GmailList.jss:122 | GfjListDate |
| function | jaws-only/GmailList.jss:132 | GfjListRowIdentity |
| function | jaws-only/GmailList.jss:143 | GfjListSummary |
| function | jaws-only/GmailList.jss:166 | GfjEndQuietList |
| function | jaws-only/GmailList.jss:171 | GfjClearFocusVerify |
| function | jaws-only/GmailList.jss:180 | GfjScheduleFocusVerify |
| Scheduled callback | jaws-only/GmailList.jss:193 | GfjVerifyListFocus |
| function | jaws-only/GmailList.jss:196 | GfjClearInstantDelete |
| function | jaws-only/GmailList.jss:208 | GfjRefocusBtbZeroShift |
| function | jaws-only/GmailList.jss:220 | GfjFindSurvivingUiaSibling |
| function | jaws-only/GmailList.jss:281 | GfjInstantDeleteFallback |
| function | jaws-only/GmailList.jss:326 | GfjHandleInstantDeleteFocus |
| function | jaws-only/GmailList.jss:398 | GfjVerifyListFocus |
| Scheduled callback | jaws-only/GmailList.jss:419 | GfjVerifyListFocus |
| Scheduled callback | jaws-only/GmailList.jss:429 | GfjVerifyListFocus |
| Scheduled callback | jaws-only/GmailList.jss:451 | GfjVerifyListFocus |
| Scheduled callback | jaws-only/GmailList.jss:463 | GfjVerifyListFocus |
| function | jaws-only/GmailList.jss:467 | GfjClearQuietList |
| function | jaws-only/GmailList.jss:474 | GfjArmQuietList |
| Scheduled callback | jaws-only/GmailList.jss:479 | GfjEndQuietList |
| function | jaws-only/GmailList.jss:482 | GfjQuietListSpeech |
| function | jaws-only/GmailList.jss:506 | GfjRestoreManageSpeech |
| function | jaws-only/GmailList.jss:521 | GfjFinishToggleSpeech |
| function | jaws-only/GmailList.jss:531 | GfjMuteManageSpeech |
| Scheduled callback | jaws-only/GmailList.jss:537 | GfjRestoreManageSpeech |
| function | jaws-only/GmailList.jss:540 | GfjFocusListRow |
| function | jaws-only/GmailList.jss:579 | GfjGridKey |
| function | jaws-only/GmailList.jss:585 | GfjFindGridInDocument |
| function | jaws-only/GmailList.jss:594 | GfjListRowsInDocument |
| function | jaws-only/GmailList.jss:600 | GfjSelectedRowsInGrid |
| function | jaws-only/GmailList.jss:613 | GfjRowPosition |
| function | jaws-only/GmailList.jss:624 | GfjToggleRow |
| function | jaws-only/GmailList.jss:631 | GfjHasListKey |
| function | jaws-only/GmailList.jss:639 | GfjSelectedRows |
| function | jaws-only/GmailList.jss:652 | GfjFindListRow |
| function | jaws-only/GmailList.jss:664 | GfjResetRange |
| function | jaws-only/GmailList.jss:673 | GfjRangeMatches |
| function | jaws-only/GmailList.jss:683 | GfjRowInRange |
| function | jaws-only/GmailList.jss:687 | GfjCachedRowIsSelected |
| function | jaws-only/GmailList.jss:692 | GfjCanFastNativeArrow |
| function | jaws-only/GmailList.jss:701 | GfjFastUiaArrow |
| function | jaws-only/GmailList.jss:757 | GfjMoveByBtb |
| function | jaws-only/GmailList.jss:813 | GfjMoveList |
| function | jaws-only/GmailList.jss:940 | GfjApplyRangeSelection |
| function | jaws-only/GmailList.jss:971 | GfjBeginListFocus |
| function | jaws-only/GmailList.jss:984 | GfjCompleteListFocus |
| function | jaws-only/GmailList.jss:1036 | GfjListFocusTimedOut |
| function | jaws-only/GmailList.jss:1048 | GfjUiaRowSelectBox |
| function | jaws-only/GmailList.jss:1059 | GfjIsSpecificUiaRowChecked |
| function | jaws-only/GmailList.jss:1074 | GfjFastExtendArrow |
| function | jaws-only/GmailList.jss:1164 | GfjFastKeepArrow |
| Script | jaws-only/GmailList.jss:1205 | GfjExtendUp |
| Script | jaws-only/GmailList.jss:1210 | GfjExtendDown |
| Script | jaws-only/GmailList.jss:1215 | GfjListUp |
| Script | jaws-only/GmailList.jss:1220 | GfjListDown |
| Script | jaws-only/GmailList.jss:1225 | GfjPlainUp |
| Script | jaws-only/GmailList.jss:1247 | GfjPlainDown |
| Script | jaws-only/GmailList.jss:1269 | GfjListHome |
| Script | jaws-only/GmailList.jss:1273 | GfjListEnd |
| Script | jaws-only/GmailList.jss:1277 | GfjListPageUp |
| Script | jaws-only/GmailList.jss:1281 | GfjListPageDown |
| Script | jaws-only/GmailList.jss:1285 | GfjToggleSelection |
| Scheduled callback | jaws-only/GmailList.jss:1311 | GfjFinishToggleSpeech |
| Scheduled callback | jaws-only/GmailList.jss:1342 | GfjFinishToggleSpeech |
| function | jaws-only/GmailList.jss:1352 | GfjEndDeleteFeedback |
| function | jaws-only/GmailList.jss:1359 | GfjArmDeleteFeedback |
| Scheduled callback | jaws-only/GmailList.jss:1366 | GfjEndDeleteFeedback |
| function | jaws-only/GmailList.jss:1369 | GfjArmSendFeedback |
| function | jaws-only/GmailList.jss:1374 | GfjInDeleteFeedback |
| function | jaws-only/GmailList.jss:1379 | GfjInQuietManagement |
| function | jaws-only/GmailList.jss:1389 | GfjMuteDeleteFeedback |
| function | jaws-only/GmailList.jss:1423 | GfjQuietRowChange |
| function | jaws-only/GmailList.jss:1432 | GfjSuppressNameChanged |
| function | jaws-only/GmailList.jss:1446 | GfjSuppressDescriptionChanged |
| function | jaws-only/GmailList.jss:1455 | ShouldProcessLiveRegion |
| function | jaws-only/GmailList.jss:1460 | SpeakLiveRegionEvent |
| function | jaws-only/GmailList.jss:1465 | NameChangedEvent |
| function | jaws-only/GmailList.jss:1470 | DescriptionChangedEvent |
| function | jaws-only/GmailList.jss:1475 | ObjStateChangedEvent |
| function | jaws-only/GmailList.jss:1480 | ActiveItemChangedEvent |
| function | jaws-only/GmailList.jss:1485 | ValueChangedEvent |
| function | jaws-only/GmailList.jss:1490 | SelectionChangedEvent |
| function | jaws-only/GmailList.jss:1495 | TextSelectedEvent |
| function | jaws-only/GmailList.jss:1500 | FocusChangedEvent |
| function | jaws-only/GmailList.jss:1505 | MSAAAlertEvent |
| function | jaws-only/GmailList.jss:1510 | UIANotificationEvent |
| function | jaws-only/GmailList.jss:1515 | GfjManagementGrid |
| function | jaws-only/GmailList.jss:1527 | GfjManagementRows |
| function | jaws-only/GmailList.jss:1533 | GfjTitleMatchesFolder |
| function | jaws-only/GmailList.jss:1541 | GfjSurvivingRow |
| function | jaws-only/GmailList.jss:1554 | GfjConversationAction |
| function | jaws-only/GmailList.jss:1628 | GfjInvokeUiaCheckbox |
| function | jaws-only/GmailList.jss:1643 | GfjIsUiaRowChecked |
| function | jaws-only/GmailList.jss:1665 | GfjStartFastUiaDelete |
| Scheduled callback | jaws-only/GmailList.jss:1760 | GfjInstantDeleteFallback |
| Scheduled callback | jaws-only/GmailList.jss:1800 | GfjInstantDeleteFallback |
| Scheduled callback | jaws-only/GmailList.jss:1893 | GfjInstantDeleteFallback |
| function | jaws-only/GmailList.jss:1913 | GfjRunFastDelete |
| Scheduled callback | jaws-only/GmailList.jss:1948 | GfjInstantDeleteFallback |
| function | jaws-only/GmailList.jss:2076 | GfjFastDeleteTimedOut |
| function | jaws-only/GmailList.jss:2094 | GfjManagedListAction |
| function | jaws-only/GmailList.jss:2104 | GfjManagedListActionXml |
| function | jaws-only/GmailList.jss:2234 | GfjQuietManagementFocus |
| function | jaws-only/GmailList.jss:2238 | GfjToolbarActions |
| function | jaws-only/GmailList.jss:2248 | GfjDispatchManagement |
| function | jaws-only/GmailList.jss:2294 | GfjRunManagement |
| function | jaws-only/GmailList.jss:2437 | GfjRestoreManagementFocus |
| function | jaws-only/GmailList.jss:2455 | GfjManagementTimedOut |
| Script | jaws-only/GmailList.jss:2467 | GfjDelete |
| Script | jaws-only/GmailList.jss:2471 | GfjDeleteOutlook |
| Script | jaws-only/GmailList.jss:2475 | GfjArchive |
| Script | jaws-only/GmailList.jss:2479 | GfjMarkRead |
| Script | jaws-only/GmailList.jss:2483 | GfjMarkUnread |
| Script | jaws-only/GmailList.jss:2487 | GfjMoveTo |
| Script | jaws-only/GmailList.jss:2491 | GfjNextUnread |
| Script | jaws-only/GmailList.jss:2538 | GfjStatusSummary |
| Script | jaws-only/GmailList.jss:2593 | GfjToggleStar |
| Script | jaws-only/GmailList.jss:2645 | GfjReportSpam |
| Script | jaws-only/GmailList.jss:2698 | GfjLabelsMenu |
| function | jaws-only/GmailList.jss:2725 | GfjRunFoldersFromList |
| Script | jaws-only/GmailList.jss:2743 | GfjFolders |
| function | jaws-only/GmailList.jss:2747 | GfjFolderDialog |
| Scheduled callback | jaws-only/GmailList.jss:2783 | GfjRunJob |
| Scheduled callback | jaws-only/GmailList.jss:2794 | GfjRunJob |
| function | jaws-only/GmailList.jss:2797 | GfjOpenFolder |
| Binding | jaws-only/GmailStandalone.jkm:2 | Common Keys / Control+Shift+F12 / GfjProfileCheck |
| Binding | jaws-only/GmailStandalone.jkm:3 | Common Keys / RightArrow / GfjOpenThread |
| Binding | jaws-only/GmailStandalone.jkm:4 | Common Keys / Alt+Shift+T / GfjThreadChooser |
| Binding | jaws-only/GmailStandalone.jkm:5 | Common Keys / Escape / GfjBack |
| Binding | jaws-only/GmailStandalone.jkm:6 | Common Keys / Control+N / GfjCompose |
| Binding | jaws-only/GmailStandalone.jkm:7 | Common Keys / Alt+Control+N / GfjNewBrowserWindow |
| Binding | jaws-only/GmailStandalone.jkm:8 | Common Keys / Control+R / GfjReply |
| Binding | jaws-only/GmailStandalone.jkm:9 | Common Keys / Control+Shift+R / GfjReplyAll |
| Binding | jaws-only/GmailStandalone.jkm:10 | Common Keys / Control+F / GfjForward |
| Binding | jaws-only/GmailStandalone.jkm:11 | Common Keys / Control+Enter / GfjSend |
| Binding | jaws-only/GmailStandalone.jkm:12 | Common Keys / Control+Shift+I / GfjInbox |
| Binding | jaws-only/GmailStandalone.jkm:13 | Common Keys / Control+E / GfjSearch |
| Binding | jaws-only/GmailStandalone.jkm:14 | Common Keys / Alt+Shift+H / GfjAttachments |
| Binding | jaws-only/GmailStandalone.jkm:15 | Common Keys / UpArrow / GfjPlainUp |
| Binding | jaws-only/GmailStandalone.jkm:16 | Common Keys / DownArrow / GfjPlainDown |
| Binding | jaws-only/GmailStandalone.jkm:17 | Common Keys / Home / GfjListHome |
| Binding | jaws-only/GmailStandalone.jkm:18 | Common Keys / End / GfjListEnd |
| Binding | jaws-only/GmailStandalone.jkm:19 | Common Keys / PageUp / GfjListPageUp |
| Binding | jaws-only/GmailStandalone.jkm:20 | Common Keys / PageDown / GfjListPageDown |
| Binding | jaws-only/GmailStandalone.jkm:21 | Common Keys / Shift+UpArrow / GfjExtendUp |
| Binding | jaws-only/GmailStandalone.jkm:22 | Common Keys / Shift+DownArrow / GfjExtendDown |
| Binding | jaws-only/GmailStandalone.jkm:23 | Common Keys / Control+UpArrow / GfjListUp |
| Binding | jaws-only/GmailStandalone.jkm:24 | Common Keys / Control+DownArrow / GfjListDown |
| Binding | jaws-only/GmailStandalone.jkm:25 | Common Keys / Control+Space / GfjToggleSelection |
| Binding | jaws-only/GmailStandalone.jkm:26 | Common Keys / Delete / GfjDelete |
| Binding | jaws-only/GmailStandalone.jkm:27 | Common Keys / Control+D / GfjDeleteOutlook |
| Binding | jaws-only/GmailStandalone.jkm:28 | Common Keys / Control+Shift+A / GfjArchive |
| Binding | jaws-only/GmailStandalone.jkm:29 | Common Keys / Control+Q / GfjMarkRead |
| Binding | jaws-only/GmailStandalone.jkm:30 | Common Keys / Control+U / GfjMarkUnread |
| Binding | jaws-only/GmailStandalone.jkm:31 | Common Keys / Control+Shift+V / GfjMoveTo |
| Binding | jaws-only/GmailStandalone.jkm:32 | Common Keys / Control+Shift+L / GfjLabelsMenu |
| Binding | jaws-only/GmailStandalone.jkm:33 | Common Keys / Control+Shift+S / GfjToggleStar |
| Binding | jaws-only/GmailStandalone.jkm:34 | Common Keys / Control+Shift+J / GfjReportSpam |
| Binding | jaws-only/GmailStandalone.jkm:35 | Common Keys / Control+Shift+U / GfjNextUnread |
| Binding | jaws-only/GmailStandalone.jkm:36 | Common Keys / Alt+Shift+S / GfjStatusSummary |
| Binding | jaws-only/GmailStandalone.jkm:37 | Common Keys / Alt+Shift+A / GfjAttachFiles |
| Binding | jaws-only/GmailStandalone.jkm:38 | Common Keys / Control+P / GfjPrint |
| Binding | jaws-only/GmailStandalone.jkm:39 | Common Keys / Alt+1 / GfjHeaderFrom |
| Binding | jaws-only/GmailStandalone.jkm:40 | Common Keys / Alt+2 / GfjHeaderOrFolders |
| Binding | jaws-only/GmailStandalone.jkm:41 | Common Keys / Alt+3 / GfjHeaderTo |
| Binding | jaws-only/GmailStandalone.jkm:42 | Common Keys / Alt+4 / GfjHeaderCc |
| Binding | jaws-only/GmailStandalone.jkm:43 | Common Keys / Alt+5 / GfjHeaderSubject |
| Binding | jaws-only/GmailStandalone.jkm:44 | Common Keys / Alt+UpArrow / GfjPriorThreadMessage |
| Binding | jaws-only/GmailStandalone.jkm:45 | Common Keys / Alt+DownArrow / GfjNextThreadMessage |
| Binding | jaws-only/GmailStandalone.jkm:46 | Common Keys / Control+Period / GfjNextConversation |
| Binding | jaws-only/GmailStandalone.jkm:47 | Common Keys / Control+Comma / GfjPriorConversation |
| Binding | jaws-only/GmailStandalone.jkm:48 | Common Keys / Alt+Shift+U / GfjUndo |
| Binding | jaws-only/GmailStandalone.jkm:49 | Common Keys / Alt+Shift+C / GfjToggleConfirmSend |
| Binding | jaws-only/GmailStandalone.jkm:50 | Common Keys / Alt+Shift+L / GfjToggleStandalone |
| Binding | jaws-only/GmailStandalone.jkm:53 | Desktop Keys / Shift+UpArrow / GfjExtendUp |
| Binding | jaws-only/GmailStandalone.jkm:54 | Desktop Keys / Shift+DownArrow / GfjExtendDown |
| Binding | jaws-only/GmailStandalone.jkm:57 | Laptop Keys / Home / GfjListHome |
| Binding | jaws-only/GmailStandalone.jkm:58 | Laptop Keys / End / GfjListEnd |
| Binding | jaws-only/GmailStandalone.jkm:59 | Laptop Keys / PageUp / GfjListPageUp |
| Binding | jaws-only/GmailStandalone.jkm:60 | Laptop Keys / PageDown / GfjListPageDown |
| Binding | jaws-only/GmailStandalone.jkm:61 | Laptop Keys / Shift+UpArrow / GfjExtendUp |
| Binding | jaws-only/GmailStandalone.jkm:62 | Laptop Keys / Shift+DownArrow / GfjExtendDown |
| Binding | jaws-only/GmailStandalone.jkm:63 | Laptop Keys / Control+U / GfjMarkUnread |
| Binding | jaws-only/GmailStandalone.jkm:64 | Laptop Keys / Alt+Shift+U / GfjUndo |
| Binding | jaws-only/GmailStandalone.jkm:65 | Laptop Keys / Alt+Shift+C / GfjToggleConfirmSend |
| Binding | jaws-only/GmailStandalone.jkm:66 | Laptop Keys / RightArrow / GfjOpenThread |
| Binding | jaws-only/GmailStandalone.jkm:67 | Laptop Keys / Alt+Shift+L / GfjToggleStandalone |
| Binding | jaws-only/GmailStandalone.jkm:68 | Laptop Keys / Alt+Control+N / GfjNewBrowserWindow |
| Binding | jaws-only/GmailStandalone.jkm:69 | Laptop Keys / Alt+Shift+T / GfjThreadChooser |
| Binding | jaws-only/GmailStandalone.jkm:70 | Laptop Keys / Alt+Shift+S / GfjStatusSummary |
| Binding | jaws-only/GmailStandalone.jkm:71 | Laptop Keys / Alt+Shift+A / GfjAttachFiles |
| Binding | jaws-only/GmailStandalone.jkm:72 | Laptop Keys / Control+Shift+U / GfjNextUnread |
| Binding | jaws-only/GmailStandalone.jkm:73 | Laptop Keys / Control+Shift+S / GfjToggleStar |
| Binding | jaws-only/GmailStandalone.jkm:74 | Laptop Keys / Control+Shift+J / GfjReportSpam |
| Binding | jaws-only/GmailStandalone.jkm:75 | Laptop Keys / Control+Shift+L / GfjLabelsMenu |
| Binding | jaws-only/GmailStandalone.jkm:76 | Laptop Keys / Alt+1 / GfjHeaderFrom |
| Binding | jaws-only/GmailStandalone.jkm:77 | Laptop Keys / Alt+2 / GfjHeaderOrFolders |
| Binding | jaws-only/GmailStandalone.jkm:78 | Laptop Keys / Alt+3 / GfjHeaderTo |
| Binding | jaws-only/GmailStandalone.jkm:79 | Laptop Keys / Alt+4 / GfjHeaderCc |
| Binding | jaws-only/GmailStandalone.jkm:80 | Laptop Keys / Alt+5 / GfjHeaderSubject |
| Binding | jaws-only/GmailStandalone.jkm:81 | Laptop Keys / Alt+UpArrow / GfjPriorThreadMessage |
| Binding | jaws-only/GmailStandalone.jkm:82 | Laptop Keys / Alt+DownArrow / GfjNextThreadMessage |
| Binding | jaws-only/GmailStandalone.jkm:83 | Laptop Keys / Control+Period / GfjNextConversation |
| Binding | jaws-only/GmailStandalone.jkm:84 | Laptop Keys / Control+Comma / GfjPriorConversation |
| Binding | jaws-only/GmailStandalone.jkm:85 | Laptop Keys / Control+P / GfjPrint |
| Binding | jaws-only/GmailStandalone.jkm:88 | Virtual Keys / Home / GfjListHome |
| Binding | jaws-only/GmailStandalone.jkm:89 | Virtual Keys / End / GfjListEnd |
| Binding | jaws-only/GmailStandalone.jkm:90 | Virtual Keys / PageUp / GfjListPageUp |
| Binding | jaws-only/GmailStandalone.jkm:91 | Virtual Keys / PageDown / GfjListPageDown |
| Binding | jaws-only/GmailStandalone.jkm:92 | Virtual Keys / Control+U / GfjMarkUnread |
| Binding | jaws-only/GmailStandalone.jkm:93 | Virtual Keys / Alt+Shift+U / GfjUndo |
| Binding | jaws-only/GmailStandalone.jkm:94 | Virtual Keys / Alt+Shift+C / GfjToggleConfirmSend |
| Binding | jaws-only/GmailStandalone.jkm:95 | Virtual Keys / RightArrow / GfjOpenThread |
| Binding | jaws-only/GmailStandalone.jkm:96 | Virtual Keys / Alt+Shift+L / GfjToggleStandalone |
| Binding | jaws-only/GmailStandalone.jkm:97 | Virtual Keys / Alt+Control+N / GfjNewBrowserWindow |
| Binding | jaws-only/GmailStandalone.jkm:98 | Virtual Keys / Alt+Shift+T / GfjThreadChooser |
| Binding | jaws-only/GmailStandalone.jkm:99 | Virtual Keys / Alt+Shift+S / GfjStatusSummary |
| Binding | jaws-only/GmailStandalone.jkm:100 | Virtual Keys / Alt+Shift+A / GfjAttachFiles |
| Binding | jaws-only/GmailStandalone.jkm:101 | Virtual Keys / Alt+1 / GfjHeaderFrom |
| Binding | jaws-only/GmailStandalone.jkm:102 | Virtual Keys / Alt+2 / GfjHeaderOrFolders |
| Binding | jaws-only/GmailStandalone.jkm:103 | Virtual Keys / Alt+3 / GfjHeaderTo |
| Binding | jaws-only/GmailStandalone.jkm:104 | Virtual Keys / Alt+4 / GfjHeaderCc |
| Binding | jaws-only/GmailStandalone.jkm:105 | Virtual Keys / Alt+5 / GfjHeaderSubject |
| Binding | jaws-only/GmailStandalone.jkm:106 | Virtual Keys / Alt+UpArrow / GfjPriorThreadMessage |
| Binding | jaws-only/GmailStandalone.jkm:107 | Virtual Keys / Alt+DownArrow / GfjNextThreadMessage |
| Binding | jaws-only/GmailStandalone.jkm:108 | Virtual Keys / Control+Period / GfjNextConversation |
| Binding | jaws-only/GmailStandalone.jkm:109 | Virtual Keys / Control+Comma / GfjPriorConversation |
| Binding | jaws-only/GmailStandalone.jkm:110 | Virtual Keys / Control+P / GfjPrint |
| Prototype | jaws-only/GmailStandalone.jss:3 | GfjRestoreManageSpeech |
| Prototype | jaws-only/GmailStandalone.jss:4 | GfjClearFocusVerify |
| Prototype | jaws-only/GmailStandalone.jss:5 | GfjVerifyListFocus |
| Prototype | jaws-only/GmailStandalone.jss:6 | GfjScheduleFocusVerify |
| Prototype | jaws-only/GmailStandalone.jss:7 | GfjClearInstantDelete |
| Prototype | jaws-only/GmailStandalone.jss:8 | GfjHandleInstantDeleteFocus |
| Prototype | jaws-only/GmailStandalone.jss:9 | GfjArmDeleteFeedback |
| Prototype | jaws-only/GmailStandalone.jss:10 | GfjArmSendFeedback |
| Prototype | jaws-only/GmailStandalone.jss:11 | GfjEndDeleteFeedback |
| Prototype | jaws-only/GmailStandalone.jss:12 | GfjArmQuietList |
| Prototype | jaws-only/GmailStandalone.jss:13 | GfjRunFastDelete |
| Prototype | jaws-only/GmailStandalone.jss:14 | GfjFastDeleteTimedOut |
| Prototype | jaws-only/GmailStandalone.jss:15 | GfjRunDraftActivate |
| Prototype | jaws-only/GmailStandalone.jss:16 | GfjDraftActivateTimedOut |
| Prototype | jaws-only/GmailStandalone.jss:17 | GfjToggleRow |
| Prototype | jaws-only/GmailStandalone.jss:18 | GfjTitleMatchesFolder |
| Prototype | jaws-only/GmailStandalone.jss:19 | GfjListRowIdentity |
| Prototype | jaws-only/GmailStandalone.jss:20 | GfjListSummary |
| Prototype | jaws-only/GmailStandalone.jss:21 | GfjDraftPrompt |
| Prototype | jaws-only/GmailStandalone.jss:22 | GfjRunFoldersFromList |
| Prototype | jaws-only/GmailStandalone.jss:23 | GfjTryDraftFieldJump |
| Prototype | jaws-only/GmailStandalone.jss:24 | GfjRunDraftFieldJump |
| Prototype | jaws-only/GmailStandalone.jss:25 | GfjDraftFieldTimedOut |
| Prototype | jaws-only/GmailStandalone.jss:26 | GfjCheckSendConfirmResult |
| Prototype | jaws-only/GmailStandalone.jss:27 | GfjConsumePendingSendConfirm |
| Prototype | jaws-only/GmailStandalone.jss:28 | GfjRunConfirmedSend |
| Prototype | jaws-only/GmailStandalone.jss:29 | GfjConfirmedSendTimedOut |
| Prototype | jaws-only/GmailStandalone.jss:30 | GfjHasOpenDraft |
| Prototype | jaws-only/GmailStandalone.jss:31 | GfjFocusOpenDraftBody |
| Prototype | jaws-only/GmailStandalone.jss:32 | GfjGetVirtualLineNumber |
| Prototype | jaws-only/GmailStandalone.jss:33 | GfjRestoreSavedVirtualLine |
| Prototype | jaws-only/GmailStandalone.jss:34 | GfjClearSavedReturnPosition |
| Prototype | jaws-only/GmailStandalone.jss:35 | GfjLoadSavedSessionForReturn |
| Prototype | jaws-only/GmailStandalone.jss:36 | GfjRunReturnRestore |
| Prototype | jaws-only/GmailStandalone.jss:37 | GfjScheduleReturnRestore |
| function | jaws-only/GmailStandalone.jss:146 | GfjInGmail |
| function | jaws-only/GmailStandalone.jss:151 | GfjHandleQuickNavKeyMode |
| function | jaws-only/GmailStandalone.jss:167 | GfjInConversationReader |
| function | jaws-only/GmailStandalone.jss:171 | GfjInEditor |
| function | jaws-only/GmailStandalone.jss:183 | GfjInInlineDraft |
| function | jaws-only/GmailStandalone.jss:228 | GfjHandleInlineDraftFocus |
| function | jaws-only/GmailStandalone.jss:240 | GfjHasDialogAncestorFast |
| function | jaws-only/GmailStandalone.jss:256 | GfjCanNavigate |
| function | jaws-only/GmailStandalone.jss:273 | GfjCancelJob |
| function | jaws-only/GmailStandalone.jss:285 | GfjClearReaderSettling |
| function | jaws-only/GmailStandalone.jss:293 | GfjArmReaderSettling |
| Scheduled callback | jaws-only/GmailStandalone.jss:296 | GfjClearReaderSettling |
| function | jaws-only/GmailStandalone.jss:299 | GfjForgetConversation |
| function | jaws-only/GmailStandalone.jss:314 | GfjXmlText |
| function | jaws-only/GmailStandalone.jss:321 | GfjNodeName |
| function | jaws-only/GmailStandalone.jss:329 | GfjRowSubject |
| function | jaws-only/GmailStandalone.jss:336 | GfjRowKey |
| function | jaws-only/GmailStandalone.jss:348 | GfjFocusedGridRow |
| function | jaws-only/GmailStandalone.jss:383 | GfjRememberRow |
| function | jaws-only/GmailStandalone.jss:397 | GfjThreadList |
| function | jaws-only/GmailStandalone.jss:403 | GfjMessageKey |
| function | jaws-only/GmailStandalone.jss:416 | GfjFocusedMessage |
| function | jaws-only/GmailStandalone.jss:434 | GfjFocusedMessageKey |
| function | jaws-only/GmailStandalone.jss:438 | GfjSenderText |
| function | jaws-only/GmailStandalone.jss:450 | GfjSenderFromNodes |
| function | jaws-only/GmailStandalone.jss:459 | GfjMessageSender |
| function | jaws-only/GmailStandalone.jss:474 | GfjMessageHeading |
| function | jaws-only/GmailStandalone.jss:484 | GfjClearQuietBack |
| function | jaws-only/GmailStandalone.jss:489 | GfjArmQuietBack |
| Scheduled callback | jaws-only/GmailStandalone.jss:492 | GfjClearQuietBack |
| function | jaws-only/GmailStandalone.jss:495 | GfjQuietBackSpeech |
| function | jaws-only/GmailStandalone.jss:508 | GfjMessageLabel |
| function | jaws-only/GmailStandalone.jss:513 | GfjMessageByKey |
| function | jaws-only/GmailStandalone.jss:521 | GfjReadMessage |
| function | jaws-only/GmailStandalone.jss:540 | GfjOpeningReader |
| function | jaws-only/GmailStandalone.jss:545 | GfjBeginAutoBodyRead |
| function | jaws-only/GmailStandalone.jss:555 | GfjCheckConversationHeading |
| function | jaws-only/GmailStandalone.jss:594 | GfjEnsureVirtualCursor |
| function | jaws-only/GmailStandalone.jss:607 | GfjHandleFormsMode |
| function | jaws-only/GmailStandalone.jss:616 | FormsModeEvent |
| function | jaws-only/GmailStandalone.jss:621 | GfjMovePastMessageHeader |
| function | jaws-only/GmailStandalone.jss:648 | GfjPositionAtBody |
| function | jaws-only/GmailStandalone.jss:724 | GfjGoBackToList |
| function | jaws-only/GmailStandalone.jss:748 | GfjShowThread |
| Scheduled callback | jaws-only/GmailStandalone.jss:765 | GfjRunJob |
| function | jaws-only/GmailStandalone.jss:768 | GfjDoThread |
| function | jaws-only/GmailStandalone.jss:832 | GfjRestoreRow |
| function | jaws-only/GmailStandalone.jss:876 | GfjInvokeBack |
| function | jaws-only/GmailStandalone.jss:905 | GfjRunJob |
| Scheduled callback | jaws-only/GmailStandalone.jss:931 | GfjRunJob |
| Scheduled callback | jaws-only/GmailStandalone.jss:944 | GfjRunJob |
| Scheduled callback | jaws-only/GmailStandalone.jss:1103 | GfjRunJob |
| function | jaws-only/GmailStandalone.jss:1146 | GfjStartJob |
| Scheduled callback | jaws-only/GmailStandalone.jss:1159 | GfjRunJob |
| function | jaws-only/GmailStandalone.jss:1162 | GfjOpenInboxRow |
| function | jaws-only/GmailStandalone.jss:1221 | GfjHandleEnter |
| Script | jaws-only/GmailStandalone.jss:1232 | Enter |
| Script | jaws-only/GmailStandalone.jss:1243 | GfjOpenThread |
| Script | jaws-only/GmailStandalone.jss:1254 | GfjThreadChooser |
| Script | jaws-only/GmailStandalone.jss:1263 | GfjBack |
| function | jaws-only/GmailStandalone.jss:1319 | GfjComposeShortcut |
| function | jaws-only/GmailStandalone.jss:1351 | GfjConversationSubject |
| function | jaws-only/GmailStandalone.jss:1363 | GfjHeaderFieldValue |
| function | jaws-only/GmailStandalone.jss:1420 | GfjSpeakHeaderField |
| Script | jaws-only/GmailStandalone.jss:1452 | GfjHeaderFrom |
| Script | jaws-only/GmailStandalone.jss:1457 | GfjHeaderOrFolders |
| Script | jaws-only/GmailStandalone.jss:1471 | GfjHeaderTo |
| Script | jaws-only/GmailStandalone.jss:1476 | GfjHeaderCc |
| Script | jaws-only/GmailStandalone.jss:1481 | GfjHeaderSubject |
| function | jaws-only/GmailStandalone.jss:1486 | GfjStepThreadMessage |
| Script | jaws-only/GmailStandalone.jss:1547 | GfjPriorThreadMessage |
| Script | jaws-only/GmailStandalone.jss:1551 | GfjNextThreadMessage |
| function | jaws-only/GmailStandalone.jss:1555 | GfjStepConversation |
| Script | jaws-only/GmailStandalone.jss:1584 | GfjNextConversation |
| Script | jaws-only/GmailStandalone.jss:1588 | GfjPriorConversation |
| function | jaws-only/GmailStandalone.jss:1592 | GfjHandleBrailleObjectName |
| function | jaws-only/GmailStandalone.jss:1613 | BrailleAddObjectName |
| Script | jaws-only/GmailStandalone.jss:1618 | GfjCompose |
| Script | jaws-only/GmailStandalone.jss:1622 | GfjNewBrowserWindow |
| Script | jaws-only/GmailStandalone.jss:1627 | GfjReply |
| Script | jaws-only/GmailStandalone.jss:1631 | GfjReplyAll |
| Script | jaws-only/GmailStandalone.jss:1635 | GfjForward |
| function | jaws-only/GmailStandalone.jss:1639 | GfjShouldKeepVirtualCursor |
| function | jaws-only/GmailStandalone.jss:1652 | GfjRestoreReturnFocus |
| function | jaws-only/GmailStandalone.jss:1688 | GfjGetVirtualLineNumber |
| function | jaws-only/GmailStandalone.jss:1698 | GfjRestoreSavedVirtualLine |
| function | jaws-only/GmailStandalone.jss:1719 | GfjClearSavedReturnPosition |
| function | jaws-only/GmailStandalone.jss:1733 | GfjLoadSavedSessionForReturn |
| function | jaws-only/GmailStandalone.jss:1749 | GfjScheduleReturnRestore |
| Scheduled callback | jaws-only/GmailStandalone.jss:1754 | GfjRunReturnRestore |
| function | jaws-only/GmailStandalone.jss:1757 | GfjRunReturnRestore |
| function | jaws-only/GmailStandalone.jss:1782 | GfjOnAutoFinish |
| function | jaws-only/GmailStandalone.jss:1802 | GfjRunVpcOffGuard |
| Scheduled callback | jaws-only/GmailStandalone.jss:1825 | GfjRunVpcOffGuard |
| function | jaws-only/GmailStandalone.jss:1831 | GfjScheduleVpcOff |
| Scheduled callback | jaws-only/GmailStandalone.jss:1843 | GfjRunVpcOffGuard |
| function | jaws-only/GmailStandalone.jss:1846 | GfjOnAutoStart |
| function | jaws-only/GmailStandalone.jss:1857 | AutoStartEvent |
| function | jaws-only/GmailStandalone.jss:1862 | GfjHandleDocumentLoaded |
| function | jaws-only/GmailStandalone.jss:1870 | DocumentLoadedEvent |
| function | jaws-only/GmailStandalone.jss:1875 | GfjHandleHotKeyHelp |
| Script | jaws-only/GmailStandalone.jss:1923 | HotKeyHelp |
| function | jaws-only/GmailStandalone.jss:1928 | GfjHandleScreenSensitiveHelp |
| Script | jaws-only/GmailStandalone.jss:1951 | ScreenSensitiveHelp |
| function | jaws-only/Manage-GmailStandalone.ps1:20 | Get-JawsProgramDir |
| function | jaws-only/Manage-GmailStandalone.ps1:50 | Get-InstalledJawsVersions |
| function | jaws-only/Manage-GmailStandalone.ps1:60 | Get-JawsLanguages |
| function | jaws-only/Manage-GmailStandalone.ps1:80 | Get-ReceiptPath |
| function | jaws-only/Manage-GmailStandalone.ps1:93 | Get-VendorGmailSource |
| function | jaws-only/Manage-GmailStandalone.ps1:112 | Assert-FileHash |
| function | jaws-only/Manage-GmailStandalone.ps1:119 | Restore-OriginalFiles |
| function | jaws-only/Manage-GmailStandalone.ps1:131 | Invoke-RestoreTarget |
| function | jaws-only/Manage-GmailStandalone.ps1:163 | Test-JawsDefaultJsdHas |
| function | jaws-only/Manage-GmailStandalone.ps1:178 | Get-JslParamNames |
| function | jaws-only/Manage-GmailStandalone.ps1:188 | Test-JslHasDefinition |
| function | jaws-only/Manage-GmailStandalone.ps1:196 | Remove-JslDefinition |
| function | jaws-only/Manage-GmailStandalone.ps1:204 | Get-JslPrototypeFromSource |
| function | jaws-only/Manage-GmailStandalone.ps1:212 | Inject-JslHookIntoVendor |
| function | jaws-only/Manage-GmailStandalone.ps1:236 | Build-MergedSource |
| script | jaws-only/Manage-GmailStandalone.ps1:249 | ScriptFileName |
| function | jaws-only/Manage-GmailStandalone.ps1:307 | GetFSXMLDomDocUnrestricted |
| function | jaws-only/Manage-GmailStandalone.ps1:315 | GetObjectIA2Attribute |
| function | jaws-only/Manage-GmailStandalone.ps1:323 | GMailAppendContextPart |
| function | jaws-only/Manage-GmailStandalone.ps1:356 | FocusRedirectedOnFocusChangedEventEx |
| function | jaws-only/Manage-GmailStandalone.ps1:485 | Invoke-InstallOrBuildTarget |
| function | jaws-only/Manage-GmailStandalone.ps1:613 | Build-CalendarSource |
| function | jaws-only/Manage-GmailStandalone.ps1:626 | GetFSXMLDomDocUnrestricted |
| function | jaws-only/Manage-GmailStandalone.ps1:634 | GetObjectIA2Attribute |
| function | jaws-only/Manage-GmailStandalone.ps1:642 | Invoke-CalendarInstallOrBuildTarget |
| function | jaws-only/Run-GmailAudit.ps1:18 | Log |
| function | jaws-only/Run-GmailAudit.ps1:29 | Get-TopWindowElement |
| function | jaws-only/Run-GmailAudit.ps1:52 | Get-WebDocumentElement |
| function | jaws-only/Run-GmailAudit.ps1:65 | Get-FocusInfo |
| function | jaws-only/Run-GmailAudit.ps1:110 | Clear-JawsHistory |
| function | jaws-only/Run-GmailAudit.ps1:114 | Get-JawsHistory |
| function | jaws-only/Run-GmailAudit.ps1:131 | Dump-VisibleControls |
| function | jaws-only/Run-GmailAudit.ps1:154 | Invoke-UiaElement |
| function | jaws-only/Run-GmailAudit.ps1:164 | Select-JawsDialogItem |
| function | jaws-only/Run-GmailAudit.ps1:212 | Wait-MessageReturn |
| function | jaws-only/Run-GmailAudit.ps1:221 | Get-AuditRows |
| function | jaws-only/Run-GmailAudit.ps1:228 | Save-AuditTarget |
| function | jaws-only/Run-GmailAudit.ps1:240 | Confirm-AuditUndo |
| function | jaws-only/Run-GmailAudit.ps1:245 | Invoke-JawsStep |
| function | jaws-only/Test-Standalone.ps1:3 | Assert-Equal |
| function | jaws-only/Test-Standalone.ps1:7 | Get-Selector |
| function | jaws-only/Test-Standalone.ps1:50 | Log |
| function | jaws-only/Test-Standalone.ps1:51 | Get-AuditRows |
| function | jaws-only/Test-Standalone.ps1:326 | Get-CalSelector |
| script | jaws-only/Test-Standalone.ps1:699 | ScriptFileName |
| function | jaws-only/Test-Standalone.ps1:705 | AutoStartEvent |
| function | jaws-only/Test-Standalone.ps1:709 | DocumentLoadedEvent |
| function | jaws-only/Test-Standalone.ps1:713 | FormsModeEvent |
| function | jaws-only/Test-Standalone.ps1:717 | BrailleAddObjectName |
| function | jaws-only/Test-Standalone.ps1:721 | ShouldProcessLiveRegion |
| function | jaws-only/Test-Standalone.ps1:725 | SpeakLiveRegionEvent |
| function | jaws-only/Test-Standalone.ps1:729 | NameChangedEvent |
| function | jaws-only/Test-Standalone.ps1:733 | DescriptionChangedEvent |
| function | jaws-only/Test-Standalone.ps1:737 | FocusChangedEvent |
| Script | jaws-only/Test-Standalone.ps1:741 | HotKeyHelp |
| Script | jaws-only/Test-Standalone.ps1:745 | ScreenSensitiveHelp |
| function | jaws-only/Watch-GmailSession.ps1:17 | Write-Log |
| function | jaws-only/Watch-GmailSession.ps1:22 | Get-TopWindowElement |
| function | jaws-only/Watch-GmailSession.ps1:42 | Get-ElementSummary |
| function | jaws-only/Watch-GmailSession.ps1:77 | Log-VisibleButtons |
| function | jaws-only/calendar/GcalActions.jss:3 | GcalBuildEventSummary |
| function | jaws-only/calendar/GcalActions.jss:27 | GcalHandleEventDetailsOpen |
| function | jaws-only/calendar/GcalActions.jss:63 | GcalHandleEditOpen |
| function | jaws-only/calendar/GcalActions.jss:85 | GcalHandleDeletePopup |
| function | jaws-only/calendar/GcalActions.jss:112 | GcalHandleRsvpPopup |
| Scheduled callback | jaws-only/calendar/GcalActions.jss:150 | GcalRunJob |
| function | jaws-only/calendar/GcalActions.jss:153 | GcalHandleRsvpChoiceResult |
| function | jaws-only/calendar/GcalActions.jss:183 | GcalHandleJoinPopup |
| function | jaws-only/calendar/GcalActions.jss:210 | GcalHandleEditorAction |
| function | jaws-only/calendar/GcalActions.jss:242 | GcalHandleEventChooserResult |
| function | jaws-only/calendar/GcalActions.jss:260 | GcalHandleCalendarToggle |
| function | jaws-only/calendar/GcalActions.jss:282 | GcalBeginPopupAction |
| Script | jaws-only/calendar/GcalActions.jss:316 | Enter |
| Script | jaws-only/calendar/GcalActions.jss:345 | UpALevel |
| Scheduled callback | jaws-only/calendar/GcalActions.jss:379 | GcalRunJob |
| Script | jaws-only/calendar/GcalActions.jss:393 | GcalNewEvent |
| Script | jaws-only/calendar/GcalActions.jss:414 | GcalEditEvent |
| Script | jaws-only/calendar/GcalActions.jss:426 | GcalSaveEvent |
| Script | jaws-only/calendar/GcalActions.jss:447 | JAWSDelete |
| Script | jaws-only/calendar/GcalActions.jss:455 | GcalDeleteEvent |
| function | jaws-only/calendar/GcalActions.jss:463 | GcalRunEventChooser |
| Scheduled callback | jaws-only/calendar/GcalActions.jss:498 | GcalRunJob |
| Script | jaws-only/calendar/GcalActions.jss:501 | SayNextCharacter |
| Script | jaws-only/calendar/GcalActions.jss:509 | GcalEventChooser |
| function | jaws-only/calendar/GcalActions.jss:516 | GcalHandleCopyPopup |
| function | jaws-only/calendar/GcalActions.jss:566 | GcalJumpEditorField |
| Script | jaws-only/calendar/GcalActions.jss:611 | GcalRsvp |
| Script | jaws-only/calendar/GcalActions.jss:616 | GcalJoinMeeting |
| Script | jaws-only/calendar/GcalActions.jss:621 | GcalCopyEventOrLink |
| Script | jaws-only/calendar/GcalActions.jss:632 | GcalScheduleBriefing |
| Script | jaws-only/calendar/GcalActions.jss:691 | GcalNextUpcomingEvent |
| Script | jaws-only/calendar/GcalActions.jss:738 | GcalCalendars |
| Scheduled callback | jaws-only/calendar/GcalActions.jss:781 | GcalRunJob |
| Script | jaws-only/calendar/GcalActions.jss:784 | GcalUndo |
| Script | jaws-only/calendar/GcalActions.jss:797 | GcalNewBrowserWindow |
| Script | jaws-only/calendar/GcalActions.jss:802 | GcalToggleStandalone |
| Script | jaws-only/calendar/GcalActions.jss:821 | GcalProfileCheck |
| Script | jaws-only/calendar/GcalActions.jss:829 | HotKeyHelp |
| Script | jaws-only/calendar/GcalActions.jss:873 | ScreenSensitiveHelp |
| Prototype | jaws-only/calendar/GcalCore.jss:10 | GetFSXMLDomDoc |
| Prototype | jaws-only/calendar/GcalCore.jss:11 | GetFSXMLDomDocUnrestricted |
| Prototype | jaws-only/calendar/GcalCore.jss:12 | GetFSXMLElementNode |
| Prototype | jaws-only/calendar/GcalCore.jss:13 | GetXMLDomNodeText |
| Prototype | jaws-only/calendar/GcalCore.jss:14 | GetObjectIA2Attribute |
| Prototype | jaws-only/calendar/GcalCore.jss:15 | RestrictToElementsWithUniqueIDs |
| Prototype | jaws-only/calendar/GcalCore.jss:16 | MoveToElementWithUniqueID |
| Prototype | jaws-only/calendar/GcalCore.jss:18 | GcalHandleEventDetailsOpen |
| Prototype | jaws-only/calendar/GcalCore.jss:19 | GcalHandleEditOpen |
| Prototype | jaws-only/calendar/GcalCore.jss:20 | GcalHandleDeletePopup |
| Prototype | jaws-only/calendar/GcalCore.jss:21 | GcalHandleRsvpPopup |
| Prototype | jaws-only/calendar/GcalCore.jss:22 | GcalHandleJoinPopup |
| Prototype | jaws-only/calendar/GcalCore.jss:23 | GcalHandleCopyPopup |
| Prototype | jaws-only/calendar/GcalCore.jss:24 | GcalJumpEditorField |
| Prototype | jaws-only/calendar/GcalCore.jss:25 | GcalHandleEditorAction |
| Prototype | jaws-only/calendar/GcalCore.jss:26 | GcalHandleCalendarToggle |
| Prototype | jaws-only/calendar/GcalCore.jss:27 | GcalHandleEventChooserResult |
| Prototype | jaws-only/calendar/GcalCore.jss:28 | GcalHandleRsvpChoiceResult |
| script | jaws-only/calendar/GcalCore.jss:100 | ScriptFileName |
| function | jaws-only/calendar/GcalCore.jss:104 | GcalDoc |
| function | jaws-only/calendar/GcalCore.jss:110 | GcalAttr |
| function | jaws-only/calendar/GcalCore.jss:117 | GcalCleanText |
| function | jaws-only/calendar/GcalCore.jss:125 | GcalNodeText |
| function | jaws-only/calendar/GcalCore.jss:135 | GcalInCalendar |
| function | jaws-only/calendar/GcalCore.jss:140 | GcalIsFocusOnMenu |
| function | jaws-only/calendar/GcalCore.jss:148 | GcalInEditor |
| function | jaws-only/calendar/GcalCore.jss:161 | GcalHasModalDialog |
| function | jaws-only/calendar/GcalCore.jss:172 | GcalCanNavigate |
| function | jaws-only/calendar/GcalCore.jss:178 | GcalSilentlyToggleVPC |
| function | jaws-only/calendar/GcalCore.jss:185 | GcalShouldKeepVirtualCursor |
| function | jaws-only/calendar/GcalCore.jss:193 | GcalRunVpcOffGuard |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:204 | GcalRunVpcOffGuard |
| function | jaws-only/calendar/GcalCore.jss:210 | GcalScheduleVpcOff |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:220 | GcalRunVpcOffGuard |
| function | jaws-only/calendar/GcalCore.jss:223 | AutoStartEvent |
| function | jaws-only/calendar/GcalCore.jss:229 | DocumentLoadedEvent |
| function | jaws-only/calendar/GcalCore.jss:237 | GcalEndQuiet |
| function | jaws-only/calendar/GcalCore.jss:242 | GcalClearQuiet |
| function | jaws-only/calendar/GcalCore.jss:250 | GcalArmQuiet |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:255 | GcalEndQuiet |
| function | jaws-only/calendar/GcalCore.jss:258 | GcalEndLiveMute |
| function | jaws-only/calendar/GcalCore.jss:262 | GcalArmLiveMute |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:266 | GcalEndLiveMute |
| function | jaws-only/calendar/GcalCore.jss:269 | GcalQuietActive |
| function | jaws-only/calendar/GcalCore.jss:283 | GcalCancelJob |
| function | jaws-only/calendar/GcalCore.jss:292 | GcalStartJob |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:305 | GcalRunJob |
| function | jaws-only/calendar/GcalCore.jss:308 | FocusRedirectedOnFocusChangedEventEx |
| function | jaws-only/calendar/GcalCore.jss:322 | SayObjectTypeAndText |
| function | jaws-only/calendar/GcalCore.jss:327 | ShouldProcessLiveRegion |
| function | jaws-only/calendar/GcalCore.jss:332 | SpeakLiveRegionEvent |
| function | jaws-only/calendar/GcalCore.jss:337 | GcalFriendlyTitle |
| function | jaws-only/calendar/GcalCore.jss:349 | GcalFocusNodeByID |
| function | jaws-only/calendar/GcalCore.jss:356 | GcalActivateNodeByID |
| function | jaws-only/calendar/GcalCore.jss:364 | GcalFocusedEventIndex |
| function | jaws-only/calendar/GcalCore.jss:383 | GcalIsFocusedOnEvent |
| function | jaws-only/calendar/GcalCore.jss:389 | GcalSpeakEvent |
| function | jaws-only/calendar/GcalCore.jss:398 | GcalFocusEventAt |
| function | jaws-only/calendar/GcalCore.jss:415 | GcalMoveEvent |
| function | jaws-only/calendar/GcalCore.jss:462 | GcalAnnounceCurrentView |
| function | jaws-only/calendar/GcalCore.jss:494 | GcalSwitchView |
| function | jaws-only/calendar/GcalCore.jss:511 | GcalSwitchPeriod |
| function | jaws-only/calendar/GcalCore.jss:539 | GcalRestoreCalendarFocus |
| function | jaws-only/calendar/GcalCore.jss:572 | GcalRunJob |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:596 | GcalRunJob |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:700 | GcalRunJob |
| Scheduled callback | jaws-only/calendar/GcalCore.jss:733 | GcalRunJob |
| Script | jaws-only/calendar/GcalCore.jss:750 | SayPriorLine |
| Script | jaws-only/calendar/GcalCore.jss:754 | SayNextLine |
| Script | jaws-only/calendar/GcalCore.jss:758 | JAWSHome |
| Script | jaws-only/calendar/GcalCore.jss:766 | JAWSEnd |
| Script | jaws-only/calendar/GcalCore.jss:774 | JAWSPageUp |
| Script | jaws-only/calendar/GcalCore.jss:778 | JAWSPageDown |
| Script | jaws-only/calendar/GcalCore.jss:782 | GcalViewDay |
| Script | jaws-only/calendar/GcalCore.jss:787 | GcalViewWeek |
| Script | jaws-only/calendar/GcalCore.jss:792 | GcalViewMonth |
| Script | jaws-only/calendar/GcalCore.jss:797 | GcalViewCustom |
| Script | jaws-only/calendar/GcalCore.jss:802 | GcalViewSchedule |
| Script | jaws-only/calendar/GcalCore.jss:807 | GcalEditorField6 |
| Script | jaws-only/calendar/GcalCore.jss:812 | GcalEditorField7 |
| function | jaws-only/calendar/GcalCore.jss:817 | BrailleAddObjectName |
| Script | jaws-only/calendar/GcalCore.jss:828 | GcalPrevPeriod |
| Script | jaws-only/calendar/GcalCore.jss:832 | GcalNextPeriod |
| Script | jaws-only/calendar/GcalCore.jss:836 | GcalToday |
| Script | jaws-only/calendar/GcalCore.jss:844 | GcalGoToDate |
| Script | jaws-only/calendar/GcalCore.jss:855 | GcalSearch |
| Binding | jaws-only/calendar/calendar.google.com.jkm:2 | Common Keys / Control+LeftArrow / GcalPrevPeriod |
| Binding | jaws-only/calendar/calendar.google.com.jkm:3 | Common Keys / Control+RightArrow / GcalNextPeriod |
| Binding | jaws-only/calendar/calendar.google.com.jkm:4 | Common Keys / Alt+1 / GcalViewDay |
| Binding | jaws-only/calendar/calendar.google.com.jkm:5 | Common Keys / Alt+2 / GcalViewWeek |
| Binding | jaws-only/calendar/calendar.google.com.jkm:6 | Common Keys / Alt+3 / GcalViewMonth |
| Binding | jaws-only/calendar/calendar.google.com.jkm:7 | Common Keys / Alt+4 / GcalViewCustom |
| Binding | jaws-only/calendar/calendar.google.com.jkm:8 | Common Keys / Alt+5 / GcalViewSchedule |
| Binding | jaws-only/calendar/calendar.google.com.jkm:9 | Common Keys / Alt+6 / GcalEditorField6 |
| Binding | jaws-only/calendar/calendar.google.com.jkm:10 | Common Keys / Alt+7 / GcalEditorField7 |
| Binding | jaws-only/calendar/calendar.google.com.jkm:11 | Common Keys / Alt+Home / GcalToday |
| Binding | jaws-only/calendar/calendar.google.com.jkm:12 | Common Keys / Control+Shift+T / GcalToday |
| Binding | jaws-only/calendar/calendar.google.com.jkm:13 | Common Keys / Control+G / GcalGoToDate |
| Binding | jaws-only/calendar/calendar.google.com.jkm:14 | Common Keys / Control+E / GcalSearch |
| Binding | jaws-only/calendar/calendar.google.com.jkm:15 | Common Keys / Control+N / GcalNewEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:16 | Common Keys / Alt+Control+N / GcalNewBrowserWindow |
| Binding | jaws-only/calendar/calendar.google.com.jkm:17 | Common Keys / Control+Shift+E / GcalEditEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:18 | Common Keys / Control+S / GcalSaveEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:19 | Common Keys / Control+Enter / GcalSaveEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:20 | Common Keys / Delete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:21 | Common Keys / ExtendedDelete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:22 | Common Keys / Control+D / GcalDeleteEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:23 | Common Keys / Alt+Shift+E / GcalEventChooser |
| Binding | jaws-only/calendar/calendar.google.com.jkm:24 | Common Keys / Alt+Shift+R / GcalRsvp |
| Binding | jaws-only/calendar/calendar.google.com.jkm:25 | Common Keys / Alt+Shift+J / GcalJoinMeeting |
| Binding | jaws-only/calendar/calendar.google.com.jkm:26 | Common Keys / Alt+Shift+Y / GcalCopyEventOrLink |
| Binding | jaws-only/calendar/calendar.google.com.jkm:27 | Common Keys / Alt+Shift+D / GcalScheduleBriefing |
| Binding | jaws-only/calendar/calendar.google.com.jkm:28 | Common Keys / Alt+Shift+N / GcalNextUpcomingEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:29 | Common Keys / Alt+Shift+C / GcalCalendars |
| Binding | jaws-only/calendar/calendar.google.com.jkm:30 | Common Keys / Alt+Shift+U / GcalUndo |
| Binding | jaws-only/calendar/calendar.google.com.jkm:31 | Common Keys / Alt+Shift+L / GcalToggleStandalone |
| Binding | jaws-only/calendar/calendar.google.com.jkm:32 | Common Keys / Control+Shift+F12 / GcalProfileCheck |
| Binding | jaws-only/calendar/calendar.google.com.jkm:35 | Desktop Keys / Control+LeftArrow / GcalPrevPeriod |
| Binding | jaws-only/calendar/calendar.google.com.jkm:36 | Desktop Keys / Control+RightArrow / GcalNextPeriod |
| Binding | jaws-only/calendar/calendar.google.com.jkm:37 | Desktop Keys / Control+N / GcalNewEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:38 | Desktop Keys / Alt+Control+N / GcalNewBrowserWindow |
| Binding | jaws-only/calendar/calendar.google.com.jkm:39 | Desktop Keys / Delete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:40 | Desktop Keys / ExtendedDelete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:41 | Desktop Keys / Control+Shift+F12 / GcalProfileCheck |
| Binding | jaws-only/calendar/calendar.google.com.jkm:44 | Laptop Keys / Control+LeftArrow / GcalPrevPeriod |
| Binding | jaws-only/calendar/calendar.google.com.jkm:45 | Laptop Keys / Control+RightArrow / GcalNextPeriod |
| Binding | jaws-only/calendar/calendar.google.com.jkm:46 | Laptop Keys / Control+N / GcalNewEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:47 | Laptop Keys / Alt+Control+N / GcalNewBrowserWindow |
| Binding | jaws-only/calendar/calendar.google.com.jkm:48 | Laptop Keys / Delete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:49 | Laptop Keys / ExtendedDelete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:50 | Laptop Keys / Alt+Shift+E / GcalEventChooser |
| Binding | jaws-only/calendar/calendar.google.com.jkm:51 | Laptop Keys / Alt+Shift+R / GcalRsvp |
| Binding | jaws-only/calendar/calendar.google.com.jkm:52 | Laptop Keys / Alt+Shift+J / GcalJoinMeeting |
| Binding | jaws-only/calendar/calendar.google.com.jkm:53 | Laptop Keys / Alt+Shift+Y / GcalCopyEventOrLink |
| Binding | jaws-only/calendar/calendar.google.com.jkm:54 | Laptop Keys / Alt+Shift+D / GcalScheduleBriefing |
| Binding | jaws-only/calendar/calendar.google.com.jkm:55 | Laptop Keys / Alt+Shift+N / GcalNextUpcomingEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:56 | Laptop Keys / Alt+Shift+C / GcalCalendars |
| Binding | jaws-only/calendar/calendar.google.com.jkm:57 | Laptop Keys / Alt+Shift+U / GcalUndo |
| Binding | jaws-only/calendar/calendar.google.com.jkm:58 | Laptop Keys / Alt+Shift+L / GcalToggleStandalone |
| Binding | jaws-only/calendar/calendar.google.com.jkm:59 | Laptop Keys / Control+Shift+F12 / GcalProfileCheck |
| Binding | jaws-only/calendar/calendar.google.com.jkm:62 | Virtual Keys / Alt+1 / GcalViewDay |
| Binding | jaws-only/calendar/calendar.google.com.jkm:63 | Virtual Keys / Alt+2 / GcalViewWeek |
| Binding | jaws-only/calendar/calendar.google.com.jkm:64 | Virtual Keys / Alt+3 / GcalViewMonth |
| Binding | jaws-only/calendar/calendar.google.com.jkm:65 | Virtual Keys / Alt+4 / GcalViewCustom |
| Binding | jaws-only/calendar/calendar.google.com.jkm:66 | Virtual Keys / Alt+5 / GcalViewSchedule |
| Binding | jaws-only/calendar/calendar.google.com.jkm:67 | Virtual Keys / Alt+6 / GcalEditorField6 |
| Binding | jaws-only/calendar/calendar.google.com.jkm:68 | Virtual Keys / Alt+7 / GcalEditorField7 |
| Binding | jaws-only/calendar/calendar.google.com.jkm:69 | Virtual Keys / Alt+Home / GcalToday |
| Binding | jaws-only/calendar/calendar.google.com.jkm:70 | Virtual Keys / Control+Shift+T / GcalToday |
| Binding | jaws-only/calendar/calendar.google.com.jkm:71 | Virtual Keys / Control+G / GcalGoToDate |
| Binding | jaws-only/calendar/calendar.google.com.jkm:72 | Virtual Keys / Control+E / GcalSearch |
| Binding | jaws-only/calendar/calendar.google.com.jkm:73 | Virtual Keys / Control+N / GcalNewEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:74 | Virtual Keys / Alt+Control+N / GcalNewBrowserWindow |
| Binding | jaws-only/calendar/calendar.google.com.jkm:75 | Virtual Keys / Control+Shift+E / GcalEditEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:76 | Virtual Keys / Control+S / GcalSaveEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:77 | Virtual Keys / Control+Enter / GcalSaveEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:78 | Virtual Keys / Delete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:79 | Virtual Keys / ExtendedDelete / JAWSDelete |
| Binding | jaws-only/calendar/calendar.google.com.jkm:80 | Virtual Keys / Control+D / GcalDeleteEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:81 | Virtual Keys / Alt+Shift+E / GcalEventChooser |
| Binding | jaws-only/calendar/calendar.google.com.jkm:82 | Virtual Keys / Alt+Shift+R / GcalRsvp |
| Binding | jaws-only/calendar/calendar.google.com.jkm:83 | Virtual Keys / Alt+Shift+J / GcalJoinMeeting |
| Binding | jaws-only/calendar/calendar.google.com.jkm:84 | Virtual Keys / Alt+Shift+Y / GcalCopyEventOrLink |
| Binding | jaws-only/calendar/calendar.google.com.jkm:85 | Virtual Keys / Alt+Shift+D / GcalScheduleBriefing |
| Binding | jaws-only/calendar/calendar.google.com.jkm:86 | Virtual Keys / Alt+Shift+N / GcalNextUpcomingEvent |
| Binding | jaws-only/calendar/calendar.google.com.jkm:87 | Virtual Keys / Alt+Shift+C / GcalCalendars |
| Binding | jaws-only/calendar/calendar.google.com.jkm:88 | Virtual Keys / Alt+Shift+U / GcalUndo |
| Binding | jaws-only/calendar/calendar.google.com.jkm:89 | Virtual Keys / Alt+Shift+L / GcalToggleStandalone |
| Binding | jaws-only/calendar/calendar.google.com.jkm:90 | Virtual Keys / Control+Shift+F12 / GcalProfileCheck |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:31 | Get-LauncherSettings |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:46 | Save-LauncherSettings |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:57 | Get-ChromeProfiles |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:80 | Get-ChromeExePath |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:93 | Try-FocusExistingBrowserTab |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:146 | Invoke-LaunchTarget |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:250 | Show-ProfileOptionsDialog |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:331 | Show-LauncherHelp |
| function | jaws-only/launcher/GoogleWorkspaceLauncher.ps1:447 | Show-LauncherDialog |
| function | jaws-only/mcp/JawsBridge.ps1:129 | Get-TopWindowElement |
| function | jaws-only/mcp/JawsBridge.ps1:152 | Get-FocusInfo |
| function | jaws-only/mcp/JawsBridge.ps1:216 | Strip-FocusObjects |
| function | jaws-only/mcp/JawsBridge.ps1:224 | Clear-JawsSpeech |
| function | jaws-only/mcp/JawsBridge.ps1:233 | Get-JawsSpeech |
| function | jaws-only/mcp/JawsBridge.ps1:258 | Invoke-Preflight |
| function | jaws-only/mcp/JawsBridge.ps1:322 | Invoke-ActivateGmail |
| function | jaws-only/mcp/JawsBridge.ps1:347 | Watch-FocusTimeline |
| function | jaws-only/mcp/JawsBridge.ps1:364 | Invoke-RunScript |
| function | jaws-only/mcp/JawsBridge.ps1:419 | Send-KeyChord |
| function | jaws-only/mcp/JawsBridge.ps1:449 | Invoke-SendKeys |
| function | jaws-only/mcp/JawsBridge.ps1:474 | Invoke-SelectJawsDialog |
| function | jaws-only/mcp/JawsBridge.ps1:548 | Invoke-GetInboxRows |
| function | jaws-only/mcp/JawsBridge.ps1:594 | Invoke-RunAudit |
| function | jaws-only/mcp/JawsBridge.ps1:637 | Invoke-ReadSpeech |
