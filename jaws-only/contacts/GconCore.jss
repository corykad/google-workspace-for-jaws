; Google Contacts for JAWS 1.4.11-dev.7 - Core navigation, contact identity, selection, and speech hygiene.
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
prototype int function GetTabID()

prototype void function GconHandleDetailsOpen(object ByRef doc)
prototype void function GconClearCardCache()
prototype void function GconHandleEditorOpen(object ByRef doc)
prototype void function GconHandleSaveConfirm(object ByRef doc)
prototype int function GconSavedDetailsReady(object ByRef doc)
prototype void function GconHandleSearchSubmit(object ByRef doc)
prototype void function GconCaptureEditorSnapshot(object ByRef doc)
prototype int function GconJumpEditorField(int fieldNum)
prototype int function GconReadDetailField(int fieldNum)
prototype string function GconGetDetailsHeading(object ByRef doc)
prototype void function GconReopenDetailsCardFromMemory()
prototype int function GconInDetailsVirtualReader()
prototype int function GconCurrentTabIdentity()
prototype int function GconReaderOwnsCurrentDocument()
prototype void function GconDropStaleReaderContext()
prototype void function GconInvalidateListCache()
prototype int function GconLearnIsActive()
prototype int function GconLearnSpeakHintIfActive()
prototype void function GconLearnHandleAction(string actionKey)
prototype void function GconLearnStop(optional int announcePause)
prototype void function GconLearnCheckContextGuard()
prototype void function GconLearnCheckFirstRun()

const
	gconVersion = "1.4.11-dev.7",
	gconIniFile = "GmailForJAWS.ini",
	gconJobNone = 0,
	gconJobOpenDetails = 1,
	gconJobOpenEditor = 2,
	gconJobConfirmSave = 3,
	gconJobReturnList = 4,
	gconJobSearchFocus = 5,
	gconJobDeleteRow = 6,
	gconJobViewNav = 7,
	gconJobCreateMenu = 8,
	gconJobConfirmDelete = 9,
	gconJobExportMenu = 10,
	gconJobConfirmDiscard = 11,
	; Verified contacts.google.com DOM/XML selectors (live UIA audit Dec 14, 2026)
	gconRowCheckboxes = "//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gconRowContainers = "//*[contains(concat(' ',@class,' '),' zYQnTe ') and .//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')] and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gconRowOpenBtn = ".//*[(self::Button or @role='button') and (contains(concat(' ',@class,' '),' dgqZp ') or contains(concat(' ',@class,' '),' d5NbRd-EScbFb-JIbuQc '))]",
	gconSidebarLinks = "//Link[contains(concat(' ',@class,' '),' V0CX1c ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gconSearchCombo = "(//*[(self::ComboBox or self::EditCombo or self::Edit or @role='combobox' or @role='searchbox') and (@aria-label='Search' or @label='Search' or @fsPrompt='Search' or contains(concat(' ',@class,' '),' Ax4B8 ')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconClearSearchBtn = "(//*[(self::Button or @role='button') and (@aria-label='Clear search' or @fsText='Clear search' or @fsPrompt='Clear search') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconCreateBtn = "(//*[(contains(concat(' ',@class,' '),' gNYdCf ') or @aria-label='Create contact' or @fsText='Create contact' or @fsPrompt='Create contact') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconCreateOneItem = "(//*[(contains(@aria-label,'Create a contact') or contains(@fsText,'Create a contact') or contains(@fsPrompt,'Create a contact')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconSaveBtn = "(//*[(self::Button or @role='button') and (@aria-label='Save' or @fsText='Save' or @fsPrompt='Save') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconBackBtn = "(//*[(self::Button or @role='button') and (@aria-label='Back' or @fsText='Back' or @fsPrompt='Back') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconEditBtn = "(//*[(self::Button or @role='button') and (@aria-label='Edit' or @aria-label='Edit contact' or @fsText='Edit' or @fsText='Edit contact') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconUndoBtn = "(//*[(self::Button or self::Link or @role='button' or @role='link') and (@fsText='Undo' or @aria-label='Undo' or @fsPrompt='Undo') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconDetailsNameHeading = "(//*[contains(concat(' ',@class,' '),' qhML4e ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconDetailsEmployment = "(//*[contains(concat(' ',@class,' '),' pgIK8e ') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconDetailsCard = "(//*[contains(concat(' ',@class,' '),' j3urvf ') and .//*[contains(concat(' ',@class,' '),' xDRIr ') and (contains(@fsText,'Contact details') or contains(@aria-label,'Contact details') or contains(@fsPrompt,'Contact details'))] and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]",
	gconEdFirstName = "(//Edit[@aria-label='First name' or @fsPrompt='First name' or @label='First name'])[1]",
	gconEdLastName = "(//Edit[@aria-label='Last name' or @fsPrompt='Last name' or @label='Last name'])[1]",
	gconEdCompany = "(//Edit[@aria-label='Company' or @fsPrompt='Company' or @label='Company'])[1]",
	gconEdJobTitle = "(//Edit[@aria-label='Job title' or @fsPrompt='Job title' or @label='Job title'])[1]",
	gconEdEmail = "(//Edit[@aria-label='Email' or @fsPrompt='Email' or @label='Email'])[1]",
	gconEdPhone = "(//Edit[@aria-label='Phone' or @fsPrompt='Phone' or @label='Phone'])[1]",
	gconEdAddAddress = "(//*[(self::Button or @role='button') and (@aria-label='Add address' or @fsText='Add address' or @fsPrompt='Add address')])[1]",
	gconEdStreet = "(//Edit[contains(@aria-label,'Street') or contains(@fsPrompt,'Street') or contains(@label,'Street')])[1]",
	gconEdBirthdayMonth = "(//*[(self::ComboBox or self::EditCombo or @role='combobox') and (@aria-label='Month' or @fsPrompt='Month' or @label='Month' or contains(concat(' ',@class,' '),' rHGeGc-TkwUic '))])[1]",
	gconEdBirthdayDay = "(//Edit[contains(@aria-label,'day') or contains(@fsPrompt,'day') or contains(@label,'day') or contains(@aria-label,'Day') or contains(@fsPrompt,'Day')])[1]",
	gconEdBirthdayYear = "(//Edit[contains(@aria-label,'year') or contains(@fsPrompt,'year') or contains(@label,'year') or contains(@aria-label,'Year') or contains(@fsPrompt,'Year')])[1]",
	gconEdWebsite = "(//Edit[contains(@aria-label,'Website') or contains(@fsPrompt,'Website') or contains(@label,'Website')])[1]",
	gconEdNotes = "(//*[(self::Edit or self::MultilineEdit or @role='textbox') and (@aria-label='Notes' or @fsPrompt='Notes' or @label='Notes')])[1]",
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
	handle ghGconReaderBrowser,
	int giGconReaderTabID,
	int giGconTabEventCount,
	int giGconObservedTab,
	handle ghGconObservedBrowser,
	int giGconReaderOriginIndex,
	string gsGconReaderOriginFingerprint,
	string gsGconReaderOriginName,
	string gsGconReaderOriginPath,
	int gbGconReturningFromReader,
	int gbGconNativeTabBypass,
	int gbGconLiveSaveConfirmed,
	int gbGconAwaitSavedDetails,
	int gbGconLiveDeleteConfirmed,
	int gbGconEditorSnapshotValid,
	int giGconOriginIndex,
	string gsGconOriginFingerprint,
	string gsGconOriginName,
	string gsGconOriginPath,
	string gsGconActivePersonPath,
	string gsGconPendingSaveName,
	string gsGconPendingSaveEmail,
	string gsGconPendingSaveCompany,
	string gsGconPendingDeleteName,
	string gsGconInitFirst,
	string gsGconInitLast,
	string gsGconInitCompany,
	string gsGconInitTitle,
	string gsGconInitEmail,
	string gsGconInitPhone,
	string gsGconInitStreet,
	string gsGconInitBdayMonth,
	string gsGconInitBdayDay,
	string gsGconInitBdayYear,
	string gsGconInitWebsite,
	string gsGconInitNotes,
	int gbGconHelpViewerActive,
	stringArray gaGconHelpHeadings,
	int giGconHelpHeadingCount,
	int gbGconHelpPrevVpc,
	int gbGconRestoreDetailsAfterHelp,
	int giGconDetailsHelpRow,
	int giGconHelpRestoreTimer,
	int giGconPendingHelpTimer,
	int gbGconHelpModalReturning,
	string gsGconPendingHelpTitle,
	string gsGconPendingHelpBody,
	string gsGconCardName,
	string gsGconCardEmployment,
	string gsGconCardEmails,
	string gsGconCardEmailsPipe,
	string gsGconCardPhones,
	string gsGconCardPhonesPipe,
	string gsGconCardAddress,
	string gsGconCardBirthday,
	string gsGconCardNotes,
	string gsGconCardLabels,
	string gsGconCardWebsite,
	string gsGconCardAccount,
	string gsGconCardBodyText,
	int giGconLastHeaderField,
	int giGconLastHeaderTime,
	string gsGconLastHeaderVal,
	int giGconCacheCount,
	stringArray gsGconCacheFocusIDs,
	stringArray gsGconCacheSummaries,
	stringArray gsGconCacheFingerprints,
	stringArray gsGconCacheNames,
	handle ghGconCacheDoc,
	string gsGconCachePath,
	int giGconCacheStamp,
	int giGconFrMode,
	int giGconBugDlgTimer,
	string gsGconBugSnapState,
	stringArray gaGconFrRing,
	int giGconFrHead,
	int giGconFrPending,
	string gsGconFrAct,
	string gsGconFrExp,
	int giGconFrStart,
	stringArray gaGconFrTrail,
	intArray gaGconFrTrailAt,
	int giGconFrTrailHead,
	int giGconFrTrailCount

void function GconFrBread(string cmd)
if !giGconFrTrailHead
	gaGconFrTrail = new stringArray[6]
	gaGconFrTrailAt = new intArray[6]
endIf
giGconFrTrailHead = giGconFrTrailHead + 1
if giGconFrTrailHead > 5 giGconFrTrailHead = 1 endIf
gaGconFrTrail[giGconFrTrailHead] = cmd
gaGconFrTrailAt[giGconFrTrailHead] = GetTickCount()
if giGconFrTrailCount < 5 giGconFrTrailCount = giGconFrTrailCount + 1 endIf
EndFunction

string function GconFrTrailText()
if giGconFrTrailCount <= 0 return "none" endIf
var int nowTick = GetTickCount()
var string out = cscNull
var int i = 0
while i < giGconFrTrailCount
	var int slot = giGconFrTrailHead - i
	while slot <= 0 slot = slot + 5 endWhile
	var int age = nowTick - gaGconFrTrailAt[slot]
	if age < 0 age = 0 endIf
	var string ageStr = IntToString(age) + "ms"
	if age >= 10000
		ageStr = IntToString(age / 1000) + "s"
	endIf
	if out out = out + ">" endIf
	out = out + gaGconFrTrail[slot] + "(-" + ageStr + ")"
	i = i + 1
endWhile
return out
EndFunction

script ScriptFileName()
ScriptAndAppNames("Google Contacts standalone " + gconVersion)
EndScript

int function GconFrActive()
if giGconFrMode == 0
	if IniReadInteger("Diagnostics", "FlightRecorder", 0, gconIniFile) != 0
		giGconFrMode = 1
	else
		giGconFrMode = 2
	endIf
endIf
return giGconFrMode == 1
EndFunction

string function GconFrSafeRoute()
var string p = StringLower(GetDocumentPath())
if StringContains(p, "/person/") return "/person" endIf
if StringContains(p, "/new") return "/new" endIf
if StringContains(p, "/search/") return "/search" endIf
if StringContains(p, "/merge") return "/merge" endIf
if StringContains(p, "/trash") return "/trash" endIf
if StringContains(p, "/label/") return "/label" endIf
return "/list"
EndFunction

string function GconFrState()
return "cls=" + GetWindowClass(GetFocus()) +
	" dom=" + GetDomainName() +
	" route=" + GconFrSafeRoute() +
	" sub=" + IntToString(GetObjectSubtypeCode()) +
	" vpc=" + IntToString(IsVirtualPCCursor()) +
	" forms=" + IntToString(IsFormsModeActive()) +
	" vpcOpt=" + IntToString(GetJCFOption(OPT_VIRTUAL_PC_CURSOR)) +
	" restr=" + IntToString(IsVirtualDocumentViewRestricted()) +
	" rdr=" + IntToString(gbGconInDetailsReader) +
	" job=" + IntToString(giGconJob) +
	" att=" + IntToString(giGconAttempts) +
	" tab=" + IntToString(GconCurrentTabIdentity()) +
	" trail=" + GconFrTrailText()
EndFunction

void function GconFrFlush(string reason)
if giGconFrPending <= 0 && !reason return endIf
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
if giGconFrPending > 0
	var int count = giGconFrPending
	if count > 20 count = 20 endIf
	var int startSlot = giGconFrHead - count + 1
	while startSlot <= 0 startSlot = startSlot + 20 endWhile
	var int idx = 0
	while idx < count
		var int slot = startSlot + idx
		while slot > 20 slot = slot - 20 endWhile
		if gaGconFrRing[slot]
			ts.WriteLine(gaGconFrRing[slot])
		endIf
		idx = idx + 1
	endWhile
	giGconFrPending = 0
endIf
if reason
	ts.WriteLine("[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [CONTACTS] [" + reason + "] " + GconFrState())
endIf
ts.Close()
EndFunction

void function GconFrPush(string tag, string action, string expected, string actual, int elapsedMs, int forceFlush, optional string frozenState)
if !GconFrActive() && !forceFlush return endIf
if !giGconFrHead
	gaGconFrRing = new stringArray[21]
endIf
giGconFrHead = giGconFrHead + 1
if giGconFrHead > 20 giGconFrHead = 1 endIf
var string stateStr = frozenState
if !stateStr stateStr = GconFrState() endIf
gaGconFrRing[giGconFrHead] = "[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [CONTACTS] [" + tag + "] action=" + action +
	" | EXPECTED=" + expected + " | ACTUAL=" + actual + " | elapsed=" + IntToString(elapsedMs) + "ms | " + stateStr
giGconFrPending = giGconFrPending + 1
if forceFlush || giGconFrPending >= 20
	GconFrFlush(cscNull)
endIf
EndFunction

void function GconFrExpect(string action, string expected)
GconFrBread(action)
if !GconFrActive() return endIf
gsGconFrAct = action
gsGconFrExp = expected
giGconFrStart = GetTickCount()
EndFunction

void function GconFrActual(string action, string actual, int isError)
if !GconFrActive() return endIf
var int elapsed = 0
var string exp = "normal"
if gsGconFrAct == action && giGconFrStart > 0
	elapsed = GetTickCount() - giGconFrStart
	if elapsed < 0 elapsed = 0 endIf
	exp = gsGconFrExp
	gsGconFrAct = cscNull
endIf
var string tag = "OK"
var int flushNow = isError
if isError
	tag = "MISMATCH"
elif elapsed >= 800
	tag = "STALL"
	flushNow = true
endIf
GconFrPush(tag, action, exp, actual, elapsed, flushNow)
EndFunction

void function GconOpenBugSnapshotDialog()
giGconBugDlgTimer = 0
if InHJDialog() || UserBufferIsActive() return endIf
var string snapState = gsGconBugSnapState
if StringIsBlank(snapState) snapState = GconFrState() endIf
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gconIniFile) != 0)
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
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gconIniFile, true)
		giGconFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gconIniFile, true)
		giGconFrMode = 1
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
	if !InputBox("Briefly describe what you pressed and what happened (no private contact text is collected):", "Send Bug Report Note", customNote)
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
	customNote = StringTrimLeadingAndTrailingBlanks(customNote)
	if !StringIsBlank(customNote)
		note = StringReplaceSubStrings(customNote, "|", "/")
	endIf
endIf
GconFrPush("USER_BUG_SNAPSHOT", "ManualMark", "working-state", note, 0, true, snapState)
if pick == 7
	Say("Local bug snapshot saved.", ot_screen_message)
	return
endIf
GfjSendBugReportWithNote("Contacts", gconVersion, "contacts", "fr=" + IntToString(GconFrActive()), snapState, note)
EndFunction

Script GconMarkBugSnapshot ()
if giGconBugDlgTimer || IsSameScript()
	if giGconBugDlgTimer
		UnScheduleFunction(giGconBugDlgTimer)
		giGconBugDlgTimer = 0
	endIf
	var int curOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gconIniFile) != 0)
	if curOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gconIniFile, true)
		giGconFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gconIniFile, true)
		giGconFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
	return
endIf
gsGconBugSnapState = GconFrState()
giGconBugDlgTimer = ScheduleFunction("GconOpenBugSnapshotDialog", 4)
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
var string s = StringReplaceSubStrings(raw, MakeCharacterFromValue(160), " ")
s = StringReplaceSubStrings(s, MakeCharacterFromValue(8239), " ")
s = StringReplaceSubStrings(s, MakeCharacterFromValue(8226), ",")
s = StringReplaceSubStrings(s, MakeCharacterFromValue(13), " ")
s = StringReplaceSubStrings(s, MakeCharacterFromValue(10), " ")
s = StringReplaceSubStrings(s, MakeCharacterFromValue(9), " ")
var int pass = 0
while pass < 4 && StringContains(s, "  ")
	s = StringReplaceSubStrings(s, "  ", " ")
	pass = pass + 1
endWhile
s = StringReplaceSubStrings(s, " ,", ",")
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

int function GconInDetailsVirtualReader()
if !gbGconInDetailsReader || !UserBufferIsActive() || UserBufferIsActiveResultsViewer()
	return false
endIf
if GconReaderOwnsCurrentDocument() return true endIf
GconDropStaleReaderContext()
return false
EndFunction

int function GconInContacts()
if InHJDialog() return false endIf
if UserBufferIsActive()
	return GconInDetailsVirtualReader()
endIf
if GetWindowClass(GetFocus()) != "Chrome_RenderWidgetHostHWND" return false endIf
if StringLower(GetDomainName()) == "contacts.google.com" return true endIf
var string path = StringLower(GetDocumentPath())
if StringContains(path, "contacts.google.com") return true endIf
if !IsOnWebPage() return false endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
if StringContainsCaseInsensitive(title, "Google Contacts") return true endIf
return false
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
	if role == ROLE_SYSTEM_DIALOG || role == ROLE_SYSTEM_ALERT
		var string dName = StringLower(GetObjectName(SOURCE_CACHED_DATA, i))
		if !StringContains(dName, "navigational drawer")
			return true
		endIf
	endIf
	if role == ROLE_SYSTEM_TABLE || GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region return false endIf
	if StringContains(GetObjectIA2Attribute("xml-roles", i), "dialog")
		var string xName = StringLower(GetObjectName(SOURCE_CACHED_DATA, i))
		if !StringContains(xName, "navigational drawer")
			return true
		endIf
	endIf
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
if doc.selectSingleNode(gconBackBtn) && (doc.selectSingleNode(gconEditBtn) || doc.selectSingleNode(gconDetailsNameHeading) || doc.selectSingleNode(gconDetailsCard))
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
if gbGconInDetailsReader || gbGconHelpViewerActive || gbGconRestoreDetailsAfterHelp || giGconPendingHelpTimer || giGconHelpRestoreTimer || IsVirtualDocumentViewRestricted() return true endIf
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
GconFrBread("Job:" + IntToString(job))
GconCancelJob()
GconInvalidateListCache()
if job != gconJobOpenDetails gbGconAwaitSavedDetails = false endIf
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
if !name
	var object ob = rowNode.selectSingleNode(gconRowOpenBtn)
	name = GconNodeText(ob)
endIf
var int isChecked = false
if cb
	if GconAttr(cb, "checked") == "true" || GconAttr(cb, "aria-checked") == "true"
		isChecked = true
	endIf
endIf
var string extra = cscNull
var int added = 0
var object wBtns = rowNode.selectNodes(".//*[contains(concat(' ',@class,' '),' W7Nbnf ')]")
var object wb
if wBtns
	ForEach wb in wBtns
		var string wv = GconNodeText(wb)
		if StringStartsWith(wv, "Email: ") wv = StringChopLeft(wv, 7) endIf
		if StringStartsWith(wv, "Phone: ") wv = StringChopLeft(wv, 7) endIf
		wv = GconCleanText(wv)
		if wv && wv != name && added < 2 && !StringContainsCaseInsensitive(extra, wv)
			if extra extra = extra + ", " endIf
			extra = extra + wv
			added = added + 1
		endIf
	EndForEach
endIf
if added < 2
	var object texts = rowNode.selectNodes(".//Static[@fsText!=''] | .//Text[@fsText!=''] | .//Link[@fsText!='']")
	var object tn
	if texts
		ForEach tn in texts
			var string tv = GconCleanText(GconAttr(tn, "fsText"))
			if StringStartsWith(tv, "Email: ") tv = GconCleanText(StringChopLeft(tv, 7)) endIf
			if StringStartsWith(tv, "Phone: ") tv = GconCleanText(StringChopLeft(tv, 7)) endIf
			if tv && tv != name && tv != "Copy email" && tv != "Edit contact" && tv != "Add to favorites" && tv != "More actions" && added < 2 && !StringContainsCaseInsensitive(extra, tv)
				if extra extra = extra + ", " endIf
				extra = extra + tv
				added = added + 1
			endIf
		EndForEach
	endIf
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

; Identity fingerprint combines checkbox name + all visible row details & emails/phones (memory-only, never persisted).
string function GconRowFingerprint(object ByRef rowNode)
if !rowNode return cscNull endIf
var object cb = rowNode.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
var string base = GconNodeText(cb)
var string extra = cscNull
var object wBtns = rowNode.selectNodes(".//*[contains(concat(' ',@class,' '),' W7Nbnf ')]")
var object wb
if wBtns
	ForEach wb in wBtns
		var string wv = GconNodeText(wb)
		if wv extra = extra + ";" + wv endIf
	EndForEach
endIf
var string dataId = GconAttr(rowNode, "data-id")
if !dataId
	var object openBtn = rowNode.selectSingleNode(gconRowOpenBtn)
	if openBtn dataId = GconAttr(openBtn, "data-id") endIf
endIf
var string allTxt = GconCleanText(GetXMLDomNodeText(rowNode))
return base + "|" + dataId + "|" + extra + "|" + allTxt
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
		var object ob = r.selectSingleNode(gconRowOpenBtn)
		if ob
			var string obid = GconAttr(ob, "fsID")
			if obid && hexToDec(obid) == liveID return i endIf
		endIf
		var object anyKids = r.selectNodes(".//*[@fsID]")
		var object kid
		if anyKids
			ForEach kid in anyKids
				var string kidId = GconAttr(kid, "fsID")
				if kidId && hexToDec(kidId) == liveID return i endIf
			EndForEach
		endIf
	EndForEach
endIf
; Fallback when Chrome keeps DOM focus on RootWebArea after focusing a virtual-scrolled row checkbox:
; recover the exact last-announced contact row by fingerprint on the same Contacts route.
if GetObjectSubtypeCode() == wt_document && gsGconOriginFingerprint && gsGconOriginPath == GetDocumentPath()
	var int bestIdx = 0
	var int bestDist = 999999
	i = 0
	ForEach r in rows
		i = i + 1
		if GconRowFingerprint(r) == gsGconOriginFingerprint
			var int dist = i - giGconOriginIndex
			if dist < 0 dist = giGconOriginIndex - i endIf
			if dist < bestDist
				bestDist = dist
				bestIdx = i
			endIf
		endIf
	EndForEach
	if bestIdx > 0 return bestIdx endIf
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

int function GconFocusRowByIndex(object ByRef rows, int targetIdx, optional int quietTicks)
if !rows || !rows.length || targetIdx < 1 || targetIdx > rows.length return false endIf
var object row = rows.item(targetIdx - 1)
if !row return false endIf
var object cb = row.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
var object ob = row.selectSingleNode(gconRowOpenBtn)
var string targetID = GconAttr(cb, "fsID")
if !targetID targetID = GconAttr(ob, "fsID") endIf
if !targetID targetID = GconAttr(row, "fsID") endIf
if !targetID return false endIf
var int qTicks = quietTicks
if qTicks <= 0 qTicks = 8 endIf
GconArmQuiet(qTicks)
if GconFocusNodeByID(targetID)
	; On virtual-scrolled rows Chrome can ignore Action_setFocus on a hover checkbox and leave focus on RootWebArea.
	if GetObjectSubtypeCode() == wt_document && ob
		var string obID = GconAttr(ob, "fsID")
		if obID && obID != targetID
			GconFocusNodeByID(obID)
		endIf
	endIf
	giGconOriginIndex = targetIdx
	gsGconOriginFingerprint = GconRowFingerprint(row)
	gsGconOriginPath = GetDocumentPath()
	gsGconOriginName = GconNodeText(cb)
	if !gsGconOriginName && ob gsGconOriginName = GconNodeText(ob) endIf
	StopSpeech()
	Say(GconRowSummary(row, targetIdx, rows.length), ot_screen_message)
	return true
endIf
GconClearQuiet()
return false
EndFunction

void function GconInvalidateListCache()
giGconCacheCount = 0
ghGconCacheDoc = Null()
gsGconCachePath = cscNull
giGconCacheStamp = 0
EndFunction

void function GconPopulateListCache(object ByRef rows, handle docHwnd, string curPath)
if !rows || rows.length < 2 || rows.length > 250
	GconInvalidateListCache()
	return
endIf
var int total = rows.length
gsGconCacheFocusIDs = new stringArray[total]
gsGconCacheSummaries = new stringArray[total]
gsGconCacheFingerprints = new stringArray[total]
gsGconCacheNames = new stringArray[total]
var int i
for i = 1 to total
	var object r = rows.item(i - 1)
	var object cb = r.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
	var string fid = GconAttr(cb, "fsID")
	if !fid fid = GconAttr(r, "fsID") endIf
	gsGconCacheFocusIDs[i] = fid
	gsGconCacheSummaries[i] = GconRowSummary(r, i, total)
	gsGconCacheFingerprints[i] = GconRowFingerprint(r)
	gsGconCacheNames[i] = GconNodeText(cb)
endFor
giGconCacheCount = total
ghGconCacheDoc = docHwnd
gsGconCachePath = curPath
giGconCacheStamp = GetTickCount()
EndFunction

int function GconTryCachedMoveList(int delta)
if giGconCacheCount < 3 || GetFocus() != ghGconCacheDoc || GetDocumentPath() != gsGconCachePath
	return false
endIf
var int age = GetTickCount() - giGconCacheStamp
if age < 0 || age > 5000 return false endIf
var int liveID = GetObjectIA2UniqueID(0)
if !liveID return false endIf
var int cur = 0, int i
for i = 1 to giGconCacheCount
	if gsGconCacheFocusIDs[i] && hexToDec(gsGconCacheFocusIDs[i]) == liveID
		cur = i
		i = giGconCacheCount + 1
	endIf
endFor
if cur < 1 return false endIf
var int target = cur + delta
; Fall back to live DOM at the top/bottom boundaries so Google Contacts virtual scrolling discovers newly mounted rows.
if target < 2 || target > giGconCacheCount - 1 return false endIf
var string targetID = gsGconCacheFocusIDs[target]
if !targetID return false endIf
GconArmQuiet(8)
if GconFocusNodeByID(targetID)
	giGconOriginIndex = target
	gsGconOriginFingerprint = gsGconCacheFingerprints[target]
	gsGconOriginPath = gsGconCachePath
	gsGconOriginName = gsGconCacheNames[target]
	StopSpeech()
	Say(gsGconCacheSummaries[target], ot_screen_message)
	return true
endIf
GconClearQuiet()
GconInvalidateListCache()
return false
EndFunction

int function GconMoveList(int delta)
if !GconCanNavigateList() return false endIf
if (delta == 1 || delta == -1) && GconTryCachedMoveList(delta)
	return true
endIf
var object doc = GconDoc()
if !doc || GconIsEditorPage(doc) || GconIsDetailsPage(doc) return false endIf
var object rows = doc.selectNodes(gconRowContainers)
if !rows || !rows.length
	GconInvalidateListCache()
	Say("No contacts are shown in this list.", ot_screen_message)
	return true
endIf
GconPopulateListCache(rows, GetFocus(), GetDocumentPath())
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

; A cached reader may only be used in the exact tab, browser and person route
; from which it was built. Unknown identity is not a match.
int function GconCurrentTabIdentity()
var int tabID = GetTabID()
if tabID return tabID endIf
; The domain profile can receive a tab event even when GetTabID returns zero.
if ghGconObservedBrowser && ghGconObservedBrowser == GetAppMainWindow(GetFocus()) && giGconObservedTab
	return giGconObservedTab
endIf
; When Google Contacts is already the active tab on Chrome launch or JAWS restart,
; BrowserTabChangedEvent has not fired yet and GetTabID() returns 0. Use the live
; render-widget HWND (GetFocus()) so Contact Details reader ownership succeeds.
var handle focusHwnd = GetFocus()
if focusHwnd return focusHwnd endIf
return 0
EndFunction

int function GconReaderOwnsCurrentDocument()
if !giGconReaderTabID || !ghGconReaderBrowser || !gsGconActivePersonPath return false endIf
if GconCurrentTabIdentity() != giGconReaderTabID || GetAppMainWindow(GetFocus()) != ghGconReaderBrowser return false endIf
var int onContacts = (StringLower(GetDomainName()) == "contacts.google.com" || StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), "Google Contacts"))
return onContacts && GetDocumentPath() == gsGconActivePersonPath
EndFunction

void function GconInvalidateReader()
if giGconHelpRestoreTimer
	UnScheduleFunction(giGconHelpRestoreTimer)
	giGconHelpRestoreTimer = 0
endIf
if giGconPendingHelpTimer
	UnScheduleFunction(giGconPendingHelpTimer)
	giGconPendingHelpTimer = 0
endIf
gsGconPendingHelpTitle = cscNull
gsGconPendingHelpBody = cscNull
gbGconHelpModalReturning = false
var int closeOwnedBuffer = gbGconInDetailsReader
gbGconInDetailsReader = false
gbGconRestoreDetailsAfterHelp = false
giGconDetailsHelpRow = 0
GconClearCardCache()
giGconReaderOriginIndex = 0
gsGconReaderOriginFingerprint = cscNull
gsGconReaderOriginName = cscNull
gsGconReaderOriginPath = cscNull
if closeOwnedBuffer && UserBufferIsActive() && !UserBufferIsActiveResultsViewer()
	UserBufferDeactivate()
endIf
EndFunction

void function GconRestoreReaderAfterHelp()
giGconHelpRestoreTimer = 0
gbGconHelpModalReturning = false
if !gbGconRestoreDetailsAfterHelp return endIf
gbGconRestoreDetailsAfterHelp = false
if !gbGconSuspended && !UserBufferIsActive() && GconReaderOwnsCurrentDocument()
	GconReopenDetailsCardFromMemory()
else
	GconInvalidateReader()
endIf
EndFunction

void function GconDropStaleReaderContext()
if InHJDialog() return endIf
if gbGconHelpViewerActive && !UserBufferIsActive() && !UserBufferIsActiveResultsViewer()
	gbGconHelpViewerActive = false
	if gbGconRestoreDetailsAfterHelp && !giGconHelpRestoreTimer
		; The browser needs to finish reactivating its virtual document first.
		giGconHelpRestoreTimer = ScheduleFunction("GconRestoreReaderAfterHelp", 3)
	endIf
endIf
if gbGconInDetailsReader && !GconReaderOwnsCurrentDocument()
	GconInvalidateReader()
	GconScheduleVpcOff()
endIf
EndFunction

void function BrowserTabChangedEvent(int tabID, handle hWnd)
giGconTabEventCount = giGconTabEventCount + 1
giGconObservedTab = tabID
ghGconObservedBrowser = GetAppMainWindow(hWnd)
if GconLearnIsActive() GconLearnStop(true) endIf
if (gbGconInDetailsReader || gbGconRestoreDetailsAfterHelp) && (!tabID || tabID != giGconReaderTabID || ghGconObservedBrowser != ghGconReaderBrowser)
	if (gbGconHelpModalReturning || (gsGconActivePersonPath && GetDocumentPath() == gsGconActivePersonPath)) &&
		tabID && ghGconObservedBrowser == ghGconReaderBrowser
		giGconReaderTabID = tabID
	else
		GconInvalidateReader()
		GconCancelJob()
		GconScheduleVpcOff()
	endIf
endIf
BrowserTabChangedEvent(tabID, hWnd)
EndFunction

void function AutoStartEvent()
AutoStartEvent()
GconDropStaleReaderContext()
GconLearnCheckContextGuard()
ghGconLastAutoOffDoc = Null()
GconScheduleVpcOff()
GconLearnCheckFirstRun()
EndFunction

void function AutoFinishEvent()
if giGconVpcOffTimer
	UnScheduleFunction(giGconVpcOffTimer)
	giGconVpcOffTimer = 0
	giGconVpcOffPasses = 0
endIf
if giGconFrPending > 0
	GconFrFlush(cscNull)
endIf
if !InHJDialog()
	GconLearnStop(true)
	GconCancelJob()
	if gbGconInDetailsReader
		GconInvalidateReader()
	endIf
endIf
AutoFinishEvent()
EndFunction

void function DocumentLoadedEvent()
GconDropStaleReaderContext()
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
GconDropStaleReaderContext()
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
if giGconJob == gconJobConfirmDelete && text
	if StringContainsCaseInsensitive(text, "deleted") || StringContainsCaseInsensitive(text, "moved to trash") || StringContainsCaseInsensitive(text, "trash")
		gbGconLiveDeleteConfirmed = true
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
if giGconJob == gconJobConfirmDelete && text
	if StringContainsCaseInsensitive(text, "deleted") || StringContainsCaseInsensitive(text, "moved to trash") || StringContainsCaseInsensitive(text, "trash")
		gbGconLiveDeleteConfirmed = true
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
if !giGconJob return endIf
var int tickStart = GetTickCount()
var int activeJob = giGconJob
if gbGconSuspended || !GconInContacts() || GetAppMainWindow(GetFocus()) != ghGconBrowser
	GconCancelJob()
	GconClearQuiet()
	return
endIf
var object doc = Null()
if giGconJob != gconJobExportMenu doc = GconDoc() endIf
if giGconJob == gconJobCreateMenu
	if doc && GconIsEditorPage(doc)
		GconCancelJob()
		GconHandleEditorOpen(doc)
		return
	endIf
	var object focMenu = FSUIAGetFocusedElement()
	if focMenu && StringContainsCaseInsensitive(focMenu.name, "Create a contact")
		var object inv = focMenu.GetInvokePattern()
		if inv
			inv.Invoke()
		else
			TypeKey("Enter")
		endIf
		GconStartJob(gconJobOpenEditor, 35, 2)
		return
	elif focMenu && StringContainsCaseInsensitive(focMenu.name, "Create multiple contacts")
		TypeKey("UpArrow")
	endIf
elif giGconJob == gconJobExportMenu
	var object exportMenuFocus = FSUIAGetFocusedElement()
	if exportMenuFocus && StringContainsCaseInsensitive(exportMenuFocus.name, "Export")
		var object exportInvoke = exportMenuFocus.GetInvokePattern()
		if exportInvoke
			exportInvoke.Invoke()
		else
			TypeKey("Enter")
		endIf
		GconCancelJob()
		StopSpeech()
		Say("Opened Export dialog.", ot_screen_message)
		return
	elif exportMenuFocus && StringContainsCaseInsensitive(exportMenuFocus.name, "Print")
		TypeKey("DownArrow")
	endIf
elif giGconJob == gconJobOpenDetails
	if doc && GconIsDetailsPage(doc) && (!gbGconAwaitSavedDetails || GconSavedDetailsReady(doc))
		GconCancelJob()
		gbGconAwaitSavedDetails = false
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
		if aTxt && (StringContainsCaseInsensitive(aTxt, "error") || StringContainsCaseInsensitive(aTxt, "invalid") || StringContainsCaseInsensitive(aTxt, "required") || StringContainsCaseInsensitive(aTxt, "failed") || StringContainsCaseInsensitive(aTxt, "duplicate") || StringContainsCaseInsensitive(aTxt, "already exists"))
			GconCancelJob()
			GconClearQuiet()
			StopSpeech()
			Say("Contact not saved: " + aTxt, ot_error)
			return
		endIf
		var int verifiedDetails = false
		if GconIsDetailsPage(doc) && !GconIsEditorPage(doc)
			var string curPath = GetDocumentPath()
			var string detName = GconGetDetailsHeading(doc)
			if StringContainsCaseInsensitive(curPath, "/person/")
				if !gsGconPendingSaveName || (detName && StringContainsCaseInsensitive(detName, gsGconPendingSaveName)) || (detName && StringContainsCaseInsensitive(gsGconPendingSaveName, detName))
					verifiedDetails = true
				endIf
			endIf
		endIf
		if gbGconLiveSaveConfirmed || verifiedDetails
			GconCancelJob()
			GconHandleSaveConfirm(doc)
			return
		endIf
	endIf
elif giGconJob == gconJobConfirmDelete
	if doc
		if gbGconLiveDeleteConfirmed
			GconCancelJob()
			GconClearQuiet()
			StopSpeech()
			if gsGconPendingDeleteName
				Say("Moved " + gsGconPendingDeleteName + " to Trash. Press Alt+Shift+U to undo.", ot_screen_message)
			else
				Say("Moved to Trash. Press Alt+Shift+U to undo.", ot_screen_message)
			endIf
			if !GconIsDetailsPage(doc) && !GconIsEditorPage(doc)
				GconStartJob(gconJobReturnList, 15, 2)
			endIf
			return
		endIf
		var object dlgDel = doc.selectSingleNode("(//Dialog//*[(self::Button or @role='button') and (@aria-label='Delete' or @fsText='Delete' or @fsPrompt='Delete' or @aria-label='Move to trash' or @fsText='Move to trash') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
		if dlgDel
			GconActivateNodeByID(GconAttr(dlgDel, "fsID"))
		endIf
	endIf
elif giGconJob == gconJobConfirmDiscard
	if doc
		if !GconIsEditorPage(doc)
			GconCancelJob()
			GconClearQuiet()
			StopSpeech()
			Say("Changes discarded.", ot_screen_message)
			if GconIsDetailsPage(doc)
				GconHandleDetailsOpen(doc)
			else
				GconStartJob(gconJobReturnList, 25, 4)
			endIf
			return
		endIf
		var object dlgDisc = doc.selectSingleNode("(//*[self::Dialog or @role='dialog']//*[(self::Button or @role='button') and (@aria-label='Discard' or @fsText='Discard' or @fsPrompt='Discard') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
		if dlgDisc
			GconActivateNodeByID(GconAttr(dlgDisc, "fsID"))
		endIf
	endIf
elif giGconJob == gconJobReturnList
	if doc && !GconIsDetailsPage(doc) && !GconIsEditorPage(doc)
		var object rows = doc.selectNodes(gconRowContainers)
		if rows && rows.length
			GconCancelJob()
			var int targetIdx = 0
			var int matchCount = 0
			var int bestDist = 999999
			var string wantFp = gsGconOriginFingerprint
			var int wantIdx = giGconOriginIndex
			var string wantName = gsGconOriginName
			if gbGconReturningFromReader
				if gsGconReaderOriginFingerprint wantFp = gsGconReaderOriginFingerprint endIf
				if giGconReaderOriginIndex > 0 wantIdx = giGconReaderOriginIndex endIf
				if gsGconReaderOriginName wantName = gsGconReaderOriginName endIf
				gbGconReturningFromReader = false
			endIf
			if wantFp
				var int i = 0
				var object r
				ForEach r in rows
					i = i + 1
					if GconRowFingerprint(r) == wantFp
						matchCount = matchCount + 1
						var int dist = i - wantIdx
						if dist < 0 dist = 0 - dist endIf
						if matchCount == 1 || dist < bestDist
							bestDist = dist
							targetIdx = i
						endIf
					endIf
				EndForEach
			endIf
			var int usedPositionFallback = false
			if !targetIdx && wantIdx >= 1 && wantIdx <= rows.length
				targetIdx = wantIdx
				usedPositionFallback = true
			endIf
			if !targetIdx
				targetIdx = 1
				usedPositionFallback = true
			endIf
			GconFocusRowByIndex(rows, targetIdx, 16)
			if matchCount > 1
				Say("Multiple contacts share identical visible details.", ot_screen_message)
			elif usedPositionFallback && wantName
				Say("Restored nearby list position.", ot_screen_message)
			endIf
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
; Four ticks consume two of the original two-tick retry intervals.
var int tickElapsed = GetTickCount() - tickStart
if tickElapsed >= 450
	GconFrPush("STALL", "GconRunJob:" + IntToString(activeJob), "tick<450ms", "tick-blocked", tickElapsed, true)
endIf
giGconAttempts = giGconAttempts - 2
if giGconAttempts > 0
	giGconTimer = ScheduleFunction("GconRunJob", 4)
else
	var int timedOutJob = giGconJob
	GconFrPush("TIMEOUT", "GconRunJob:" + IntToString(timedOutJob), "job-complete", "attempts-exhausted", GetTickCount() - tickStart, true)
	GconCancelJob()
	GconClearQuiet()
	if timedOutJob == gconJobConfirmSave
		StopSpeech()
		Say("Google Contacts did not confirm saving the contact.", ot_error)
	elif timedOutJob == gconJobOpenDetails
		gbGconAwaitSavedDetails = false
		StopSpeech()
		Say("Contact details did not finish opening.", ot_error)
	elif timedOutJob == gconJobExportMenu
		StopSpeech()
		Say("Could not open the selected contacts Export dialog.", ot_error)
	elif timedOutJob == gconJobConfirmDiscard
		Say("Google Contacts did not confirm discarding changes. Check whether the editor is open.", ot_error)
	elif timedOutJob == gconJobConfirmDelete
		Say("Google Contacts did not confirm moving the contact to Trash. Check before retrying.", ot_error)
	elif timedOutJob == gconJobReturnList
		gbGconReturningFromReader = false
		Say("Google Contacts could not restore the list position.", ot_error)
	elif timedOutJob == gconJobOpenEditor || timedOutJob == gconJobCreateMenu
		StopSpeech()
		Say("Could not open the contact editor.", ot_error)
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
