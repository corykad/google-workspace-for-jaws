; Appended to the installed Freedom Scientific Gmail source at build time.

prototype void function GfjRestoreManageSpeech()
prototype void function GfjClearFocusVerify()
prototype void function GfjVerifyListFocus()
prototype void function GfjScheduleFocusVerify(optional int passes, optional int delayTicks)
prototype void function GfjClearInstantDelete()
prototype int function GfjHandleInstantDeleteFocus()
prototype void function GfjArmDeleteFeedback(optional int suppressTempSelection, optional int ticks)
prototype void function GfjArmSendFeedback()
prototype void function GfjEndDeleteFeedback()
prototype void function GfjArmQuietList(optional int ticks)
prototype int function GfjRunFastDelete()
prototype void function GfjFastDeleteTimedOut()
prototype int function GfjRunDraftActivate()
prototype void function GfjDraftActivateTimedOut()
prototype int function GfjToggleRow(object ByRef row)
prototype int function GfjTitleMatchesFolder(string title, string folder)
prototype string function GfjListRowIdentity(object ByRef row)
prototype string function GfjListSummary(object ByRef row)
prototype int function GfjDraftPrompt(int mode, optional object existingDoc)
prototype void function GfjObserveSearchSubmit()
prototype void function GfjCancelSearchSort()
prototype void function GfjClearSearchEntry()
prototype void function GfjCheckSearchResultFocus()
prototype int function GfjSearchResultsTitle()
prototype int function GfjExitSearchResults(object ByRef doc)
prototype void function GfjRunFoldersFromList()
prototype int function GfjRvIsPrimaryReader()
prototype int function GfjRvOpenMessageShell(object ByRef doc, object ByRef shell, int msgID)
prototype int function GfjRvOpenFocusedMessage()
prototype string function GfjRvExtractAccountFromTitle(string title)
prototype string function GfjRvOpaqueHash(string raw)
prototype string function GfjRvBodySnippet(object ByRef shell)
prototype string function GfjRvMessageFingerprint(object ByRef doc, object ByRef shell)
prototype object function GfjRvResolveVerifiedShell(object ByRef doc, int expMsgID, string expMsgKey)
prototype int function GfjRvTryConsumeOnAutoStart()
prototype int function GfjRvTryRestoreAfterDraft(string status)
prototype int function GfjTryDraftFieldJump(int fieldNum)
prototype void function GfjCompleteProbeViewerRead(object ByRef doc, object ByRef shell)
prototype int function GfjRunDraftFieldJump()
prototype void function GfjDraftFieldTimedOut()
prototype void function GfjCheckSendConfirmResult()
prototype int function GfjConsumePendingSendConfirm()
prototype int function GfjRunConfirmedSend()
prototype object function GfjUiaDraftContainer()
prototype int function GfjDraftFieldNameMatches(string name, int fieldNum)
prototype void function GfjConfirmedSendTimedOut()
prototype int function GfjHasOpenDraft(object ByRef doc)
prototype int function GfjFocusOpenDraftBody(object ByRef doc)
prototype int function GfjGetVirtualLineNumber()
prototype int function GfjRestoreSavedVirtualLine(int targetLine, string targetText)
prototype void function GfjClearSavedReturnPosition(optional int clearIni)
prototype void function GfjLoadSavedSessionForReturn()
prototype void function GfjRunReturnRestore()
prototype void function GfjScheduleReturnRestore(optional int ticks)
prototype int function GfjLearnIsActive()
prototype int function GfjLearnSpeakHintIfActive()
prototype void function GfjLearnHandleAction(string actionKey)
prototype void function GfjLearnStop(optional int announcePause)
prototype void function GfjLearnCheckContextGuard()
prototype void function GfjLearnCheckFirstRun()

const
	gfjFolderLinks = "//Link[@href and not(ancestor::MainRegion or ancestor::Row or ancestor::ListItem or ancestor::*[@role='main' or @role='row' or @role='listitem' or @role='dialog']) and (contains(@href,'#inbox') or contains(@href,'#sent') or contains(@href,'#drafts') or contains(@href,'#starred') or contains(@href,'#snoozed') or contains(@href,'#scheduled') or contains(@href,'#imp') or contains(@href,'#spam') or contains(@href,'#trash') or contains(@href,'#all') or contains(@href,'#category/') or contains(@href,'#label/'))]",
	gfjThread = 1,
	gfjReturn = 2,
	gfjComposeField = 3,
	gfjVerifyMessage = 4,
	gfjReadConversation = 5,
	gfjChooserResult = 6,
	gfjAttachments = 7,
	gfjAttachmentResult = 8,
	gfjManage = 9,
	gfjDraftResult = 10,
	gfjFolderResult = 11,
	gfjListFocus = 13,
	gfjFolderExpand = 14,
	gfjResumeList = 15,
	gfjFastDelete = 16,
	gfjDraftActivate = 17,
	gfjListCompose = 18,
	gfjDraftField = 19,
	gfjSendConfirmWait = 20,
	gfjSendConfirmed = 21,
	gfjSendFeedbackTicks = 80,
	gfjSendFeedbackMs = 8000,
	gfjConfirmIni = "GmailForJAWS.ini",
	gfjTrashLink = "//Link[contains(@href,'#trash') and not(ancestor::MainRegion or ancestor::Row or ancestor::ListItem or ancestor::*[@role='main' or @role='row' or @role='listitem'])]",
	gfjPromptClose = 0,
	gfjPromptSend = 1,
	gfjPromptDiscard = 2,
	gfjRows = "//MainRegion//Grid//Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none') and not(ancestor::ListItem or ancestor::*[@role='listitem'])]",
	gfjShells = "./*[self::ListItem or @role='listitem']",
	gfjBodyMarker = ".//*[@data-message-id or @data-legacy-message-id or contains(concat(' ',@class,' '),' a3s ')]",
	gfjReadingBody = "(.//*[contains(concat(' ',normalize-space(@class),' '),' a3s ')])[1]",
	gfjSenderSpan = ".//*[contains(concat(' ',normalize-space(@class),' '),' gD ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]",
	gfjSenderHeading = ".//*[self::Heading or self::H3 or @role='heading' or @FSTag='H3' or @FSTag='h3' or contains(concat(' ',normalize-space(@class),' '),' gFxsud ')][not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')]) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gfjSenderCell = ".//*[(self::TableCell or @role='gridcell') and not(@title) and not(.//Button or .//CheckBox) and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]",
	gfjHeaderStatic = ".//*[self::Static or self::Text][not(ancestor::Button or ancestor::CheckBox or ancestor::*[@role='button' or contains(concat(' ',@class,' '),' a3s ')])]",
	gfjDate = "(.//*[contains(concat(' ',@class,' '),' g3 ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]",
	gfjExpandAll = "//MainRegion//*[(self::Button or @role='button') and (@aria-label='Expand all' or @fsPrompt='Expand all' or @fsText='Expand all' or @title='Expand all')]",
	gfjBackButton = "//*[(self::Button or @role='button') and not(ancestor::ListItem or ancestor::*[@role='listitem']) and (starts-with(@aria-label,'Back to ') or starts-with(@fsPrompt,'Back to ') or starts-with(@fsText,'Back to ') or starts-with(@title,'Back to ') or starts-with(@data-tooltip,'Back to ') or starts-with(@description,'Back to '))]",
	gfjEmptyList = "//MainRegion//*[not(ancestor::Row or ancestor::ListItem or ancestor-or-self::*[@display='none' or @aria-hidden='true']) and (@fsText='Your Primary tab is empty.' or @fsText='Your Social tab is empty.' or @fsText='Your Promotions tab is empty.' or @fsText='Your Updates tab is empty.' or @fsText='Your Forums tab is empty.' or @fsText='Your inbox is empty.' or @fsText='Hooray, no spam here!' or starts-with(@fsText,'No conversations') or starts-with(@fsText,'No messages matched') or starts-with(@fsText,'No messages with this label') or starts-with(@fsText,'There are no messages') or starts-with(@fsText,'You have no messages') or contains(@fsText,'have any saved drafts') or starts-with(@fsText,'No sent messages') or starts-with(@fsText,'No starred messages'))]"

globals
	int giGfjJob,
	handle ghGfjSearchDocument,
	handle ghGfjSearchEntryWindow,
	int gbGfjReadingSearchResult,
	int gbGfjSearchNeedsMessageChoice,
	string gsGfjSearchReturningPath,
	int gbGfjSingleMessage,
	int giGfjTimer,
	int giGfjAttempts,
	int giGfjLastReaderFullDocAt,
	int giGfjMinimum,
	int gbGfjExpandRequested,
	int gbGfjThreadFromList,
	int gbGfjReadFromChooser,
	int gbGfjBackRequested,
	int giGfjBackAttempts,
	int giGfjQuietBackTimer,
	int gbGfjSuspended,
	int gbGfjVendorQuickNavSuppressed,
	int gbGfjWaitForBrowser,
	int giGfjReaderSettlingTimer,
	int giGfjPositionedMessageID,
	string gsGfjReaderDiag,
	int giGfjBodySettleWait,
	int gbGfjBodyShellFocused,
	int gbGfjBodyRestricted,
	int giGfjReturnListPolls,
	handle ghGfjMoveDocument,
	int gbGfjMoveTempSelected,
	int gbGfjComposeSavedVPC,
	string gsGfjComposeOriginMessage,
	string gsGfjComposeOriginFingerprint,
	string gsGfjComposeOriginAccount,
	string gsGfjComposeOriginPath,
	string gsGfjComposeOriginLineText,
	string gsGfjComposeOriginNode,
	string gsGfjSavedReturnNode,
	int giGfjComposeOriginLine,
	int gbGfjComposeOriginChooser,
	handle ghGfjComposeOriginDocument,
	string gsGfjNativeReaderFingerprint,
	string gsGfjNativeReaderBodySnippet,
	string gsGfjNativeReaderAccount,
	string gsGfjNativeReaderPath,
	int giGfjNativeVerifyGen,
	int giGfjNativeVerifyPass,
	int giGfjNativeVerifyTimer,
	int gbGfjFolderOpenedFromList,
	int gbGfjListHasSelection,
	int gbGfjGmailCursorSynced,
	int giGfjInstantTimer,
	int gbGfjAutoRead,
	handle ghGfjDocument,
	handle ghGfjBrowser,
	handle ghGfjOriginDocument,
	handle ghGfjQuietBackWindow,
	int giGfjOriginRowID,
	string gsGfjOriginKey,
	string gsGfjOriginSubject,
	string gsGfjOriginRow,
	string gsGfjReturnPrefix,
	string gsGfjCurrentMessage,
	string gsGfjRequestedMessage,
	string gsGfjChooserKey,
	string gsGfjRequestedHeading,
	string gsGfjThreadAnchorHeading,
	string gsGfjAttachmentAnchor,
	int giGfjAttachmentID,
	int gbGfjAttachmentPreviewOpen,
	int giGfjVpcOffTimer,
	int giGfjVpcOffPasses,
	handle ghGfjLastAutoOffDoc,
	string gsGfjPendingComposeKey,
	int giGfjBrailleRowID,
	string gsGfjBrailleRowText,
	int gbGfjShortcutHintShown,
	int giGfjComposeConfirm,
	int giGfjDraftFieldTarget,
	int gbGfjDraftFieldExpanded,
	int gbGfjDraftSubjectStepped,
	int giGfjConfirmSeq,
	string gsGfjConfirmResultFile,
	int gbGfjConfirmedSendInvoked,
	int giGfjConfirmWaitSameWin,
	int gbGfjConfirmPsBlocked,
	string gsGfjSavedReturnMessage,
	int giGfjSavedReturnLineNum,
	string gsGfjSavedReturnLineText,
	int gbGfjReturnPending,
	int giGfjReturnTimer,
	int giGfjReturnTries,
	int gbGfjSendTraceEnabled,
	handle ghGfjCompletedSendDoc,
	int giGfjCompletedSendAt,
	int giGfjReaderBodyID,
	int giGfjReaderShellID,
	handle ghGfjReaderBodyDocument,
	string gsGfjReaderBodyTitle,
	stringArray gaGfjReaderLineTexts,
	stringArray gaGfjReaderLineIDs,
	int giGfjReaderLineCount,
	int gbGfjReaderHasPreviewPadding,
	int gbGfjCanRecoverRestriction,
	int gbGfjReaderDocDirty,
	string gsGfjReaderAnchorMessage,
	string gsGfjReaderAnchorNode,
	string gsGfjReaderAnchorText,
	int giGfjReaderAnchorRow,
	int gbGfjProbeBypassRestrictionHandler,
	handle ghGfjProbeViewerDocument,
	handle ghGfjProbeViewerBrowser,
	int giGfjProbeViewerOriginID,
	int giGfjProbeViewerStarted,
	int gbGfjProbeViewerReadPending,
	int giGfjProbeViewerToken,
	int giGfjProbeViewerRequestedAt,
	string gsGfjProbeViewerSessionName,
	string gsGfjProbeFixtureHtml,
	string gsGfjProbeViewerOriginKey,
	string gsGfjProbeViewerOriginTitle,
	handle ghGfjHdrCacheDoc,
	int giGfjHdrCacheShellID,
	string gsGfjHdrCacheKey,
	string gsGfjHdrCacheFrom,
	string gsGfjHdrCacheDate,
	string gsGfjHdrCacheTo,
	string gsGfjHdrCacheCc,
	string gsGfjHdrCacheSubject,
	int giGfjSendTraceStart,
	string gsGfjSendTrace,
	int gbGfjHelpViewerActive,
	stringArray gaGfjHelpHeadings,
	int giGfjHelpHeadingCount,
	int giGfjPendingHelpTimer,
	string gsGfjPendingHelpTitle,
	string gsGfjPendingHelpBody,
	int gbGfjHelpPrevVpc,
	int gbGfjHelpFromList,
	int giGfjFrMode,
	int giGfjBugDlgTimer,
	string gsGfjBugSnapState,
	stringArray gaGfjFrRing,
	int giGfjFrHead,
	int giGfjFrPending,
	string gsGfjFrAct,
	string gsGfjFrExp,
	int giGfjFrStart,
	stringArray gaGfjFrTrail,
	intArray gaGfjFrTrailAt,
	int giGfjFrTrailHead,
	int giGfjFrTrailCount

void function GfjFrBread(string cmd)
if !giGfjFrTrailHead
	gaGfjFrTrail = new stringArray[6]
	gaGfjFrTrailAt = new intArray[6]
endIf
giGfjFrTrailHead = giGfjFrTrailHead + 1
if giGfjFrTrailHead > 5 giGfjFrTrailHead = 1 endIf
gaGfjFrTrail[giGfjFrTrailHead] = cmd
gaGfjFrTrailAt[giGfjFrTrailHead] = GetTickCount()
if giGfjFrTrailCount < 5 giGfjFrTrailCount = giGfjFrTrailCount + 1 endIf
EndFunction

string function GfjFrTrailText()
if giGfjFrTrailCount <= 0 return "none" endIf
var int nowTick = GetTickCount()
var string out = cscNull
var int i = 0
while i < giGfjFrTrailCount
	var int slot = giGfjFrTrailHead - i
	while slot <= 0 slot = slot + 5 endWhile
	var int age = nowTick - gaGfjFrTrailAt[slot]
	if age < 0 age = 0 endIf
	var string ageStr = IntToString(age) + "ms"
	if age >= 10000
		ageStr = IntToString(age / 1000) + "s"
	endIf
	if out out = out + ">" endIf
	out = out + gaGfjFrTrail[slot] + "(-" + ageStr + ")"
	i = i + 1
endWhile
return out
EndFunction

int function GfjFrActive()
if giGfjFrMode == 0
	if IniReadInteger("Diagnostics", "FlightRecorder", 0, gfjConfirmIni) != 0
		giGfjFrMode = 1
	else
		giGfjFrMode = 2
	endIf
endIf
return giGfjFrMode == 1
EndFunction

string function GfjFrSafeRoute()
var string p = StringLower(GetDocumentPath())
if StringContains(p, "#search") || StringContains(p, "#apps") || StringContains(p, "#advanced-search")
	return "#search"
elif StringContains(p, "#inbox/") || StringContains(p, "#all/") || StringContains(p, "#sent/") || StringContains(p, "#label/")
	return "#thread"
elif StringContains(p, "#drafts")
	return "#drafts"
elif StringContains(p, "#sent")
	return "#sent"
elif StringContains(p, "#trash")
	return "#trash"
elif StringContains(p, "#spam")
	return "#spam"
elif StringContains(p, "#inbox")
	return "#inbox"
endIf
return "#other"
EndFunction

string function GfjFrState()
return "cls=" + GetWindowClass(GetFocus()) +
	" dom=" + GetDomainName() +
	" route=" + GfjFrSafeRoute() +
	" sub=" + IntToString(GetObjectSubtypeCode()) +
	" vpc=" + IntToString(IsVirtualPCCursor()) +
	" forms=" + IntToString(IsFormsModeActive()) +
	" vpcOpt=" + IntToString(GetJcfOption(OPT_VIRTUAL_PC_CURSOR)) +
	" restr=" + IntToString(IsVirtualDocumentViewRestricted()) +
	" virt=" + IntToString(gbConversationMessageIsVirtualized) +
	" rdr=" + gsGfjReaderDiag +
	" job=" + IntToString(giGfjJob) +
	" att=" + IntToString(giGfjAttempts) +
	" msg=" + IntToString(GetFocusedGMailThreadMessageID()) +
	" trail=" + GfjFrTrailText()
EndFunction

void function GfjFrFlush(string reason)
if giGfjFrPending <= 0 && !reason return endIf
var object fso = CreateObject("Scripting.FileSystemObject")
if !fso return endIf
var string dir = GetEnvironmentVariable("LOCALAPPDATA") + "\\GmailForJAWS"
if !fso.FolderExists(dir)
	fso.CreateFolder(dir)
endIf
var string logPath = dir + "\\flight-recorder.log"
if fso.FileExists(logPath)
	var object existing = fso.GetFile(logPath)
	if existing && existing.Size > 2097152
		var string prevPath = dir + "\\flight-recorder.prev.log"
		if fso.FileExists(prevPath) fso.DeleteFile(prevPath, true) endIf
		fso.MoveFile(logPath, prevPath)
	endIf
endIf
var object ts = fso.OpenTextFile(logPath, 8, true)
if !ts return endIf
if giGfjFrPending > 0
	var int count = giGfjFrPending
	if count > 20 count = 20 endIf
	var int startSlot = giGfjFrHead - count + 1
	while startSlot <= 0 startSlot = startSlot + 20 endWhile
	var int idx = 0
	while idx < count
		var int slot = startSlot + idx
		while slot > 20 slot = slot - 20 endWhile
		if gaGfjFrRing[slot]
			ts.WriteLine(gaGfjFrRing[slot])
		endIf
		idx = idx + 1
	endWhile
	giGfjFrPending = 0
endIf
if reason
	ts.WriteLine("[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [GMAIL] [" + reason + "] " + GfjFrState())
endIf
ts.Close()
EndFunction

void function GfjFrPush(string tag, string action, string expected, string actual, int elapsedMs, int forceFlush, optional string frozenState)
if !GfjFrActive() && !forceFlush return endIf
if !giGfjFrHead
	gaGfjFrRing = new stringArray[21]
endIf
giGfjFrHead = giGfjFrHead + 1
if giGfjFrHead > 20 giGfjFrHead = 1 endIf
var string stateStr = frozenState
if !stateStr stateStr = GfjFrState() endIf
gaGfjFrRing[giGfjFrHead] = "[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [GMAIL] [v1.4.11-dev.8] [" + tag + "] action=" + action +
	" | EXPECTED=" + expected + " | ACTUAL=" + actual + " | elapsed=" + IntToString(elapsedMs) + "ms | " + stateStr
giGfjFrPending = giGfjFrPending + 1
if forceFlush || giGfjFrPending >= 20
	GfjFrFlush(cscNull)
endIf
EndFunction

void function GfjFrExpect(string action, string expected)
GfjFrBread(action)
if !GfjFrActive() return endIf
gsGfjFrAct = action
gsGfjFrExp = expected
giGfjFrStart = GetTickCount()
EndFunction

void function GfjFrActual(string action, string actual, int isError)
if !GfjFrActive() return endIf
var int elapsed = 0
var string exp = "normal"
if gsGfjFrAct == action && giGfjFrStart > 0
	elapsed = GetTickCount() - giGfjFrStart
	if elapsed < 0 elapsed = 0 endIf
	exp = gsGfjFrExp
	gsGfjFrAct = cscNull
endIf
var string tag = "OK"
var int flushNow = isError
if isError
	tag = "MISMATCH"
elif elapsed >= 1000
	tag = "STALL"
	flushNow = true
endIf
GfjFrPush(tag, action, exp, actual, elapsed, flushNow)
EndFunction

void function GfjOpenBugSnapshotDialog()
giGfjBugDlgTimer = 0
if InHJDialog() || UserBufferIsActive() return endIf
var string snapState = gsGfjBugSnapState
if StringIsBlank(snapState) snapState = GfjFrState() endIf
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gfjConfirmIni) != 0)
var string frToggleLabel = "8. Turn ON Flight Recorder (currently OFF)"
if frOn frToggleLabel = "8. Turn OFF Flight Recorder (currently ON)" endIf
var string items =
	"1. Send Bug Report: Lag or JAWS froze" + LIST_ITEM_SEPARATOR +
	"2. Send Bug Report: Wrong focus or lost place" + LIST_ITEM_SEPARATOR +
	"3. Send Bug Report: Key did nothing or wrong action" + LIST_ITEM_SEPARATOR +
	"4. Send Bug Report: Reader or Virtual Cursor bug" + LIST_ITEM_SEPARATOR +
	"5. Send Bug Report: Speech missing or duplicated" + LIST_ITEM_SEPARATOR +
	"6. Send Bug Report: Type a short custom note" + LIST_ITEM_SEPARATOR +
	"7. Save local snapshot only (do not upload)" + LIST_ITEM_SEPARATOR +
	frToggleLabel
var int pick = DlgSelectItemInList(items, "Send Bug Report / Flight Recorder", false, 1)
if pick < 1
	return
endIf
if pick == 8
	if frOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gfjConfirmIni, true)
		giGfjFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gfjConfirmIni, true)
		giGfjFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
	return
endIf
var string note = "no-note"
if pick == 1
	note = "lag-or-froze"
elif pick == 2
	note = "wrong-focus-or-lost-place"
elif pick == 3
	note = "key-did-nothing-or-wrong-action"
elif pick == 4
	note = "reader-or-vpc-bug"
elif pick == 5
	note = "speech-missing-or-duplicated"
elif pick == 6
	var string customNote = cscNull
	if !InputBox("Briefly describe what you pressed and what happened (no private email text is collected):", "Send Bug Report Note", customNote)
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
	customNote = StringTrimLeadingAndTrailingBlanks(customNote)
	if !StringIsBlank(customNote)
		note = StringReplaceSubStrings(customNote, "|", "/")
	endIf
endIf
GfjFrPush("USER_BUG_SNAPSHOT", "ManualMark", "working-state", note, 0, true, snapState)
if pick == 7
	Say("Local bug snapshot saved.", ot_screen_message)
	return
endIf
GfjSendBugReportWithNote("Gmail", "1.4.11-dev.8", GfjFrSafeRoute(),
	"rv=" + IntToString(IniReadInteger("Reader", "UseResultsViewer", 0, gfjConfirmIni)) +
	" confirmSend=" + IntToString(IniReadInteger("Compose", "ConfirmSend", 0, gfjConfirmIni)) +
	" fr=" + IntToString(GfjFrActive()),
	snapState, note)
EndFunction

Script GfjMarkBugSnapshot ()
if giGfjBugDlgTimer || IsSameScript()
	if giGfjBugDlgTimer
		UnScheduleFunction(giGfjBugDlgTimer)
		giGfjBugDlgTimer = 0
	endIf
	var int curOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gfjConfirmIni) != 0)
	if curOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gfjConfirmIni, true)
		giGfjFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gfjConfirmIni, true)
		giGfjFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
	return
endIf
; Freeze exact live state BEFORE deferring the dialog so double-tap never collides with an open JAWS dialog.
gsGfjBugSnapState = GfjFrState()
giGfjBugDlgTimer = ScheduleFunction("GfjOpenBugSnapshotDialog", 4)
EndScript

void function GfjSendTrace(string eventName)
if !gbGfjSendTraceEnabled || StringLength(gsGfjSendTrace) > 10000 return endIf
gsGfjSendTrace = gsGfjSendTrace + " " + IntToString(GetTickCount() - giGfjSendTraceStart) + ":" + eventName + "/" + IntToString(giGfjJob)
EndFunction

Script GfjSendTraceStart ()
gsGfjSendTrace = cscNull
giGfjSendTraceStart = GetTickCount()
gbGfjSendTraceEnabled = true
gbGfjProbeBypassRestrictionHandler = false
GfjSendTrace("start")
EndScript

Script GfjSendTraceDump ()
gbGfjSendTraceEnabled = false
gbGfjProbeBypassRestrictionHandler = false
IniWriteString("Trace", "Events", gsGfjSendTrace, GetEnvironmentVariable("TEMP") + "\\gfj-send-events.ini", true)
EndScript

; Diagnostics issue one isolated request and leave the cursor where JAWS puts it.
Script GfjProbeRestrictBody ()
if gbGfjSendTraceEnabled && giGfjReaderBodyID && giGfjReaderShellID == GetFocusedGMailThreadMessageID()
	GfjSendTrace("explicit-body")
	RestrictToConversationMessage(giGfjReaderBodyID)
endIf
EndScript

Script GfjProbeRestrictShell ()
if gbGfjSendTraceEnabled && giGfjReaderShellID && giGfjReaderShellID == GetFocusedGMailThreadMessageID()
	GfjSendTrace("explicit-shell")
	RestrictToConversationMessage(giGfjReaderShellID)
endIf
EndScript

Script GfjProbeRestoreReader ()
if gbGfjSendTraceEnabled && giGfjReaderShellID && giGfjReaderShellID == GetFocusedGMailThreadMessageID()
	GfjSendTrace("explicit-restore")
	RestoreConversationMessageRestriction()
endIf
EndScript

Script GfjProbeRefreshReader ()
if gbGfjSendTraceEnabled && GfjInConversationReader()
	GfjSendTrace("explicit-refresh")
	Refresh()
endIf
EndScript

Script GfjProbeBypassRestrictionHandler ()
if gbGfjSendTraceEnabled gbGfjProbeBypassRestrictionHandler = true endIf
EndScript

; Diagnostic only. Compare the restricted XML snapshot with the actual reading bounds.
Script GfjProbeReaderSnapshot ()
if !gbGfjSendTraceEnabled return endIf
var int wasRestricted = IsVirtualDocumentViewRestricted()
var object doc = GetFSXMLDomDoc()
if !doc
	GfjSendTrace("snapshot-missing")
	return
endIf
var object bodies = doc.selectNodes("//*[contains(concat(' ',normalize-space(@class),' '),' a3s ')]")
var object mains = doc.selectNodes("//MainRegion")
GfjSendTrace("snapshot:" + IntToString(bodies.length) + ":" + IntToString(mains.length) + ":" +
	IntToString(wasRestricted) + ":" + IntToString(IsVirtualDocumentViewRestricted()))
var object body
ForEach body in bodies
	var string id = GetGMailNodeAttribute(body, "fsID")
	var int isTarget = (id && hexToDec(id) == giGfjReaderBodyID)
	var object textNodes = body.selectNodes(".//Static[@fsText!='']")
	GfjSendTrace("snapshot-body:" + IntToString(isTarget) + ":" + IntToString(textNodes.length))
EndForEach
EndScript

void function GfjProbeViewerReturn()
if UserBufferIsActiveResultsViewer() && GetAppTitle() == "Gmail Results Viewer pilot"
	UserBufferDeactivateResultsViewer()
endIf
EndFunction

Script GfjProbeRichResultsViewer ()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() return endIf
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail Results Viewer pilot")
UserBufferAddTextResultsViewer("<html><body><main><h1>ALPHA HEADING</h1><p>BRAVO PARAGRAPH with repeated text. Repeated text can make a text-only anchor ambiguous.</p><ol><li>First item<ul><li>Nested item</li></ul></li><li>Second item</li></ol><table><caption>SAMPLE TABLE</caption><thead><tr><th scope='col'>Region</th><th scope='col'>JANUARY</th><th scope='col'>FEBRUARY</th></tr></thead><tbody><tr><th scope='row'>NORTH</th><td>FIRST CELL</td><td>SECOND CELL</td></tr><tr><th scope='row'>SOUTH</th><td colspan='2'>MERGED CELL</td></tr></tbody></table><p><a href='#target'>LOCAL LINK</a></p><p><img alt='SAMPLE IMAGE' src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'></p><h2 id='target'>CHARLIE TARGET</h2><blockquote><p>Quoted reply.</p></blockquote><p><em>Signature</em></p></main></body></html>")
UserBufferActivate()
EndScript

Script GfjProbeViewerCallback ()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() return endIf
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail Results Viewer pilot")
UserBufferAddTextResultsViewer("Return to Gmail", "GfjProbeViewerReturn", "Return to Gmail")
UserBufferActivate()
EndScript

Script GfjProbeViewerReactivate ()
if GfjInGmail() && !UserBufferIsActiveResultsViewer()
	UserBufferActivate()
endIf
EndScript

void function GfjTraceDocumentUpdated(int line, int userInvoked)
if gbGfjSendTraceEnabled
	GfjSendTrace("document-updated:" + IntToString(line) + ":" + IntToString(userInvoked) + ":" +
		IntToString(IsVirtualDocumentViewRestricted()))
endIf
EndFunction

void function DocumentUpdated(int nLineNumberOfChange, int bUserInvoked)
GfjTraceDocumentUpdated(nLineNumberOfChange, bUserInvoked)
if gbConversationMessageIsVirtualized && !gbGfjSuspended && !giGfjJob && !GfjInEditor()
	gbGfjReaderDocDirty = true
endIf
DocumentUpdated(nLineNumberOfChange, bUserInvoked)
EndFunction

void function virtualCursorRestrictedEvent(handle window, int restrictionChange)
GfjSendTrace("restriction" + IntToString(restrictionChange))
if gbGfjSendTraceEnabled && gbGfjProbeBypassRestrictionHandler
	GfjSendTrace("inherited-restriction-bypassed")
	return
endIf
virtualCursorRestrictedEvent(window, restrictionChange)
if restrictionChange == 0 && !gbGfjSuspended && !giGfjJob && gbConversationMessageIsVirtualized &&
	gsGfjNativeReaderFingerprint && !GfjInEditor() && !IsFocusOnMenu() &&
	!UserBufferIsActive() && !UserBufferIsActiveResultsViewer() && !giGfjNativeVerifyTimer
	GfjScheduleNativeBoundaryVerify(1)
endIf
EndFunction

int function GfjInGmail()
if GetWindowClass(GetFocus()) != "Chrome_RenderWidgetHostHWND" return false endIf
if StringLower(GetDomainName()) == "mail.google.com" return true endIf
var string path = StringLower(GetDocumentPath())
if StringContains(path, "mail.google.com") return true endIf
if !IsOnWebPage() return false endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
if (!StringIsBlank(GfjRvExtractAccountFromTitle(title)) &&
	(StringContainsCaseInsensitive(title, " - Gmail") || StringContainsCaseInsensitive(title, " Mail - "))) ||
	StringStartsWith(title, "Gmail - ") || StringContainsCaseInsensitive(title, " - Gmail - ")
	return true
endIf
return false
EndFunction

int function GfjHandleQuickNavKeyMode()
if !gbGfjSuspended
	if gbGfjVendorQuickNavSuppressed
		gbGfjVendorQuickNavSuppressed = false
		SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, giSavedQuickNavKeyMode)
	endIf
	return true
endIf
if GetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE) == 0
	gbGfjVendorQuickNavSuppressed = false
else
	gbGfjVendorQuickNavSuppressed = true
endIf
return false
EndFunction

int function GfjInConversationReader()
return IsVirtualPCCursor() && (GetFocusedGMailThreadMessageID() || gbConversationMessageIsVirtualized)
EndFunction

int function GfjInEditor()
var int kind = GetObjectSubtypeCode()
if kind == wt_edit || kind == wt_multiline_edit || kind == wt_editCombo return true endIf
if kind == wt_row || kind == wt_button || kind == wt_link || kind == wt_checkBox ||
	kind == wt_document || kind == wt_grid || kind == wt_table || kind == wt_Main_Region ||
	kind == wt_menu || kind == wt_listboxItem || kind == wt_tabControl || kind == wt_static
	return false
endIf
var object focused = FSUIAGetFocusedElement()
return focused && (focused.ariaRole == "textbox" || focused.ariaRole == "combobox")
EndFunction

int function GfjInInlineDraft(optional int msgLevel)
var int limit = msgLevel
if limit <= 0
	var int foundLevel
	if !GetFocusedGMailThreadMessageID(foundLevel) return false endIf
	limit = foundLevel
endIf
if limit <= 0 return false endIf
if GfjInEditor() return true endIf
var int i
for i = 0 to limit - 1
	var string cls = " " + GetObjectIA2Attribute("class", i) + " "
	if StringContains(cls, " aoI ") || StringContains(cls, " M9 ") || StringContains(cls, " aoP ")
		return true
	endIf
	var string xmlRole = GetObjectIA2Attribute("xml-roles", i)
	if StringContains(xmlRole, "form") || StringContains(xmlRole, "dialog")
		return true
	endIf
	if StringContains(xmlRole, "region")
		if !StringIsBlank(GetObjectName(SOURCE_CACHED_DATA, i)) return true endIf
	endIf
endFor
var object elem = FSUIAGetFocusedElement()
var int depth = 0
while elem && depth < 10
	if elem.controlType == UIA_ListItemControlTypeId || elem.controlType == UIA_DocumentControlTypeId || elem.controlType == UIA_WindowControlTypeId
		return false
	endIf
	var string uiaCls = " " + elem.className + " "
	if StringContains(uiaCls, " aoI ") || StringContains(uiaCls, " M9 ") || StringContains(uiaCls, " aoP ")
		return true
	endIf
	if elem.ariaRole == "form" || elem.ariaRole == "dialog"
		return true
	endIf
	if elem.ariaRole == "region" && !StringIsBlank(elem.name)
		return true
	endIf
	elem = FSUIAGetParentOfElement(elem)
	depth = depth + 1
endWhile
return false
EndFunction

int function GfjHandleInlineDraftFocus()
if !IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row return false endIf
var int msgLvl
if GetObjectSubtypeCode() == wt_listItem && GetFocusedGMailThreadMessageID(msgLvl) && msgLvl == 0 return false endIf
if IsFocusOnMenu() || (!GfjInEditor() && !GfjInInlineDraft()) return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
return true
EndFunction

int function GfjHasDialogAncestorFast()
var int i, int depth = GetAncestorCount()
for i = 0 to depth
	var int role = GetObjectRole(i)
	if role == ROLE_SYSTEM_DIALOG || role == ROLE_SYSTEM_ALERT
		return true
	endIf
	if role == ROLE_SYSTEM_TABLE || GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region
		return false
	endIf
	var string xmlRole = GetObjectIA2Attribute("xml-roles", i)
	if StringContains(xmlRole, "dialog") return true endIf
endFor
return false
EndFunction

int function GfjCanNavigate()
if gbGfjSuspended || !GfjInGmail() || IsFocusOnMenu() return false endIf
var int kind = GetObjectSubtypeCode()
if kind == wt_edit || kind == wt_multiline_edit || kind == wt_editCombo return false endIf
if kind == wt_row
	return !GfjHasDialogAncestorFast()
endIf
if GfjInInlineDraft() return false endIf
var object focused = FSUIAGetFocusedElement()
if !focused return true endIf
if focused.ariaRole == "textbox" || focused.ariaRole == "combobox" ||
	focused.ariaRole == "dialog" || focused.ariaRole == "alertdialog"
	return false
endIf
return !FSUIAGetAncestorOfAriaRole(focused, "dialog") && !FSUIAGetAncestorOfAriaRole(focused, "alertdialog")
EndFunction

void function GfjCancelJob()
gsGfjSearchReturningPath = cscNull
if gbGfjProbeViewerReadPending
	gbGfjProbeViewerReadPending = false
	giGfjProbeViewerStarted = 0
	GfjSendTrace("viewer-route-canceled")
endIf
GfjRestoreManageSpeech()
GfjClearFocusVerify()
GfjClearInstantDelete()
if giGfjTimer
	UnScheduleFunction(giGfjTimer)
endIf
giGfjTimer = 0
giGfjJob = 0
gbGfjWaitForBrowser = false
EndFunction

void function GfjClearReaderSettling()
if giGfjReaderSettlingTimer
	UnScheduleFunction(giGfjReaderSettlingTimer)
	giGfjReaderSettlingTimer = 0
endIf
giGfjPositionedMessageID = 0
EndFunction

void function GfjArmReaderSettling(int messageID)
GfjClearReaderSettling()
giGfjPositionedMessageID = messageID
giGfjReaderSettlingTimer = ScheduleFunction("GfjClearReaderSettling", 8)
EndFunction

void function GfjClearHeaderCache()
ghGfjHdrCacheDoc = Null()
giGfjHdrCacheShellID = 0
gsGfjHdrCacheKey = cscNull
gsGfjHdrCacheFrom = cscNull
gsGfjHdrCacheDate = cscNull
gsGfjHdrCacheTo = cscNull
gsGfjHdrCacheCc = cscNull
gsGfjHdrCacheSubject = cscNull
EndFunction

void function GfjForgetConversation()
gbGfjAttachmentPreviewOpen = false
GfjClearReaderSettling()
GfjClearHeaderCache()
GfjClearPersistedComposeOrigin()
gbGfjReaderDocDirty = false
if giGfjNativeVerifyTimer
	UnScheduleFunction(giGfjNativeVerifyTimer)
	giGfjNativeVerifyTimer = 0
endIf
giGfjNativeVerifyGen = giGfjNativeVerifyGen + 1
giGfjNativeVerifyPass = 0
gsGfjNativeReaderFingerprint = cscNull
gsGfjNativeReaderBodySnippet = cscNull
gsGfjNativeReaderAccount = cscNull
gsGfjNativeReaderPath = cscNull
giGfjReaderBodyID = 0
giGfjReaderShellID = 0
ghGfjReaderBodyDocument = Null()
gsGfjReaderBodyTitle = cscNull
gsGfjReaderAnchorMessage = cscNull
gbGfjReaderHasPreviewPadding = false
gsGfjReaderAnchorNode = cscNull
gsGfjReaderAnchorText = cscNull
giGfjReaderAnchorRow = 0
gbGfjSingleMessage = false
ghGfjSearchDocument = Null()
gbGfjReadingSearchResult = false
gbGfjSearchNeedsMessageChoice = false
gbGfjReadFromChooser = false
gbGfjFolderOpenedFromList = false
giGfjReturnListPolls = 0
gsGfjReturnPrefix = cscNull
gsGfjCurrentMessage = cscNull
giGfjOriginRowID = 0
gsGfjOriginKey = cscNull
gsGfjOriginSubject = cscNull
gsGfjOriginRow = cscNull
ghGfjOriginDocument = Null()
EndFunction

string function GfjXmlText(object ByRef node)
if !node return cscNull endIf
var string text = node.text
if !text text = GetGMailNodeAttribute(node, "fsText") endIf
return text
EndFunction

string function GfjNodeName(object ByRef node)
if !node return cscNull endIf
var string text = GetGMailNodeAttribute(node, "fsText")
if !text text = GetGMailNodeAttribute(node, "fsPrompt") endIf
if !text text = GfjXmlText(node) endIf
return text
EndFunction

string function GfjRowSubject(object ByRef row)
if !row return cscNull endIf
var object subject = row.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' bog ')])[1]")
if !subject subject = row.selectSingleNode("(TableCell[@role='gridcell']//Link)[1]") endIf
return GfjNodeName(subject)
EndFunction

string function GfjRowKey(object ByRef row)
if !row return cscNull endIf
var object marker = row.selectSingleNode("(.//*[@data-legacy-thread-id or @data-thread-id])[1]")
var string key = GetGMailNodeAttribute(marker, "data-legacy-thread-id")
if !key key = GetGMailNodeAttribute(marker, "data-thread-id") endIf
if key return key endIf
var object link = row.selectSingleNode("(TableCell[@role='gridcell']//Link)[1]")
key = GetGMailNodeAttribute(link, "href")
if key == "#" return cscNull endIf
return key
EndFunction

object function GfjFocusedGridRow(object ByRef doc)
if !doc doc = GetFSXMLDomDocUnrestricted() endIf
if !doc return Null() endIf
var int liveIa2 = 0
if GetObjectSubtypeCode() == wt_row
	liveIa2 = GetObjectIA2UniqueID(0)
endIf
var object uiaFocus = FSUIAGetFocusedElement()
var int uiaIsRow = (uiaFocus && (uiaFocus.ariaRole == "row" || uiaFocus.controlType == UIA_DataItemControlTypeId))
if uiaIsRow && uiaFocus.automationId
	var object uiaRow = doc.selectSingleNode("//MainRegion//Grid//Row[@id='" + uiaFocus.automationId + "' and TableCell[@role='gridcell']]")
	if uiaRow return uiaRow endIf
endIf
if liveIa2 || uiaIsRow
	var string uiaName = cscNull
	if uiaIsRow uiaName = uiaFocus.name endIf
	var object allRows = doc.selectNodes(gfjRows)
	var object candidate, object subjMatch, int subjMatches
	ForEach candidate in allRows
		if liveIa2 && hexToDec(GetGMailNodeAttribute(candidate, "fsID")) == liveIa2
			return candidate
		endIf
		if uiaName
			var string subj = GfjRowSubject(candidate)
			if subj && StringLength(subj) >= 3 && StringContainsCaseInsensitive(uiaName, subj)
				subjMatches = subjMatches + 1
				subjMatch = candidate
			endIf
		endIf
	EndForEach
	if subjMatches == 1 && subjMatch return subjMatch endIf
endIf
return GetGMailFocusedGridRow(doc)
EndFunction

int function GfjRememberRowFast()
if GetObjectSubtypeCode() != wt_row return false endIf
var string cachedName = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
if !cachedName return false endIf
GfjForgetConversation()
giGfjOriginRowID = GetObjectIA2UniqueID(0)
var string raw = cachedName
var string low = StringLower(raw)
if StringStartsWith(low, "selected, ")
	raw = StringTrimLeadingBlanks(StringRight(raw, StringLength(raw) - 10))
	low = StringLower(raw)
endIf
if StringStartsWith(low, "unread, ")
	raw = StringTrimLeadingBlanks(StringRight(raw, StringLength(raw) - 8))
	low = StringLower(raw)
endIf
if StringStartsWith(low, "starred, ")
	raw = StringTrimLeadingBlanks(StringRight(raw, StringLength(raw) - 9))
	low = StringLower(raw)
endIf
if StringStartsWith(low, "important, ")
	raw = StringTrimLeadingBlanks(StringRight(raw, StringLength(raw) - 11))
	low = StringLower(raw)
endIf
if StringStartsWith(low, "not starred, ")
	raw = StringTrimLeadingBlanks(StringRight(raw, StringLength(raw) - 13))
	low = StringLower(raw)
endIf
if StringStartsWith(low, "not important, ")
	raw = StringTrimLeadingBlanks(StringRight(raw, StringLength(raw) - 15))
endIf
var int segs = StringSegmentCount(raw, ", ")
if segs >= 3
	var string sender = StringTrimLeadingAndTrailingBlanks(StringSegment(raw, ", ", 1))
	var string subj = StringTrimLeadingAndTrailingBlanks(StringSegment(raw, ", ", 2))
	if subj
		gsGfjOriginSubject = subj
	endIf
	if sender && subj
		gsGfjOriginRow = sender + ":" + subj + ":"
	endIf
elif segs == 2
	gsGfjOriginSubject = StringTrimLeadingAndTrailingBlanks(StringSegment(raw, ", ", 2))
endIf
if !gsGfjOriginSubject
	gsGfjOriginSubject = raw
endIf
ghGfjOriginDocument = GetFocus()
return true
EndFunction

object function GfjRememberRow()
var object doc
var object grid = GetGMailFocusedMessageGrid(doc)
if !grid return Null() endIf
var object row = GfjFocusedGridRow(doc)
if !row return Null() endIf
GfjForgetConversation()
var string rowFsID = GetGMailNodeAttribute(row, "fsID")
if rowFsID giGfjOriginRowID = hexToDec(rowFsID) endIf
gsGfjOriginKey = GfjRowKey(row)
gsGfjOriginSubject = GfjRowSubject(row)
gsGfjOriginRow = GfjListRowIdentity(row)
ghGfjOriginDocument = GetFocus()
return row
EndFunction

object function GfjThreadList(object ByRef doc)
if !doc return Null() endIf
return doc.selectSingleNode("(//MainRegion//*[self::ListItem or @role='listitem'][" +
	gfjBodyMarker + " and not(ancestor::ListItem or ancestor::*[@role='listitem'])])[1]/parent::*")
EndFunction

string function GfjMessageKey(object ByRef shell)
if !shell return cscNull endIf
var object marker = shell.selectSingleNode("(.//*[@data-legacy-message-id or @data-message-id])[1]")
var string key = GetGMailNodeAttribute(marker, "data-legacy-message-id")
if !key key = GetGMailNodeAttribute(marker, "data-message-id") endIf
if key return key endIf
; Some versions expose the expanded body and the shell's accessibility ID but omit Gmail's data attributes.
if !shell.selectSingleNode(gfjBodyMarker) return cscNull endIf
var string fsID = GetGMailNodeAttribute(shell, "fsID")
if !fsID return cscNull endIf
return "fsID:" + fsID
EndFunction

object function GfjMessageByIA2ID(object ByRef doc, int targetID)
if !doc || !targetID return Null() endIf
var object thread = GfjThreadList(doc)
var object shells
if thread
	shells = thread.selectNodes(gfjShells)
else
	; A restricted document can omit MainRegion and still contain the live shell.
	shells = doc.selectNodes("//*[self::ListItem or @role='listitem'][@fsID]")
endIf
if !shells return Null() endIf
var object candidate
ForEach candidate in shells
	var string cid = GetGMailNodeAttribute(candidate, "fsID")
	if cid && hexToDec(cid) == targetID
		return candidate
	endIf
EndForEach
return Null()
EndFunction

object function GfjFocusedMessage(object ByRef doc)
if !doc return Null() endIf
var int level
var int focusedID = GetFocusedGMailThreadMessageID(level)
if focusedID
	var object byID = GfjMessageByIA2ID(doc, focusedID)
	if byID return byID endIf
	; Do not fall back to the virtual cursor or another message when a specific native message has focus.
	if !IsVirtualPCCursor() return Null() endIf
endIf
var object focusNode = GetFSXMLElementNode()
var string fsID = GetGMailNodeAttribute(focusNode, "fsID")
if !fsID return Null() endIf
return doc.selectSingleNode("//*[@fsID='" + fsID +
	"']/ancestor-or-self::*[self::ListItem or @role='listitem'][" + gfjBodyMarker + "][1]")
EndFunction

string function GfjFocusedMessageKey(object ByRef doc)
return GfjMessageKey(GfjFocusedMessage(doc))
EndFunction

string function GfjSenderText(object ByRef candidate)
if !candidate return cscNull endIf
var string who = GetGMailNodeAttribute(candidate, "name")
if StringIsBlank(who)
	who = GfjNodeName(candidate.selectSingleNode("(.//Static[@fsText!='' or @fsPrompt!=''])[1]"))
endIf
if StringIsBlank(who) who = GfjNodeName(candidate) endIf
if StringIsBlank(who) who = GetGMailNodeAttribute(candidate, "email") endIf
if StringIsBlank(who) return cscNull endIf
return who
EndFunction

string function GfjSenderFromNodes(object ByRef shell, string selector)
var object candidate
ForEach candidate in shell.selectNodes(selector)
	var string text = GfjSenderText(candidate)
	if text return text endIf
EndForEach
return cscNull
EndFunction

string function GfjMessageSender(object ByRef shell, object ByRef date)
; Chrome can flatten the inline sender span and layout table in the JAWS virtual document.
var string who = GfjSenderFromNodes(shell, gfjSenderSpan)
if who return who endIf
var string dateID = GetGMailNodeAttribute(date, "fsID")
var string beforeDate
if dateID beforeDate = "[following::*[@fsID='" + dateID + "']]" endIf
who = GfjSenderFromNodes(shell, gfjSenderHeading + beforeDate)
if who return who endIf
who = GfjSenderFromNodes(shell, gfjSenderCell + beforeDate)
if who return who endIf
if dateID return GfjSenderFromNodes(shell, gfjHeaderStatic + beforeDate) endIf
return cscNull
EndFunction

string function GfjMessageHeading(object ByRef shell)
var object date = shell.selectSingleNode(gfjDate)
if !date date = shell.selectSingleNode("(.//*[(self::TableCell or @role='gridcell') and @title and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]") endIf
var string who = GfjMessageSender(shell, date)
var string when = GetGMailNodeAttribute(date, "title")
if !when when = GfjNodeName(date) endIf
if who who = "From " + who endIf
return GMailAppendContextPart(who, when)
EndFunction

void function GfjClearQuietBack()
giGfjQuietBackTimer = 0
ghGfjQuietBackWindow = Null()
EndFunction

void function GfjArmQuietBack()
if giGfjQuietBackTimer UnScheduleFunction(giGfjQuietBackTimer) endIf
ghGfjQuietBackWindow = GetAppMainWindow(GetFocus())
giGfjQuietBackTimer = ScheduleFunction("GfjClearQuietBack", 20)
EndFunction

int function GfjQuietBackSpeech()
if !giGfjQuietBackTimer || GetAppMainWindow(GetFocus()) != ghGfjQuietBackWindow return false endIf
var int role = GetObjectSubtypeCode()
if role != wt_button && GetObjectRole() != ROLE_SYSTEM_PUSHBUTTON return false endIf
if StringLower(StringLeft(GetObjectName(SOURCE_CACHED_DATA), 8)) == "back to " ||
	StringLower(StringLeft(GetObjectDescription(SOURCE_CACHED_DATA), 8)) == "back to "
	return true
endIf
var object focused = FSUIAGetFocusedElement()
return focused && (StringLower(StringLeft(focused.name, 8)) == "back to " ||
	StringLower(StringLeft(focused.helpText, 8)) == "back to ")
EndFunction

string function GfjMessageLabel(object ByRef shell, int index)
var string label = GMailAppendContextPart(IntToString(index), GfjMessageHeading(shell))
return StringReplaceSubStrings(label, LIST_ITEM_SEPARATOR, " ")
EndFunction

object function GfjMessageByKey(object ByRef shells, string key)
var object shell
ForEach shell in shells
	if GfjMessageKey(shell) == key return shell endIf
EndForEach
return Null()
EndFunction

void function GfjReadMessage(string key, int fromThread)
if !GfjInGmail() || GetFocus() != ghGfjDocument || !key return endIf
GfjClearSavedReturnPosition(true)
var object doc = GetFSXMLDomDocUnrestricted()
var object list = GfjThreadList(doc)
if list
	var object shell = GfjMessageByKey(list.selectNodes(gfjShells), key)
	if shell
		gsGfjRequestedMessage = key
		gsGfjRequestedHeading = GfjMessageHeading(shell)
		gbGfjReadFromChooser = fromThread
		GfjStartJob(gfjVerifyMessage)
		if SetFocusToGMailXMLDomElement(shell) return endIf
		GfjCancelJob()
	endIf
endIf
Say("JAWS could not focus the selected Gmail message.", ot_error)
EndFunction

int function GfjDeferShellVirtualize(int messageID)
if !messageID || gbGfjSuspended || GfjRvIsPrimaryReader() return false endIf
if giGfjJob != gfjReadConversation && giGfjJob != gfjVerifyMessage return false endIf
; Do NOT turn VPC on without restricting! Turning VPC on while unrestricted forces JAWS 2027
; to virtualize the entire 250-row Gmail Inbox + 1,000-node HTML message page (~1.6s).
; Instead, let vendor VirtualizeConversationMessage restrict immediately to the focused shell
; (so JAWS only virtualizes the single message shell) and schedule tick 1 immediately.
GfjScheduleOpenTick()
return false
EndFunction

void function GfjScheduleOpenTick()
if (giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage) && GetFocusedGMailThreadMessageID()
	if giGfjTimer
		UnScheduleFunction(giGfjTimer)
	endIf
	giGfjTimer = ScheduleFunction("GfjRunJob", 1)
endIf
EndFunction

int function GfjOpeningReader()
var int opening = giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage || giGfjJob == gfjThread ||
	(giGfjReaderSettlingTimer && (!giGfjPositionedMessageID || GetFocusedGMailThreadMessageID() == giGfjPositionedMessageID))
if opening && (giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage) && GetFocusedGMailThreadMessageID()
	GfjScheduleOpenTick()
endIf
return opening
EndFunction

int function GfjBeginAutoBodyRead()
if gbGfjSuspended || !GfjInGmail() || GfjInEditor() || IsFocusOnMenu() return false endIf
if gbGfjSearchNeedsMessageChoice && !gsGfjCurrentMessage return false endIf
if giGfjJob && giGfjJob != gfjReadConversation return false endIf
gbGfjAutoRead = true
gsGfjReaderDiag = "start"
GfjStartJob(gfjReadConversation)
giGfjAttempts = 60
return true
EndFunction

int function GfjCheckConversationHeading()
if GfjHandleInstantDeleteFocus() return true endIf
if giGfjJob == gfjReturn && gbGfjBackRequested && GetObjectSubtypeCode() == wt_row &&
	!gbGfjSuspended && GfjInGmail() && GfjTryFastReturnRow()
	GfjFrActual("EscapeReturnList", "row-restored-instant", false)
	GfjCancelJob()
	GfjForgetConversation()
	return true
endIf
var int subtype = GetObjectSubtypeCode()
if giGfjJob == gfjSendConfirmWait || subtype != wt_row
	if GfjConsumePendingSendConfirm() return false endIf
endIf
var handle curVpcDoc = GetFocus()
if !gbGfjSuspended && curVpcDoc != ghGfjLastAutoOffDoc && GfjInGmail()
	ghGfjLastAutoOffDoc = curVpcDoc
	GfjScheduleVpcOff()
endIf
if ghGfjSearchEntryWindow GfjCheckSearchResultFocus() endIf
if subtype == wt_row return false endIf
if !giGfjInstantTimer
	gbGfjGmailCursorSynced = false
endIf
if gbGfjSuspended || giGfjJob || IsVirtualPCCursor() || !GfjInGmail()
	return false
endIf
if (subtype < WT_HTML_HEADING1 || subtype > WT_HTML_HEADING6) &&
	!StringContains(GetObjectIA2Attribute("xml-roles"), "heading")
	return false
endIf
if IsFocusOnMenu() || GfjInEditor() || GfjHasDialogAncestorFast()
	return false
endIf
var int i, int depth = GetAncestorCount()
for i = 1 to depth
	if GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region ||
		StringContains(GetObjectIA2Attribute("xml-roles", i), "main")
		if !gsGfjOriginSubject
			gsGfjOriginSubject = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
			ghGfjOriginDocument = GetFocus()
		endIf
		return GfjBeginAutoBodyRead()
	endIf
endFor
return false
EndFunction

int function GfjEnsureVirtualCursor()
var int changed
if IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
	changed = true
endIf
if !IsVirtualPCCursor()
	SilentlyToggleVPC(1)
	changed = true
endIf
return changed
EndFunction

int function GfjHandleFormsMode(int bEntering)
if bEntering && !gbGfjSuspended && GfjInGmail() && !GfjInEditor() && !GfjInInlineDraft() && !IsFocusOnMenu() &&
	(GfjOpeningReader() || gbConversationMessageIsVirtualized || GetFocusedGMailThreadMessageID())
	TurnOffFormsMode(FormsModeEventSpeechSilent)
	return true
endIf
return false
EndFunction

void function FormsModeEvent(int bEntering, optional int lastMovementUnit)
if GfjHandleFormsMode(bEntering) return endIf
FormsModeEvent(bEntering, lastMovementUnit)
EndFunction

void function GfjMovePastMessageHeader(string bodyHint)
; Step forward only from the current cursor position (never jump to document top) so an
; unrestricted Gmail document can never jump to the top navigation sidebar.
var int step = 0
var int done = false
while step < 14 && !done
		var string line = StringLower(StringTrimLeadingAndTrailingBlanks(GetLine()))
		if bodyHint && StringContains(line, bodyHint)
			done = true
		elif StringContains(line, "more message options") || line == "more" || line == "reply" ||
			StringContains(line, "not starred") || line == "starred" ||
			StringContains(line, "show details") || StringContains(line, "hide details") ||
			line == "add reaction" || line == "react with an emoji" ||
			line == "unsubscribe" || StringContains(line, "ago)")
			NextLine()
		else
			done = true
		endIf
		step = step + 1
endWhile
var int blankTries = 0
while StringIsBlank(StringReplaceSubStrings(GetLine(), MakeCharacterFromValue(160), " ")) && blankTries < 5
	NextLine()
	blankTries = blankTries + 1
endWhile
EndFunction

; Return the one-based logical line within a native text node, or -1 if repeated.
int function GfjReaderTextLineOffset(string text, string lineText)
if !lineText return 0 endIf
var string lf = MakeCharacterFromValue(10)
text = StringReplaceSubStrings(text, MakeCharacterFromValue(13), cscNull)
var int offset = 1, int matchOffset, int br = StringContains(text, lf)
while br > 0
	if StringTrimLeadingAndTrailingBlanks(StringLeft(text, br - 1)) == lineText
		if matchOffset return -1 endIf
		matchOffset = offset
	endIf
	text = SubString(text, br + 1, StringLength(text) - br)
	offset = offset + 1
	br = StringContains(text, lf)
endWhile
if StringTrimLeadingAndTrailingBlanks(text) == lineText
	if matchOffset return -1 endIf
	matchOffset = offset
endIf
return matchOffset
EndFunction

int function GfjMoveToReaderTextLine(string nodeID, int offset, string lineText)
if !nodeID || offset < 1 return false endIf
MoveToElementWithUniqueID(hexToDec(nodeID))
while offset > 1
	if !NextLine() return false endIf
	offset = offset - 1
endWhile
return StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == lineText
EndFunction

int function GfjMoveToWrappedNodeLine(string nodeID, string lineText)
if !nodeID || !lineText return false endIf
MoveToElementWithUniqueID(hexToDec(nodeID))
var int step = 0
while step < 32
	if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == lineText
		return true
	endIf
	if !NextLine() return false endIf
	step = step + 1
endWhile
return false
EndFunction

int function GfjRestoreBodyAnchor(object ByRef body, string nodeID, string lineText)
if !lineText return false endIf
; Resolve in the new body only. Never reuse an XML object across composition.
if nodeID
	var object anchor = body.selectSingleNode(".//*[@fsID='" + nodeID + "']")
	if anchor
		var string anchorText = GfjNodeName(anchor)
		var int anchorOffset = GfjReaderTextLineOffset(anchorText, lineText)
		if anchorOffset > 0 && GfjMoveToReaderTextLine(nodeID, anchorOffset, lineText)
			return true
		endIf
		if StringLength(lineText) >= 8 && StringContains(anchorText, lineText) &&
			GfjMoveToWrappedNodeLine(nodeID, lineText)
			return true
		endIf
	endIf
endIf
; A redraw may replace the text node. Accept only a unique exact line or unique wrapped paragraph match.
var object nodes = body.selectNodes(".//*[self::Static or self::Text or self::Link or self::Heading or self::Paragraph][@fsID]")
var object item
var string matchID
var int matchOffset
var string wrapMatchID
var int wrapAmbiguous = false
ForEach item in nodes
	var string itemText = GfjNodeName(item)
	var int found = GfjReaderTextLineOffset(itemText, lineText)
	if found < 0 return false endIf
	if found > 0
		if matchID return false endIf
		matchID = GetGMailNodeAttribute(item, "fsID")
		matchOffset = found
	elif StringLength(lineText) >= 8 && StringContains(itemText, lineText)
		if wrapMatchID
			wrapAmbiguous = true
		else
			wrapMatchID = GetGMailNodeAttribute(item, "fsID")
		endIf
	endIf
EndForEach
if matchID && GfjMoveToReaderTextLine(matchID, matchOffset, lineText)
	return true
endIf
if !wrapAmbiguous && wrapMatchID && GfjMoveToWrappedNodeLine(wrapMatchID, lineText)
	return true
endIf
return false
EndFunction

void function GfjIndexReaderBody(object ByRef body)
giGfjReaderLineCount = 0
; Email preheaders can contain runs of invisible combining grapheme joiners.
gbGfjReaderHasPreviewPadding = false
var string cgj = MakeCharacterFromValue(847)
if body && body.selectSingleNode(".//*[self::Static or self::Text][contains(@fsText,'" + cgj + "')]")
	gbGfjReaderHasPreviewPadding = true
endIf
var object nodes = body.selectNodes(".//*[self::Static or self::Text or self::Link or self::Heading or self::Paragraph][@fsID][not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])]")
if !nodes || nodes.length < 1 return endIf
var int maxNodes = nodes.length
; A partial index cannot prove a unique line anchor. Large bodies use
; native virtual line position and exact XML lookup on recovery.
if maxNodes > 256 return endIf
gaGfjReaderLineTexts = new stringArray[512]
gaGfjReaderLineIDs = new stringArray[512]
var string lf = MakeCharacterFromValue(10)
var int nIdx
for nIdx = 0 to maxNodes - 1
	var object node = nodes.item(nIdx)
	var string id = GetGMailNodeAttribute(node, "fsID")
	var string text = StringReplaceSubStrings(GfjNodeName(node), MakeCharacterFromValue(13), cscNull)
	if !gbGfjReaderHasPreviewPadding || !GfjIsEmailPreviewPadding(text)
		var int br
		var string line
		while text
			br = StringContains(text, lf)
			if br
				line = StringTrimLeadingAndTrailingBlanks(StringLeft(text, br - 1))
				text = SubString(text, br + 1, StringLength(text) - br)
			else
				line = StringTrimLeadingAndTrailingBlanks(text)
				text = cscNull
			endIf
			if line && (!gbGfjReaderHasPreviewPadding || !GfjIsEmailPreviewPadding(line))
				if giGfjReaderLineCount >= 512

					; A partial index cannot establish unique line ownership.
					giGfjReaderLineCount = 0
					return
				endIf
				giGfjReaderLineCount = giGfjReaderLineCount + 1
				if StringLength(line) > 320
					gaGfjReaderLineTexts[giGfjReaderLineCount] = StringLeft(line, 320)
				else
					gaGfjReaderLineTexts[giGfjReaderLineCount] = line
				endIf
				gaGfjReaderLineIDs[giGfjReaderLineCount] = id
			endIf
		endWhile
	endIf
endFor
EndFunction

string function GfjReaderAnchorID(string line)
if !line return cscNull endIf
var int i
var string matchID
for i = 1 to giGfjReaderLineCount
	if gaGfjReaderLineTexts[i] == line
		if matchID return cscNull endIf
		matchID = gaGfjReaderLineIDs[i]
	endIf
endFor
if matchID return matchID endIf
if StringLength(line) >= 12
	for i = 1 to giGfjReaderLineCount
		if StringContains(gaGfjReaderLineTexts[i], line)
			if matchID && matchID != gaGfjReaderLineIDs[i] return cscNull endIf
			matchID = gaGfjReaderLineIDs[i]
		endIf
	endFor
endIf
return matchID
EndFunction


void function GfjRememberReaderAnchor()
if gbGfjSuspended || !GfjInGmail() || GetFocus() != ghGfjReaderBodyDocument ||
	!giGfjReaderShellID || GetFocusedGMailThreadMessageID() != giGfjReaderShellID || !gsGfjCurrentMessage
	return
endIf
var string line = StringTrimLeadingAndTrailingBlanks(GetLine())
if GfjLooksLikeGmailChromeLine(line)
	return
endIf
var string nodeID = GfjReaderAnchorID(line)
gsGfjReaderAnchorMessage = gsGfjCurrentMessage
gsGfjReaderAnchorNode = nodeID
gsGfjReaderAnchorText = StringLeft(line, 160)
; Only record virtual row while restricted; an unrestricted full-page row (e.g. 247)
; would fail GotoLineNumber() inside a restricted message body and cause a jump to line 1.
if IsVirtualDocumentViewRestricted()
	giGfjReaderAnchorRow = GetCursorRow()
	if giGfjReaderAnchorRow < 1 giGfjReaderAnchorRow = 1 endIf
endIf
if !nodeID || !line
	GfjSendTrace("app-anchor-row-only")
	return
endIf
GfjSendTrace("app-anchor-saved")
EndFunction

int function GfjFindLineInRestrictedBuffer(string targetText, int preferredRow, int blankOffset)
if StringIsBlank(targetText) || !IsVirtualDocumentViewRestricted() ||
	GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail()
	return false
endIf
if preferredRow > 0 && GfjRestoreSavedVirtualLine(preferredRow, targetText)
	var int bStep = 0
	while bStep < blankOffset && NextLine()
		bStep = bStep + 1
	endWhile
	return true
endIf
var int startTick = GetTickCount()
; Search outward from preferredRow first so small line shifts resolve in 1-5 steps instead of scanning from row 1.
if preferredRow > 0
	var int delta = 1
	while delta <= 25
		if GetFocus() != ghGfjReaderBodyDocument || !IsVirtualDocumentViewRestricted() ||
			(GetTickCount() - startTick) > 250
			return false
		endIf
		var int upRow = preferredRow - delta
		if upRow >= 1 && GotoLineNumber(upRow) &&
			StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText
			var int uStep = 0
			while uStep < blankOffset && NextLine()
				uStep = uStep + 1
			endWhile
			return true
		endIf
		var int dnRow = preferredRow + delta
		if GotoLineNumber(dnRow) &&
			StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText
			var int dStep = 0
			while dStep < blankOffset && NextLine()
				dStep = dStep + 1
			endWhile
			return true
		endIf
		delta = delta + 1
	endWhile
endIf
var int row = 1
var int bestRow = 0
var int bestDist = 999999
while row <= 150 && GotoLineNumber(row)
	if GetFocus() != ghGfjReaderBodyDocument || !IsVirtualDocumentViewRestricted() ||
		(GetTickCount() - startTick) > 250
		return false
	endIf
	if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText
		if preferredRow <= 0
			bestRow = row
			row = 151
		else
			var int dist = row - preferredRow
			if dist < 0 dist = preferredRow - row endIf
			if dist < bestDist
				bestDist = dist
				bestRow = row
				if dist == 0 row = 151 endIf
			endIf
		endIf
	endIf
	if preferredRow > 0 && bestRow > 0 && row > preferredRow + bestDist
		row = 151
	endIf
	row = row + 1
endWhile
if bestRow > 0 && GotoLineNumber(bestRow)
	var int step = 0
	while step < blankOffset && NextLine()
		step = step + 1
	endWhile
	return true
endIf
return false
EndFunction

string function GfjCaptureNearestNonBlankAbove(int ByRef blankOffset)
blankOffset = 0
var string cur = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
if !StringIsBlank(cur)
	if GfjLooksLikeGmailChromeLine(cur) return cscNull endIf
	return cur
endIf
var int steps = 0
var int moved = 0
var string found = cscNull
while steps < 6 && PriorLine()
	steps = steps + 1
	moved = moved + 1
	var string candidate = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
	if !StringIsBlank(candidate)
		if !GfjLooksLikeGmailChromeLine(candidate)
			found = candidate
			blankOffset = moved
		endIf
		steps = 6
	endIf
endWhile
var int back = 0
while back < moved && NextLine()
	back = back + 1
endWhile
return found
EndFunction

string function GfjNormalizeConversationPath(string rawPath)
var string p = StringTrimLeadingAndTrailingBlanks(rawPath)
var int qPos = StringContains(p, "?")
if qPos > 0
	p = StringLeft(p, qPos - 1)
endIf
return p
EndFunction

int function GfjIsGmailPath(string rawPath)
var string lp = StringLower(StringTrimLeadingAndTrailingBlanks(rawPath))
return StringContains(lp, "mail.google.com") || StringStartsWith(lp, "#")
EndFunction

int function GfjReaderPathMatches(string curPath, string savedPath)
if !StringIsBlank(savedPath) && curPath == savedPath
	return true
endIf
; Gmail can render the message body before updating window.location.hash from
; #inbox to #inbox/<threadId>. Accept the refined thread path when the caller
; has already verified document HWND, title, account, and focused shell ID.
if !StringIsBlank(savedPath) && StringStartsWith(curPath, savedPath + "/")
	gsGfjNativeReaderPath = curPath
	return true
endIf
; JAWS can transiently report a sibling tab or Gmail side-panel iframe domain
; (e.g. contacts.google.com) while focus, title, account, and message shell ID still match Gmail.
if !GfjIsGmailPath(curPath)
	return true
endIf
if StringIsBlank(savedPath)
	return true
endIf
return false
EndFunction

int function GfjOnSearchRoute()
var string path = GetDocumentPath()
var int fragment = StringContains(path, "#")
return fragment > 0 && SubString(path, fragment, 8) == "#search/"
EndFunction

int function GfjIsNativeRestrictionHolding()
if !IsVirtualDocumentViewRestricted()
	GfjSendTrace("native-boundary-unrestricted")
	return false
endIf
var object rDoc = GetFSXMLDomDoc()
if !rDoc
	GfjSendTrace("native-boundary-no-doc")
	return false
endIf
; Chrome can retain the MainRegion wrapper in the restricted XML.
; Use message-body evidence below so an idle verifier does not reset the reading cursor.
if rDoc.selectSingleNode("//Button[@aria-label='Compose' or @fsPrompt='Compose']")
	GfjSendTrace("native-boundary-compose")
	return false
endIf
; Reject shell-level restriction (message header buttons) or right-rail sidebar tabs.
if rDoc.selectSingleNode("//Button[@aria-label='More message options' or @fsPrompt='More message options' or @aria-label='Add reaction' or @fsPrompt='Add reaction']")
	GfjSendTrace("native-boundary-header")
	return false
endIf
if rDoc.selectSingleNode("//Tab[@aria-label='Calendar' or @fsPrompt='Calendar']")
	GfjSendTrace("native-boundary-sidebar")
	return false
endIf
; Chrome retains other message shells and empty body wrappers after restriction.
; Verify the actual target body ID and reject exposed content in any foreign body.
var object bodies = rDoc.selectNodes("//*[contains(concat(' ',normalize-space(@class),' '),' a3s ')]")
var object body
var int targetFound = false
var int readableBodies = 0
var int soleReadableID = 0
ForEach body in bodies
	var string id = GetGMailNodeAttribute(body, "fsID")
	if id && hexToDec(id) == giGfjReaderBodyID
		targetFound = true
		readableBodies = readableBodies + 1
	elif body.selectSingleNode(".//*[self::Static or self::Text][@fsText!='']")
		readableBodies = readableBodies + 1
		if id soleReadableID = hexToDec(id) endIf
		if targetFound
			GfjSendTrace("native-boundary-foreign-body")
			return false
		endIf
	endIf
EndForEach
if readableBodies > 1
	GfjSendTrace("native-boundary-foreign-body")
	return false
endIf
; Positively verify that the restricted virtual document matches the expected message body.
if gsGfjNativeReaderBodySnippet
	var object stNodes = rDoc.selectNodes(".//Static[@fsText!='']")
	var string nbsp = MakeCharacterFromValue(160)
	var string nnbsp = MakeCharacterFromValue(8239)
	var string rSnip = cscNull
	var object stItem
	if stNodes
		ForEach stItem in stNodes
			if StringIsBlank(rSnip)
				var string candTxt = GetGMailNodeAttribute(stItem, "fsText")
				candTxt = StringReplaceSubStrings(candTxt, nbsp, " ")
				candTxt = StringReplaceSubStrings(candTxt, nnbsp, " ")
				candTxt = StringTrimLeadingAndTrailingBlanks(candTxt)
				if !StringIsBlank(candTxt)
					rSnip = candTxt
				endIf
			endIf
		EndForEach
	endIf
	if StringLength(rSnip) > 48
		rSnip = StringLeft(rSnip, 48)
	endIf
	if !StringIsBlank(rSnip) && rSnip != gsGfjNativeReaderBodySnippet
		GfjSendTrace("native-boundary-snippet")
		return false
	endIf
endIf
if !targetFound
	; Gmail redraws (lazy images, Smart Reply chips) can reassign volatile fsID on the
	; single restricted .a3s body without losing JAWS's virtual restriction. Update in place
	; so we do not re-restrict and reset the user's reading cursor.
	if readableBodies == 1 && soleReadableID
		giGfjReaderBodyID = soleReadableID
		var int curShellID = GetFocusedGMailThreadMessageID()
		if curShellID giGfjReaderShellID = curShellID endIf
		return true
	endIf
	if !giGfjReaderBodyID && bodies.length <= 1
		return true
	endIf
	GfjSendTrace("native-boundary-target-missing")
	return false
endIf
return true
EndFunction

int function GfjLooksLikeGmailChromeLine(string rawLine)
var string l = StringLower(StringTrimLeadingAndTrailingBlanks(rawLine))
if !l return false endIf
if StringContains(l, "more message options") ||
	StringContains(l, "add reaction") ||
	StringContains(l, "react with an emoji") ||
	l == "not starred" || l == "starred" ||
	l == "main region end"
	return true
endIf
return false
EndFunction

int function GfjRelockNativeReaderBody(int snapToAnchor)
if gbGfjSuspended || giGfjJob || !gbConversationMessageIsVirtualized ||
	!IsVirtualPCCursor() || IsFormsModeActive() || GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail()
	return false
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string curPath = GfjNormalizeConversationPath(GetDocumentPath())
if StringIsBlank(gsGfjNativeReaderAccount) || curAccount != gsGfjNativeReaderAccount ||
	!GfjReaderPathMatches(curPath, gsGfjNativeReaderPath)
	return false
endIf
; Capture the live reading line BEFORE RestrictToConversationMessage() resets the virtual cursor to line 1.
var int liveBlankOffset = 0
var string liveLine = cscNull
var int liveRow = 0
if snapToAnchor
	if IsVirtualDocumentViewRestricted()
		liveRow = GetCursorRow()
	endIf
	liveLine = GfjCaptureNearestNonBlankAbove(liveBlankOffset)
endIf
var int targetBodyID = giGfjReaderBodyID
var object freshBody = Null()
if targetBodyID
	RestrictToConversationMessage(targetBodyID)
endIf
if !GfjIsNativeRestrictionHolding() && gsGfjNativeReaderFingerprint
	var object doc = GetFSXMLDomDocUnrestricted()
	if GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail() || UserBufferIsActive() || UserBufferIsActiveResultsViewer()
		return false
	endIf
	var object freshShell = GfjRvResolveVerifiedShell(doc, 0, gsGfjNativeReaderFingerprint)
	if freshShell
		freshBody = freshShell.selectSingleNode(gfjReadingBody)
		var string fbID = GetGMailNodeAttribute(freshBody, "fsID")
		var string fsID = GetGMailNodeAttribute(freshShell, "fsID")
		if fbID
			targetBodyID = hexToDec(fbID)
			giGfjReaderBodyID = targetBodyID
			if fsID giGfjReaderShellID = hexToDec(fsID) endIf
			GfjIndexReaderBody(freshBody)
			RestrictToConversationMessage(targetBodyID)
		endIf
	endIf
endIf
if !targetBodyID || !GfjIsNativeRestrictionHolding()
	return false
endIf
gbGfjReaderDocDirty = false
if snapToAnchor
	var int restored = false
	if !StringIsBlank(liveLine)
		if liveBlankOffset == 0 && freshBody && GfjRestoreBodyAnchor(freshBody, cscNull, liveLine)
			restored = true
		elif GfjFindLineInRestrictedBuffer(liveLine, liveRow, liveBlankOffset)
			restored = true
		endIf
	endIf
	if !restored && freshBody && gsGfjReaderAnchorText && GfjRestoreBodyAnchor(freshBody, gsGfjReaderAnchorNode, gsGfjReaderAnchorText)
		restored = true
	endIf
	if !restored && gsGfjReaderAnchorNode && gsGfjReaderAnchorText && GfjMoveToWrappedNodeLine(gsGfjReaderAnchorNode, gsGfjReaderAnchorText)
		restored = true
	endIf
	if !restored && giGfjReaderAnchorRow > 0 && GfjRestoreSavedVirtualLine(giGfjReaderAnchorRow, gsGfjReaderAnchorText)
		restored = true
	endIf
	if !restored && gsGfjReaderAnchorText && GfjFindLineInRestrictedBuffer(gsGfjReaderAnchorText, giGfjReaderAnchorRow, 0)
		restored = true
	endIf
	if !restored
		if GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail() return false endIf
		GfjFrPush("FALLBACK", "ReaderRelock", "preserve-current-line", "fell-back-to-top-line-1", 0, true)
		MoveToElementWithUniqueID(targetBodyID)
	else
		GfjFrPush("OK", "ReaderRelock", "preserve-current-line", "line-preserved-row-" + IntToString(GetCursorRow()), 0, false)
	endIf
	GfjRememberReaderAnchor()
endIf
return true
EndFunction

int function GfjReclaimVerifiedReaderRestriction(int restoreAnchor)
if gbGfjSuspended || giGfjJob || GfjInEditor() || GfjInInlineDraft() || IsFocusOnMenu() ||
	UserBufferIsActive() || UserBufferIsActiveResultsViewer()
	return false
endIf
if !giGfjReaderBodyID || !giGfjReaderShellID || !gsGfjNativeReaderFingerprint ||
	GetFocus() != ghGfjReaderBodyDocument ||
	GetWindowName(GetAppMainWindow(GetFocus())) != gsGfjReaderBodyTitle ||
	GetFocusedGMailThreadMessageID() != giGfjReaderShellID
	return false
endIf
var string returnAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string returnPath = GfjNormalizeConversationPath(GetDocumentPath())
if StringIsBlank(gsGfjNativeReaderAccount) || returnAccount != gsGfjNativeReaderAccount ||
	!GfjReaderPathMatches(returnPath, gsGfjNativeReaderPath)
	return false
endIf
if IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
endIf
if !IsVirtualPCCursor()
	SilentlyToggleVPC(1)
endIf
GfjSendTrace("return-body-restrict")
RestrictToConversationMessage(giGfjReaderBodyID)
gbConversationMessageIsVirtualized = true
giVirtualizedConversationMessageID = giGfjReaderShellID
if !IsVirtualDocumentViewRestricted()
	if !GfjRelockNativeReaderBody(restoreAnchor)
		return false
	endIf
	return true
endIf
if restoreAnchor && gsGfjReaderAnchorMessage == gsGfjCurrentMessage
	if gsGfjReaderAnchorNode && gsGfjReaderAnchorText &&
		GfjMoveToWrappedNodeLine(gsGfjReaderAnchorNode, gsGfjReaderAnchorText)
		return true
	endIf
	if gsGfjReaderAnchorText && GfjFindLineInRestrictedBuffer(gsGfjReaderAnchorText, giGfjReaderAnchorRow, 0)
		return true
	endIf
	if giGfjReaderAnchorRow > 0
		GotoLineNumber(giGfjReaderAnchorRow)
	endIf
endIf
return true
EndFunction

void function GfjRecoverReaderRestriction()
; Fast path: if restriction flag is on and we are not on Gmail chrome, zero overhead.
; JAWS can clear the vendor virtualization flag when returning from another Chrome tab.
; Reclaim only the same verified reader owner before the first navigation key can reach Gmail chrome.
if (!gbConversationMessageIsVirtualized || !IsVirtualDocumentViewRestricted()) &&
	GfjReclaimVerifiedReaderRestriction(true)
	gbGfjCanRecoverRestriction = true
	gbGfjReaderDocDirty = false
	return
endIf
if gbGfjSuspended || giGfjJob || !gbConversationMessageIsVirtualized ||
	!IsVirtualPCCursor() || IsFormsModeActive()
	return
endIf
if GetFocus() != ghGfjReaderBodyDocument ||
	GetWindowName(GetAppMainWindow(GetFocus())) != gsGfjReaderBodyTitle
	return
endIf
var string line = StringTrimLeadingAndTrailingBlanks(GetLine())
var int focusedMsgID = GetFocusedGMailThreadMessageID()
var int msgShifted = (giGfjReaderShellID && focusedMsgID && focusedMsgID != giGfjReaderShellID)
; Fast path: 0 ms pure arrowing (matching 1.1.5) whenever native restriction is holding and we are not on Gmail chrome.
if IsVirtualDocumentViewRestricted() && !msgShifted && !GfjLooksLikeGmailChromeLine(line)
	return
endIf
gbGfjReaderDocDirty = false
if IsVirtualDocumentViewRestricted() && !msgShifted && GfjIsNativeRestrictionHolding()
	return
endIf
GfjSendTrace("arrow-recover-body")
if GfjRelockNativeReaderBody(true)
	gbGfjCanRecoverRestriction = true
endIf
EndFunction

; Preserve ordinary blank lines and any line containing actual visible text.
; HTML email preview padding uses U+034F (grapheme joiner) and U+00AD (soft hyphen).
int function GfjIsEmailPreviewPadding(string line)
if StringLength(line) < 16 ||
	(!StringContains(line, MakeCharacterFromValue(847)) && !StringContains(line, MakeCharacterFromValue(173)))
	return false
endIf
var int i, int code, int paddingMarks
for i = 1 to StringLength(line)
	code = GetCharacterValue(SubString(line, i, 1))
	if code == 847 || code == 173
		paddingMarks = paddingMarks + 1
	elif code < 0 || (code > 32 && code != 160 && code != 8239 && (code < 8192 || code > 8207))
		return false
	endIf
endFor
return paddingMarks >= 2
EndFunction

int function GfjStepNativeReaderLine(int direction)
if direction > 0 return NextLine() endIf
return PriorLine()
EndFunction

int function GfjMovePastEmailPreviewPadding(int direction)
; Only messages with the verified preheader character use this path. The
; native virtual cursor, message restriction and normal line speech remain in use.
if !gbGfjReaderHasPreviewPadding || gbGfjSuspended || giGfjJob ||
	!gbConversationMessageIsVirtualized || !IsVirtualPCCursor() || IsFormsModeActive() ||
	!IsVirtualDocumentViewRestricted() || GetFocus() != ghGfjReaderBodyDocument ||
	GetFocusedGMailThreadMessageID() != giGfjReaderShellID
	return false
endIf
var int originRow = GetCursorRow()
var int originPadding = GfjIsEmailPreviewPadding(GetLine())
if originRow < 1 || !GfjStepNativeReaderLine(direction) return false endIf
var int skipped
while skipped < 128 && IsVirtualDocumentViewRestricted() && GfjIsEmailPreviewPadding(GetLine())
	if !GfjStepNativeReaderLine(direction)
		if !originPadding
			GotoLineNumber(originRow)
			SayLine()
		elif direction > 0
			Say("End of message.", ot_screen_message)
		else
			Say("Start of message.", ot_screen_message)
		endIf
		return true
	endIf
	skipped = skipped + 1
endWhile
if skipped
	GfjSendTrace("email-preview-padding-skipped:" + IntToString(skipped))
endIf
if !IsVirtualDocumentViewRestricted() || GetFocusedGMailThreadMessageID() != giGfjReaderShellID
	GfjEnforceBodyLockAfterMove()
	return true
endIf
if GfjIsEmailPreviewPadding(GetLine())
	Say("Email preview padding.", ot_screen_message)
else
	SayLine()
endIf
return true
EndFunction

void function GfjEnforceBodyLockAfterMove()
if gbGfjSuspended || giGfjJob || !gbConversationMessageIsVirtualized ||
	!IsVirtualPCCursor() || IsFormsModeActive() || GetFocus() != ghGfjReaderBodyDocument
	return
endIf
var string line = StringTrimLeadingAndTrailingBlanks(GetLine())
var int focusedMsgID = GetFocusedGMailThreadMessageID()
var int msgShifted = (giGfjReaderShellID && focusedMsgID && focusedMsgID != giGfjReaderShellID)
; Fast path: 0 ms when restricted, same message, and not on Gmail header/sidebar chrome.
if IsVirtualDocumentViewRestricted() && !msgShifted && !GfjLooksLikeGmailChromeLine(line)
	return
endIf
gbGfjReaderDocDirty = false
if IsVirtualDocumentViewRestricted() && !msgShifted && GfjIsNativeRestrictionHolding()
	return
endIf
GfjSendTrace("post-move-relock")
if GfjRelockNativeReaderBody(true)
	StopSpeech()
	SayLine()
endIf
EndFunction

void function GfjScheduleNativeBoundaryVerify(int passCount)
if giGfjNativeVerifyTimer
	UnScheduleFunction(giGfjNativeVerifyTimer)
	giGfjNativeVerifyTimer = 0
endIf
giGfjNativeVerifyGen = giGfjNativeVerifyGen + 1
giGfjNativeVerifyPass = passCount
if passCount > 0 && gsGfjNativeReaderFingerprint
	giGfjNativeVerifyTimer = ScheduleFunction("GfjVerifyNativeReaderBoundary", 4)
endIf
EndFunction

void function GfjVerifyNativeReaderBoundary()
giGfjNativeVerifyTimer = 0
if giGfjJob || !gbConversationMessageIsVirtualized || !GfjInGmail() || GfjInEditor() || IsFocusOnMenu() ||
	UserBufferIsActive() || UserBufferIsActiveResultsViewer()
	return
endIf
if !gsGfjNativeReaderFingerprint || GetFocus() != ghGfjReaderBodyDocument
	return
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string curPath = GfjNormalizeConversationPath(GetDocumentPath())
if StringIsBlank(gsGfjNativeReaderAccount) || curAccount != gsGfjNativeReaderAccount ||
	!GfjReaderPathMatches(curPath, gsGfjNativeReaderPath)
	return
endIf
if !GfjIsNativeRestrictionHolding()
	var object doc = GetFSXMLDomDocUnrestricted()
	if GetFocus() != ghGfjReaderBodyDocument || UserBufferIsActive() || UserBufferIsActiveResultsViewer() || !GfjInGmail()
		return
	endIf
	var object freshShell = GfjRvResolveVerifiedShell(doc, 0, gsGfjNativeReaderFingerprint)
	if freshShell
		var object freshBody = freshShell.selectSingleNode(gfjReadingBody)
		var string freshBodyID = GetGMailNodeAttribute(freshBody, "fsID")
		var string freshShellID = GetGMailNodeAttribute(freshShell, "fsID")
		if freshBodyID
			var int curBlankOffset = 0
			var string curLine = GfjCaptureNearestNonBlankAbove(curBlankOffset)
			var int curRow = 0
			if IsVirtualDocumentViewRestricted()
				curRow = GetCursorRow()
			endIf
			if IsFormsModeActive() TurnOffFormsMode(FormsModeEventSpeechSilent) endIf
			if !IsVirtualPCCursor() SilentlyToggleVPC(1) endIf
			if freshShellID giGfjReaderShellID = hexToDec(freshShellID) endIf
			giGfjReaderBodyID = hexToDec(freshBodyID)
			GfjIndexReaderBody(freshBody)
			RestrictToConversationMessage(giGfjReaderBodyID)
			if !(curLine && curBlankOffset == 0 && GfjRestoreBodyAnchor(freshBody, cscNull, curLine)) &&
				!(curLine && GfjFindLineInRestrictedBuffer(curLine, curRow, curBlankOffset)) &&
				!(giGfjReaderAnchorRow > 0 && GfjRestoreSavedVirtualLine(giGfjReaderAnchorRow, gsGfjReaderAnchorText)) &&
				!(gsGfjReaderAnchorText && GfjFindLineInRestrictedBuffer(gsGfjReaderAnchorText, giGfjReaderAnchorRow, 0))
				if GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail() return endIf
				GfjFrPush("FALLBACK", "BoundaryVerify", "preserve-current-line", "fell-back-to-top-line-1", 0, true)
				MoveToElementWithUniqueID(giGfjReaderBodyID)
			else
				GfjFrPush("OK", "BoundaryVerify", "preserve-current-line", "line-preserved-row-" + IntToString(GetCursorRow()), 0, false)
			endIf
			GfjRememberReaderAnchor()
			GfjSendTrace("native-boundary-reapplied:" + IntToString(IsVirtualDocumentViewRestricted()))
		endIf
	endIf
endIf
giGfjNativeVerifyPass = giGfjNativeVerifyPass - 1
if giGfjNativeVerifyPass > 0
	giGfjNativeVerifyTimer = ScheduleFunction("GfjVerifyNativeReaderBoundary", 5)
endIf
EndFunction

int function GfjRestoreKnownReaderBody()
if GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail() return false endIf
var int targetBodyID = giGfjReaderBodyID
var int targetShellID = giGfjReaderShellID
var object freshBody = Null()
if (!targetBodyID || !targetShellID || GetFocusedGMailThreadMessageID() != targetShellID) && gsGfjNativeReaderFingerprint
	var object doc = GetFSXMLDomDocUnrestricted()
	if GetFocus() != ghGfjReaderBodyDocument || !GfjInGmail() return false endIf
	var object freshShell = GfjRvResolveVerifiedShell(doc, 0, gsGfjNativeReaderFingerprint)
	if freshShell
		freshBody = freshShell.selectSingleNode(gfjReadingBody)
		var string fbID = GetGMailNodeAttribute(freshBody, "fsID")
		var string fsID = GetGMailNodeAttribute(freshShell, "fsID")
		if fbID
			targetBodyID = hexToDec(fbID)
			giGfjReaderBodyID = targetBodyID
		endIf
		if fsID
			targetShellID = hexToDec(fsID)
			giGfjReaderShellID = targetShellID
		endIf
	endIf
endIf
if !targetBodyID return false endIf
var string text = StringTrimLeadingAndTrailingBlanks(GetLine())
var int curRow = GetCursorRow()
var string nodeID = GfjReaderAnchorID(text)
RestrictToConversationMessage(targetBodyID)
if freshBody && text && GfjRestoreBodyAnchor(freshBody, nodeID, text)
	return true
endIf
if nodeID && text && GfjMoveToWrappedNodeLine(nodeID, StringLeft(text, 160))
	return true
endIf
if curRow > 0 && GfjRestoreSavedVirtualLine(curRow, StringLeft(text, 160))
	return true
endIf
if giGfjReaderAnchorRow > 0 && GfjRestoreSavedVirtualLine(giGfjReaderAnchorRow, gsGfjReaderAnchorText)
	return true
endIf
; The prior line is unavailable. Keep the return inside the original body.
MoveToElementWithUniqueID(targetBodyID)
return true
EndFunction

int function GfjPositionAtBody(object ByRef shell, optional object doc)
gsGfjReaderDiag = "no body"
var object body = shell.selectSingleNode(gfjReadingBody)
if !body return false endIf
gsGfjReaderDiag = "no id"
var string nbsp = MakeCharacterFromValue(160)
var object firstText = body.selectSingleNode("(.//*[self::Static or self::Text or self::Paragraph or self::Heading or self::Link][@fsID and (normalize-space(translate(@fsText,'" + nbsp + "',' '))!='' or normalize-space(translate(@fsPrompt,'" + nbsp + "',' '))!='') and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])])[1]")
var string id = GetGMailNodeAttribute(firstText, "fsID")
if !id id = GetGMailNodeAttribute(body, "fsID") endIf
if !id return false endIf
var int messageID = GetFocusedGMailThreadMessageID()
var string shellID = GetGMailNodeAttribute(shell, "fsID")
if !messageID && shellID && !gbGfjBodyShellFocused
	gbGfjBodyShellFocused = true
	if PerformActionOnElementWithID(Action_setFocus, hexToDec(shellID))
		return false
	endIf
endIf
if !messageID && shellID
	messageID = hexToDec(shellID)
endIf
if GfjRvIsPrimaryReader() && giGfjBodySettleWait == 0 && !gbGfjProbeViewerReadPending && messageID && shellID && messageID == hexToDec(shellID)
	var int rvOpened
	if doc
		rvOpened = GfjRvOpenMessageShell(doc, shell, messageID)
	else
		rvOpened = GfjRvOpenFocusedMessage()
	endIf
	if rvOpened
		giGfjBodySettleWait = 0
		gsGfjReaderDiag = "results-viewer"
		return true
	endIf
endIf
gsGfjReaderDiag = "settling"
var string bodyID = GetGMailNodeAttribute(body, "fsID")
var int needSettle
if messageID && (!gbConversationMessageIsVirtualized || giVirtualizedConversationMessageID != messageID)
	if !gbConversationMessageIsVirtualized
		giSavedVPCMode = GetJcfOption(OPT_VIRTUAL_PC_CURSOR)
	endIf
	if IsFormsModeActive()
		TurnOffFormsMode(FormsModeEventSpeechSilent)
	endIf
	if GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 1 || !IsVirtualPCCursor()
		SilentlyToggleVPC(1)
	endIf
	var int initRestrictID = messageID
	if bodyID initRestrictID = hexToDec(bodyID) endIf
	if RestrictToConversationMessage(initRestrictID)
		gbConversationMessageIsVirtualized = true
		giVirtualizedConversationMessageID = messageID
		SetQuickNavKeyModeForConversationMessage(1)
	endIf
	needSettle = true
endIf
if GfjEnsureVirtualCursor()
	needSettle = true
endIf
if !gbGfjSuspended && gbGfjVendorQuickNavSuppressed
	gbGfjVendorQuickNavSuppressed = false
	SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, giSavedQuickNavKeyMode)
endIf
; Skip an extra full-DOM poll tick once VPC is already active, Forms Mode is off, and JAWS reports restriction active.
if needSettle && IsVirtualPCCursor() && !IsFormsModeActive() && IsVirtualDocumentViewRestricted()
	needSettle = false
endIf
if (needSettle || !IsVirtualPCCursor() || IsFormsModeActive()) && giGfjBodySettleWait < 8
	giGfjBodySettleWait = giGfjBodySettleWait + 1
	return false
endIf
if !IsVirtualPCCursor() || IsFormsModeActive()
	GfjEnsureVirtualCursor()
	return false
endIf
; Constrain the virtual buffer to the body. A shell-level restriction includes the header.
giGfjReaderShellID = messageID
ghGfjReaderBodyDocument = GetFocus()
gsGfjReaderBodyTitle = GetWindowName(GetAppMainWindow(ghGfjReaderBodyDocument))
gsGfjNativeReaderAccount = GfjRvExtractAccountFromTitle(gsGfjReaderBodyTitle)
var string detectedPath = GfjNormalizeConversationPath(GetDocumentPath())
if GfjIsGmailPath(detectedPath)
	gsGfjNativeReaderPath = detectedPath
else
	gsGfjNativeReaderPath = cscNull
endIf
var object fpDoc = doc
if !fpDoc fpDoc = GetFSXMLDomDoc() endIf
GfjCacheMessageHeaders(fpDoc, shell)
gsGfjNativeReaderBodySnippet = GfjRvBodySnippet(shell)
var string cachedFpKey = gsGfjHdrCacheKey
if !StringIsBlank(cachedFpKey) && !StringStartsWith(cachedFpKey, "fsID:")
	gsGfjNativeReaderFingerprint = cachedFpKey
elif !StringIsBlank(gsGfjHdrCacheFrom) && !StringIsBlank(gsGfjHdrCacheDate)
	var string fastFp = "hdr:" + gsGfjHdrCacheFrom + "|" + gsGfjHdrCacheDate + "|" + gsGfjNativeReaderBodySnippet
	fastFp = StringReplaceSubStrings(fastFp, MakeCharacterFromValue(160), " ")
	fastFp = StringReplaceSubStrings(fastFp, MakeCharacterFromValue(8239), " ")
	gsGfjNativeReaderFingerprint = "h:" + GfjRvOpaqueHash(fastFp)
else
	gsGfjNativeReaderFingerprint = GfjRvMessageFingerprint(fpDoc, shell)
endIf
GfjIndexReaderBody(body)
gbGfjCanRecoverRestriction = true
gbGfjReaderDocDirty = false
giGfjReaderBodyID = 0
if bodyID giGfjReaderBodyID = hexToDec(bodyID) endIf
GfjSendTrace("targets:" + IntToString(giGfjReaderShellID) + ":" + IntToString(giGfjReaderBodyID))
giGfjBodySettleWait = 0
GfjArmReaderSettling(messageID)
; Vendor HandleConversationMessageFocus restricts to the outer shell (messageID), so IsVirtualDocumentViewRestricted()
; is already true for the shell! Always narrow restriction to bodyID here so headers/buttons are excluded.
if bodyID
	RestrictToConversationMessage(hexToDec(bodyID))
endIf
if !IsVirtualDocumentViewRestricted() && messageID
	RestrictToConversationMessage(messageID)
endIf
var int wasRestoringReturn = (giGfjSavedReturnLineNum > 0)
if giGfjSavedReturnLineNum > 0 && (!gsGfjSavedReturnMessage || GfjMessageKey(shell) == gsGfjSavedReturnMessage)
	var int savedLine = giGfjSavedReturnLineNum
	var string savedLineText = gsGfjSavedReturnLineText
	var string savedNode = gsGfjSavedReturnNode
	if GfjRestoreBodyAnchor(body, savedNode, savedLineText) || GfjRestoreSavedVirtualLine(savedLine, savedLineText)
		GfjClearSavedReturnPosition()
		gsGfjReaderDiag = "restored-line"
		GfjSendTrace("restored-line:" + IntToString(IsVirtualDocumentViewRestricted()))
		GfjRememberReaderAnchor()
		GfjScheduleNativeBoundaryVerify(1)
		StopSpeech()
		SayLine()
		return true
	endIf
endIf
if bodyID
	MoveToElementWithUniqueID(hexToDec(bodyID))
endIf
if id && id != bodyID
	MoveToElementWithUniqueID(hexToDec(id))
endIf
var string hint = GfjNodeName(firstText)
if StringIsBlank(hint) hint = GfjXmlText(body) endIf
hint = StringLower(StringTrimLeadingAndTrailingBlanks(hint))
if StringLength(hint) > 24 hint = StringLeft(hint, 24) endIf
GfjMovePastMessageHeader(hint)
if giGfjSavedReturnLineNum GfjClearSavedReturnPosition() endIf
GfjRememberReaderAnchor()
GfjScheduleNativeBoundaryVerify(1)
gsGfjReaderDiag = "positioned"
GfjSendTrace("body-start:" + IntToString(IsVirtualDocumentViewRestricted()))
GfjFrActual("OpenMessage", "positioned-restr-" + IntToString(IsVirtualDocumentViewRestricted()), !IsVirtualDocumentViewRestricted() || IsFormsModeActive())
StopSpeech()
SayLine()
return true
EndFunction

Script GfjProbeSelectedBodySemantics ()
if !gbGfjSendTraceEnabled || !giGfjReaderShellID ||
	GetFocusedGMailThreadMessageID() != giGfjReaderShellID
	return
endIf
var object doc = GetFSXMLDomDoc()
var object shell = GfjFocusedMessage(doc)
if !shell return endIf
var object body = shell.selectSingleNode(gfjReadingBody)
if !body return endIf
GfjSendTrace("rich-body:" + IntToString(body.selectNodes(".//Heading").length) + ":" +
	IntToString(body.selectNodes(".//Table").length) + ":" +
	IntToString(body.selectNodes(".//List").length) + ":" +
	IntToString(body.selectNodes(".//Link").length) + ":" +
	IntToString(body.selectNodes(".//Link[@href]").length) + ":" +
	IntToString(body.selectNodes(".//*[self::Graphic or self::Image]").length))
GfjSendTrace("rich-body-markers:" + IntToString(body.selectNodes(".//*[@fsText='ALPHA HEADING' or @fsPrompt='ALPHA HEADING']").length) +
	":" + IntToString(body.selectNodes(".//*[@fsText='CHARLIE TARGET' or @fsPrompt='CHARLIE TARGET']").length))
EndScript

void function GfjGoBackToList(optional object doc, optional string prefix)
GfjFrExpect("EscapeReturnList", "restore-list-row")
GfjClearReaderSettling()
if giGfjVpcOffTimer
	UnScheduleFunction(giGfjVpcOffTimer)
	giGfjVpcOffTimer = 0
	giGfjVpcOffPasses = 0
endIf
gbGfjReadFromChooser = false
gsGfjCurrentMessage = cscNull
GfjClearSavedReturnPosition(true)
gbGfjBackRequested = false
giGfjBackAttempts = 0
giGfjReturnListPolls = 0
gsGfjReturnPrefix = prefix
GfjStartJob(gfjReturn)
GfjArmDeleteFeedback()
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if doc
	GfjInvokeBack(doc)
endIf
EndFunction

void function GfjShowThread(object ByRef shells, string currentKey)
var int index, int initial = 1, int firstMatch = 0
var int inSearch = GfjOnSearchRoute()
var string labels, stringArray keys = new stringArray[shells.length]
var object shell
ForEach shell in shells
	index = index + 1
	keys[index] = GfjMessageKey(shell)
	if index > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
	var string itemLabel = GfjMessageLabel(shell, index)
	if inSearch
		if shell.selectSingleNode(".//*[contains(concat(' ',@class,' '),' il ') or self::Mark or @role='mark']")
			itemLabel = itemLabel + ", search highlight"
			if !firstMatch firstMatch = index endIf
		endIf
		var string preview = GfjRvBodySnippet(shell)
		if preview
			if StringLength(preview) > 72 preview = StringLeft(preview, 72) + "..." endIf
			itemLabel = itemLabel + ", " + StringReplaceSubStrings(preview, LIST_ITEM_SEPARATOR, " ")
		endIf
	endIf
	labels = labels + itemLabel
	if keys[index] == currentKey initial = index endIf
EndForEach
if !currentKey && firstMatch initial = firstMatch endIf
var int chosen = DlgSelectItemInList(labels, "Messages in this Gmail conversation", false, initial)
; The dialog can finish before Chrome receives focus. Keep the original window and process the result after that handoff.
gsGfjChooserKey = cscNull
if chosen > 0 && chosen <= index gsGfjChooserKey = keys[chosen] endIf
giGfjJob = gfjChooserResult
giGfjAttempts = 15
giGfjTimer = ScheduleFunction("GfjRunJob", 2)
EndFunction

int function GfjDoThread(object ByRef doc)
var object list = GfjThreadList(doc)
if !list return false endIf
var object shells = list.selectNodes(gfjShells)
var object group = list.selectSingleNode(".//*[contains(concat(' ',@class,' '),' adv ') and contains(concat(' ',@class,' '),' kQ ')]")
var object expand = doc.selectSingleNode(gfjExpandAll)
var int count = shells.length
if !gbGfjExpandRequested
	giGfjMinimum = count
	if group
		var object groupButton = group.selectSingleNode("(.//*[self::Button or @role='button'])[1]")
		var string hiddenCount = GetGMailNodeAttribute(groupButton, "fsPrompt")
		if !hiddenCount hiddenCount = GfjXmlText(groupButton) endIf
		var int hiddenMessages = StringToInt(hiddenCount)
		if hiddenMessages > 0 && IntToString(hiddenMessages) == hiddenCount
			giGfjMinimum = giGfjMinimum + hiddenMessages
		endIf
	endIf
	if expand
		var string expandID = GetGMailNodeAttribute(expand, "fsID")
		if expandID && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(expandID))
			gbGfjExpandRequested = true
		elif SetFocusToGMailXMLDomElement(expand)
			gbGfjExpandRequested = true
			TypeKey("Enter")
		endIf
		return false
	endIf
endIf
if group || count < giGfjMinimum || !count return false endIf
if expand && list.selectNodes(gfjShells + "[" + gfjReadingBody + "]").length != count return false endIf
var object shell, int position, int current, int headingMatch, int headingMatches
ForEach shell in shells
	position = position + 1
	var string key = GfjMessageKey(shell)
	if !key return false endIf
	if key == gsGfjCurrentMessage current = position endIf
	if gsGfjThreadAnchorHeading && GfjMessageHeading(shell) == gsGfjThreadAnchorHeading
		headingMatch = position
		headingMatches = headingMatches + 1
	endIf
EndForEach
if !current && headingMatches == 1
	current = headingMatch
	gsGfjCurrentMessage = GfjMessageKey(shells.item(current - 1))
endIf
var int attachments = (giGfjJob == gfjAttachments)
GfjCancelJob()
if attachments
	GfjShowAttachments(list)
elif count == 1 && gbGfjThreadFromList && ghGfjOriginDocument == GetFocus()
	gbGfjThreadFromList = false
	gbGfjSingleMessage = true
	GfjGoBackToList(doc)
elif count == 1
	Say("This conversation has only one message.", ot_screen_message)
	if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
else
	gbGfjThreadFromList = false
	GfjShowThread(shells, gsGfjCurrentMessage)
endIf
return true
EndFunction

int function GfjTryFastReturnRow()
if GetObjectSubtypeCode() != wt_row || GetFocusedGMailThreadMessageID() || GfjInEditor()
	return false
endIf
if gsGfjSearchReturningPath && GetDocumentPath() != gsGfjSearchReturningPath
	return false
endIf
var string cachedName = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
if !cachedName return false endIf
var string rowClass = " " + GetObjectIA2Attribute("class") + " "
var int hasBtb = StringContains(rowClass, " btb ")
var int curRowID = GetObjectIA2UniqueID(0)
var int hasOrigin = (giGfjOriginRowID != 0 || !StringIsBlank(gsGfjOriginKey) || !StringIsBlank(gsGfjOriginSubject)) && ghGfjOriginDocument == GetFocus()
if hasOrigin
	var int rowMatched = false
	if giGfjOriginRowID != 0 && curRowID == giGfjOriginRowID
		rowMatched = true
	elif !StringIsBlank(gsGfjOriginSubject)
		if StringContainsCaseInsensitive(cachedName, gsGfjOriginSubject)
			rowMatched = true
		elif StringLength(gsGfjOriginSubject) >= 24 && StringContainsCaseInsensitive(cachedName, StringLeft(gsGfjOriginSubject, 24))
			rowMatched = true
		endIf
	endIf
	; When Gmail's native 'u' shortcut returns directly onto its active btb row on the originating list route,
	; accept that row even if Gmail truncated or reformatted a comma-bearing subject in the row summary.
	if !rowMatched && hasBtb && !gsGfjSearchReturningPath && (GfjIsPureListRoute() || GfjOnSearchRoute())
		rowMatched = true
	endIf
	if !rowMatched
		return false
	endIf
endIf
gbGfjGmailCursorSynced = hasBtb
GfjClearFocusVerify()
GfjArmQuietList()
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
var string spoken = cachedName
if gbGfjSingleMessage
	gbGfjSingleMessage = false
	spoken = "This conversation has only one message."
elif gsGfjReturnPrefix
	spoken = gsGfjReturnPrefix + " " + cachedName
endIf
StopSpeech()
Say(spoken, ot_selected_item)
return true
EndFunction

int function GfjRestoreRow(object ByRef doc)
if !doc || doc.selectSingleNode(gfjExpandAll) || GfjThreadList(doc) return false endIf
var object rows = doc.selectNodes(gfjRows)
if !rows.length return false endIf
GfjArmQuietList()
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
var string prefix = gsGfjReturnPrefix
var object focusedRow
if GetObjectSubtypeCode() == wt_row
	focusedRow = GfjFocusedGridRow(doc)
endIf
if (!gsGfjOriginKey && !gsGfjOriginSubject) || ghGfjOriginDocument != GetFocus()
	if focusedRow return GfjFocusListRow(focusedRow, prefix) endIf
	var object firstRow = rows.item(0)
	return GfjFocusListRow(firstRow, prefix)
endIf
if focusedRow
	if (gsGfjOriginKey && GfjRowKey(focusedRow) == gsGfjOriginKey) ||
		(gsGfjOriginRow && (GfjListRowIdentity(focusedRow) == gsGfjOriginRow || StringStartsWith(GfjListRowIdentity(focusedRow), gsGfjOriginRow))) ||
		(gsGfjOriginSubject && GfjRowSubject(focusedRow) == gsGfjOriginSubject)
		return GfjFocusListRow(focusedRow, prefix)
	endIf
endIf
var object row, object identityMatch, object subjectMatch, int identities, int matches
ForEach row in rows
	if gsGfjOriginKey && GfjRowKey(row) == gsGfjOriginKey
		return GfjFocusListRow(row, prefix)
	endIf
	if gsGfjOriginRow
		var string candIdent = GfjListRowIdentity(row)
		if candIdent == gsGfjOriginRow || (StringRight(gsGfjOriginRow, 1) == ":" && StringStartsWith(candIdent, gsGfjOriginRow))
			identities = identities + 1
			identityMatch = row
		endIf
	endIf
	if gsGfjOriginSubject && GfjRowSubject(row) == gsGfjOriginSubject
		matches = matches + 1
		subjectMatch = row
	endIf
EndForEach
if identities == 1 return GfjFocusListRow(identityMatch, prefix) endIf
if matches == 1 return GfjFocusListRow(subjectMatch, prefix) endIf
giGfjReturnListPolls = giGfjReturnListPolls + 1
if giGfjReturnListPolls >= 3
	if focusedRow return GfjFocusListRow(focusedRow, prefix) endIf
	var object fallbackRow = rows.item(0)
	return GfjFocusListRow(fallbackRow, prefix)
endIf
return false
EndFunction

void function GfjInvokeBack(object ByRef doc)
if gbGfjBackRequested
	giGfjBackAttempts = giGfjBackAttempts + 1
	if giGfjBackAttempts == 2 && GfjThreadList(doc)
		; Native Gmail shortcut is a fallback only while the conversation is still visible.
		GfjArmQuietBack()
		SilentlyToggleVPC(0)
		TypeKey("u")
	endIf
	return
endIf
var object buttons = doc.selectNodes(gfjBackButton)
if buttons.length == 1
	GfjArmQuietBack()
	var object back = buttons.item(0)
	var string id = GetGMailNodeAttribute(back, "fsID")
	if id && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(id))
		gbGfjBackRequested = true
	elif GfjSendOnControl(back)
		gbGfjBackRequested = true
	endIf
elif GfjThreadList(doc)
	GfjArmQuietBack()
	gbGfjBackRequested = true
	SilentlyToggleVPC(0)
	TypeKey("u")
endIf
EndFunction

; The live single-message conversation exposes a focusable outer list item.
; Restrict the shortcut to that unique expanded shell under MAIN. Other layouts,
; multi-message conversations, searches and saved returns use the established XML path.
int function GfjFocusSingleThreadShell()
var int subtype = GetObjectSubtypeCode()
if (subtype < WT_HTML_HEADING1 || subtype > WT_HTML_HEADING6) && !StringContains(GetObjectIA2Attribute("xml-roles"), "heading")
	return false
endIf
var object focused = FSUIAGetFocusedElement()
var object main = FSUIAGetAncestorOfAriaRole(focused, "main")
if !main return false endIf
var object classCondition = FSUIACreateStringPropertyCondition(UIA_ClassNamePropertyId, "h7 ie")
if !classCondition return false endIf
var object shell = main.FindFirst(TreeScope_Descendants, classCondition)
if !shell || shell.controlType != UIA_ListItemControlTypeId || shell.ariaRole != "listitem" || !shell.isKeyboardFocusable
	return false
endIf
var object parent = FSUIAGetParentOfElement(shell)
if !parent || parent.controlType != UIA_ListControlTypeId || parent.ariaRole != "list" return false endIf
var object itemCondition = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ListItemControlTypeId)
if !itemCondition return false endIf
var object siblings = parent.FindAll(TreeScope_Children, itemCondition)
if !siblings return false endIf
var int count
var object sibling
ForEach sibling in siblings
	count = count + 1
	if count > 1 return false endIf
EndForEach
if count != 1 return false endIf
GfjSendTrace("open-single-shell-focus")
shell.SetFocus()
return true
EndFunction

void function GfjRunJob()
giGfjTimer = 0
var int didFullDocumentRead = false
if !giGfjJob return endIf
var int tickStart = GetTickCount()
var int activeJob = giGfjJob
if giGfjJob == gfjSendConfirmWait
	GfjCheckSendConfirmResult()
	return
endIf
if giGfjJob == gfjChooserResult || giGfjJob == gfjAttachmentResult ||
	giGfjJob == gfjDraftResult || giGfjJob == gfjFolderResult
	if GfjInGmail() && GetAppMainWindow(GetFocus()) == ghGfjBrowser
		ghGfjDocument = GetFocus()
		var int resultJob = giGfjJob
		if resultJob != gfjDraftResult GfjCancelJob() endIf
		if resultJob == gfjAttachmentResult
			GfjOpenAttachment()
		elif resultJob == gfjDraftResult
			GfjApplyDraftChoice()
		elif resultJob == gfjFolderResult
			GfjOpenFolder()
		elif gsGfjChooserKey
			GfjReadMessage(gsGfjChooserKey, true)
		else
			GfjGoBackToList()
		endIf
	elif giGfjAttempts > 1
		giGfjAttempts = giGfjAttempts - 1
		giGfjTimer = ScheduleFunction("GfjRunJob", 2)
	else
		var int timedOutResult = giGfjJob
		GfjCancelJob()
		if timedOutResult == gfjDraftResult
			Say("Could not return to the Gmail draft.", ot_error)
		endIf
	endIf
	return
endIf
if !GfjInGmail() || GetAppMainWindow(GetFocus()) != ghGfjBrowser
	if gbGfjWaitForBrowser && giGfjAttempts > 1
		giGfjAttempts = giGfjAttempts - 1
		giGfjTimer = ScheduleFunction("GfjRunJob", 2)
		return
	endIf
	GfjCancelJob()
	return
endIf
if gbGfjWaitForBrowser
	gbGfjWaitForBrowser = false
	ghGfjDocument = GetFocus()
	giGfjAttempts = 50
endIf
if giGfjJob == gfjFastDelete
	if GfjRunFastDelete() return endIf
elif giGfjJob == gfjDraftActivate
	if GfjRunDraftActivate() return endIf
elif giGfjJob == gfjDraftField
	if GfjRunDraftFieldJump() return endIf
elif giGfjJob == gfjSendConfirmed
	if GfjRunConfirmedSend() return endIf
elif giGfjJob == gfjComposeField
	if GfjInEditor()
		gbGfjComposeSavedVPC = false
		if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
			DevirtualizeConversationMessage()
		endIf
		if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
			SilentlyToggleVPC(0)
		endIf
		giGfjComposeConfirm = giGfjComposeConfirm + 1
		if giGfjComposeConfirm >= 2
			giGfjComposeConfirm = 0
			GfjCancelJob()
			return
		endIf
	else
		giGfjComposeConfirm = 0
	endIf
else
	var object doc = Null()
	var int waitThreadFocus = false
	var int openMsgID = 0
	if giGfjJob == gfjReadConversation
		if GfjInEditor()
			; Opening a draft row launches Compose instead of a conversation reader.
			gbGfjAutoRead = false
			GfjCancelJob()
			return
		endIf
		if GfjOnSearchRoute() gbGfjReadingSearchResult = true endIf
		openMsgID = GetFocusedGMailThreadMessageID()
		GfjSendTrace("poll:" + IntToString(giGfjAttempts) + ":" + IntToString(GetObjectSubtypeCode()) + ":" + IntToString(openMsgID))
		; Fast guard: while Gmail is still transitioning out of the Inbox row or sitting on the conversation
		; heading before Chrome focuses the message shell, DO NOT call GetFSXMLDomDocUnrestricted() on every
		; 100ms timer tick! On a 1,000-node HTML newsletter plus a 250-row Inbox DOM, each unrestricted XML dump
		; blocks JAWS + Chrome for ~1,000ms. Wait zero-XML until Chrome focuses the message shell (normally <400ms),
		; if Gmail remains on the heading, try after two polls and space further unrestricted attempts four ticks apart.
		var int curOpenSub = GetObjectSubtypeCode()
		if curOpenSub == wt_row
			gsGfjReaderDiag = "awaiting-open"
			waitThreadFocus = true
		elif !openMsgID && !gbGfjReadingSearchResult && !gsGfjSavedReturnMessage && giGfjAttempts == 60 && GfjFocusSingleThreadShell()
			waitThreadFocus = true
		elif !openMsgID && !gbGfjReadingSearchResult && !gsGfjSavedReturnMessage && (giGfjAttempts > 58 || ((58 - giGfjAttempts) % 4) != 0)
			gsGfjReaderDiag = "awaiting-shell"
			waitThreadFocus = true
		endIf
	endIf
	if !waitThreadFocus
		if giGfjJob == gfjReturn
			; Zero-XML fast return: if Gmail's 'u' shortcut already returned focus to the
			; matching Inbox/list row, finish immediately without a full-Inbox XML DOM dump.
			if GfjTryFastReturnRow()
				GfjFrActual("EscapeReturnList", "row-restored-fast", false)
				GfjCancelJob()
				GfjForgetConversation()
				return
			endIf
			; While Gmail is still showing the open message shell right after Escape, trigger Back via 'u' immediately
			; on tick 1 without waiting for a full-DOM XML dump of a 1,000-node HTML message.
			if !gbGfjBackRequested && GetFocusedGMailThreadMessageID()
				GfjArmQuietBack()
				gbGfjBackRequested = true
				if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
				TypeKey("u")
				waitThreadFocus = true
			elif gbGfjBackRequested && GetFocusedGMailThreadMessageID() && giGfjBackAttempts < 5
				giGfjBackAttempts = giGfjBackAttempts + 1
				waitThreadFocus = true
			elif gbGfjBackRequested && !GetFocusedGMailThreadMessageID() && GetObjectSubtypeCode() != wt_row && giGfjAttempts > 46
				; Give Chrome up to ~400ms to finish transitioning focus to the Inbox row before
				; falling back to a full unrestricted XML DOM dump.
				waitThreadFocus = true
			endIf
		endIf
	endIf
	if !waitThreadFocus
		if giGfjJob == gfjReadConversation && openMsgID && !gbGfjReadingSearchResult && !gsGfjSavedReturnMessage &&
			IsVirtualPCCursor() && IsVirtualDocumentViewRestricted()
			GfjSendTrace("get-restricted-doc")
			doc = GetFSXMLDomDoc()
		endIf
		if !doc
			; Open focus events can reschedule a reader snapshot early.
			if giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage
				var int readerDocAge = GetTickCount() - giGfjLastReaderFullDocAt
				if giGfjLastReaderFullDocAt && readerDocAge >= 0 && readerDocAge < 400
					giGfjTimer = ScheduleFunction("GfjRunJob", 4)
					return
				endIf
				giGfjLastReaderFullDocAt = GetTickCount()
			endIf
			GfjSendTrace("get-unrestricted-doc")
			didFullDocumentRead = true
			doc = GetFSXMLDomDocUnrestricted()
		endIf
	endIf
	if giGfjJob == gfjVerifyMessage && !doc
		; Returning from a modal can leave unrestricted XML unavailable while the focused shell is live.
		doc = GetFSXMLDomDoc()
		if !doc && GetFocusedGMailThreadMessageID() && !GfjInEditor() && !GfjInInlineDraft() &&
			(IsFormsModeActive() || !IsVirtualPCCursor())
			GfjEnsureVirtualCursor()
		endIf
		if !doc && giGfjAttempts == 45 && GetFocusedGMailThreadMessageID() && !GfjInEditor()
			GfjEnsureVirtualCursor()
			Refresh()
		endIf
	endIf
	if giGfjJob == gfjReadConversation && !waitThreadFocus
		if GfjInEditor()
			; Opening a draft row launches Compose instead of a conversation reader.
			gbGfjAutoRead = false
			GfjCancelJob()
			return
		endIf
		gsGfjReaderDiag = "no document"
		if !doc doc = GetFSXMLDomDoc() endIf
		if !doc && GetFocusedGMailThreadMessageID() && !GfjInEditor() && !GfjInInlineDraft() &&
			(IsFormsModeActive() || !IsVirtualPCCursor())
			; Forms Mode or VPC off blocks GetFSXMLDomDoc; clear it on any tick once the message has focus.
			GfjEnsureVirtualCursor()
			GfjSendTrace("open-clear-forms")
		endIf
		if !doc && giGfjAttempts == 55 && GetFocusedGMailThreadMessageID() && !GfjInEditor()
			; Rebuild a stale virtual buffer once after Chrome enters the message.
			GfjEnsureVirtualCursor()
			Refresh()
		endIf
		if doc gsGfjReaderDiag = "no thread" endIf
	endIf
	if doc
		if giGfjJob == gfjThread || giGfjJob == gfjAttachments
			if !gbGfjExpandRequested
				var object activeMessage = GfjFocusedMessage(doc)
				var string activeKey = GfjMessageKey(activeMessage)
				if activeKey
					gsGfjCurrentMessage = activeKey
					gsGfjThreadAnchorHeading = GfjMessageHeading(activeMessage)
				endIf
			endIf
			if GfjDoThread(doc) return endIf
		elif giGfjJob == gfjVerifyMessage
			var object activeReader = GfjFocusedMessage(doc)
			; The XML cursor may still be on the closed editor. Check the live shell
			; against both the requested key and the native focused message ID.
			if GfjMessageKey(activeReader) != gsGfjRequestedMessage
				var int focusedID = GetFocusedGMailThreadMessageID()
				var object readerThread = GfjThreadList(doc)
				if focusedID && readerThread
					var object requested = GfjMessageByKey(readerThread.selectNodes(gfjShells), gsGfjRequestedMessage)
					var string requestedID = GetGMailNodeAttribute(requested, "fsID")
					if requestedID && hexToDec(requestedID) == focusedID
						activeReader = requested
					endIf
				endIf
			endIf
			if GfjMessageKey(activeReader) == gsGfjRequestedMessage
				gsGfjCurrentMessage = gsGfjRequestedMessage
				if GfjPositionAtBody(activeReader, doc)
					; Leave the first line audible after a chooser selection.
					var int finishViewerRead = gbGfjProbeViewerReadPending
					gbGfjProbeViewerReadPending = false
					GfjCancelJob()
					if finishViewerRead GfjCompleteProbeViewerRead(doc, activeReader) endIf
					return
				endIf
			endIf
		elif giGfjJob == gfjListCompose
			var object composeThread = GfjThreadList(doc)
			if composeThread && composeThread.selectSingleNode(gfjReadingBody)
				giGfjBodySettleWait = giGfjBodySettleWait + 1
				if GetFocusedGMailThreadMessageID() || giGfjBodySettleWait >= 4
					var string cKey = gsGfjPendingComposeKey
					gsGfjPendingComposeKey = cscNull
					gbGfjComposeSavedVPC = false
					if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
						DevirtualizeConversationMessage()
					endIf
					if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
						SilentlyToggleVPC(0)
					endIf
					if cKey
						TypeKey(cKey)
						GfjStartJob(gfjComposeField)
					else
						GfjCancelJob()
					endIf
					return
				endIf
			endIf
		elif giGfjJob == gfjReadConversation
			var object thread = GfjThreadList(doc)
			var object focusedShellOnly = Null()
			if !thread && openMsgID && !gbGfjReadingSearchResult && !gsGfjSavedReturnMessage
				; When doc came from shell-restricted GetFSXMLDomDoc(), the root may omit MainRegion while still exposing the focused ListItem shell.
				focusedShellOnly = GfjFocusedMessage(doc)
				if !focusedShellOnly
					focusedShellOnly = doc.selectSingleNode("(//*[self::ListItem or @role='listitem'][" + gfjBodyMarker + "])[1]")
				endIf
			endIf
			if thread || focusedShellOnly
				gsGfjReaderDiag = "no shell"
				if GfjOnSearchRoute() gbGfjReadingSearchResult = true endIf
				var object initialReader
				if !gbGfjReadingSearchResult && !focusedShellOnly initialReader = GfjFocusedMessage(doc) endIf
				if !initialReader && focusedShellOnly && !gbGfjReadingSearchResult initialReader = focusedShellOnly endIf
				if !initialReader && gsGfjSavedReturnMessage && thread
					initialReader = GfjMessageByKey(thread.selectNodes(gfjShells), gsGfjSavedReturnMessage)
				endIf
				if !initialReader && gbGfjReadingSearchResult && thread
					var object resultShells = thread.selectNodes(gfjShells)
					if resultShells.length == 1 && !doc.selectSingleNode(gfjExpandAll)
						initialReader = resultShells.item(0)
					else
						var int announceChoice = !gbGfjSearchNeedsMessageChoice
						gbGfjSearchNeedsMessageChoice = true
						gbGfjAutoRead = false
						gsGfjReaderDiag = "search message choice"
						GfjCancelJob()
						if announceChoice Say("Gmail found a conversation. Use Alt Shift T to choose a message.", ot_screen_message) endIf
						return
					endIf
				endIf
				if !initialReader && !gbGfjReadingSearchResult
					initialReader = thread.selectSingleNode("(" + gfjShells + "[" + gfjBodyMarker + "])[last()]")
				endIf
				if initialReader && GfjPositionAtBody(initialReader, doc)
					gsGfjCurrentMessage = GfjMessageKey(initialReader)
					gsGfjSavedReturnMessage = cscNull
					gbGfjAutoRead = false
					var int finishViewerReturn = gbGfjProbeViewerReadPending
					gbGfjProbeViewerReadPending = false
					GfjCancelJob()
					if finishViewerReturn GfjCompleteProbeViewerRead(doc, initialReader) endIf
					return
				endIf
			endIf
		elif giGfjJob == gfjFolderExpand
			if GetFocus() != ghGfjDocument
				GfjCancelJob()
				return
			endIf
			if doc.selectSingleNode(gfjTrashLink) || giGfjAttempts <= 1
				GfjCancelJob()
				GfjFolderDialog()
				return
			endIf
		elif giGfjJob == gfjResumeList
			if (!ghGfjOriginDocument || GetFocus() == ghGfjOriginDocument || GetAppMainWindow(GetFocus()) == ghGfjBrowser) &&
				(!gsGfjSearchReturningPath || GetDocumentPath() == gsGfjSearchReturningPath) && GfjRestoreRow(doc)
				if gbGfjMoveTempSelected
					gbGfjMoveTempSelected = false
					gbGfjListHasSelection = false
					var object resumeRow = GetGMailFocusedGridRow(doc)
					if resumeRow && resumeRow.selectSingleNode("(.//CheckBox)[1][@checked='true' or @aria-checked='true']")
						GfjArmDeleteFeedback(true)
						GfjToggleRow(resumeRow)
					endIf
				endIf
				GfjCancelJob()
				GfjForgetConversation()
				return
			elif doc && !doc.selectSingleNode(gfjExpandAll) && !GfjThreadList(doc) && !GfjDraftRoot(doc)
				var object emptyCheckRows = doc.selectNodes(gfjRows)
				if !emptyCheckRows || !emptyCheckRows.length
					giGfjReturnListPolls = giGfjReturnListPolls + 1
					if giGfjReturnListPolls >= 3
						if gsGfjReturnPrefix
							Say(gsGfjReturnPrefix, ot_screen_message)
						else
							Say("No messages in this folder.", ot_screen_message)
						endIf
						GfjCancelJob()
						GfjForgetConversation()
						return
					endIf
				endIf
			endIf
		elif giGfjJob == gfjReturn
			if GfjRestoreRow(doc)
				GfjFrActual("EscapeReturnList", "row-restored", false)
				GfjCancelJob()
				GfjForgetConversation()
				return
			endIf
			GfjInvokeBack(doc)
		elif giGfjJob == gfjManage
			if GfjRunManagement(doc) return endIf
		elif giGfjJob == gfjListFocus
			if GfjCompleteListFocus(doc) return endIf
		endIf
	endIf
endIf
var int tickElapsed = GetTickCount() - tickStart
if tickElapsed >= 450
	GfjFrPush("STALL", "GfjRunJob:" + IntToString(activeJob), "tick<450ms", "tick-blocked", tickElapsed, true)
endIf
giGfjAttempts = giGfjAttempts - 1
if giGfjAttempts > 0
	if didFullDocumentRead || giGfjJob == gfjDraftActivate || giGfjJob == gfjDraftField
		giGfjTimer = ScheduleFunction("GfjRunJob", 4)
	else
		giGfjTimer = ScheduleFunction("GfjRunJob", 1)
	endIf
else
	GfjFrPush("TIMEOUT", "GfjRunJob:" + IntToString(giGfjJob), "job-complete", "attempts-exhausted", tickElapsed, true)
	if giGfjJob == gfjThread || giGfjJob == gfjAttachments
		Say("JAWS could not identify every message. The Gmail conversation is still open.", ot_error)
		if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
	elif giGfjJob == gfjComposeField
		if gbGfjComposeSavedVPC && !IsVirtualPCCursor() SilentlyToggleVPC(1) endIf
		gbGfjComposeSavedVPC = false
		Say("JAWS could not find a compose field. Press Tab to reach it.", ot_error)
	elif giGfjJob == gfjVerifyMessage
		Say("JAWS could not verify focus on the selected message.", ot_error)
	elif giGfjJob == gfjListCompose
		gsGfjPendingComposeKey = cscNull
		Say("JAWS could not open the reply editor for that message.", ot_error)
	elif giGfjJob == gfjReadConversation
		if !gbGfjAutoRead
			Say("JAWS could not find the message body. Use Tab to reach the message.", ot_error)
		endIf
		gbGfjAutoRead = false
	elif giGfjJob == gfjManage
		GfjManagementTimedOut()
	elif giGfjJob == gfjFastDelete
		GfjFastDeleteTimedOut()
	elif giGfjJob == gfjDraftActivate
		GfjDraftActivateTimedOut()
	elif giGfjJob == gfjDraftField
		GfjDraftFieldTimedOut()
	elif giGfjJob == gfjSendConfirmed
		GfjConfirmedSendTimedOut()
	elif giGfjJob == gfjListFocus
		GfjListFocusTimedOut()
	elif giGfjJob == gfjResumeList && gsGfjReturnPrefix
		Say(gsGfjReturnPrefix, ot_screen_message)
		GfjForgetConversation()
	else
		Say("JAWS could not restore the original conversation row.", ot_error)
		if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
		GfjForgetConversation()
	endIf
	GfjCancelJob()
endIf
EndFunction

void function GfjStartJob(int job)
GfjFrBread("Job:" + IntToString(job))
GfjCancelSearchSort()
GfjCancelJob()
; A new reader operation owns its own snapshot interval.
if job == gfjReadConversation || job == gfjVerifyMessage giGfjLastReaderFullDocAt = 0 endIf
ghGfjDocument = GetFocus()
ghGfjBrowser = GetAppMainWindow(ghGfjDocument)
giGfjJob = job
giGfjAttempts = 50
giGfjMinimum = 0
giGfjBodySettleWait = 0
giGfjComposeConfirm = 0
gbGfjBodyShellFocused = false
gbGfjBodyRestricted = false
gbGfjExpandRequested = false
gsGfjThreadAnchorHeading = cscNull
giGfjTimer = ScheduleFunction("GfjRunJob", 1)
EndFunction

int function GfjOpenInboxRow(int job)
if gbGfjSuspended || !IsOnWebPage() || GfjInConversationReader() || !GfjCanNavigate() return false endIf
; Fast zero-XML path when Gmail's active row cursor ("btb") is already on the focused Inbox row:
; pass Enter straight through to Gmail without building a full-page FSXMLDOM or cross-process UIA walk.
if (job == gfjReadConversation || job == gfjListCompose) && GetObjectSubtypeCode() == wt_row &&
	(gbGfjGmailCursorSynced || StringContains(" " + GetObjectIA2Attribute("class") + " ", " btb ")) &&
	GfjRememberRowFast()
	GfjSendTrace("enter-row-fast")
	GfjClearSavedReturnPosition(true)
	GfjStartJob(job)
	if job == gfjReadConversation
		GfjFrExpect("OpenMessage", "restricted-body-line-1")
		gbGfjReadingSearchResult = GfjSearchResultsTitle()
		giGfjAttempts = 60
		gsGfjReaderDiag = "row-fast"
	endIf
	if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
	if GetCurrentScriptKeyName() && job == gfjReadConversation
		TypeCurrentScriptKey()
	else
		TypeKey("Enter")
	endIf
	return true
endIf
var object row = GfjRememberRow()
if !row return false endIf
GfjClearSavedReturnPosition(true)
var int hasBtb = StringContains(" " + GetGMailNodeAttribute(row, "class") + " ", " btb ")
var object liveUiaRow = FSUIAGetFocusedElement()
if liveUiaRow && (liveUiaRow.ariaRole == "row" || liveUiaRow.controlType == UIA_DataItemControlTypeId) &&
	!StringContains(" " + liveUiaRow.className + " ", " btb ")
	hasBtb = false
endIf
var object subjectLink = row.selectSingleNode("(TableCell[@role='gridcell']//Link)[1]")
var string linkID = GetGMailNodeAttribute(subjectLink, "fsID")
var object subjectText = row.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' bog ')])[1]")
var string textID = GetGMailNodeAttribute(subjectText, "fsID")
var object subjectCell = row.selectSingleNode("(.//TableCell[@role='gridcell'][.//*[contains(concat(' ',@class,' '),' bog ')]])[1]")
if !subjectCell subjectCell = row.selectSingleNode("(TableCell[@role='gridcell'])[2]") endIf
var string cellID = GetGMailNodeAttribute(subjectCell, "fsID")
GfjStartJob(job)
if job == gfjReadConversation
	GfjFrExpect("OpenMessage", "restricted-body-line-1")
	gbGfjReadingSearchResult = GfjSearchResultsTitle()
	giGfjAttempts = 60
	gsGfjReaderDiag = "row"
endIf
if linkID && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(linkID))
	return true
endIf
if !hasBtb
	; Native Enter opens Gmail's stale btb cursor row instead of a row focused via UIA/Home/End/PageUp/PageDown.
	if textID
		var int textDec = hexToDec(textID)
		PerformActionOnElementWithID(Action_makeVisible, textDec)
		if PerformActionOnElementWithID(Action_leftMouseClick, textDec) ||
			PerformActionOnElementWithID(Action_doDefaultAction, textDec)
			return true
		endIf
	endIf
	if cellID
		var int cellDec = hexToDec(cellID)
		PerformActionOnElementWithID(Action_makeVisible, cellDec)
		if PerformActionOnElementWithID(Action_leftMouseClick, cellDec) ||
			PerformActionOnElementWithID(Action_doDefaultAction, cellDec)
			return true
		endIf
	endIf
	GfjCancelJob()
	return false
endIf
if subjectLink && GfjSendOnControl(subjectLink)
	return true
endIf
if !SetFocusToGMailXMLDomElement(row)
	GfjCancelJob()
	return false
endIf
SilentlyToggleVPC(0)
TypeKey("Enter")
return true
EndFunction

int function GfjHandleEnter()
GfjFrBread("Enter")
if GfjLearnIsActive()
	GfjLearnHandleAction("enter")
	return true
endIf
if !gbGfjSuspended && !InHJDialog() && !UserBufferIsActive() && IsOnWebPage() && IsVirtualPCCursor() &&
	GfjInGmail() && GfjHasDialogAncestorFast() && GfjInEditor()
	; Inside a Gmail web dialog edit field (such as Ctrl+K "Edit or Insert link"),
	; turn VPC off and pass Enter directly to Gmail so it completes the dialog action
	; instead of merely toggling Forms Mode.
	SilentlyToggleVPC(0)
	if GetCurrentScriptKeyName()
		TypeCurrentScriptKey()
	else
		TypeKey("Enter")
	endIf
	return true
endIf
if !gbGfjSuspended && !InHJDialog() && !UserBufferIsActive() && IsOnWebPage() && !IsVirtualPCCursor() &&
	GetObjectSubtypeCode() == wt_row && GfjInGmail() &&
	!GfjTitleMatchesFolder(StringLower(GetWindowName(GetAppMainWindow(GetFocus()))), "drafts") &&
	GfjOpenInboxRow(gfjReadConversation)
	return true
endIf
return false
EndFunction

; Intercept Enter strictly on focused Gmail message rows; pass physical Enter directly to Chrome dialogs (including Chrome's Profile dialog) when VPC is off, and delegate to PerformScript Enter() in VPC/JAWS dialogs.
Script Enter ()
if GfjHandleEnter() return endIf
if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
	PerformScript Enter()
elif GetCurrentScriptKeyName()
	GfjObserveSearchSubmit()
	TypeCurrentScriptKey()
else
	TypeKey("Enter")
endIf
EndScript

Script GfjOpenThread ()
if GfjLearnIsActive()
	GfjLearnHandleAction("thread_list")
	return
endIf
gbGfjThreadFromList = true
if GfjOpenInboxRow(gfjThread) return endIf
gbGfjThreadFromList = false
if IsVirtualPCCursor()
	GfjRecoverReaderRestriction()
endIf
PerformScript SayNextCharacter()
EndScript

Script GfjThreadChooser ()
if GfjLearnIsActive()
	GfjLearnHandleAction("thread_open")
	return
endIf
if !GfjCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if GfjThreadList(doc)
	gbGfjThreadFromList = false
	GfjStartJob(gfjThread)
endIf
EndScript

Script GfjChromeProfileSwitcher ()
if !GfjInGmail()
	TypeCurrentScriptKey()
	return
endIf
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if uia
	var handle hTop = GetAppMainWindow(GetFocus())
	if hTop
		var object topEl = uia.GetElementFromHandle(hTop)
		if topEl
			var object cond = uia.CreateStringPropertyCondition(UIA_ClassNamePropertyId, "AvatarToolbarButton")
			if cond
				var object btn = topEl.FindFirst(TreeScope_Descendants, cond)
				if btn
					var object inv = btn.GetInvokePattern()
					if inv
						inv.Invoke()
						return
					endIf
				endIf
			endIf
		endIf
	endIf
endIf
TypeCurrentScriptKey()
EndScript

Script GfjBack ()
GfjFrBread("Escape")
if GfjLearnIsActive()
	GfjLearnHandleAction("escape")
	return
endIf
GfjCancelSearchSort()
GfjClearSearchEntry()
if UserBufferIsActive()
	if gbGfjHelpViewerActive
		gbGfjHelpViewerActive = false
		UserBufferDeactivate()
		if gbGfjHelpPrevVpc
			if !IsVirtualDocumentViewRestricted()
				GfjReclaimVerifiedReaderRestriction(true)
			endIf
			SayLine()
		else
			if IsVirtualPCCursor()
				SilentlyToggleVPC(0)
			endIf
			if gbGfjHelpFromList && GetObjectSubtypeCode() != wt_row
				GfjVerifyListFocus()
			else
				SayObjectTypeAndText()
			endIf
		endIf
		return
	endIf
	PerformScript UpALevel()
	return
endIf
if ghGfjMoveDocument && ghGfjMoveDocument == GetFocus() && GfjInGmail() && !gbGfjSuspended
	var object moveFocus = FSUIAGetFocusedElement()
	if IsFocusOnMenu() || (moveFocus && (StringContainsCaseInsensitive(moveFocus.name, "Move-to") || StringContainsCaseInsensitive(moveFocus.name, "Label-as") || StringContainsCaseInsensitive(moveFocus.name, "Label as")))
		ghGfjMoveDocument = Null()
		TypeKey("Escape")
		GfjStartJob(gfjResumeList)
		return
	endIf
	ghGfjMoveDocument = Null()
	gbGfjMoveTempSelected = false
endIf
if ghGfjSearchDocument && ghGfjSearchDocument == GetFocus() && GfjInGmail() && !gbGfjSuspended
	var object searchFocus = FSUIAGetFocusedElement()
	if searchFocus && GfjInEditor() &&
		(StringContainsCaseInsensitive(searchFocus.name, "Search") || StringContainsCaseInsensitive(searchFocus.name, "Ask Gmail"))
		ghGfjSearchDocument = Null()
		TypeKey("Escape")
		GfjStartJob(gfjResumeList)
		return
	endIf
endIf
var int inRestrictedReader = (gbConversationMessageIsVirtualized && IsVirtualDocumentViewRestricted() &&
	!GfjInEditor() && !GfjInInlineDraft() &&
	((GetFocusedGMailThreadMessageID() && GetFocusedGMailThreadMessageID() == giGfjReaderShellID) ||
	(GetFocus() == ghGfjReaderBodyDocument && !StringIsBlank(gsGfjNativeReaderFingerprint))))
var object doc
if !inRestrictedReader && !gbGfjSuspended && GfjInGmail() && !IsFocusOnMenu()
	doc = GetFSXMLDomDocUnrestricted()
	if GfjDraftPrompt(gfjPromptClose, doc) return endIf
endIf
if !GfjCanNavigate()
	var int returningFromAttachmentPreview = (gbGfjAttachmentPreviewOpen && !gbGfjSuspended && GfjInGmail() && !InHJDialog() && !UserBufferIsActive())
	gbGfjAttachmentPreviewOpen = false
	PerformScript UpALevel()
	if returningFromAttachmentPreview
		GfjLoadSavedSessionForReturn()
		gbGfjAutoRead = false
		gsGfjReaderDiag = "return"
		GfjStartJob(gfjReadConversation)
		giGfjAttempts = 30
	endIf
	return
endIf
if giGfjJob
	var int pending = giGfjJob
	GfjCancelJob()
	if gbConversationMessageIsVirtualized && !IsVirtualDocumentViewRestricted()
		RestoreConversationMessageRestriction()
	endIf
	if pending != gfjVerifyMessage && pending != gfjReadConversation return endIf
endIf
if inRestrictedReader && !gbGfjReadFromChooser
	; Fast zero-XML Escape from a verified restricted single-message or thread reader:
	; devirtualize and trigger Gmail Back ('u') immediately without dumping a 1,000-node HTML DOM first.
	GfjGoBackToList()
	GfjArmQuietBack()
	gbGfjBackRequested = true
	if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
	TypeKey("u")
	return
endIf
if !doc doc = GetFSXMLDomDocUnrestricted() endIf
var object thread = GfjThreadList(doc)
if GetFocusedGMailThreadMessageID() || thread
	if gbGfjReadFromChooser && thread && (!gsGfjCurrentMessage || GfjMessageByKey(thread.selectNodes(gfjShells), gsGfjCurrentMessage))
		GfjStartJob(gfjThread)
	else
		GfjGoBackToList(doc)
	endIf
else
	if GfjExitSearchResults(doc) return endIf
	PerformScript UpALevel()
endIf
EndScript

; Capture the reader before devirtualizing. Do not reuse the application-switch snapshot.
void function GfjRememberComposeOrigin()
gsGfjComposeOriginMessage = cscNull
gsGfjComposeOriginFingerprint = cscNull
gsGfjComposeOriginAccount = cscNull
gsGfjComposeOriginPath = cscNull
gsGfjComposeOriginLineText = cscNull
gsGfjComposeOriginNode = cscNull
giGfjComposeOriginLine = 0
ghGfjComposeOriginDocument = Null()
GfjClearPersistedComposeOrigin()
if (!GfjInConversationReader() && !GetFocusedGMailThreadMessageID()) || GfjInEditor() return endIf
if IsVirtualDocumentViewRestricted()
	gsGfjComposeOriginLineText = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
	gsGfjComposeOriginNode = GetGMailNodeAttribute(GetFSXMLElementNode(), "fsID")
	giGfjComposeOriginLine = GfjGetVirtualLineNumber()
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object message = GfjFocusedMessage(doc)
var string key = GfjMessageKey(message)
if !key key = gsGfjCurrentMessage endIf
var string fp = GfjRvMessageFingerprint(doc, message)
if !fp fp = gsGfjNativeReaderFingerprint endIf
if !key && !fp return endIf
gsGfjComposeOriginMessage = key
gsGfjComposeOriginFingerprint = fp
ghGfjComposeOriginDocument = GetFocus()
gsGfjComposeOriginAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(ghGfjComposeOriginDocument)))
gsGfjComposeOriginPath = GfjNormalizeConversationPath(GetDocumentPath())
gbGfjComposeOriginChooser = gbGfjReadFromChooser
; Persist minimal window/TTL-bound origin identity across external modal transitions
; (e.g. GmailConfirmSend.ps1) without writing email body text to disk.
IniWriteString("NativeOrigin", "Fp", gsGfjComposeOriginFingerprint, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Account", gsGfjComposeOriginAccount, "GmailForJAWS.ini")
var string privatePath
if gsGfjComposeOriginPath privatePath = "opaque:" + GfjRvOpaqueHash(gsGfjComposeOriginPath) endIf
IniWriteString("NativeOrigin", "Path", privatePath, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Line", giGfjComposeOriginLine, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Chooser", gbGfjComposeOriginChooser, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "BrowserHwnd", IntToString(GetAppMainWindow(ghGfjComposeOriginDocument)), "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "DocHwnd", IntToString(ghGfjComposeOriginDocument), "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "SavedAt", GetTickCount(), "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Pending", 1, "GmailForJAWS.ini")
EndFunction

void function GfjClearPersistedComposeOrigin()
IniWriteInteger("NativeOrigin", "Pending", 0, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Fp", cscNull, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Account", cscNull, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Path", cscNull, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Line", 0, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "LineText", cscNull, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Chooser", 0, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "BrowserHwnd", cscNull, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "DocHwnd", cscNull, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "SavedAt", 0, "GmailForJAWS.ini")
EndFunction

int function GfjRestoreComposeOrigin()
var string origin = gsGfjComposeOriginMessage
var string originFp = gsGfjComposeOriginFingerprint
var string originAccount = gsGfjComposeOriginAccount
var string originPath = gsGfjComposeOriginPath
var int originLine = giGfjComposeOriginLine
var string originLineText = gsGfjComposeOriginLineText
var string originNode = gsGfjComposeOriginNode
var int originChooser = gbGfjComposeOriginChooser
var handle originDoc = ghGfjComposeOriginDocument
gsGfjComposeOriginMessage = cscNull
gsGfjComposeOriginFingerprint = cscNull
gsGfjComposeOriginAccount = cscNull
gsGfjComposeOriginPath = cscNull
var int usedPersisted = false
if StringIsBlank(originFp) && IniReadInteger("NativeOrigin", "Pending", 0, "GmailForJAWS.ini") == 1
	var string savedBrowser = IniReadString("NativeOrigin", "BrowserHwnd", cscNull, "GmailForJAWS.ini")
	var string savedDoc = IniReadString("NativeOrigin", "DocHwnd", cscNull, "GmailForJAWS.ini")
	var int savedAt = IniReadInteger("NativeOrigin", "SavedAt", 0, "GmailForJAWS.ini")
	var int age = GetTickCount() - savedAt
	if savedBrowser && savedBrowser == IntToString(GetAppMainWindow(GetFocus())) &&
		savedDoc && savedDoc == IntToString(GetFocus()) &&
		savedAt > 0 && age >= 0 && age <= 300000
		originFp = IniReadString("NativeOrigin", "Fp", cscNull, "GmailForJAWS.ini")
		originAccount = IniReadString("NativeOrigin", "Account", cscNull, "GmailForJAWS.ini")
		originPath = IniReadString("NativeOrigin", "Path", cscNull, "GmailForJAWS.ini")
		originLine = IniReadInteger("NativeOrigin", "Line", 0, "GmailForJAWS.ini")
		originChooser = IniReadInteger("NativeOrigin", "Chooser", 0, "GmailForJAWS.ini")
		usedPersisted = true
	else
		GfjSendTrace("origin-persisted-stale-or-hwnd-mismatch")
	endIf
endIf
GfjClearPersistedComposeOrigin()
if (!origin && !originFp) || (!usedPersisted && GetFocus() != originDoc) || GfjInEditor() || IsFocusOnMenu()
	if !origin && !originFp
		GfjSendTrace("origin-empty")
	elif !usedPersisted && GetFocus() != originDoc
		GfjSendTrace("origin-document-changed")
	elif GfjInEditor()
		GfjSendTrace("origin-editor")
	else
		GfjSendTrace("origin-menu")
	endIf
	return false
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string curPath = GfjNormalizeConversationPath(GetDocumentPath())
if usedPersisted && curPath && StringStartsWith(originPath, "opaque:")
	curPath = "opaque:" + GfjRvOpaqueHash(curPath)
endIf
if StringIsBlank(originAccount) || curAccount != originAccount ||
	StringIsBlank(originPath) || curPath != originPath
	GfjSendTrace("origin-context-mismatch")
	return false
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !doc doc = GetFSXMLDomDoc() endIf
var object thread = GfjThreadList(doc)
if !thread
	if !doc
		GfjSendTrace("origin-xml-missing")
	else
		GfjSendTrace("origin-thread-missing")
	endIf
	return false
endIf
; Require unambiguous fingerprint resolution; never fall back to a weaker or volatile identifier
; if fingerprint resolution is ambiguous, missing, or volatile (fsID:).
if StringIsBlank(originFp) || StringStartsWith(originFp, "fsID:")
	GfjSendTrace("origin-volatile-or-empty-fp")
	return false
endIf
var object message = GfjRvResolveVerifiedShell(doc, 0, originFp)
if !message
	GfjSendTrace("origin-key-missing")
	return false
endIf
var string freshKey = GfjMessageKey(message)
if !freshKey
	GfjSendTrace("origin-fresh-key-missing")
	return false
endIf
ghGfjDocument = GetFocus()
GfjReadMessage(freshKey, originChooser)
if giGfjJob != gfjVerifyMessage
	GfjSendTrace("origin-read-failed")
	return false
endIf
GfjSendTrace("origin-read-queued")
gsGfjSavedReturnMessage = freshKey
giGfjSavedReturnLineNum = originLine
gsGfjSavedReturnLineText = originLineText
gsGfjSavedReturnNode = originNode
return true
EndFunction

void function GfjComposeShortcut(string nativeKey, string original, int needsMessage)
if needsMessage && gbGfjSearchNeedsMessageChoice && !gsGfjCurrentMessage && GfjCanNavigate() && GfjOnSearchRoute()
	Say("Use Alt Shift T to choose the message before replying or forwarding.", ot_screen_message)
	return
endIf
GfjRememberComposeOrigin()
if GfjCanNavigate() &&
	(!needsMessage || GetFocusedGMailThreadMessageID() || GfjThreadList(GetFSXMLDomDocUnrestricted()))
	gbGfjComposeSavedVPC = IsVirtualPCCursor()
	if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
		DevirtualizeConversationMessage()
	endIf
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	TypeKey(nativeKey)
	GfjStartJob(gfjComposeField)
elif needsMessage && !gbGfjSuspended && GfjCanNavigate() && !GfjInConversationReader() && !GfjInEditor() &&
	!IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row &&
	!GfjTitleMatchesFolder(StringLower(GetWindowName(GetAppMainWindow(GetFocus()))), "drafts")
	if GfjSearchResultsTitle()
		Say("Open the search result and verify the message before replying or forwarding.", ot_screen_message)
		return
	endIf
	; Direct Reply / Reply All / Forward from a focused Inbox list row (Outlook-style).
	gsGfjPendingComposeKey = nativeKey
	if GfjOpenInboxRow(gfjListCompose)
		return
	endIf
	gsGfjPendingComposeKey = cscNull
else
	if original == "Control+F" && IsVirtualPCCursor()
		PerformScript VirtualFind()
	elif needsMessage && GfjCanNavigate() && (original == "Control+R" || original == "Control+Shift+R")
		Say("Open a conversation to reply or focus a message row.", ot_screen_message)
	elif !gbGfjSuspended && (GfjInGmail() ||
		(GetObjectSubtypeCode() != wt_edit &&
		(StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), " - Gmail") ||
		StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), " Mail - "))))
		if original == "Control+N"
			Say("Close the current draft or dialog first, or press Control+Alt+N for a new browser window.", ot_screen_message)
		elif original == "Control+R" || original == "Control+Shift+R"
			Say("Close the current draft or dialog before replying.", ot_screen_message)
		else
			TypeKey(original)
		endIf
	else
		TypeKey(original)
	endIf
endIf
EndFunction

string function GfjConversationSubject(object ByRef doc)
if !doc return cscNull endIf
var object h = doc.selectSingleNode("(//MainRegion//*[self::Heading or self::H2 or @role='heading'][contains(concat(' ',@class,' '),' hP ')])[1]")
if !h h = doc.selectSingleNode("(//MainRegion//*[self::Heading or @role='heading'][@aria-level='2' or @FSTag='H2' or @FSTag='h2'])[1]") endIf
var string subj = GfjNodeName(h)
if subj return subj endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
var int dashPos = StringContains(title, " - ")
if dashPos > 1 return StringTrimLeadingAndTrailingBlanks(StringLeft(title, dashPos - 1)) endIf
return cscNull
EndFunction

string function GfjHeaderFieldValue(object ByRef doc, object ByRef shell, int fieldNum)
if fieldNum == 1
	; From
	var object sender = shell.selectSingleNode("(" + gfjSenderSpan + ")[1]")
	var string sName = GfjNodeName(sender)
	var string sEmail = GetGMailNodeAttribute(sender, "email")
	var object sDate = shell.selectSingleNode(gfjDate)
	if !sName sName = GfjMessageSender(shell, sDate) endIf
	if sEmail && sName && !StringContainsCaseInsensitive(sName, sEmail)
		return sName + " <" + sEmail + ">"
	endIf
	if sName return sName endIf
	return sEmail
elif fieldNum == 2
	; Date / Time
	var object dateNode = shell.selectSingleNode(gfjDate)
	var string dTitle = GetGMailNodeAttribute(dateNode, "title")
	if dTitle return dTitle endIf
	return GfjNodeName(dateNode)
elif fieldNum == 3
	; To
	var object toNodes = shell.selectNodes(".//*[contains(concat(' ',@class,' '),' g2 ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]")
	var string toList = cscNull
	if toNodes && toNodes.length
		var object tn
		ForEach tn in toNodes
			var string part = GfjNodeName(tn)
			var string addr = GetGMailNodeAttribute(tn, "email")
			if addr && part && !StringContainsCaseInsensitive(part, addr)
				part = part + " <" + addr + ">"
			elif !part
				part = addr
			endIf
			if part
				if toList toList = toList + ", " endIf
				toList = toList + part
			endIf
		EndForEach
	endIf
	if toList return toList endIf
	var object toSpan = shell.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' hb ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]")
	var string hbText = GfjNodeName(toSpan)
	if hbText return hbText endIf
	var object toFallback = shell.selectSingleNode("(.//*[starts-with(normalize-space(@fsText),'to ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]")
	return GfjNodeName(toFallback)
elif fieldNum == 4
	; CC (visible in expanded details table when present)
	var object ccCell = shell.selectSingleNode("(.//*[(self::TableRow or @role='row') and .//*[contains(translate(@fsText,'CC','cc'),'cc:')]]//*[self::TableCell or @role='cell'][last()])[1]")
	if ccCell return GfjNodeName(ccCell) endIf
	return cscNull
elif fieldNum == 5
	; Subject
	return GfjConversationSubject(doc)
endIf
return cscNull
EndFunction

void function GfjCacheMessageHeaders(object ByRef doc, object ByRef shell)
if !doc || !shell return endIf
ghGfjHdrCacheDoc = GetFocus()
var string sId = GetGMailNodeAttribute(shell, "fsID")
giGfjHdrCacheShellID = 0
if sId giGfjHdrCacheShellID = hexToDec(sId) endIf
gsGfjHdrCacheKey = GfjMessageKey(shell)
gsGfjHdrCacheFrom = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 1))
gsGfjHdrCacheDate = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 2))
gsGfjHdrCacheTo = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 3))
gsGfjHdrCacheCc = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 4))
gsGfjHdrCacheSubject = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 5))
EndFunction

int function GfjHasValidHeaderCache()
if !ghGfjHdrCacheDoc || GetFocus() != ghGfjHdrCacheDoc return false endIf
var int focusedID = GetFocusedGMailThreadMessageID()
if focusedID && giGfjHdrCacheShellID && focusedID == giGfjHdrCacheShellID
	return true
endIf
if gbConversationMessageIsVirtualized && gsGfjHdrCacheKey && gsGfjCurrentMessage &&
	gsGfjHdrCacheKey == gsGfjCurrentMessage
	return true
endIf
return false
EndFunction

string function GfjCachedHeaderValue(int fieldNum)
if fieldNum == 1 return gsGfjHdrCacheFrom
elif fieldNum == 2 return gsGfjHdrCacheDate
elif fieldNum == 3 return gsGfjHdrCacheTo
elif fieldNum == 4 return gsGfjHdrCacheCc
elif fieldNum == 5 return gsGfjHdrCacheSubject
endIf
return cscNull
EndFunction

void function GfjSpeakHeaderField(int fieldNum, string label)
if gbGfjSuspended || !GfjInGmail() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var string val
if GfjHasValidHeaderCache()
	val = GfjCachedHeaderValue(fieldNum)
else
	var object doc = GetFSXMLDomDocUnrestricted()
	var object thread = GfjThreadList(doc)
	if !thread && !GetFocusedGMailThreadMessageID()
		if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
		return
	endIf
	var object shell = GfjFocusedMessage(doc)
	if !shell && thread && !GetFocusedGMailThreadMessageID()
		var object expanded = thread.selectNodes(gfjShells + "[" + gfjBodyMarker + "]")
		if expanded && expanded.length == 1
			shell = expanded.item(0)
		endIf
	endIf
	if !shell
		Say("No open message header found.", ot_screen_message)
		return
	endIf
	GfjCacheMessageHeaders(doc, shell)
	val = GfjCachedHeaderValue(fieldNum)
endIf
if !val
	Say(label + ": not shown.", ot_screen_message)
	return
endIf
if IsSameScript()
	CopyToClipboard(val)
	Say("Copied " + label + ": " + val, ot_screen_message)
else
	Say(label + ": " + val, ot_screen_message)
endIf
EndFunction

int function GfjInEmbeddedChat()
if gbGfjSuspended || !IsOnWebPage() return false endIf
var string p = StringLower(GetDocumentPath())
var string d = StringLower(GetDomainName())
return StringContains(p, "#chat") || StringContains(d, "chat.google.com")
EndFunction

int function GfjTryEmbeddedChatMsg(int index)
if !GfjInEmbeddedChat() return false endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !doc doc = GetFSXMLDomDoc() endIf
if !doc
	Say("No chat messages loaded.", ot_error)
	return true
endIf
var object nodes = doc.selectNodes("//*[contains(concat(' ',@class,' '),' nF6pT ') and not(ancestor-or-self::*[@aria-hidden='true'])]")
if !nodes || nodes.length <= 0
	Say("No messages in this chat.", ot_error)
	return true
endIf
var int total = nodes.length
if index > total
	Say("Only " + IntToString(total) + " messages loaded in this chat.", ot_error)
	return true
endIf
var object n = nodes.item(total - index)
var string label = GetGMailNodeAttribute(n, "aria-label")
if !label label = GetGMailNodeAttribute(n, "name") endIf
if !label label = GetXMLDomNodeText(n) endIf
label = StringTrimLeadingAndTrailingBlanks(label)
while StringContains(label, " Add reaction")
	label = StringReplaceSubStrings(label, " Add reaction", "")
endWhile
while StringContains(label, "  ")
	label = StringReplaceSubStrings(label, "  ", " ")
endWhile
label = StringReplaceSubStrings(label, " , ", ", ")
label = StringReplaceSubStrings(label, " ,", ",")
if StringEndsWith(StringLower(label), ", loading")
	label = StringTrimLeadingAndTrailingBlanks(StringChopRight(label, 9))
endIf
while StringRight(label, 1) == "," || StringRight(label, 1) == " "
	label = StringChopRight(label, 1)
endWhile
if StringStartsWith(label, "You ")
	label = "You: " + StringTrimLeadingBlanks(StringChopLeft(label, 4))
endIf
if !label
	Say("Message " + IntToString(index) + " is empty.", ot_error)
	return true
endIf
if IsSameScript()
	CopyToClipboard(label)
	Say("Copied chat message " + IntToString(index) + ".", ot_screen_message)
else
	Say(label, ot_screen_message)
endIf
return true
EndFunction

Script GfjChatMsg6 ()
if GfjTryEmbeddedChatMsg(6) return endIf
TypeCurrentScriptKey()
EndScript

Script GfjChatMsg7 ()
if GfjTryEmbeddedChatMsg(7) return endIf
TypeCurrentScriptKey()
EndScript

Script GfjChatMsg8 ()
if GfjTryEmbeddedChatMsg(8) return endIf
TypeCurrentScriptKey()
EndScript

Script GfjChatMsg9 ()
if GfjTryEmbeddedChatMsg(9) return endIf
TypeCurrentScriptKey()
EndScript

Script GfjChatMsg10 ()
if GfjTryEmbeddedChatMsg(10) return endIf
TypeCurrentScriptKey()
EndScript

Script GfjChatFocusInput ()
if !GfjInEmbeddedChat()
	TypeCurrentScriptKey()
	return
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc
	var object nodes = doc.selectNodes("//*[(self::Edit or @role='textbox') and (contains(concat(' ',@class,' '),' hj99tb ') or contains(concat(' ',@class,' '),' editable ')) and not(ancestor-or-self::*[@aria-hidden='true'])]")
	if nodes && nodes.length > 0
		var string fsID = GetGMailNodeAttribute(nodes.item(nodes.length - 1), "fsID")
		if fsID && PerformActionOnElementWithID(Action_setFocus, hexToDec(fsID))
			Say("Message input.", ot_screen_message)
			return
		endIf
	endIf
endIf
Say("No chat message input found.", ot_error)
EndScript

Script GfjHeaderFrom ()
if GfjLearnIsActive()
	GfjLearnHandleAction("hdr_from")
	return
endIf
if GfjTryEmbeddedChatMsg(1) return endIf
if GfjTryDraftFieldJump(1) return endIf
GfjSpeakHeaderField(1, "From")
EndScript

; Read-only diagnostic transport. A production action also needs an authenticated viewer session.
int function GfjProbeViewerDocumentMatches()
return GfjInGmail() && GetFocus() == ghGfjProbeViewerDocument &&
	GetAppMainWindow(GetFocus()) == ghGfjProbeViewerBrowser &&
	GetWindowName(ghGfjProbeViewerBrowser) == gsGfjProbeViewerOriginTitle
EndFunction

void function GfjCompleteProbeViewerRead(object ByRef doc, object ByRef shell)
gbGfjProbeViewerReadPending = false
var int started = giGfjProbeViewerStarted
giGfjProbeViewerStarted = 0
if !started || GetTickCount() - giGfjProbeViewerRequestedAt > 3000 || !GfjProbeViewerDocumentMatches()
	GfjSendTrace("viewer-route-document-rejected-ready")
	return
endIf
if GetFocusedGMailThreadMessageID() != giGfjProbeViewerOriginID
	GfjSendTrace("viewer-route-native-message-rejected")
	return
endIf
; The auto-reader may supply the virtual cursor's shell. Resolve the captured
; key independently and require agreement with the currently focused native ID.
var object target = shell
if GfjMessageKey(target) != gsGfjProbeViewerOriginKey
	var object thread = GfjThreadList(doc)
	if thread target = GfjMessageByKey(thread.selectNodes(gfjShells), gsGfjProbeViewerOriginKey) endIf
endIf
if !target || GfjMessageKey(target) != gsGfjProbeViewerOriginKey ||
	hexToDec(GetGMailNodeAttribute(target, "fsID")) != giGfjProbeViewerOriginID
	GfjSendTrace("viewer-route-message-key-rejected")
	return
endIf
GfjSendTrace("viewer-route-origin-verified")
var string date = GfjHeaderFieldValue(doc, target, 2)
if date Say("Date: " + date, ot_screen_message) endIf
EndFunction

void function GfjProbeViewerReadOrigin()
if !giGfjProbeViewerStarted || GetTickCount() - giGfjProbeViewerStarted > 120000 || !GfjProbeViewerDocumentMatches()
	giGfjProbeViewerStarted = 0
	gbGfjProbeViewerReadPending = false
	GfjSendTrace("viewer-route-document-rejected")
	return
endIf
giGfjProbeViewerRequestedAt = GetTickCount()
if giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage
	gbGfjProbeViewerReadPending = true
	GfjSendTrace("viewer-route-await-reader")
	return
endIf
var object doc = GetFSXMLDomDoc()
var object shell = GfjFocusedMessage(doc)
GfjCompleteProbeViewerRead(doc, shell)
EndFunction

void function GfjProbeViewerMetadataOrigin()
; A prior buffer name can survive Escape. Only the live marker can authorize the handoff.
if !gsGfjProbeViewerSessionName || !UserBufferIsActive() ||
	UserBufferWindowName() != gsGfjProbeViewerSessionName
	GfjSendTrace("viewer-metadata-unavailable")
	gsGfjProbeViewerSessionName = cscNull
	giGfjProbeViewerStarted = 0
	return
endIf
gsGfjProbeViewerSessionName = cscNull
GfjSendTrace("viewer-metadata-matched")
GfjProbeViewerReadOrigin()
EndFunction

int function GfjRememberViewerProbeOrigin()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() || UserBufferIsActive() || giGfjJob ||
	!gbConversationMessageIsVirtualized || !gsGfjCurrentMessage
	return false
endIf
var int originID = GetFocusedGMailThreadMessageID()
if !originID || originID != giGfjReaderShellID return false endIf
ghGfjProbeViewerDocument = GetFocus()
ghGfjProbeViewerBrowser = GetAppMainWindow(ghGfjProbeViewerDocument)
gsGfjProbeViewerOriginTitle = GetWindowName(ghGfjProbeViewerBrowser)
gsGfjProbeViewerOriginKey = gsGfjCurrentMessage
giGfjProbeViewerOriginID = originID
giGfjProbeViewerStarted = GetTickCount()
gbGfjProbeViewerReadPending = false
giGfjProbeViewerToken = giGfjProbeViewerStarted
gsGfjProbeViewerSessionName = "Gmail route session " + IntToString(giGfjProbeViewerToken)
gsGfjProbeFixtureHtml = cscNull
return true
EndFunction

void function GfjOpenViewerRouteProbe(int mode)
if !GfjRememberViewerProbeOrigin() return endIf
var string functionName = "GfjProbeViewerReadOrigin"
if mode == 1
	functionName = "GfjProbeViewerMetadataOrigin"
endIf
var string callback = "SetFocusToWindowAndScheduleFunction(" + IntToString(ghGfjProbeViewerDocument) +
	",\"" + functionName + "\",3000)"
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail route diagnostic")
UserBufferAddTextResultsViewer("Read original message date", callback, "Read original message date")
if mode == 1
	UserBufferActivateEx(gsGfjProbeViewerSessionName, "Gmail route", 0, 0)
else
	UserBufferActivate()
endIf
EndFunction

Script GfjProbeViewerRoute ()
GfjOpenViewerRouteProbe(0)
EndScript

Script GfjProbeViewerMetadataRoute ()
GfjOpenViewerRouteProbe(1)
EndScript

void function GfjProbeShowFixtureHtml()
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail verified fixture diagnostic")
UserBufferAddTextResultsViewer(gsGfjProbeFixtureHtml)
UserBufferActivate()
EndFunction

Script GfjProbeOpenVerifiedFixture ()
; The developer harness independently verifies the exact fixture with UIA and CF_HTML.
; This diagnostic renders only a fixed and inert representation of that fixture.
var string text = GetTextFromClipboard()
text = StringReplaceSubStrings(text, MakeCharacterFromValue(13), "")
text = StringTrimLeadingAndTrailingBlanks(StringReplaceSubStrings(text, MakeCharacterFromValue(10), " "))
if text != "ALPHA FIRST BRAVO MIDDLE CHARLIE LAST" || !GfjRememberViewerProbeOrigin() return endIf
gsGfjProbeFixtureHtml = "<html><body><div>ALPHA FIRST<br>BRAVO MIDDLE<br>CHARLIE LAST</div></body></html>"
GfjProbeShowFixtureHtml()
EndScript

Script GfjProbeRebuildVerifiedFixture ()
if gsGfjProbeFixtureHtml && !UserBufferIsActiveResultsViewer() && !UserBufferIsActive() && !giGfjJob &&
	GfjProbeViewerDocumentMatches() && gsGfjCurrentMessage == gsGfjProbeViewerOriginKey &&
	GetFocusedGMailThreadMessageID() == giGfjProbeViewerOriginID
	GfjProbeShowFixtureHtml()
endIf
EndScript

Script GfjHeaderOrFolders ()
if GfjLearnIsActive()
	GfjLearnHandleAction("hdr_date")
	return
endIf
if GfjTryEmbeddedChatMsg(2) return endIf
if GfjTryDraftFieldJump(2) return endIf
if !gbGfjSuspended && GfjInGmail() && GfjCanNavigate()
	if gbConversationMessageIsVirtualized || GetFocusedGMailThreadMessageID()
		GfjSpeakHeaderField(2, "Date")
		return
	endIf
	var object doc = GetFSXMLDomDocUnrestricted()
	if GfjThreadList(doc)
		GfjSpeakHeaderField(2, "Date")
		return
	endIf
	GfjRunFoldersFromList()
	return
endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GfjHeaderTo ()
if GfjLearnIsActive()
	GfjLearnHandleAction("hdr_to")
	return
endIf
if GfjTryEmbeddedChatMsg(3) return endIf
if GfjTryDraftFieldJump(3) return endIf
GfjSpeakHeaderField(3, "To")
EndScript

Script GfjHeaderCc ()
if GfjLearnIsActive()
	GfjLearnHandleAction("hdr_cc")
	return
endIf
if GfjTryEmbeddedChatMsg(4) return endIf
if GfjTryDraftFieldJump(4) return endIf
GfjSpeakHeaderField(4, "CC")
EndScript

Script GfjHeaderSubject ()
if GfjLearnIsActive()
	GfjLearnHandleAction("hdr_subject")
	return
endIf
if GfjTryEmbeddedChatMsg(5) return endIf
if GfjTryDraftFieldJump(5) return endIf
GfjSpeakHeaderField(5, "Subject")
EndScript

void function GfjStepThreadMessage(int delta)
if gbGfjSuspended || !GfjInGmail() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object thread = GfjThreadList(doc)
if !thread
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object shells = thread.selectNodes(gfjShells)
if !shells || shells.length <= 1
	Say("This conversation has only one message.", ot_screen_message)
	return
endIf
var object cur = GfjFocusedMessage(doc)
var string curKey = GfjMessageKey(cur)
if !curKey curKey = gsGfjCurrentMessage endIf
var int curIdx = 0, int i = 0, object sh
ForEach sh in shells
	i = i + 1
	if curKey && GfjMessageKey(sh) == curKey
		curIdx = i
	endIf
EndForEach
if !curIdx curIdx = shells.length endIf
var int nextIdx = curIdx + delta
if nextIdx < 1
	Say("First message in conversation.", ot_screen_message)
	return
endIf
if nextIdx > shells.length
	Say("Last message in conversation.", ot_screen_message)
	return
endIf
GfjClearSavedReturnPosition(true)
GfjClearHeaderCache()
var object targetShell = shells.item(nextIdx - 1)
var string targetKey = GfjMessageKey(targetShell)
var object targetDate = targetShell.selectSingleNode(gfjDate)
var string sender = GfjMessageSender(targetShell, targetDate)
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
gsGfjCurrentMessage = targetKey
gsGfjRequestedMessage = targetKey
gsGfjRequestedHeading = GfjMessageHeading(targetShell)
var string statusPrefix = "Message " + IntToString(nextIdx) + " of " + IntToString(shells.length)
if sender statusPrefix = statusPrefix + ", " + sender endIf
Say(statusPrefix, ot_screen_message)
; Focus the requested shell before touching its virtual cursor.
var string targetID = GetGMailNodeAttribute(targetShell, "fsID")
if targetID
	if !targetShell.selectSingleNode(gfjReadingBody)
		var object expandButton = doc.selectSingleNode(gfjExpandAll)
		var string expandButtonID = GetGMailNodeAttribute(expandButton, "fsID")
		if expandButtonID
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(expandButtonID))
		else
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(targetID))
		endIf
	endIf
	SetFocusToGMailXMLDomElement(targetShell)
endIf
GfjStartJob(gfjVerifyMessage)
EndFunction

Script GfjPriorThreadMessage ()
GfjStepThreadMessage(-1)
EndScript

Script GfjNextThreadMessage ()
GfjStepThreadMessage(1)
EndScript

void function GfjStepConversation(int delta)
if gbGfjSuspended || !GfjInGmail() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !GfjThreadList(doc) && !GetFocusedGMailThreadMessageID()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
GfjClearSavedReturnPosition(true)
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
gbGfjReadFromChooser = false
gsGfjCurrentMessage = cscNull
if delta > 0
	TypeKey("j")
else
	TypeKey("k")
endIf
gbGfjAutoRead = false
GfjStartJob(gfjReadConversation)
giGfjAttempts = 60
EndFunction

Script GfjNextConversation ()
GfjStepConversation(1)
EndScript

Script GfjPriorConversation ()
GfjStepConversation(-1)
EndScript

int function GfjHandleBrailleObjectName(int nSubtypeCode)
if nSubtypeCode != wt_row || gbGfjSuspended || IsVirtualPCCursor() || !GfjInGmail()
	return false
endIf
var int curRowID = GetObjectIA2UniqueID(0)
if curRowID && curRowID == giGfjBrailleRowID && gsGfjBrailleRowText
	BrailleAddString(gsGfjBrailleRowText, GetCursorCol(), GetCursorRow(), 0)
	return true
endIf
var string cached = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
if cached
	if curRowID
		giGfjBrailleRowID = curRowID
		gsGfjBrailleRowText = cached
	endIf
	BrailleAddString(cached, GetCursorCol(), GetCursorRow(), 0)
	return true
endIf
return false
EndFunction

int function BrailleAddObjectName(int nSubtypeCode)
if GfjHandleBrailleObjectName(nSubtypeCode) return true endIf
return BrailleAddObjectName(nSubtypeCode)
EndFunction

Script GfjCompose ()
if GfjLearnIsActive()
	GfjLearnHandleAction("compose")
	return
endIf
GfjComposeShortcut("c", "Control+N", false)
EndScript

Script GfjNewBrowserWindow ()
if InHJDialog() || UserBufferIsActive() return endIf
TypeKey("Control+N")
EndScript

Script GfjReply ()
if GfjLearnIsActive()
	GfjLearnHandleAction("reply")
	return
endIf
GfjComposeShortcut("r", "Control+R", true)
EndScript

Script GfjReplyAll ()
if GfjLearnIsActive()
	GfjLearnHandleAction("reply_all")
	return
endIf
GfjComposeShortcut("a", "Control+Shift+R", true)
EndScript

Script GfjForward ()
if GfjLearnIsActive()
	GfjLearnHandleAction("forward")
	return
endIf
GfjComposeShortcut("f", "Control+F", true)
EndScript

int function GfjIsPureListRoute()
var string p = StringLower(GfjNormalizeConversationPath(GetDocumentPath()))
var int hashPos = StringContains(p, "#")
if hashPos <= 0 return false endIf
var string frag = StringChopLeft(p, hashPos)
if frag == "inbox" || frag == "sent" || frag == "drafts" || frag == "starred" ||
	frag == "snoozed" || frag == "scheduled" || frag == "imp" || frag == "spam" ||
	frag == "trash" || frag == "all"
	return true
endIf
; Category tabs (#category/promotions), custom labels (#label/Work), and search result lists (#search/<query>)
; use one "/" segment, whereas open thread URLs append a second "/<threadId>" segment.
if StringStartsWith(frag, "category/") || StringStartsWith(frag, "label/") || StringStartsWith(frag, "search/")
	var int firstSlash = StringContains(frag, "/")
	var string tail = StringChopLeft(frag, firstSlash)
	if !StringIsBlank(tail) && !StringContains(tail, "/")
		return true
	endIf
endIf
return false
EndFunction

int function GfjShouldKeepVirtualCursor()
if gbGfjSuspended || InHJDialog() || UserBufferIsActive() return true endIf
if !IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row return false endIf
if GfjInEditor() || GfjInInlineDraft() || GfjHasDialogAncestorFast() return false endIf
if giGfjJob == gfjComposeField || giGfjJob == gfjListCompose || giGfjJob == gfjDraftField return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted() return true endIf
if giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage || giGfjReaderSettlingTimer return true endIf
if GetFocusedGMailThreadMessageID() return true endIf
if GfjIsPureListRoute() return false endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc && GfjThreadList(doc) return true endIf
return false
EndFunction

int function GfjRestoreReturnFocus()
if gbGfjSuspended || giGfjJob || InHJDialog() || UserBufferIsActive() || IsFocusOnMenu() || !GfjInGmail()
	return false
endIf
var int sub = GetObjectSubtypeCode()
if sub == wt_row return false endIf
if GfjInEditor() || GfjInInlineDraft() || GfjHasDialogAncestorFast()
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	return true
endIf
; A virtual buffer refresh or tab return can clear restriction on the same verified reader.
if (gbGfjReturnPending || !gbConversationMessageIsVirtualized || !IsVirtualDocumentViewRestricted()) &&
	GfjReclaimVerifiedReaderRestriction(true)
	gbGfjReturnPending = false
	GfjSendTrace("return-focus-reclaimed")
	return true
endIf
if (gbGfjReturnPending || !IsVirtualDocumentViewRestricted()) &&
	GetFocus() == ghGfjReaderBodyDocument && gsGfjReaderAnchorMessage &&
	GetWindowName(GetAppMainWindow(GetFocus())) == gsGfjReaderBodyTitle &&
	gsGfjNativeReaderPath && GfjNormalizeConversationPath(GetDocumentPath()) == gsGfjNativeReaderPath &&
	giGfjReaderShellID && GetFocusedGMailThreadMessageID() == giGfjReaderShellID
	gsGfjRequestedMessage = gsGfjReaderAnchorMessage
	gsGfjSavedReturnMessage = gsGfjReaderAnchorMessage
	gsGfjSavedReturnNode = gsGfjReaderAnchorNode
	gsGfjSavedReturnLineText = gsGfjReaderAnchorText
	giGfjSavedReturnLineNum = giGfjReaderAnchorRow
	gbGfjReturnPending = false
	GfjStartJob(gfjVerifyMessage)
	GfjSendTrace("reader-anchor-restore")
	return true
endIf
if gbConversationMessageIsVirtualized && IsVirtualDocumentViewRestricted() && IsVirtualPCCursor()
	return true
endIf
; Fast zero-XML exit on pure list routes (e.g. #inbox, #sent, #drafts) with no open
; compose query and no focused thread shell: avoids repeated full-Inbox DOM dumps on load.
var int focusedThreadID = GetFocusedGMailThreadMessageID()
var int hasComposeQuery = StringContains(StringLower(GetDocumentPath()), "compose=")
if !focusedThreadID && GfjIsPureListRoute() && !hasComposeQuery
	return false
endIf
; Fast zero-XML path when already focused on a thread message with no compose query:
; avoid a synchronous full-DOM XML dump right before gfjReadConversation does its own targeted pass.
if focusedThreadID && !hasComposeQuery
	GfjLoadSavedSessionForReturn()
	gbGfjAutoRead = false
	gsGfjReaderDiag = "return"
	GfjStartJob(gfjReadConversation)
	giGfjAttempts = 30
	return true
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc && GfjHasOpenDraft(doc)
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	if sub == wt_document || (sub == wt_groupBox && StringIsBlank(GetObjectName()))
		GfjFocusOpenDraftBody(doc)
	endIf
	return true
endIf
if focusedThreadID || (doc && GfjThreadList(doc))
	GfjLoadSavedSessionForReturn()
	gbGfjAutoRead = false
	gsGfjReaderDiag = "return"
	GfjStartJob(gfjReadConversation)
	giGfjAttempts = 30
	return true
endIf
return false
EndFunction

int function GfjGetVirtualLineNumber()
var int row = GetCursorRow()
if row > 0 return row endIf
var int n = 1
while n < 3000 && PriorLine()
	n = n + 1
endWhile
return n
EndFunction

int function GfjRestoreSavedVirtualLine(int targetLine, string targetText)
if targetLine < 1 return false endIf
if !GotoLineNumber(targetLine) return false endIf
if !targetText return true endIf
var string cur = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
if cur == targetText return true endIf
; Relative timestamps ("5 minutes ago") can shift lines, so look nearby for the exact saved line.
var int d = 1
while d <= 12
	if GotoLineNumber(targetLine + d)
		if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText return true endIf
	endIf
	if targetLine - d >= 1 && GotoLineNumber(targetLine - d)
		if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText return true endIf
	endIf
	d = d + 1
endWhile
return false
EndFunction

void function GfjClearSavedReturnPosition(optional int clearIni)
gsGfjSavedReturnNode = cscNull
giGfjSavedReturnLineNum = 0
gsGfjSavedReturnLineText = cscNull
gbGfjReturnPending = false
if giGfjReturnTimer
	UnScheduleFunction(giGfjReturnTimer)
	giGfjReturnTimer = 0
endIf
giGfjReturnTries = 0
if clearIni
	IniWriteString("Session", "LastLineNum", "0", gfjConfirmIni, true)
endIf
EndFunction

void function GfjLoadSavedSessionForReturn()
var string curTitle = GetWindowName(GetAppMainWindow(GetFocus()))
var string savedTitle = IniReadString("Session", "LastWindowTitle", cscNull, gfjConfirmIni)
if curTitle && savedTitle && curTitle == savedTitle
	gsGfjSavedReturnMessage = IniReadString("Session", "LastMessageKey", cscNull, gfjConfirmIni)
	if gbGfjReturnPending
		giGfjSavedReturnLineNum = StringToInt(IniReadString("Session", "LastLineNum", "0", gfjConfirmIni))
		gsGfjSavedReturnLineText = IniReadString("Session", "LastLineText", cscNull, gfjConfirmIni)
	endIf
else
	gsGfjSavedReturnMessage = cscNull
	giGfjSavedReturnLineNum = 0
	gsGfjSavedReturnLineText = cscNull
endIf
EndFunction

void function GfjScheduleReturnRestore(optional int ticks)
if giGfjReturnTimer
	UnScheduleFunction(giGfjReturnTimer)
endIf
if !ticks ticks = 3 endIf
giGfjReturnTimer = ScheduleFunction("GfjRunReturnRestore", ticks)
EndFunction

void function GfjRunReturnRestore()
giGfjReturnTimer = 0
if gbGfjSuspended return endIf
if !gbGfjReturnPending && !(giGfjReaderBodyID && giGfjReaderShellID && gsGfjNativeReaderFingerprint)
	return
endIf
giGfjReturnTries = giGfjReturnTries + 1
if giGfjReturnTries > 30
	GfjClearSavedReturnPosition()
	return
endIf
; Chrome and a large Workspace page (Chat panel) can take a while to expose the document again.
if !GfjInGmail() || giGfjJob || InHJDialog() || UserBufferIsActive()
	GfjScheduleReturnRestore(4)
	return
endIf
if GetObjectSubtypeCode() == wt_row || GfjInEditor() || GfjInInlineDraft() || IsFocusOnMenu()
	GfjClearSavedReturnPosition()
	return
endIf
if gbConversationMessageIsVirtualized && IsVirtualDocumentViewRestricted() && IsVirtualPCCursor()
	GfjClearSavedReturnPosition()
	return
endIf
GfjRestoreReturnFocus()
GfjScheduleReturnRestore(4)
EndFunction

void function GfjOnAutoFinish()
if giGfjNativeVerifyTimer
	UnScheduleFunction(giGfjNativeVerifyTimer)
	giGfjNativeVerifyTimer = 0
endIf
if giGfjVpcOffTimer
	UnScheduleFunction(giGfjVpcOffTimer)
	giGfjVpcOffTimer = 0
	giGfjVpcOffPasses = 0
endIf
if giGfjReturnTimer
	UnScheduleFunction(giGfjReturnTimer)
	giGfjReturnTimer = 0
endIf
if !InHJDialog()
	GfjCancelJob()
endIf
if giGfjFrPending > 0
	GfjFrFlush(cscNull)
endIf
GfjLearnStop(true)
GfjSendTrace("auto-finish")
GfjRestoreManageSpeech()
if !gbGfjSuspended && gsGfjCurrentMessage &&
	(gbConversationMessageIsVirtualized ||
		(giGfjReaderBodyID && giGfjReaderShellID && gsGfjNativeReaderFingerprint && GetFocus() == ghGfjReaderBodyDocument))
	var handle savedDoc = ghGfjReaderBodyDocument
	var string winTitle = gsGfjReaderBodyTitle
	if winTitle
		IniWriteString("Session", "LastMessageKey", gsGfjCurrentMessage, gfjConfirmIni, false)
		IniWriteString("Session", "LastWindowTitle", winTitle, gfjConfirmIni, false)
		var int lineNum = 0
		var string lineText = cscNull
		if GetFocus() == savedDoc GfjRememberReaderAnchor() endIf
		if gsGfjReaderAnchorMessage == gsGfjCurrentMessage
			lineText = gsGfjReaderAnchorText
			lineNum = giGfjReaderAnchorRow
		endIf
		IniWriteString("Session", "LastLineNum", IntToString(lineNum), gfjConfirmIni, false)
		IniWriteString("Session", "LastLineText", lineText, gfjConfirmIni, true)
		gbGfjReturnPending = true
	endIf
endIf
EndFunction

void function GfjRunVpcOffGuard()
var int t0 = GetTickCount()
giGfjVpcOffTimer = 0
if gbGfjHelpViewerActive || UserBufferIsActive() || UserBufferIsActiveResultsViewer() || !GfjInGmail()
	giGfjVpcOffPasses = 0
	return
endIf
if GfjRestoreReturnFocus()
	giGfjVpcOffPasses = 0
	return
endIf
if GfjShouldKeepVirtualCursor()
	giGfjVpcOffPasses = 0
	return
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
var int sub = GetObjectSubtypeCode()
if !giGfjJob && !GfjInEditor() && !IsFocusOnMenu() &&
	(sub == wt_document || (sub == wt_groupBox && StringIsBlank(GetObjectName())))
	GfjVerifyListFocus()
elif !IsVirtualPCCursor() && GetJcfOption(OPT_VIRTUAL_PC_CURSOR) == 0 && (sub == wt_row || GfjInEditor())
	giGfjVpcOffPasses = 0
	return
endIf
var int elapsed = GetTickCount() - t0
if elapsed >= 250
	GfjFrPush("STALL", "VpcOffGuard", "fast-vpc-off", "slow-guard-pass", elapsed, true)
endIf
if giGfjVpcOffPasses > 1
	giGfjVpcOffPasses = giGfjVpcOffPasses - 1
	giGfjVpcOffTimer = ScheduleFunction("GfjRunVpcOffGuard", 4)
else
	giGfjVpcOffPasses = 0
endIf
EndFunction

void function GfjScheduleVpcOff()
if giGfjVpcOffTimer
	UnScheduleFunction(giGfjVpcOffTimer)
	giGfjVpcOffTimer = 0
endIf
if !GfjInGmail() return endIf
if GfjRestoreReturnFocus() return endIf
if GfjShouldKeepVirtualCursor() return endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
giGfjVpcOffPasses = 4
giGfjVpcOffTimer = ScheduleFunction("GfjRunVpcOffGuard", 4)
EndFunction

void function GfjOnAutoStart()
GfjSendTrace("auto-start")
GfjLearnCheckContextGuard()
ghGfjLastAutoOffDoc = Null()
gbGfjGmailCursorSynced = false
if GfjRvTryConsumeOnAutoStart() return endIf
if GfjConsumePendingSendConfirm() return endIf
if !gbGfjSuspended && (gbGfjReturnPending || (giGfjReaderBodyID && giGfjReaderShellID && gsGfjNativeReaderFingerprint))
	GfjLoadSavedSessionForReturn()
	if !giGfjReturnTimer GfjScheduleReturnRestore(3) endIf
endIf
GfjScheduleVpcOff()
GfjLearnCheckFirstRun()
GfjCheckWhatsNewBugReportNotice()
EndFunction

void function AutoStartEvent()
AutoStartEvent()
GfjOnAutoStart()
EndFunction

int function GfjHandleDocumentLoaded()
GfjSendTrace("document-loaded")
GfjSendTrace("document")
if !gbGfjSuspended && GfjInGmail() && !GfjShouldKeepVirtualCursor()
	GfjScheduleVpcOff()
	return true
endIf
return false
EndFunction

void function DocumentLoadedEvent()
if GfjHandleDocumentLoaded() return endIf
DocumentLoadedEvent()
EndFunction
