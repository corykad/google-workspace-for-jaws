; Google Calendar for JAWS 1.5.0-dev.4 - Core navigation, view switching, and speech hygiene.
; Compiled standalone for JAWS 2024-2027 as calendar.google.com.jsb.

include "hjConst.jsh"
include "common.jsm"
include "MSAAconst.jsh"
include "UIA.jsh"
import "UIA.jsd"

prototype object function GetFSXMLDomDoc(optional string byRef XMLString)
prototype object function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)
prototype object function GetFSXMLElementNode(optional int depth)
prototype string function GetXMLDomNodeText(object node)
prototype string function GetObjectIA2Attribute(string attributeName, optional int level)
prototype void function RestrictToElementsWithUniqueIDs(intArray ids, int idsCount)
prototype void function MoveToElementWithUniqueID(int id)

prototype void function GcalHandleEventDetailsOpen(object ByRef doc)
prototype void function GcalHandleEditOpen(object ByRef doc)
prototype void function GcalHandleDeletePopup(object ByRef doc)
prototype void function GcalHandleRsvpPopup(object ByRef doc)
prototype void function GcalHandleJoinPopup(object ByRef doc)
prototype void function GcalHandleCopyPopup(object ByRef doc)
prototype int function GcalJumpEditorField(int fieldNum)
prototype void function GcalHandleEditorAction(object ByRef doc)
prototype void function GcalHandleCalendarToggle(object ByRef doc)
prototype void function GcalHandleEventChooserResult(object ByRef doc)
prototype void function GcalHandleRsvpChoiceResult(object ByRef doc)
prototype void function GcalCaptureEditorSnapshot(object ByRef doc)
prototype void function GcalHandleAdvOptionResult(object ByRef doc)
prototype int function GcalEditorHasUnsavedChanges(object ByRef doc)
prototype string function GcalEditorFieldValue(object ByRef node)
prototype int function GcalLearnIsActive()
prototype int function GcalLearnSpeakHintIfActive()
prototype void function GcalLearnHandleAction(string actionKey)
prototype void function GcalLearnStop(optional int announcePause)
prototype void function GcalLearnCheckContextGuard()
prototype void function GcalLearnCheckFirstRun()

const
	gcalVersion = "1.5.0-dev.4",
	gcalJobNone = 0,
	gcalJobViewAnnounce = 1,
	gcalJobPeriodAnnounce = 2,
	gcalJobOpenDetails = 3,
	gcalJobOpenEdit = 4,
	gcalJobDeleteFromList = 5,
	gcalJobRsvpFromList = 6,
	gcalJobJoinFromList = 7,
	gcalJobNewEvent = 8,
	gcalJobGoToDate = 9,
	gcalJobSearch = 10,
	gcalJobRestoreFocus = 11,
	gcalJobEventChooserResult = 12,
	gcalJobCalendarToggleResult = 13,
	gcalJobRsvpChoiceResult = 14,
	gcalJobEditorCloseResult = 15,
	gcalJobConfirmDeleteDone = 16,
	gcalJobDetailsPosition = 17,
	gcalJobCopyFromList = 18,
	gcalJobConfirmSaveDone = 19,
	gcalJobConfirmCancelDone = 20,
	gcalJobAdvOptionResult = 21,
	; Event chips across Schedule/Agenda (URIUGf/rFUW1c), Week/Day/4-Day (GTG3wb/rFUW1c), and Month (KF4T6b).
	gcalEventChips = "//MainRegion//Button[(contains(concat(' ',@class,' '),' rFUW1c ') or contains(concat(' ',@class,' '),' KF4T6b ') or contains(concat(' ',@class,' '),' URIUGf ') or contains(concat(' ',@class,' '),' GTG3wb ')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gcalDayHeaders = "//MainRegion//Button[contains(concat(' ',@class,' '),' nUt0vb ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gcalCalendarCheckboxes = "//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gcalPopupDialog = "(//Dialog[.//*[@id='xDetDlgCloseBu']] | //*[@role='dialog'][.//*[@id='xDetDlgCloseBu']])[1]",
	gcalPopupCloseBtn = "//Button[@id='xDetDlgCloseBu']",
	gcalPopupEditBtn = "//*[(self::Button or @role='button') and (@aria-label='Edit event' or @fsPrompt='Edit event' or @fsText='Edit event')][ancestor::Dialog or ancestor::*[@role='dialog']]",
	gcalPopupDeleteBtn = "//Button[@id='xDetDlgDelBu']",
	gcalPopupRsvpYes = "//Button[@id='xRsvpYesBu']",
	gcalPopupRsvpNo = "//Button[@id='xRsvpNoBu']",
	gcalPopupRsvpMaybe = "//Button[@id='xRsvpMaybeBu']",
	gcalSearchBtn = "(//BannerRegion//*[(self::Button or @role='button') and (@label='Search' or @aria-label='Search' or @fsPrompt='Search' or @fsText='Search')])[1]",
	gcalSearchEdit = "(//BannerRegion//*[self::Edit or self::EditCombo or @role='searchbox' or @role='combobox'][not(contains(@label,'people')) and not(contains(@fsPrompt,'people'))] | //SearchRegion//*[self::Edit or self::EditCombo or @role='searchbox' or @role='combobox'][not(contains(@label,'people')) and not(contains(@fsPrompt,'people'))] | //*[self::Edit or self::EditCombo][@label='Search' or @aria-label='Search' or @fsPrompt='Search'])[1]",
	gcalEditorTitle = "//Edit[@id='xTiIn']",
	gcalEditorStartDate = "(//*[@id='xStDaIn' or (self::Edit and (contains(@aria-label,'Start date') or contains(@fsPrompt,'Start date')))] )[1]",
	gcalEditorStartTime = "(//*[@id='xStTiIn' or ((self::Edit or self::EditCombo or self::ComboBox) and (contains(@aria-label,'Start time') or contains(@fsPrompt,'Start time')))] )[1]",
	gcalEditorEndDate = "(//*[@id='xEnDaIn' or (self::Edit and (contains(@aria-label,'End date') or contains(@fsPrompt,'End date')))] )[1]",
	gcalEditorEndTime = "(//*[@id='xEnTiIn' or ((self::Edit or self::EditCombo or self::ComboBox) and (contains(@aria-label,'End time') or contains(@fsPrompt,'End time')))] )[1]",
	gcalEditorAllDay = "(//CheckBox[@label='All day' or @aria-label='All day' or @fsPrompt='All day' or @fsText='All day'])[1]",
	gcalEditorLocation = "(//*[(self::Edit or self::EditCombo or self::ComboBox) and (ancestor-or-self::*[@id='xLocIn'] or contains(@label,'Location') or contains(@label,'Add location') or contains(@aria-label,'Location') or contains(@aria-label,'Add location') or contains(@fsPrompt,'Location') or contains(@fsPrompt,'Add location'))])[1]",
	gcalEditorGuests = "(//*[(self::Edit or self::EditCombo or self::ComboBox) and (contains(@label,'Add guests') or contains(@label,'Guests') or contains(@aria-label,'Add guests') or contains(@aria-label,'Guests') or contains(@fsPrompt,'Add guests') or contains(@fsPrompt,'Guests'))])[1]",
	gcalEditorDesc = "(//*[(self::Edit or @role='textbox' or @contenteditable='true') and (contains(@label,'Description') or contains(@label,'Add description') or contains(@aria-label,'Description') or contains(@aria-label,'Add description') or contains(@fsPrompt,'Description') or contains(@fsPrompt,'Add description'))])[1]",
	gcalEditorSave = "//Button[@id='xSaveBu']",
	gcalEditorCancel = "//Button[@id='xCancelBu']",
	gcalDiscardConfirmBtn = "(//Dialog | //*[@role='dialog'])//*[(self::Button or @role='button') and (@fsText='Discard' or @fsPrompt='Discard' or @aria-label='Discard')]",
	gcalSendInviteDialog = "(//Dialog | //*[@role='dialog'])[.//*[contains(@fsText,'send invitation') or contains(@fsPrompt,'send invitation') or contains(@aria-label,'send invitation') or @fsText=\"Don't send\" or @fsPrompt=\"Don't send\" or @aria-label=\"Don't send\"]]",
	gcalRecurringEditDialog = "(//Dialog | //*[@role='dialog'])[.//*[contains(@fsText,'Edit recurring event') or contains(@fsPrompt,'Edit recurring event') or contains(@aria-label,'Edit recurring event')]]",
	gcalRecurringDeleteDialog = "(//Dialog | //*[@role='dialog'])[.//*[contains(@fsText,'Delete recurring event') or contains(@fsPrompt,'Delete recurring event') or contains(@aria-label,'Delete recurring event') or contains(@fsText,'This event')]]",
	gcalAlertError = "(//*[(self::Alert or @role='alert') and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])])[1]",
	gcalUndoBtn = "//*[(self::Button or self::Link or @role='button' or @role='link') and (@fsText='Undo' or @aria-label='Undo' or @fsPrompt='Undo') and ancestor::*[self::Alert or @role='alert' or @role='status' or @aria-live] and not(ancestor-or-self::*[@aria-hidden='true'])]"

globals
	int gbGcalSuspended,
	int giGcalJob,
	int giGcalTimer,
	int giGcalAttempts,
	int giGcalViewSettle,
	int giGcalQuietTimer,
	int giGcalLiveMuteTimer,
	handle ghGcalBrowser,
	handle ghGcalDocument,
	handle ghGcalQuietWindow,
	string gsGcalPendingLabel,
	string gsGcalPrevTitle,
	string gsGcalOriginEventText,
	int giGcalOriginIndex,
	string gsGcalChooserTargetID,
	string gsGcalCalendarTargetID,
	string gsGcalCalendarTargetName,
	int gbGcalCalendarWasChecked,
	int giGcalRsvpChoice,
	int giGcalEditorCloseChoice,
	int gbGcalOpenedPopupForAction,
	int gbGcalInDetailsReader,
	string gsGcalDetailsContentID,
	int giGcalVpcOffTimer,
	int giGcalVpcOffPasses,
	handle ghGcalLastAutoOffDoc,
	int gbGcalNativeTabBypass,
	string gsGcalAdvOptionTargetID,
	string gsGcalAdvOptionTargetName,
	string gsGcalSavedEventTitle,
	int gbGcalLiveSaveConfirmed,
	int gbGcalEditorSnapshotValid,
	string gsGcalInitTitle,
	string gsGcalInitStartDate,
	string gsGcalInitStartTime,
	string gsGcalInitEndDate,
	string gsGcalInitEndTime,
	int giGcalInitAllDay,
	string gsGcalInitLocation,
	string gsGcalInitDescription,
	stringArray gsGcalCacheIds,
	stringArray gsGcalCacheLabels,
	int giGcalCacheCount,
	handle ghGcalCacheDoc,
	string gsGcalCacheTitle,
	int giGcalCacheStamp,
	stringArray gsGcalEdIds,
	int giGcalEdAllDay,
	handle ghGcalEdDoc,
	int giGcalEdStamp,
	string gsGcalDiag,
	int gbGcalHelpViewerActive,
	stringArray gaGcalHelpHeadings,
	int giGcalHelpHeadingCount,
	int giGcalPendingHelpTimer,
	string gsGcalPendingHelpTitle,
	string gsGcalPendingHelpBody,
	int gbGcalHelpPrevVpc,
	int giGcalFrMode,
	int giGcalBugDlgTimer,
	string gsGcalBugSnapState,
	stringArray gaGcalFrRing,
	int giGcalFrHead,
	int giGcalFrPending,
	string gsGcalFrAct,
	string gsGcalFrExp,
	int giGcalFrStart,
	stringArray gaGcalFrTrail,
	intArray gaGcalFrTrailAt,
	int giGcalFrTrailHead,
	int giGcalFrTrailCount

void function GcalFrBread(string cmd)
if !giGcalFrTrailHead
	gaGcalFrTrail = new stringArray[6]
	gaGcalFrTrailAt = new intArray[6]
endIf
giGcalFrTrailHead = giGcalFrTrailHead + 1
if giGcalFrTrailHead > 5 giGcalFrTrailHead = 1 endIf
gaGcalFrTrail[giGcalFrTrailHead] = cmd
gaGcalFrTrailAt[giGcalFrTrailHead] = GetTickCount()
if giGcalFrTrailCount < 5 giGcalFrTrailCount = giGcalFrTrailCount + 1 endIf
EndFunction

string function GcalFrTrailText()
if giGcalFrTrailCount <= 0 return "none" endIf
var int nowTick = GetTickCount()
var string out = cscNull
var int i = 0
while i < giGcalFrTrailCount
	var int slot = giGcalFrTrailHead - i
	while slot <= 0 slot = slot + 5 endWhile
	var int age = nowTick - gaGcalFrTrailAt[slot]
	if age < 0 age = 0 endIf
	var string ageStr = IntToString(age) + "ms"
	if age >= 10000
		ageStr = IntToString(age / 1000) + "s"
	endIf
	if out out = out + ">" endIf
	out = out + gaGcalFrTrail[slot] + "(-" + ageStr + ")"
	i = i + 1
endWhile
return out
EndFunction

script ScriptFileName()
ScriptAndAppNames("Google Calendar standalone " + gcalVersion)
EndScript

int function GcalFrActive()
if giGcalFrMode == 0
	if IniReadInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini") != 0
		giGcalFrMode = 1
	else
		giGcalFrMode = 2
	endIf
endIf
return giGcalFrMode == 1
EndFunction

string function GcalFrState()
return "cls=" + GetWindowClass(GetFocus()) +
	" dom=" + GetDomainName() +
	" sub=" + IntToString(GetObjectSubtypeCode()) +
	" vpc=" + IntToString(IsVirtualPCCursor()) +
	" forms=" + IntToString(IsFormsModeActive()) +
	" vpcOpt=" + IntToString(GetJCFOption(OPT_VIRTUAL_PC_CURSOR)) +
	" restr=" + IntToString(IsVirtualDocumentViewRestricted()) +
	" rdr=" + IntToString(gbGcalInDetailsReader) +
	" job=" + IntToString(giGcalJob) +
	" att=" + IntToString(giGcalAttempts) +
	" trail=" + GcalFrTrailText()
EndFunction

void function GcalFrFlush(string reason)
if giGcalFrPending <= 0 && !reason return endIf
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
if giGcalFrPending > 0
	var int count = giGcalFrPending
	if count > 20 count = 20 endIf
	var int startSlot = giGcalFrHead - count + 1
	while startSlot <= 0 startSlot = startSlot + 20 endWhile
	var int idx = 0
	while idx < count
		var int slot = startSlot + idx
		while slot > 20 slot = slot - 20 endWhile
		if gaGcalFrRing[slot]
			ts.WriteLine(gaGcalFrRing[slot])
		endIf
		idx = idx + 1
	endWhile
	giGcalFrPending = 0
endIf
if reason
	ts.WriteLine("[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [CALENDAR] [" + reason + "] " + GcalFrState())
endIf
ts.Close()
EndFunction

void function GcalFrPush(string tag, string action, string expected, string actual, int elapsedMs, int forceFlush, optional string frozenState)
if !GcalFrActive() && !forceFlush return endIf
if !giGcalFrHead
	gaGcalFrRing = new stringArray[21]
endIf
giGcalFrHead = giGcalFrHead + 1
if giGcalFrHead > 20 giGcalFrHead = 1 endIf
var string stateStr = frozenState
if !stateStr stateStr = GcalFrState() endIf
gaGcalFrRing[giGcalFrHead] = "[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [CALENDAR] [" + tag + "] action=" + action +
	" | EXPECTED=" + expected + " | ACTUAL=" + actual + " | elapsed=" + IntToString(elapsedMs) + "ms | " + stateStr
giGcalFrPending = giGcalFrPending + 1
if forceFlush || giGcalFrPending >= 20
	GcalFrFlush(cscNull)
endIf
EndFunction

void function GcalFrExpect(string action, string expected)
GcalFrBread(action)
if !GcalFrActive() return endIf
gsGcalFrAct = action
gsGcalFrExp = expected
giGcalFrStart = GetTickCount()
EndFunction

void function GcalFrActual(string action, string actual, int isError)
if !GcalFrActive() return endIf
var int elapsed = 0
var string exp = "normal"
if gsGcalFrAct == action && giGcalFrStart > 0
	elapsed = GetTickCount() - giGcalFrStart
	if elapsed < 0 elapsed = 0 endIf
	exp = gsGcalFrExp
	gsGcalFrAct = cscNull
endIf
var string tag = "OK"
var int flushNow = isError
if isError
	tag = "MISMATCH"
elif elapsed >= 800
	tag = "STALL"
	flushNow = true
endIf
GcalFrPush(tag, action, exp, actual, elapsed, flushNow)
EndFunction

void function GcalOpenBugSnapshotDialog()
giGcalBugDlgTimer = 0
if InHJDialog() || UserBufferIsActive() return endIf
var string snapState = gsGcalBugSnapState
if StringIsBlank(snapState) snapState = GcalFrState() endIf
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini") != 0)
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
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini", true)
		giGcalFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, "GmailForJAWS.ini", true)
		giGcalFrMode = 1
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
	if !InputBox("Briefly describe what you pressed and what happened (no private calendar text is collected):", "Send Bug Report Note", customNote)
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
	customNote = StringTrimLeadingAndTrailingBlanks(customNote)
	if !StringIsBlank(customNote)
		note = StringReplaceSubStrings(customNote, "|", "/")
	endIf
endIf
GcalFrPush("USER_BUG_SNAPSHOT", "ManualMark", "working-state", note, 0, true, snapState)
if pick == 7
	Say("Local bug snapshot saved.", ot_screen_message)
	return
endIf
GfjSendBugReportWithNote("Calendar", gcalVersion, "calendar", "fr=" + IntToString(GcalFrActive()), snapState, note)
EndFunction

Script GcalMarkBugSnapshot ()
if giGcalBugDlgTimer || IsSameScript()
	if giGcalBugDlgTimer
		UnScheduleFunction(giGcalBugDlgTimer)
		giGcalBugDlgTimer = 0
	endIf
	var int curOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini") != 0)
	if curOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini", true)
		giGcalFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, "GmailForJAWS.ini", true)
		giGcalFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
	return
endIf
gsGcalBugSnapState = GcalFrState()
giGcalBugDlgTimer = ScheduleFunction("GcalOpenBugSnapshotDialog", 4)
EndScript

object function GcalDoc()
var object doc = GetFSXMLDomDocUnrestricted()
if !doc doc = GetFSXMLDomDoc() endIf
return doc
EndFunction

string function GcalAttr(object ByRef node, string attrName)
if !node return cscNull endIf
var object attr = node.attributes.GetNamedItem(attrName)
if !attr return cscNull endIf
return attr.nodeValue
EndFunction

string function GcalCleanText(string raw)
if !raw return cscNull endIf
var string s = StringReplaceSubStrings(raw, MakeCharacterFromValue(160), " ")
s = StringReplaceSubStrings(s, "\r", " ")
s = StringReplaceSubStrings(s, "\n", " ")
return StringTrimLeadingAndTrailingBlanks(s)
EndFunction

string function GcalNodeText(object ByRef node)
if !node return cscNull endIf
var string t = GcalAttr(node, "label")
if !t t = GcalAttr(node, "aria-label") endIf
if !t t = GcalAttr(node, "fsPrompt") endIf
if !t t = GcalAttr(node, "fsText") endIf
if !t t = node.text endIf
return GcalCleanText(t)
EndFunction

int function GcalTitleIsCalendar(string title)
if StringContainsCaseInsensitive(title, "Google Calendar") return true endIf
if StringContainsCaseInsensitive(title, " - Calendar - ") return true endIf
return false
EndFunction

int function GcalInCalendar()
if GetWindowClass(GetFocus()) != "Chrome_RenderWidgetHostHWND" return false endIf
if StringLower(GetDomainName()) == "calendar.google.com" return true endIf
var string path = StringLower(GetDocumentPath())
if StringContains(path, "calendar.google.com") return true endIf
if !IsOnWebPage() return false endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
if GcalTitleIsCalendar(title) return true endIf
return false
EndFunction

int function GcalIsFocusOnMenu()
var int role = GetObjectRole()
if role == ROLE_SYSTEM_MENUPOPUP || role == ROLE_SYSTEM_MENUITEM || role == ROLE_SYSTEM_MENUBAR
	return true
endIf
return StringContains(GetObjectIA2Attribute("xml-roles"), "menu")
EndFunction

int function GcalInEditor()
var int kind = GetObjectSubtypeCode()
if kind == wt_edit || kind == wt_multiline_edit || kind == wt_editCombo || kind == wt_comboBox || kind == wt_listBox
	return true
endIf
var object focused = FSUIAGetFocusedElement()
if focused && (focused.ariaRole == "textbox" || focused.ariaRole == "combobox" ||
	focused.ariaRole == "searchbox" || focused.ariaRole == "listbox")
	return true
endIf
return false
EndFunction

int function GcalHasModalDialog()
var int i, int depth = GetAncestorCount()
for i = 0 to depth
	var int role = GetObjectRole(i)
	if role == ROLE_SYSTEM_DIALOG || role == ROLE_SYSTEM_ALERT return true endIf
	if role == ROLE_SYSTEM_TABLE || GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region return false endIf
	if StringContains(GetObjectIA2Attribute("xml-roles", i), "dialog") return true endIf
endFor
return false
EndFunction

int function GcalCanNavigate()
if gbGcalSuspended || !GcalInCalendar() || GcalIsFocusOnMenu() || GcalInEditor() return false endIf
if GcalHasModalDialog() return false endIf
return true
EndFunction

void function GcalSilentlyToggleVPC(int mode)
if mode && IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
endIf
SetJCFOption(OPT_VIRTUAL_PC_CURSOR, mode)
EndFunction

int function GcalShouldKeepVirtualCursor()
if gbGcalSuspended || InHJDialog() || UserBufferIsActive() return true endIf
if gbGcalInDetailsReader || IsVirtualDocumentViewRestricted() return true endIf
; Fast path: if Virtual PC Cursor is already off, avoid expensive full-DOM XML extraction.
if !IsVirtualPCCursor() && GetJCFOption(OPT_VIRTUAL_PC_CURSOR) == 0 return false endIf
var object doc = GcalDoc()
if doc && doc.selectSingleNode(gcalPopupDialog) return true endIf
return false
EndFunction

void function GcalRunVpcOffGuard()
giGcalVpcOffTimer = 0
if gbGcalHelpViewerActive || UserBufferIsActive() || UserBufferIsActiveResultsViewer() || !GcalInCalendar() || GcalShouldKeepVirtualCursor()
	giGcalVpcOffPasses = 0
	return
endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GcalSilentlyToggleVPC(0)
endIf
if giGcalVpcOffPasses > 1
	giGcalVpcOffPasses = giGcalVpcOffPasses - 1
	giGcalVpcOffTimer = ScheduleFunction("GcalRunVpcOffGuard", 4)
else
	giGcalVpcOffPasses = 0
endIf
EndFunction

void function GcalScheduleVpcOff()
if giGcalVpcOffTimer
	UnScheduleFunction(giGcalVpcOffTimer)
	giGcalVpcOffTimer = 0
endIf
if !GcalInCalendar() || GcalShouldKeepVirtualCursor() return endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GcalSilentlyToggleVPC(0)
endIf
giGcalVpcOffPasses = 3
giGcalVpcOffTimer = ScheduleFunction("GcalRunVpcOffGuard", 3)
EndFunction

void function GcalInvalidateCaches()
giGcalCacheCount = 0
ghGcalCacheDoc = Null()
gsGcalCacheTitle = cscNull
giGcalCacheStamp = 0
ghGcalEdDoc = Null()
giGcalEdStamp = 0
EndFunction

void function AutoStartEvent()
AutoStartEvent()
GcalLearnCheckContextGuard()
ghGcalLastAutoOffDoc = Null()
GcalInvalidateCaches()
GcalScheduleVpcOff()
GcalLearnCheckFirstRun()
EndFunction

void function AutoFinishEvent()
if giGcalVpcOffTimer
	UnScheduleFunction(giGcalVpcOffTimer)
	giGcalVpcOffTimer = 0
	giGcalVpcOffPasses = 0
endIf
if !InHJDialog()
	GcalCancelJob()
endIf
if giGcalFrPending > 0
	GcalFrFlush(cscNull)
endIf
GcalLearnStop(true)
AutoFinishEvent()
EndFunction

void function DocumentLoadedEvent()
GcalInvalidateCaches()
if !gbGcalSuspended && GcalInCalendar() && !GcalShouldKeepVirtualCursor()
	GcalScheduleVpcOff()
	return
endIf
DocumentLoadedEvent()
EndFunction

void function DocumentUpdated(int nLineNumberOfChange, int nUserBuffer)
GcalInvalidateCaches()
DocumentUpdated(nLineNumberOfChange, nUserBuffer)
EndFunction

void function GcalEndQuiet()
giGcalQuietTimer = 0
ghGcalQuietWindow = Null()
EndFunction

void function GcalClearQuiet()
if giGcalQuietTimer
	UnScheduleFunction(giGcalQuietTimer)
	giGcalQuietTimer = 0
endIf
ghGcalQuietWindow = Null()
EndFunction

void function GcalArmQuiet(optional int ticks)
if giGcalQuietTimer UnScheduleFunction(giGcalQuietTimer) endIf
var int duration = ticks
if duration <= 0 duration = 14 endIf
ghGcalQuietWindow = GetAppMainWindow(GetFocus())
giGcalQuietTimer = ScheduleFunction("GcalEndQuiet", duration)
EndFunction

void function GcalEndLiveMute()
giGcalLiveMuteTimer = 0
EndFunction

void function GcalArmLiveMute(optional int ticks)
if giGcalLiveMuteTimer UnScheduleFunction(giGcalLiveMuteTimer) endIf
var int duration = ticks
if duration <= 0 duration = 25 endIf
giGcalLiveMuteTimer = ScheduleFunction("GcalEndLiveMute", duration)
EndFunction

int function GcalQuietActive()
if gbGcalSuspended return false endIf
var handle browser = GetAppMainWindow(GetFocus())
if giGcalQuietTimer && browser == ghGcalQuietWindow return true endIf
if (giGcalJob == gcalJobViewAnnounce || giGcalJob == gcalJobPeriodAnnounce ||
	giGcalJob == gcalJobOpenDetails || giGcalJob == gcalJobOpenEdit ||
	giGcalJob == gcalJobDeleteFromList || giGcalJob == gcalJobRsvpFromList ||
	giGcalJob == gcalJobJoinFromList || giGcalJob == gcalJobRestoreFocus) &&
	browser == ghGcalBrowser
	return true
endIf
return false
EndFunction

void function GcalCancelJob()
if giGcalTimer
	UnScheduleFunction(giGcalTimer)
	giGcalTimer = 0
endIf
giGcalJob = gcalJobNone
giGcalAttempts = 0
EndFunction

void function GcalStartJob(int job, optional int attempts, optional int delayTicks)
GcalFrBread("Job:" + IntToString(job))
GcalCancelJob()
ghGcalDocument = GetFocus()
ghGcalBrowser = GetAppMainWindow(ghGcalDocument)
giGcalJob = job
giGcalViewSettle = 0
if attempts > 0
	giGcalAttempts = attempts
else
	giGcalAttempts = 30
endIf
var int delay = delayTicks
if delay <= 0 delay = 1 endIf
giGcalTimer = ScheduleFunction("GcalRunJob", delay)
EndFunction

int function FocusRedirectedOnFocusChangedEventEx (
	handle hwndFocus, int nObject, int nChild,
	handle hwndPrevFocus, int nPrevObject, int nPrevChild,
	int nChangeDepth)
if !gbGcalSuspended && GcalInCalendar()
	if hwndFocus != ghGcalLastAutoOffDoc
		ghGcalLastAutoOffDoc = hwndFocus
		GcalScheduleVpcOff()
	endIf
endIf
if GcalQuietActive() return true endIf
return FocusRedirectedOnFocusChangedEventEx (hwndFocus, nObject, nChild, hwndPrevFocus, nPrevObject, nPrevChild, nChangeDepth)
EndFunction

void function SayObjectTypeAndText(optional int nLevel, int includeContainerName, int drawHighLight)
if GcalQuietActive() return endIf
SayObjectTypeAndText(nLevel, includeContainerName, drawHighLight)
EndFunction

int function ShouldProcessLiveRegion(string text, string attribs)
if giGcalJob == gcalJobConfirmSaveDone && text
	if StringContainsCaseInsensitive(text, "Event saved") || StringContainsCaseInsensitive(text, "Changes saved")
		gbGcalLiveSaveConfirmed = true
	endIf
endIf
if GcalQuietActive() || (giGcalLiveMuteTimer && GcalInCalendar()) return false endIf
return ShouldProcessLiveRegion(text, attribs)
EndFunction

int function SpeakLiveRegionEvent(string text, int suggestedOutputType, int containsSpeechMarkup)
if giGcalJob == gcalJobConfirmSaveDone && text
	if StringContainsCaseInsensitive(text, "Event saved") || StringContainsCaseInsensitive(text, "Changes saved")
		gbGcalLiveSaveConfirmed = true
	endIf
endIf
if GcalQuietActive() || (giGcalLiveMuteTimer && GcalInCalendar()) return true endIf
return SpeakLiveRegionEvent(text, suggestedOutputType, containsSpeechMarkup)
EndFunction

string function GcalFriendlyTitle(string rawTitle)
var string t = GcalCleanText(rawTitle)
var int suffixPos = StringContains(t, " - Google Chrome")
if suffixPos > 1 t = StringLeft(t, suffixPos - 1) endIf
suffixPos = StringContains(t, " - Microsoft")
if suffixPos > 1 t = StringLeft(t, suffixPos - 1) endIf
if StringStartsWith(t, "Google Calendar - ")
	t = StringRight(t, StringLength(t) - 18)
endIf
return GcalCleanText(t)
EndFunction

int function GcalFocusNodeByID(string fsID)
if !fsID return false endIf
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
return PerformActionOnElementWithID(Action_setFocus, decID)
EndFunction

int function GcalActivateNodeByID(string fsID)
if !fsID return false endIf
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
if PerformActionOnElementWithID(Action_doDefaultAction, decID) return true endIf
return PerformActionOnElementWithID(Action_leftMouseClick, decID)
EndFunction

int function GcalFocusedEventIndex(object ByRef events)
if !events || !events.length return 0 endIf
var int liveID = GetObjectIA2UniqueID(0)
var int i = 0
var object ev
if liveID
	ForEach ev in events
		i = i + 1
		var string eid = GcalAttr(ev, "fsID")
		if eid && hexToDec(eid) == liveID
			return i
		endIf
	EndForEach
endIf
; Fallback only if IA2 unique ID did not match directly.
var object focusNode = GetFSXMLElementNode()
var string focusFsID = GcalAttr(focusNode, "fsID")
if focusFsID
	i = 0
	ForEach ev in events
		i = i + 1
		if GcalAttr(ev, "fsID") == focusFsID
			return i
		endIf
	EndForEach
endIf
return 0
EndFunction

int function GcalIsFocusedOnEvent(object ByRef doc)
if !doc return false endIf
var object events = doc.selectNodes(gcalEventChips)
return GcalFocusedEventIndex(events) > 0
EndFunction

void function GcalSpeakEvent(object ByRef ev, int index, int total, optional string prefix)
var string label = GcalNodeText(ev)
if !label label = "Untitled event" endIf
var string msg = label + ". " + IntToString(index) + " of " + IntToString(total) + "."
if prefix msg = prefix + " " + msg endIf
StopSpeech()
Say(msg, ot_screen_message)
EndFunction

int function GcalFocusEventAt(object ByRef events, int targetIndex, optional string prefix)
if !events || !events.length return false endIf
if targetIndex < 1 targetIndex = 1 endIf
if targetIndex > events.length targetIndex = events.length endIf
var object ev = events.item(targetIndex - 1)
var string id = GcalAttr(ev, "fsID")
if !id return false endIf
GcalArmQuiet(10)
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
if !GcalFocusNodeByID(id) return false endIf
giGcalOriginIndex = targetIndex
gsGcalOriginEventText = GcalNodeText(ev)
GcalSpeakEvent(ev, targetIndex, events.length, prefix)
return true
EndFunction

void function GcalPopulateEventCache(object ByRef events, handle docHwnd, string winTitle)
giGcalCacheCount = 0
if !events || !events.length return endIf
var int len = events.length
gsGcalCacheIds = new stringArray[len]
gsGcalCacheLabels = new stringArray[len]
var int i = 0
var object ev
ForEach ev in events
	var string eid = GcalAttr(ev, "fsID")
	if eid
		i = i + 1
		gsGcalCacheIds[i] = eid
		gsGcalCacheLabels[i] = GcalNodeText(ev)
	endIf
EndForEach
giGcalCacheCount = i
ghGcalCacheDoc = docHwnd
gsGcalCacheTitle = winTitle
giGcalCacheStamp = GetTickCount()
EndFunction

int function GcalTryCachedMoveEvent(int step, handle docHwnd, string winTitle)
if giGcalCacheCount < 1 || docHwnd != ghGcalCacheDoc || winTitle != gsGcalCacheTitle return false endIf
if (GetTickCount() - giGcalCacheStamp) > 4000 return false endIf
var int liveID = GetObjectIA2UniqueID(0)
if !liveID return false endIf
var int cur = 0, int i
for i = 1 to giGcalCacheCount
	if hexToDec(gsGcalCacheIds[i]) == liveID
		cur = i
		i = giGcalCacheCount
	endIf
endFor
if cur < 1 return false endIf
var int target = cur
var string prefix = cscNull
if step == -32768
	target = 1
elif step == 32767
	target = giGcalCacheCount
else
	target = cur + step
	if target < 1
		target = 1
		prefix = "First event."
	elif target > giGcalCacheCount
		target = giGcalCacheCount
		prefix = "Last event."
	endIf
endIf
var string targetID = gsGcalCacheIds[target]
GcalArmQuiet(8)
if !GcalFocusNodeByID(targetID)
	GcalInvalidateCaches()
	return false
endIf
giGcalOriginIndex = target
gsGcalOriginEventText = gsGcalCacheLabels[target]
giGcalCacheStamp = GetTickCount()
var string lbl = gsGcalOriginEventText
if !lbl lbl = "Untitled event" endIf
var string msg = lbl + ". " + IntToString(target) + " of " + IntToString(giGcalCacheCount) + "."
if prefix msg = prefix + " " + msg endIf
StopSpeech()
Say(msg, ot_screen_message)
return true
EndFunction

void function GcalMoveEvent(int step)
if gbGcalSuspended || !GcalInCalendar() || GcalIsFocusOnMenu() || GcalInEditor() || GcalHasModalDialog() || IsVirtualPCCursor()
	if step < 0
		PerformScript SayPriorLine()
	else
		PerformScript SayNextLine()
	endIf
	return
endIf
var handle docHwnd = GetFocus()
var string curWinTitle = GetWindowName(GetAppMainWindow(docHwnd))
; Fast path: use verified live-ID-matched event cache (~20-40ms, zero full-DOM XML extraction).
if !StringContainsCaseInsensitive(curWinTitle, "Event details") && GcalTryCachedMoveEvent(step, docHwnd, curWinTitle)
	return
endIf
var object doc = GcalDoc()
if !doc
	if step < 0 PerformScript SayPriorLine() else PerformScript SayNextLine() endIf
	return
endIf
; Fast path: skip two full-document XPath queries unless title indicates editor or a dialog is active.
if StringContainsCaseInsensitive(curWinTitle, "Event details")
	if doc.selectSingleNode(gcalEditorSave) || doc.selectSingleNode(gcalPopupDialog)
		if step < 0 PerformScript SayPriorLine() else PerformScript SayNextLine() endIf
		return
	endIf
endIf
var object events = doc.selectNodes(gcalEventChips)
if !events || !events.length
	GcalInvalidateCaches()
	StopSpeech()
	Say("No events in this view.", ot_screen_message)
	return
endIf
GcalPopulateEventCache(events, docHwnd, curWinTitle)
var int cur = GcalFocusedEventIndex(events)
var int target
if step == -32768
	target = 1
elif step == 32767
	target = events.length
elif cur == 0
	if step < 0 target = events.length else target = 1 endIf
else
	target = cur + step
	if target < 1
		target = 1
		GcalFocusEventAt(events, target, "First event.")
		return
	elif target > events.length
		target = events.length
		GcalFocusEventAt(events, target, "Last event.")
		return
	endIf
endIf
GcalFocusEventAt(events, target)
EndFunction

void function GcalAnnounceCurrentView(object ByRef doc, optional string prefix)
var string viewTitle = GcalFriendlyTitle(GetWindowName(ghGcalBrowser))
var object events = doc.selectNodes(gcalEventChips)
var int count = 0
if events count = events.length endIf
var string countText = "No events."
if count == 1
	countText = "1 event."
elif count > 1
	countText = IntToString(count) + " events."
endIf
var string spoken = viewTitle + ". " + countText
if prefix spoken = prefix + " " + spoken endIf
; Focus first visible event if present, otherwise first day header, so Chrome never stays stranded on RootWebArea.
GcalArmQuiet(10)
if count > 0
	var object firstEv = events.item(0)
	var string evID = GcalAttr(firstEv, "fsID")
	if evID GcalFocusNodeByID(evID) endIf
	giGcalOriginIndex = 1
	gsGcalOriginEventText = GcalNodeText(firstEv)
	spoken = spoken + " " + gsGcalOriginEventText
else
	var object dayBtn = doc.selectSingleNode("(" + gcalDayHeaders + ")[1]")
	var string dayID = GcalAttr(dayBtn, "fsID")
	if dayID GcalFocusNodeByID(dayID) endIf
endIf
GcalArmQuiet(10)
StopSpeech()
Say(spoken, ot_screen_message)
EndFunction

void function GcalSwitchView(string key, string label)
if !GcalCanNavigate() && !IsVirtualPCCursor()
	Say("Close the active dialog or editor before switching calendar views.", ot_screen_message)
	return
endIf
if !GcalInCalendar() || gbGcalSuspended return endIf
gbGcalInDetailsReader = false
GcalCancelJob()
GcalArmQuiet(18)
GcalArmLiveMute(20)
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
gsGcalPrevTitle = GetWindowName(GetAppMainWindow(GetFocus()))
gsGcalPendingLabel = label
TypeString(key)
GcalStartJob(gcalJobViewAnnounce, 20, 1)
EndFunction

void function GcalSwitchPeriod(string key, string label, optional int fromPageKey)
if !GcalCanNavigate()
	if fromPageKey
		if key == "p"
			PerformScript JAWSPageUp()
		elif key == "n"
			PerformScript JAWSPageDown()
		endIf
	else
		if key == "p"
			PerformScript SayPriorWord()
		elif key == "n"
			PerformScript SayNextWord()
		endIf
	endIf
	return
endIf
gbGcalInDetailsReader = false
GcalCancelJob()
GcalArmQuiet(18)
GcalArmLiveMute(20)
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
gsGcalPrevTitle = GetWindowName(GetAppMainWindow(GetFocus()))
gsGcalPendingLabel = label
TypeString(key)
GcalStartJob(gcalJobPeriodAnnounce, 20, 1)
EndFunction

void function GcalRestoreCalendarFocus(object ByRef doc)
var object events = doc.selectNodes(gcalEventChips)
if events && events.length > 0
	var int idx = 0
	var object ev
	if gsGcalOriginEventText
		ForEach ev in events
			idx = idx + 1
			if GcalNodeText(ev) == gsGcalOriginEventText
				GcalFocusEventAt(events, idx, gsGcalPendingLabel)
				gsGcalPendingLabel = cscNull
				return
			endIf
		EndForEach
	endIf
	var int target = giGcalOriginIndex
	if target < 1 target = 1 endIf
	if target > events.length target = events.length endIf
	GcalFocusEventAt(events, target, gsGcalPendingLabel)
	gsGcalPendingLabel = cscNull
	return
endIf
var object dayBtn = doc.selectSingleNode("(" + gcalDayHeaders + ")[1]")
var string dayID = GcalAttr(dayBtn, "fsID")
GcalArmQuiet(10)
if dayID GcalFocusNodeByID(dayID) endIf
var string msg = gsGcalPendingLabel
if !msg msg = GcalFriendlyTitle(GetWindowName(ghGcalBrowser)) + ". No events." endIf
gsGcalPendingLabel = cscNull
StopSpeech()
Say(msg, ot_screen_message)
EndFunction

void function GcalRunJob()
giGcalTimer = 0
if !giGcalJob return endIf
if giGcalJob == gcalJobEventChooserResult || giGcalJob == gcalJobCalendarToggleResult ||
	giGcalJob == gcalJobRsvpChoiceResult || giGcalJob == gcalJobEditorCloseResult ||
	giGcalJob == gcalJobAdvOptionResult
	if GcalInCalendar() && GetAppMainWindow(GetFocus()) == ghGcalBrowser
		var object resDoc = GcalDoc()
		if resDoc
			var int resJob = giGcalJob
			GcalCancelJob()
			if resJob == gcalJobEventChooserResult
				GcalHandleEventChooserResult(resDoc)
			elif resJob == gcalJobCalendarToggleResult
				GcalHandleCalendarToggle(resDoc)
			elif resJob == gcalJobRsvpChoiceResult
				GcalHandleRsvpChoiceResult(resDoc)
			elif resJob == gcalJobEditorCloseResult
				GcalHandleEditorAction(resDoc)
			elif resJob == gcalJobAdvOptionResult
				GcalHandleAdvOptionResult(resDoc)
			endIf
			return
		endIf
	endIf
	if giGcalAttempts > 2
		; Result jobs originally polled every two ticks. Charge the elapsed retry budget.
		giGcalAttempts = giGcalAttempts - 2
		giGcalTimer = ScheduleFunction("GcalRunJob", 4)
	else
		GcalCancelJob()
	endIf
	return
endIf

if !GcalInCalendar() || GetAppMainWindow(GetFocus()) != ghGcalBrowser
	GcalCancelJob()
	return
endIf

var int tickStart = GetTickCount()
var int activeJob = giGcalJob
if giGcalJob == gcalJobDetailsPosition
	GcalCancelJob()
	if IsVirtualPCCursor() && gsGcalDetailsContentID
		GcalArmQuiet(4)
		MoveToElementWithUniqueID(hexToDec(gsGcalDetailsContentID))
		GcalClearQuiet()
	endIf
	return
endIf

var object doc = GcalDoc()
if giGcalJob == gcalJobViewAnnounce || giGcalJob == gcalJobPeriodAnnounce
	var string curTitle = GetWindowName(ghGcalBrowser)
	if doc && (curTitle != gsGcalPrevTitle || giGcalAttempts <= 12)
		giGcalViewSettle = giGcalViewSettle + 1
		if giGcalViewSettle >= 1 && (doc.selectSingleNode(gcalEventChips) || doc.selectSingleNode(gcalDayHeaders) || giGcalViewSettle >= 2)
			GcalCancelJob()
			GcalAnnounceCurrentView(doc, gsGcalPendingLabel)
			gsGcalPendingLabel = cscNull
			return
		endIf
	endIf
elif giGcalJob == gcalJobOpenDetails
	if doc && doc.selectSingleNode(gcalPopupDialog)
		GcalCancelJob()
		GcalHandleEventDetailsOpen(doc)
		return
	endIf
elif giGcalJob == gcalJobOpenEdit
	if doc && doc.selectSingleNode(gcalPopupDialog)
		GcalCancelJob()
		GcalHandleEditOpen(doc)
		return
	endIf
elif giGcalJob == gcalJobDeleteFromList
	if doc && doc.selectSingleNode(gcalPopupDialog)
		GcalCancelJob()
		GcalHandleDeletePopup(doc)
		return
	endIf
elif giGcalJob == gcalJobRsvpFromList
	if doc && doc.selectSingleNode(gcalPopupDialog)
		GcalCancelJob()
		GcalHandleRsvpPopup(doc)
		return
	endIf
elif giGcalJob == gcalJobJoinFromList
	if doc && doc.selectSingleNode(gcalPopupDialog)
		GcalCancelJob()
		GcalHandleJoinPopup(doc)
		return
	endIf
elif giGcalJob == gcalJobCopyFromList
	if doc && doc.selectSingleNode(gcalPopupDialog)
		GcalCancelJob()
		GcalHandleCopyPopup(doc)
		return
	endIf
elif giGcalJob == gcalJobNewEvent
	var object titleNode = Null()
	if doc titleNode = doc.selectSingleNode(gcalEditorTitle) endIf
	if titleNode
		var string titleID = GcalAttr(titleNode, "fsID")
		if titleID && !GcalInEditor() GcalFocusNodeByID(titleID) endIf
		if GcalInEditor()
			GcalArmQuiet(5)
			TurnOnFormsMode()
			GcalCaptureEditorSnapshot(doc)
			gbGcalNativeTabBypass = false
			GcalCancelJob()
			var string existingTitle = GcalEditorFieldValue(titleNode)
			var string cancelName = GcalNodeText(doc.selectSingleNode(gcalEditorCancel))
			var int isExistingEdit = (existingTitle != cscNull || StringContainsCaseInsensitive(cancelName, "changes"))
			StopSpeech()
			if isExistingEdit
				if existingTitle
					Say("Edit event. Title, " + existingTitle + ".", ot_screen_message)
				else
					Say("Edit event. Title edit.", ot_screen_message)
				endIf
			else
				Say("New event. Title edit.", ot_screen_message)
			endIf
			return
		endIf
	endIf
elif giGcalJob == gcalJobGoToDate || giGcalJob == gcalJobSearch
	if giGcalJob == gcalJobSearch && doc && !GcalInEditor()
		var object se = doc.selectSingleNode(gcalSearchEdit)
		if se
			GcalFocusNodeByID(GcalAttr(se, "fsID"))
		elif giGcalAttempts <= 20 && giGcalAttempts > 16
			var object sb = doc.selectSingleNode(gcalSearchBtn)
			if sb
				var string sbid = GcalAttr(sb, "fsID")
				if sbid PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(sbid)) endIf
			endIf
		endIf
	endIf
	if GcalInEditor()
		TurnOnFormsMode()
		GcalCancelJob()
		return
	endIf
elif giGcalJob == gcalJobRestoreFocus
	if doc
		if gsGcalPendingLabel == "Event discarded."
			var object discardBtn = doc.selectSingleNode(gcalDiscardConfirmBtn)
			if discardBtn
				GcalActivateNodeByID(GcalAttr(discardBtn, "fsID"))

			endIf
		endIf
		if !doc.selectSingleNode(gcalPopupDialog) && !doc.selectSingleNode(gcalEditorSave) &&
			!doc.selectSingleNode(gcalDiscardConfirmBtn)
			GcalCancelJob()
			GcalRestoreCalendarFocus(doc)
			return
		endIf
	endIf
elif giGcalJob == gcalJobConfirmSaveDone
	if doc
		if doc.selectSingleNode(gcalSendInviteDialog)
			GcalCancelJob()
			GcalClearQuiet()
			StopSpeech()
			Say("Send invitation emails to guests? Choose Send, Don't send, or Back to editing.", ot_screen_message)
			return
		endIf
		if doc.selectSingleNode(gcalRecurringEditDialog)
			GcalCancelJob()
			GcalClearQuiet()
			StopSpeech()
			Say("Edit recurring event. Choose This event, This and following events, or All events.", ot_screen_message)
			return
		endIf
		var object saveStillOpen = doc.selectSingleNode(gcalEditorSave)
		if saveStillOpen
			var object errNode = doc.selectSingleNode(gcalAlertError)
			var string errText = GcalNodeText(errNode)
			if errText && (StringContainsCaseInsensitive(errText, "invalid") ||
				StringContainsCaseInsensitive(errText, "must be") ||
				StringContainsCaseInsensitive(errText, "before") ||
				StringContainsCaseInsensitive(errText, "after") ||
				StringContainsCaseInsensitive(errText, "error") ||
				StringContainsCaseInsensitive(errText, "could not") ||
				StringContainsCaseInsensitive(errText, "unable") ||
				StringContainsCaseInsensitive(errText, "failed") ||
				StringContainsCaseInsensitive(errText, "offline"))
				GcalCancelJob()
				GcalClearQuiet()
				StopSpeech()
				Say(errText, ot_error)
				return
			endIf
		else
			; Editor closed! Require positive evidence that we returned to calendar or received save confirmation.
			var string winTitle = GetWindowName(ghGcalBrowser)
			if gbGcalLiveSaveConfirmed || !StringContainsCaseInsensitive(winTitle, "Event details") ||
				doc.selectSingleNode(gcalEventChips) || doc.selectSingleNode(gcalDayHeaders)
				GcalCancelJob()
				gbGcalEditorSnapshotValid = false
				gbGcalLiveSaveConfirmed = false
				if gsGcalSavedEventTitle
					var object savedEvents = doc.selectNodes(gcalEventChips)
					if savedEvents && savedEvents.length > 0
						var int sIdx = 0
						var object sEv
						ForEach sEv in savedEvents
							sIdx = sIdx + 1
							if StringContainsCaseInsensitive(GcalNodeText(sEv), gsGcalSavedEventTitle)
								gsGcalSavedEventTitle = cscNull
								GcalFocusEventAt(savedEvents, sIdx, "Event saved.")
								return
							endIf
						EndForEach
					endIf
					gsGcalSavedEventTitle = cscNull
				endIf
				gsGcalPendingLabel = "Event saved."
				GcalRestoreCalendarFocus(doc)
				return
			endIf
		endIf
	endIf
elif giGcalJob == gcalJobConfirmCancelDone
	if doc
		var object cancelDiscardBtn = doc.selectSingleNode(gcalDiscardConfirmBtn)
		if cancelDiscardBtn
			GcalActivateNodeByID(GcalAttr(cancelDiscardBtn, "fsID"))
		elif !doc.selectSingleNode(gcalEditorSave) && !doc.selectSingleNode(gcalDiscardConfirmBtn)
			GcalCancelJob()
			gbGcalEditorSnapshotValid = false
			GcalRestoreCalendarFocus(doc)
			return
		endIf
	endIf
elif giGcalJob == gcalJobConfirmDeleteDone
	if doc
		if doc.selectSingleNode(gcalRecurringDeleteDialog)
			GcalCancelJob()
			GcalClearQuiet()
			StopSpeech()
			Say("Delete recurring event. Choose This event, This and following events, or All events.", ot_screen_message)
			return
		endIf
		if !doc.selectSingleNode(gcalPopupDialog)
			GcalCancelJob()
			gsGcalOriginEventText = cscNull
			gsGcalPendingLabel = "Event deleted."
			GcalRestoreCalendarFocus(doc)
			return
		endIf
	endIf
endIf

; A four-tick retry spends four of the original one-tick budget.
var int tickElapsed = GetTickCount() - tickStart
if tickElapsed >= 450
	GcalFrPush("STALL", "GcalRunJob:" + IntToString(activeJob), "tick<450ms", "tick-blocked", tickElapsed, true)
endIf
giGcalAttempts = giGcalAttempts - 4
if giGcalAttempts > 0
	giGcalTimer = ScheduleFunction("GcalRunJob", 4)
else
	var int timedOutJob = giGcalJob
	GcalFrPush("TIMEOUT", "GcalRunJob:" + IntToString(timedOutJob), "job-complete", "attempts-exhausted", tickElapsed, true)
	GcalCancelJob()
	GcalClearQuiet()
	gsGcalPendingLabel = cscNull
	if timedOutJob == gcalJobOpenDetails || timedOutJob == gcalJobOpenEdit ||
		timedOutJob == gcalJobDeleteFromList || timedOutJob == gcalJobRsvpFromList ||
		timedOutJob == gcalJobJoinFromList || timedOutJob == gcalJobCopyFromList
		Say("Google Calendar did not open the event details dialog.", ot_error)
	elif timedOutJob == gcalJobNewEvent
		Say("Google Calendar did not open the event editor. Make sure Keyboard Shortcuts are turned on in Google Calendar Settings.", ot_error)
	elif timedOutJob == gcalJobConfirmDeleteDone
		Say("Google Calendar did not confirm event deletion.", ot_error)
	elif timedOutJob == gcalJobConfirmSaveDone
		Say("Google Calendar did not confirm saving the event. Check for invalid fields or open dialogs.", ot_error)
	elif timedOutJob == gcalJobConfirmCancelDone || timedOutJob == gcalJobRestoreFocus
		Say("Google Calendar did not close the event editor.", ot_error)
	endIf
endIf
EndFunction

Script SayPriorLine ()
GcalMoveEvent(-1)
EndScript

Script SayNextLine ()
GcalMoveEvent(1)
EndScript

Script JAWSHome ()
if gbGcalSuspended || !GcalInCalendar() || GcalIsFocusOnMenu() || GcalInEditor() || GcalHasModalDialog() || IsVirtualPCCursor()
	PerformScript JAWSHome()
	return
endIf
GcalMoveEvent(-32768)
EndScript

Script JAWSEnd ()
if gbGcalSuspended || !GcalInCalendar() || GcalIsFocusOnMenu() || GcalInEditor() || GcalHasModalDialog() || IsVirtualPCCursor()
	PerformScript JAWSEnd()
	return
endIf
GcalMoveEvent(32767)
EndScript

Script JAWSPageUp ()
GcalSwitchPeriod("p", cscNull, true)
EndScript

Script JAWSPageDown ()
GcalSwitchPeriod("n", cscNull, true)
EndScript

Script GcalViewDay ()
if GcalLearnIsActive()
	GcalLearnHandleAction("view_day")
	return
endIf
if GcalJumpEditorField(1) return endIf
GcalSwitchView("1", "Day view.")
EndScript

Script GcalViewWeek ()
if GcalLearnIsActive()
	GcalLearnHandleAction("view_week")
	return
endIf
if GcalJumpEditorField(2) return endIf
GcalSwitchView("2", "Week view.")
EndScript

Script GcalViewMonth ()
if GcalLearnIsActive()
	GcalLearnHandleAction("view_month")
	return
endIf
if GcalJumpEditorField(3) return endIf
GcalSwitchView("3", "Month view.")
EndScript

Script GcalViewCustom ()
if GcalLearnIsActive()
	GcalLearnHandleAction("view_custom")
	return
endIf
if GcalJumpEditorField(4) return endIf
GcalSwitchView("4", "4-day view.")
EndScript

Script GcalViewSchedule ()
if GcalLearnIsActive()
	GcalLearnHandleAction("view_schedule")
	return
endIf
if GcalJumpEditorField(5) return endIf
GcalSwitchView("5", "Schedule view.")
EndScript

Script GcalEditorField6 ()
if GcalLearnIsActive()
	GcalLearnHandleAction("field_guests")
	return
endIf
if GcalJumpEditorField(6) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GcalEditorField7 ()
if GcalLearnIsActive()
	GcalLearnHandleAction("field_desc")
	return
endIf
if GcalJumpEditorField(7) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GcalEditorField8 ()
if GcalLearnIsActive()
	GcalLearnHandleAction("field_end_date")
	return
endIf
if GcalJumpEditorField(8) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GcalEditorField9 ()
if GcalLearnIsActive()
	GcalLearnHandleAction("field_all_day")
	return
endIf
if GcalJumpEditorField(9) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

int function BrailleAddObjectName(int nSubtypeCode)
if nSubtypeCode == wt_button && !gbGcalSuspended && !IsVirtualPCCursor() && GcalInCalendar()
	var string bName = GcalCleanText(GetObjectName(SOURCE_CACHED_DATA))
	if bName
		BrailleAddString(bName, GetCursorCol(), GetCursorRow(), 0)
		return true
	endIf
endIf
return BrailleAddObjectName(nSubtypeCode)
EndFunction

Script SayPriorWord ()
if GcalLearnIsActive()
	GcalLearnHandleAction("prev_period")
	return
endIf
if !gbGcalSuspended && GcalInCalendar() && !GcalInEditor() && !IsVirtualPCCursor() && !InHJDialog() && !UserBufferIsActive()
	GcalSwitchPeriod("p", cscNull, false)
	return
endIf
PerformScript SayPriorWord()
EndScript

Script SayNextWord ()
if GcalLearnIsActive()
	GcalLearnHandleAction("next_period")
	return
endIf
if !gbGcalSuspended && GcalInCalendar() && !GcalInEditor() && !IsVirtualPCCursor() && !InHJDialog() && !UserBufferIsActive()
	GcalSwitchPeriod("n", cscNull, false)
	return
endIf
PerformScript SayNextWord()
EndScript

Script GcalPrevPeriod ()
PerformScript SayPriorWord()
EndScript

Script GcalNextPeriod ()
PerformScript SayNextWord()
EndScript

Script GcalToday ()
if GcalLearnIsActive()
	GcalLearnHandleAction("today")
	return
endIf
if !GcalCanNavigate()
	Say("Close the active dialog or editor first.", ot_screen_message)
	return
endIf
GcalSwitchPeriod("t", "Today.")
EndScript

Script GcalGoToDate ()
if !GcalCanNavigate()
	TypeKey("Control+G")
	return
endIf
GcalCancelJob()
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
TypeString("g")
GcalStartJob(gcalJobGoToDate, 20, 1)
EndScript

Script GcalSearch ()
if GcalLearnIsActive()
	GcalLearnHandleAction("search")
	return
endIf
if !GcalCanNavigate()
	if !gbGcalSuspended && (GcalInCalendar() ||
		(GetObjectSubtypeCode() != wt_edit &&
		GcalTitleIsCalendar(GetWindowName(GetAppMainWindow(GetFocus())))))
		if GcalInEditor() && StringContainsCaseInsensitive(GetObjectName(SOURCE_CACHED_DATA), "Search")
			TypeKey("Control+A")
		else
			Say("Close the event editor or dialog before searching Calendar.", ot_screen_message)
		endIf
		return
	endIf
	TypeKey("Control+E")
	return
endIf
GcalCancelJob()
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
TypeString("/")
GcalStartJob(gcalJobSearch, 25, 2)
EndScript
