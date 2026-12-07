; Google Calendar for JAWS 1.0.0 — Core navigation, view switching, and speech hygiene.
; Compiled standalone for JAWS 2024–2027 as calendar.google.com.jsb.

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

const
	gcalVersion = "1.1.0",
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
	gcalEditorSave = "//Button[@id='xSaveBu']",
	gcalEditorCancel = "//Button[@id='xCancelBu']",
	gcalDiscardConfirmBtn = "(//Dialog | //*[@role='dialog'])//*[(self::Button or @role='button') and (@fsText='Discard' or @fsPrompt='Discard' or @aria-label='Discard')]",
	gcalRecurringDeleteDialog = "(//Dialog | //*[@role='dialog'])[.//*[contains(@fsText,'Delete recurring event') or contains(@fsPrompt,'Delete recurring event') or contains(@aria-label,'Delete recurring event') or contains(@fsText,'This event')]]",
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
	string gsGcalDiag

script ScriptFileName()
ScriptAndAppNames("Google Calendar standalone " + gcalVersion)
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

int function GcalInCalendar()
if StringStartsWith(GetWindowClass(GetFocus()), "Chrome_WidgetWin") return false endIf
return IsOnWebPage() && StringLower(GetDomainName()) == "calendar.google.com"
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
var object doc = GcalDoc()
if doc && doc.selectSingleNode(gcalPopupDialog) return true endIf
return false
EndFunction

void function GcalRunVpcOffGuard()
giGcalVpcOffTimer = 0
if !GcalInCalendar() || GcalShouldKeepVirtualCursor()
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
giGcalVpcOffPasses = 6
giGcalVpcOffTimer = ScheduleFunction("GcalRunVpcOffGuard", 4)
EndFunction

void function AutoStartEvent()
AutoStartEvent()
ghGcalLastAutoOffDoc = Null()
GcalScheduleVpcOff()
EndFunction

void function DocumentLoadedEvent()
if !gbGcalSuspended && GcalInCalendar() && !GcalShouldKeepVirtualCursor()
	GcalScheduleVpcOff()
	return
endIf
DocumentLoadedEvent()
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
if GcalQuietActive() || (giGcalLiveMuteTimer && GcalInCalendar()) return false endIf
return ShouldProcessLiveRegion(text, attribs)
EndFunction

int function SpeakLiveRegionEvent(string text, int suggestedOutputType, int containsSpeechMarkup)
if GcalQuietActive() || (giGcalLiveMuteTimer && GcalInCalendar()) return true endIf
return SpeakLiveRegionEvent(text, suggestedOutputType, containsSpeechMarkup)
EndFunction

string function GcalFriendlyTitle(string rawTitle)
var string t = GcalCleanText(rawTitle)
var int suffixPos = StringContains(t, " - Google Chrome")
if suffixPos > 1 t = StringLeft(t, suffixPos - 1) endIf
suffixPos = StringContains(t, " - Microsoft Edge")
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
var object focusNode = GetFSXMLElementNode()
var string focusFsID = GcalAttr(focusNode, "fsID")
var int i = 0
var object ev
ForEach ev in events
	i = i + 1
	var string eid = GcalAttr(ev, "fsID")
	if eid
		if (liveID && hexToDec(eid) == liveID) || (focusFsID && eid == focusFsID)
			return i
		endIf
	endIf
EndForEach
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
GcalArmQuiet(15)
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
if !GcalFocusNodeByID(id) return false endIf
GcalArmQuiet(15)
giGcalOriginIndex = targetIndex
gsGcalOriginEventText = GcalNodeText(ev)
GcalSpeakEvent(ev, targetIndex, events.length, prefix)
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
var object doc = GcalDoc()
if !doc
	if step < 0 PerformScript SayPriorLine() else PerformScript SayNextLine() endIf
	return
endIf
if doc.selectSingleNode(gcalEditorSave) || doc.selectSingleNode(gcalPopupDialog)
	if step < 0 PerformScript SayPriorLine() else PerformScript SayNextLine() endIf
	return
endIf
var object events = doc.selectNodes(gcalEventChips)
if !events || !events.length
	StopSpeech()
	Say("No events in this view.", ot_screen_message)
	return
endIf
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
GcalStartJob(gcalJobViewAnnounce, 20, 2)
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
GcalStartJob(gcalJobPeriodAnnounce, 20, 2)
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
	giGcalJob == gcalJobRsvpChoiceResult || giGcalJob == gcalJobEditorCloseResult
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
			endIf
			return
		endIf
	endIf
	if giGcalAttempts > 1
		giGcalAttempts = giGcalAttempts - 1
		giGcalTimer = ScheduleFunction("GcalRunJob", 2)
	else
		GcalCancelJob()
	endIf
	return
endIf

if !GcalInCalendar() || GetAppMainWindow(GetFocus()) != ghGcalBrowser
	GcalCancelJob()
	return
endIf

var object doc = GcalDoc()
if giGcalJob == gcalJobViewAnnounce || giGcalJob == gcalJobPeriodAnnounce
	var string curTitle = GetWindowName(ghGcalBrowser)
	if doc && (curTitle != gsGcalPrevTitle || giGcalAttempts <= 12)
		giGcalViewSettle = giGcalViewSettle + 1
		if giGcalViewSettle >= 3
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
	if doc && doc.selectSingleNode(gcalEditorTitle)
		var string titleID = GcalAttr(doc.selectSingleNode(gcalEditorTitle), "fsID")
		if titleID && !GcalInEditor() GcalFocusNodeByID(titleID) endIf
		if GcalInEditor()
			TurnOnFormsMode()
			GcalCancelJob()
			return
		endIf
	endIf
elif giGcalJob == gcalJobGoToDate || giGcalJob == gcalJobSearch
	if giGcalJob == gcalJobSearch && doc && !GcalInEditor()
		var object se = doc.selectSingleNode(gcalSearchEdit)
		if se
			GcalFocusNodeByID(GcalAttr(se, "fsID"))
		elif giGcalAttempts == 20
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
elif giGcalJob == gcalJobDetailsPosition
	GcalCancelJob()
	if IsVirtualPCCursor() && gsGcalDetailsContentID
		GcalArmQuiet(4)
		MoveToElementWithUniqueID(hexToDec(gsGcalDetailsContentID))
		GcalClearQuiet()
	endIf
	return
elif giGcalJob == gcalJobRestoreFocus
	if doc
		if gsGcalPendingLabel == "Event discarded."
			var object discardBtn = doc.selectSingleNode(gcalDiscardConfirmBtn)
			if discardBtn
				GcalActivateNodeByID(GcalAttr(discardBtn, "fsID"))
				giGcalAttempts = giGcalAttempts - 1
				if giGcalAttempts > 0
					giGcalTimer = ScheduleFunction("GcalRunJob", 2)
				endIf
				return
			endIf
		endIf
		if !doc.selectSingleNode(gcalPopupDialog) && !doc.selectSingleNode(gcalEditorSave) &&
			!doc.selectSingleNode(gcalDiscardConfirmBtn)
			GcalCancelJob()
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

giGcalAttempts = giGcalAttempts - 1
if giGcalAttempts > 0
	giGcalTimer = ScheduleFunction("GcalRunJob", 1)
else
	var int timedOutJob = giGcalJob
	GcalCancelJob()
	GcalClearQuiet()
	if timedOutJob == gcalJobOpenDetails || timedOutJob == gcalJobOpenEdit ||
		timedOutJob == gcalJobDeleteFromList || timedOutJob == gcalJobRsvpFromList ||
		timedOutJob == gcalJobJoinFromList || timedOutJob == gcalJobCopyFromList
		Say("Google Calendar did not open the event details dialog.", ot_error)
	elif timedOutJob == gcalJobNewEvent
		Say("Google Calendar did not open the event editor. Make sure Keyboard Shortcuts are turned on in Google Calendar Settings.", ot_error)
	elif timedOutJob == gcalJobConfirmDeleteDone
		Say("Google Calendar did not confirm event deletion.", ot_error)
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
if GcalJumpEditorField(1) return endIf
GcalSwitchView("1", "Day view.")
EndScript

Script GcalViewWeek ()
if GcalJumpEditorField(2) return endIf
GcalSwitchView("2", "Week view.")
EndScript

Script GcalViewMonth ()
if GcalJumpEditorField(3) return endIf
GcalSwitchView("3", "Month view.")
EndScript

Script GcalViewCustom ()
if GcalJumpEditorField(4) return endIf
GcalSwitchView("4", "4-day view.")
EndScript

Script GcalViewSchedule ()
if GcalJumpEditorField(5) return endIf
GcalSwitchView("5", "Schedule view.")
EndScript

Script GcalEditorField6 ()
if GcalJumpEditorField(6) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GcalEditorField7 ()
if GcalJumpEditorField(7) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

int function BrailleAddObjectName(int nSubtypeCode)
if !gbGcalSuspended && GcalInCalendar() && !IsVirtualPCCursor() && !GcalInEditor() && nSubtypeCode == wt_button
	var string bName = GcalCleanText(GetObjectName())
	if bName
		BrailleAddString(bName, GetCursorCol(), GetCursorRow(), 0)
		return true
	endIf
endIf
return BrailleAddObjectName(nSubtypeCode)
EndFunction

Script GcalPrevPeriod ()
GcalSwitchPeriod("p", cscNull, false)
EndScript

Script GcalNextPeriod ()
GcalSwitchPeriod("n", cscNull, false)
EndScript

Script GcalToday ()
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
if !GcalCanNavigate()
	TypeKey("Control+E")
	return
endIf
GcalCancelJob()
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
TypeString("/")
GcalStartJob(gcalJobSearch, 25, 2)
EndScript
