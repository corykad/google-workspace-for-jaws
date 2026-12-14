; Google Contacts for JAWS 2.0.0 - Core navigation, contact identity, selection, and speech hygiene.
; Compiled standalone for JAWS 2024-2027 as contacts.google.com.jsb.
; 100% native JAWS script-only deployment (zero companion apps, extensions, or local contact databases).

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

prototype void function GconHandleDetailsOpen(object ByRef doc)
prototype void function GconHandleEditorOpen(object ByRef doc)
prototype void function GconHandleSaveConfirm(object ByRef doc)
prototype void function GconHandleSearchSubmit(object ByRef doc)
prototype void function GconCaptureEditorSnapshot(object ByRef doc)
prototype int function GconJumpEditorField(int fieldNum)
prototype int function GconReadDetailField(int fieldNum)
prototype int function GconLearnIsActive()
prototype int function GconLearnSpeakHintIfActive()
prototype void function GconLearnHandleAction(string actionKey)
prototype void function GconLearnStop(optional int announcePause)
prototype void function GconLearnCheckContextGuard()
prototype void function GconLearnCheckFirstRun()

const
	gconVersion = "2.0.0",
	gconIniFile = "GmailForJAWS.ini",
	gconJobNone = 0,
	gconJobOpenDetails = 1,
	gconJobOpenEditor = 2,
	gconJobConfirmSave = 3,
	gconJobReturnList = 4,
	gconJobSearchFocus = 5,
	gconJobDeleteRow = 6,
	gconJobViewNav = 7,
	; Verified contacts.google.com DOM/XML selectors (live UIA audit Dec 14, 2026)
	gconRowCheckboxes = "//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gconRowContainers = "//*[contains(concat(' ',@class,' '),' zYQnTe ') and .//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')] and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gconSidebarLinks = "//Link[contains(concat(' ',@class,' '),' V0CX1c ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gconSearchCombo = "(//*[(self::ComboBox or self::EditCombo or self::Edit or @role='combobox' or @role='searchbox') and (@aria-label='Search' or @label='Search' or @fsPrompt='Search' or contains(concat(' ',@class,' '),' Ax4B8 ')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconCreateBtn = "(//*[(self::Button or @role='button') and (@aria-label='Create contact' or @fsText='Create contact' or @fsPrompt='Create contact') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconSaveBtn = "(//*[(self::Button or @role='button') and (@aria-label='Save' or @fsText='Save' or @fsPrompt='Save') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconBackBtn = "(//*[(self::Button or @role='button') and (@aria-label='Back' or @fsText='Back' or @fsPrompt='Back') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconEditBtn = "(//*[(self::Button or @role='button') and (@aria-label='Edit' or @aria-label='Edit contact' or @fsText='Edit' or @fsText='Edit contact') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconUndoBtn = "(//*[(self::Button or self::Link or @role='button' or @role='link') and (@fsText='Undo' or @aria-label='Undo' or @fsPrompt='Undo') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconEdFirstName = "(//Edit[@aria-label='First name' or @fsPrompt='First name' or @label='First name'])[1]",
	gconEdLastName = "(//Edit[@aria-label='Last name' or @fsPrompt='Last name' or @label='Last name'])[1]",
	gconEdCompany = "(//Edit[@aria-label='Company' or @fsPrompt='Company' or @label='Company'])[1]",
	gconEdJobTitle = "(//Edit[@aria-label='Job title' or @fsPrompt='Job title' or @label='Job title'])[1]",
	gconEdEmail = "(//Edit[@aria-label='Email' or @fsPrompt='Email' or @label='Email'])[1]",
	gconEdPhone = "(//Edit[@aria-label='Phone' or @fsPrompt='Phone' or @label='Phone'])[1]",
	gconEdAddAddress = "(//*[(self::Button or @role='button') and (@aria-label='Add address' or @fsText='Add address' or @fsPrompt='Add address')])[1]",
	gconEdStreet = "(//Edit[contains(@aria-label,'Street') or contains(@fsPrompt,'Street') or contains(@label,'Street')])[1]",
	gconEdBirthdayMonth = "(//*[(self::ComboBox or self::EditCombo or @role='combobox') and (@aria-label='Month' or @fsPrompt='Month' or @label='Month')])[1]",
	gconEdNotes = "(//Edit[@aria-label='Notes' or @fsPrompt='Notes' or @label='Notes'])[1]",
	gconEdManageLabels = "(//*[(self::Button or @role='button') and (@aria-label='Manage labels' or @fsText='Manage labels' or @fsPrompt='Manage labels')])[1]",
	gconAlertRegion = "(//*[(self::Alert or @role='alert' or @role='status') and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])])[1]"

globals
	int gbGconSuspended,
	int giGconJob,
	int giGconTimer,
	int giGconAttempts,
	int giGconQuietTimer,
	int giGconLiveMuteTimer,
	handle ghGconBrowser,
	handle ghGconDocument,
	handle ghGconQuietWindow,
	handle ghGconLastAutoOffDoc,
	int giGconVpcOffTimer,
	int giGconVpcOffPasses,
	int gbGconInDetailsReader,
	int gbGconNativeTabBypass,
	int gbGconLiveSaveConfirmed,
	int gbGconEditorSnapshotValid,
	int giGconOriginIndex,
	string gsGconOriginFingerprint,
	string gsGconOriginName,
	string gsGconInitFirst,
	string gsGconInitLast,
	string gsGconInitCompany,
	string gsGconInitTitle,
	string gsGconInitEmail,
	string gsGconInitPhone,
	string gsGconInitNotes,
	int gbGconHelpViewerActive,
	int gbGconHelpPrevVpc,
	int giGconLastHeaderField,
	int giGconLastHeaderTime,
	string gsGconLastHeaderVal

script ScriptFileName()
ScriptAndAppNames("Google Contacts standalone " + gconVersion)
EndScript

object function GconDoc()
var object doc = GetFSXMLDomDocUnrestricted()
if !doc doc = GetFSXMLDomDoc() endIf
return doc
EndFunction

string function GconAttr(object ByRef node, string attrName)
if !node return cscNull endIf
var object attr = node.attributes.GetNamedItem(attrName)
if !attr return cscNull endIf
return attr.nodeValue
EndFunction

string function GconCleanText(string raw)
if !raw return cscNull endIf
var string s = StringReplaceSubStrings(raw, "\r", " ")
s = StringReplaceSubStrings(s, "\n", " ")
s = StringReplaceSubStrings(s, "\t", " ")
while StringContains(s, "  ")
	s = StringReplaceSubStrings(s, "  ", " ")
endWhile
return StringTrimLeadingAndTrailingBlanks(s)
EndFunction

string function GconNodeText(object ByRef node)
if !node return cscNull endIf
var string t = GconAttr(node, "aria-label")
if !t t = GconAttr(node, "fsText") endIf
if !t t = GconAttr(node, "fsPrompt") endIf
if !t t = GconAttr(node, "label") endIf
if !t t = GetXMLDomNodeText(node) endIf
return GconCleanText(t)
EndFunction

int function GconInContacts()
if InHJDialog() || UserBufferIsActive() return false endIf
if StringStartsWith(GetWindowClass(GetFocus()), "Chrome_WidgetWin") return false endIf
return IsOnWebPage() && StringLower(GetDomainName()) == "contacts.google.com"
EndFunction

int function GconIsFocusOnMenu()
var int role = GetObjectRole()
if role == ROLE_SYSTEM_MENUPOPUP || role == ROLE_SYSTEM_MENUITEM || role == ROLE_SYSTEM_MENUBAR
	return true
endIf
return StringContains(GetObjectIA2Attribute("xml-roles"), "menu")
EndFunction

int function GconInEditor()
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

int function GconHasModalDialog()
var int i, int depth = GetAncestorCount()
for i = 0 to depth
	var int role = GetObjectRole(i)
	if role == ROLE_SYSTEM_DIALOG || role == ROLE_SYSTEM_ALERT return true endIf
	if role == ROLE_SYSTEM_TABLE || GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region return false endIf
	if StringContains(GetObjectIA2Attribute("xml-roles", i), "dialog") return true endIf
endFor
return false
EndFunction

int function GconIsEditorPage(object ByRef doc)
if !doc return false endIf
if doc.selectSingleNode(gconSaveBtn) && doc.selectSingleNode(gconEdFirstName)
	return true
endIf
return false
EndFunction

int function GconIsDetailsPage(object ByRef doc)
if !doc return false endIf
if GconIsEditorPage(doc) return false endIf
if doc.selectSingleNode(gconBackBtn) && doc.selectSingleNode(gconEditBtn)
	return true
endIf
return false
EndFunction

int function GconCanNavigateList()
if gbGconSuspended || !GconInContacts() || GconIsFocusOnMenu() || GconInEditor() || GconHasModalDialog()
	return false
endIf
if gbGconInDetailsReader || IsVirtualDocumentViewRestricted() return false endIf
return true
EndFunction

void function GconSilentlyToggleVPC(int mode)
if mode && IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
endIf
SetJCFOption(OPT_VIRTUAL_PC_CURSOR, mode)
EndFunction

int function GconShouldKeepVirtualCursor()
if gbGconSuspended || InHJDialog() || UserBufferIsActive() return true endIf
if gbGconInDetailsReader || IsVirtualDocumentViewRestricted() return true endIf
return false
EndFunction

void function GconRunVpcOffGuard()
giGconVpcOffTimer = 0
if !GconInContacts() || GconShouldKeepVirtualCursor()
	giGconVpcOffPasses = 0
	return
endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GconSilentlyToggleVPC(0)
endIf
if giGconVpcOffPasses > 1
	giGconVpcOffPasses = giGconVpcOffPasses - 1
	giGconVpcOffTimer = ScheduleFunction("GconRunVpcOffGuard", 4)
else
	giGconVpcOffPasses = 0
endIf
EndFunction

void function GconScheduleVpcOff()
if giGconVpcOffTimer
	UnScheduleFunction(giGconVpcOffTimer)
	giGconVpcOffTimer = 0
endIf
if !GconInContacts() || GconShouldKeepVirtualCursor() return endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GconSilentlyToggleVPC(0)
endIf
giGconVpcOffPasses = 3
giGconVpcOffTimer = ScheduleFunction("GconRunVpcOffGuard", 3)
EndFunction

void function GconEndQuiet()
giGconQuietTimer = 0
ghGconQuietWindow = Null()
EndFunction

void function GconClearQuiet()
if giGconQuietTimer
	UnScheduleFunction(giGconQuietTimer)
	giGconQuietTimer = 0
endIf
ghGconQuietWindow = Null()
EndFunction

void function GconArmQuiet(optional int ticks)
if giGconQuietTimer UnScheduleFunction(giGconQuietTimer) endIf
var int duration = ticks
if duration <= 0 duration = 12 endIf
ghGconQuietWindow = GetAppMainWindow(GetFocus())
giGconQuietTimer = ScheduleFunction("GconEndQuiet", duration)
EndFunction

void function GconEndLiveMute()
giGconLiveMuteTimer = 0
EndFunction

void function GconArmLiveMute(optional int ticks)
if giGconLiveMuteTimer UnScheduleFunction(giGconLiveMuteTimer) endIf
var int duration = ticks
if duration <= 0 duration = 20 endIf
giGconLiveMuteTimer = ScheduleFunction("GconEndLiveMute", duration)
EndFunction

int function GconQuietActive()
if gbGconSuspended return false endIf
var handle browser = GetAppMainWindow(GetFocus())
if giGconQuietTimer && browser == ghGconQuietWindow return true endIf
return false
EndFunction

void function GconCancelJob()
if giGconTimer
	UnScheduleFunction(giGconTimer)
	giGconTimer = 0
endIf
giGconJob = gconJobNone
giGconAttempts = 0
EndFunction

void function GconStartJob(int job, optional int attempts, optional int delayTicks)
GconCancelJob()
ghGconDocument = GetFocus()
ghGconBrowser = GetAppMainWindow(ghGconDocument)
giGconJob = job
if attempts > 0
	giGconAttempts = attempts
else
	giGconAttempts = 30
endIf
var int delay = delayTicks
if delay <= 0 delay = 1 endIf
giGconTimer = ScheduleFunction("GconRunJob", delay)
EndFunction

int function GconFocusNodeByID(string fsID)
if !fsID return false endIf
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
return PerformActionOnElementWithID(Action_setFocus, decID)
EndFunction

int function GconActivateNodeByID(string fsID)
if !fsID return false endIf
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
if PerformActionOnElementWithID(Action_doDefaultAction, decID) return true endIf
return PerformActionOnElementWithID(Action_leftMouseClick, decID)
EndFunction

; Build a concise, identity-aware summary for a contact row (name + primary email/phone + selection state).
string function GconRowSummary(object ByRef rowNode, int index, int total)
if !rowNode return cscNull endIf
var object cb = rowNode.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
var string name = GconNodeText(cb)
var int isChecked = false
if cb
	if GconAttr(cb, "checked") == "true" || GconAttr(cb, "aria-checked") == "true"
		isChecked = true
	endIf
endIf
var string extra = cscNull
var object texts = rowNode.selectNodes(".//Static[@fsText!=''] | .//Text[@fsText!=''] | .//Link[@fsText!='']")
var object tn
var int added = 0
if texts
	ForEach tn in texts
		var string tv = GconCleanText(GconAttr(tn, "fsText"))
		if tv && tv != name && added < 2 && !StringContainsCaseInsensitive(extra, tv)
			if extra extra = extra + ", " endIf
			extra = extra + tv
			added = added + 1
		endIf
	EndForEach
endIf
var string out = cscNull
if isChecked out = "Selected, " endIf
if name
	out = out + name
else
	out = out + "Unnamed contact"
endIf
if extra out = out + ", " + extra endIf
if index > 0 && total > 0
	out = out + ", " + IntToString(index) + " of " + IntToString(total)
endIf
return out
EndFunction

; Identity fingerprint combines checkbox name + row visible details (distinguishes contacts with identical names).
string function GconRowFingerprint(object ByRef rowNode)
if !rowNode return cscNull endIf
var object cb = rowNode.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
var string base = GconNodeText(cb)
var string allTxt = GconCleanText(GetXMLDomNodeText(rowNode))
return base + "|" + StringLeft(allTxt, 120)
EndFunction

int function GconFocusedRowIndex(object ByRef rows)
if !rows || !rows.length return 0 endIf
var int liveID = GetObjectIA2UniqueID(0)
var int i = 0
var object r
if liveID
	ForEach r in rows
		i = i + 1
		var string rid = GconAttr(r, "fsID")
		if rid && hexToDec(rid) == liveID return i endIf
		var object cb = r.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
		if cb
			var string cbid = GconAttr(cb, "fsID")
			if cbid && hexToDec(cbid) == liveID return i endIf
		endIf
		if r.selectSingleNode(".//*[@fsID='" + DecToHex(liveID) + "']")
			return i
		endIf
	EndForEach
endIf
return 0
EndFunction

int function GconSelectedCount(object ByRef doc)
if !doc return 0 endIf
var object cbs = doc.selectNodes(gconRowCheckboxes)
if !cbs || !cbs.length return 0 endIf
var int count = 0
var object cb
ForEach cb in cbs
	if GconAttr(cb, "checked") == "true" || GconAttr(cb, "aria-checked") == "true"
		count = count + 1
	endIf
EndForEach
return count
EndFunction

int function GconFocusRowByIndex(object ByRef rows, int targetIdx)
if !rows || !rows.length || targetIdx < 1 || targetIdx > rows.length return false endIf
var object row = rows.item(targetIdx - 1)
if !row return false endIf
var object cb = row.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
var string targetID = GconAttr(cb, "fsID")
if !targetID targetID = GconAttr(row, "fsID") endIf
if !targetID return false endIf
GconArmQuiet(8)
if GconFocusNodeByID(targetID)
	giGconOriginIndex = targetIdx
	gsGconOriginFingerprint = GconRowFingerprint(row)
	gsGconOriginName = GconNodeText(cb)
	StopSpeech()
	Say(GconRowSummary(row, targetIdx, rows.length), ot_screen_message)
	return true
endIf
GconClearQuiet()
return false
EndFunction

int function GconMoveList(int delta)
if !GconCanNavigateList() return false endIf
var object doc = GconDoc()
if !doc || GconIsEditorPage(doc) || GconIsDetailsPage(doc) return false endIf
var object rows = doc.selectNodes(gconRowContainers)
if !rows || !rows.length
	Say("No contacts are shown in this list.", ot_screen_message)
	return true
endIf
var int cur = GconFocusedRowIndex(rows)
var int nextIdx = 1
if cur <= 0
	if delta < 0 nextIdx = rows.length else nextIdx = 1 endIf
else
	nextIdx = cur + delta
	if nextIdx < 1 nextIdx = 1 endIf
	if nextIdx > rows.length nextIdx = rows.length endIf
endIf
return GconFocusRowByIndex(rows, nextIdx)
EndFunction

void function AutoStartEvent()
AutoStartEvent()
GconLearnCheckContextGuard()
ghGconLastAutoOffDoc = Null()
GconScheduleVpcOff()
GconLearnCheckFirstRun()
EndFunction

void function AutoFinishEvent()
GconLearnStop(true)
AutoFinishEvent()
EndFunction

void function DocumentLoadedEvent()
if !gbGconSuspended && GconInContacts() && !GconShouldKeepVirtualCursor()
	GconScheduleVpcOff()
	return
endIf
DocumentLoadedEvent()
EndFunction

int function FocusRedirectedOnFocusChangedEventEx (
	handle hwndFocus, int nObject, int nChild,
	handle hwndPrevFocus, int nPrevObject, int nPrevChild,
	int nChangeDepth)
if !gbGconSuspended && GconInContacts()
	if hwndFocus != ghGconLastAutoOffDoc
		ghGconLastAutoOffDoc = hwndFocus
		GconScheduleVpcOff()
	endIf
endIf
if GconQuietActive() return true endIf
return FocusRedirectedOnFocusChangedEventEx (hwndFocus, nObject, nChild, hwndPrevFocus, nPrevObject, nPrevChild, nChangeDepth)
EndFunction

void function SayObjectTypeAndText(optional int nLevel, int includeContainerName, int drawHighLight)
if GconQuietActive() return endIf
SayObjectTypeAndText(nLevel, includeContainerName, drawHighLight)
EndFunction

int function ShouldProcessLiveRegion(string text, string attribs)
if giGconJob == gconJobConfirmSave && text
	if StringContainsCaseInsensitive(text, "saved") || StringContainsCaseInsensitive(text, "created") || StringContainsCaseInsensitive(text, "updated")
		gbGconLiveSaveConfirmed = true
	endIf
endIf
if GconQuietActive() || (giGconLiveMuteTimer && GconInContacts()) return false endIf
return ShouldProcessLiveRegion(text, attribs)
EndFunction

int function SpeakLiveRegionEvent(string text, int suggestedOutputType, int containsSpeechMarkup)
if giGconJob == gconJobConfirmSave && text
	if StringContainsCaseInsensitive(text, "saved") || StringContainsCaseInsensitive(text, "created") || StringContainsCaseInsensitive(text, "updated")
		gbGconLiveSaveConfirmed = true
	endIf
endIf
if GconQuietActive() || (giGconLiveMuteTimer && GconInContacts()) return true endIf
return SpeakLiveRegionEvent(text, suggestedOutputType, containsSpeechMarkup)
EndFunction

int function BrailleAddObjectName(int nSubtypeCode)
if !gbGconSuspended && !IsVirtualPCCursor() && GconInContacts() && nSubtypeCode == wt_checkBox
	var string bName = GconCleanText(GetObjectName(SOURCE_CACHED_DATA))
	if bName
		BrailleAddString(bName, GetCursorCol(), GetCursorRow(), 0)
		return true
	endIf
endIf
return BrailleAddObjectName(nSubtypeCode)
EndFunction

void function GconRunJob()
giGconTimer = 0
if gbGconSuspended || !GconInContacts() || GetAppMainWindow(GetFocus()) != ghGconBrowser
	GconCancelJob()
	GconClearQuiet()
	return
endIf
var object doc = GconDoc()
if giGconJob == gconJobOpenDetails
	if doc && GconIsDetailsPage(doc)
		GconCancelJob()
		GconHandleDetailsOpen(doc)
		return
	endIf
elif giGconJob == gconJobOpenEditor
	if doc && GconIsEditorPage(doc)
		GconCancelJob()
		GconHandleEditorOpen(doc)
		return
	endIf
elif giGconJob == gconJobConfirmSave
	if doc
		var object alert = doc.selectSingleNode(gconAlertRegion)
		var string aTxt = GconNodeText(alert)
		if aTxt && (StringContainsCaseInsensitive(aTxt, "error") || StringContainsCaseInsensitive(aTxt, "invalid") || StringContainsCaseInsensitive(aTxt, "required") || StringContainsCaseInsensitive(aTxt, "failed"))
			GconCancelJob()
			GconClearQuiet()
			StopSpeech()
			Say("Contact not saved: " + aTxt, ot_error)
			return
		endIf
		if gbGconLiveSaveConfirmed || (GconIsDetailsPage(doc) && !GconIsEditorPage(doc))
			GconCancelJob()
			GconHandleSaveConfirm(doc)
			return
		endIf
	endIf
elif giGconJob == gconJobReturnList
	if doc && !GconIsDetailsPage(doc) && !GconIsEditorPage(doc)
		var object rows = doc.selectNodes(gconRowContainers)
		if rows && rows.length
			GconCancelJob()
			var int targetIdx = 0
			if gsGconOriginFingerprint
				var int i = 0
				var object r
				ForEach r in rows
					i = i + 1
					if GconRowFingerprint(r) == gsGconOriginFingerprint
						targetIdx = i
					endIf
				EndForEach
			endIf
			if !targetIdx && giGconOriginIndex >= 1 && giGconOriginIndex <= rows.length
				targetIdx = giGconOriginIndex
			endIf
			if !targetIdx targetIdx = 1 endIf
			GconFocusRowByIndex(rows, targetIdx)
			return
		endIf
	endIf
elif giGconJob == gconJobSearchFocus
	if doc
		var object sb = doc.selectSingleNode(gconSearchCombo)
		if sb
			GconCancelJob()
			GconHandleSearchSubmit(doc)
			return
		endIf
	endIf
endIf
giGconAttempts = giGconAttempts - 1
if giGconAttempts > 0
	giGconTimer = ScheduleFunction("GconRunJob", 2)
else
	var int timedOutJob = giGconJob
	GconCancelJob()
	GconClearQuiet()
	if timedOutJob == gconJobConfirmSave
		StopSpeech()
		Say("Google Contacts did not confirm saving the contact.", ot_error)
	endIf
endIf
EndFunction

Script SayPriorLine ()
if GconLearnIsActive()
	GconLearnHandleAction("up")
	return
endIf
if GconMoveList(-1) return endIf
PerformScript SayPriorLine()
EndScript

Script SayNextLine ()
if GconLearnIsActive()
	GconLearnHandleAction("down")
	return
endIf
if GconMoveList(1) return endIf
PerformScript SayNextLine()
EndScript

Script JAWSHome ()
if GconLearnIsActive()
	GconLearnHandleAction("home")
	return
endIf
if GconCanNavigateList()
	var object doc = GconDoc()
	if doc && !GconIsEditorPage(doc) && !GconIsDetailsPage(doc)
		var object rows = doc.selectNodes(gconRowContainers)
		if rows && rows.length
			GconFocusRowByIndex(rows, 1)
			return
		endIf
	endIf
endIf
PerformScript JAWSHome()
EndScript

Script JAWSEnd ()
if GconLearnIsActive()
	GconLearnHandleAction("end")
	return
endIf
if GconCanNavigateList()
	var object doc = GconDoc()
	if doc && !GconIsEditorPage(doc) && !GconIsDetailsPage(doc)
		var object rows = doc.selectNodes(gconRowContainers)
		if rows && rows.length
			GconFocusRowByIndex(rows, rows.length)
			return
		endIf
	endIf
endIf
PerformScript JAWSEnd()
EndScript

Script JAWSPageUp ()
if GconLearnIsActive()
	GconLearnHandleAction("page_up")
	return
endIf
if GconMoveList(-10) return endIf
PerformScript JAWSPageUp()
EndScript

Script JAWSPageDown ()
if GconLearnIsActive()
	GconLearnHandleAction("page_down")
	return
endIf
if GconMoveList(10) return endIf
PerformScript JAWSPageDown()
EndScript
