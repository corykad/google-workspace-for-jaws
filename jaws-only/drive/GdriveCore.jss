; Google Drive for JAWS 1.5.0-dev.4 - Core navigation, UIA helpers & Flight Recorder
; Windows-Explorer-style navigation with zero layered commands.
; 100% pure JAWS script-only deployment (Chrome / Edge, JAWS 2024-2027).

include "hjConst.jsh"
include "common.jsm"
include "MSAAconst.jsh"
include "UIA.jsh"
import "UIA.jsd"

; Core prototypes for cross-module calls (GdriveActions.jss / GdriveHelp.jss)
prototype int function GetTabID()
prototype object function GdriveGetDocElement()
prototype void function GdriveShowHelpCenter()
prototype string function GdriveBuildHotKeyHelpHtml()
prototype void function GdriveShowHtmlHelp(string title, string htmlBody)

const
	gdriveVersion = "1.5.0-dev.4",
	gdriveIniFile = "GmailForJAWS.ini"

globals
	int gbGdriveSuspended,
	int gbGdriveInPreview,
	int giGdriveVpcOffTimer,
	int giGdriveVpcOffPasses,
	int giGdriveFocusTimer,
	int giGdriveFocusGen,
	int giGdriveScheduledGen,
	int giGdriveFocusOriginTab,
	handle ghGdriveFocusOriginWin,
	handle ghGdriveFocusOriginDoc,
	string gsGdriveFocusOriginPath,
	int gbGdriveFocusOnlyIfNotOnRow,
	int gbGdriveFocusRequireSamePath,
	int giGdriveLastDeleteTick,
	int gbGdriveDeletePending,
	string gsGdriveLastDeletedSig,
	int gbGdriveHelpViewerActive,
	int gbGdriveHelpPrevVpc,
	int giGdrivePendingHelpTimer,
	string gsGdrivePendingHelpTitle,
	string gsGdrivePendingHelpBody,
	int giGdriveFrMode,
	int giGdriveBugDlgTimer,
	string gsGdriveBugSnapState,
	stringArray gaGdriveFrRing,
	int giGdriveFrHead,
	int giGdriveFrPending,
	stringArray gaGdriveFrTrail,
	intArray gaGdriveFrTrailAt,
	int giGdriveFrTrailHead,
	int giGdriveFrTrailCount

Script ScriptFileName ()
ScriptAndAppNames("Google Drive standalone " + gdriveVersion)
EndScript

void function GdriveFrBread(string cmd)
if !giGdriveFrTrailHead
	gaGdriveFrTrail = new stringArray[6]
	gaGdriveFrTrailAt = new intArray[6]
endIf
giGdriveFrTrailHead = giGdriveFrTrailHead + 1
if giGdriveFrTrailHead > 5 giGdriveFrTrailHead = 1 endIf
gaGdriveFrTrail[giGdriveFrTrailHead] = cmd
gaGdriveFrTrailAt[giGdriveFrTrailHead] = GetTickCount()
if giGdriveFrTrailCount < 5 giGdriveFrTrailCount = giGdriveFrTrailCount + 1 endIf
EndFunction

string function GdriveFrTrailText()
if giGdriveFrTrailCount <= 0 return "none" endIf
var int now = GetTickCount()
var string out = cscNull
var int idx = giGdriveFrTrailHead
var int step = 0
while step < giGdriveFrTrailCount
	var string item = gaGdriveFrTrail[idx]
	if item
		var int age = now - gaGdriveFrTrailAt[idx]
		var string ageStr
		if age < 0 age = 0 endIf
		if age >= 10000
			ageStr = IntToString(age / 1000) + "s"
		else
			ageStr = IntToString(age) + "ms"
		endIf
		if out out = out + ">" endIf
		out = out + item + "(-" + ageStr + ")"
	endIf
	idx = idx - 1
	if idx < 1 idx = 5 endIf
	step = step + 1
endWhile
if !out return "none" endIf
return out
EndFunction

int function GdriveFrActive()
if giGdriveFrMode == 0
	if IniReadInteger("Diagnostics", "FlightRecorder", 0, gdriveIniFile) != 0
		giGdriveFrMode = 1
	else
		giGdriveFrMode = 2
	endIf
endIf
return giGdriveFrMode == 1
EndFunction

string function GdriveFrState()
return "cls=" + GetWindowClass(GetFocus()) +
	" dom=" + StringLower(GetDomainName()) +
	" sub=" + IntToString(GetObjectSubtypeCode()) +
	" vpc=" + IntToString(IsVirtualPCCursor()) +
	" forms=" + IntToString(IsFormsModeActive()) +
	" trail=" + GdriveFrTrailText()
EndFunction

void function GdriveFrFlush(string reason)
if giGdriveFrPending <= 0 return endIf
var object fso = CreateObject("Scripting.FileSystemObject")
if !fso
	giGdriveFrPending = 0
	return
endIf
var string baseDir = GetEnvironmentVariable("LOCALAPPDATA") + "\\GmailForJAWS"
if !fso.FolderExists(baseDir)
	fso.CreateFolder(baseDir)
endIf
var string logPath = baseDir + "\\flight-recorder.log"
var object ts = fso.OpenTextFile(logPath, 8, true)
if !ts
	giGdriveFrPending = 0
	return
endIf
var int i = 1
while i <= giGdriveFrPending
	var int slot = giGdriveFrHead - giGdriveFrPending + i
	while slot < 1 slot = slot + 20 endWhile
	while slot > 20 slot = slot - 20 endWhile
	if gaGdriveFrRing[slot]
		ts.WriteLine(gaGdriveFrRing[slot])
	endIf
	i = i + 1
endWhile
ts.Close()
giGdriveFrPending = 0
EndFunction

void function GdriveFrPush(string level, string act, string expected, string actual, int elapsed, int forceFlush, optional string snapState)
if !forceFlush && !GdriveFrActive() return endIf
if !giGdriveFrHead
	gaGdriveFrRing = new stringArray[21]
endIf
giGdriveFrHead = giGdriveFrHead + 1
if giGdriveFrHead > 20 giGdriveFrHead = 1 endIf
var string st = snapState
if StringIsBlank(st) st = GdriveFrState() endIf
gaGdriveFrRing[giGdriveFrHead] = "[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [DRIVE] [v" + gdriveVersion + "] [" + level + "] action=" + act +
	" | EXPECTED=" + expected + " | ACTUAL=" + actual + " | elapsed=" + IntToString(elapsed) + "ms | " + st
if giGdriveFrPending < 20 giGdriveFrPending = giGdriveFrPending + 1 endIf
if forceFlush || giGdriveFrPending >= 6
	GdriveFrFlush(cscNull)
endIf
EndFunction

void function GdriveOpenBugSnapshotDialog()
giGdriveBugDlgTimer = 0
if InHJDialog() || UserBufferIsActive() return endIf
var string snapState = gsGdriveBugSnapState
if StringIsBlank(snapState) snapState = GdriveFrState() endIf
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gdriveIniFile) != 0)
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
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gdriveIniFile, true)
		giGdriveFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gdriveIniFile, true)
		giGdriveFrMode = 1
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
	if !InputBox("Briefly describe what you pressed and what happened (no private file names or Drive text is collected):", "Send Bug Report Note", customNote)
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
	customNote = StringTrimLeadingAndTrailingBlanks(customNote)
	if !StringIsBlank(customNote)
		note = StringReplaceSubStrings(customNote, "|", "/")
	endIf
endIf
GdriveFrPush("USER_BUG_SNAPSHOT", "ManualMark", "working-state", note, 0, true, snapState)
if pick == 7
	Say("Local bug snapshot saved.", ot_screen_message)
	return
endIf
GfjSendBugReportWithNote("Drive", gdriveVersion, "drive", "fr=" + IntToString(GdriveFrActive()), snapState, note)
EndFunction

Script GdriveMarkBugSnapshot ()
if giGdriveBugDlgTimer || IsSameScript()
	if giGdriveBugDlgTimer
		UnScheduleFunction(giGdriveBugDlgTimer)
		giGdriveBugDlgTimer = 0
	endIf
	var int curOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gdriveIniFile) != 0)
	if curOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gdriveIniFile, true)
		giGdriveFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gdriveIniFile, true)
		giGdriveFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
	return
endIf
gsGdriveBugSnapState = GdriveFrState()
giGdriveBugDlgTimer = ScheduleFunction("GdriveOpenBugSnapshotDialog", 4)
EndScript

int function GdriveInDrive()
if GetWindowClass(GetFocus()) != "Chrome_RenderWidgetHostHWND" return false endIf
var string dom = StringLower(StringTrimLeadingAndTrailingBlanks(GetDomainName()))
if dom == "drive.google.com" return true endIf
var string path = StringLower(StringTrimLeadingAndTrailingBlanks(GetDocumentPath()))
if StringStartsWith(path, "https://drive.google.com/") || StringStartsWith(path, "http://drive.google.com/") || path == "https://drive.google.com"
	return true
endIf
return false
EndFunction

void function GdriveClearDeletePending()
gbGdriveDeletePending = false
gsGdriveLastDeletedSig = cscNull
EndFunction

void function GdriveCancelFocusTimer()
if giGdriveFocusTimer
	UnScheduleFunction(giGdriveFocusTimer)
	giGdriveFocusTimer = 0
endIf
giGdriveFocusGen = giGdriveFocusGen + 1
giGdriveScheduledGen = 0
giGdriveFocusOriginTab = 0
ghGdriveFocusOriginWin = Null()
ghGdriveFocusOriginDoc = Null()
gsGdriveFocusOriginPath = cscNull
gbGdriveFocusOnlyIfNotOnRow = false
gbGdriveFocusRequireSamePath = false
EndFunction

void function GdriveScheduleListFocus(int delayTenths, int onlyIfNotOnRow, int requireSamePath)
GdriveCancelFocusTimer()
if gbGdriveSuspended || !GdriveInDrive() return endIf
giGdriveFocusGen = giGdriveFocusGen + 1
giGdriveScheduledGen = giGdriveFocusGen
giGdriveFocusOriginTab = GetTabID()
ghGdriveFocusOriginWin = GetAppMainWindow(GetFocus())
ghGdriveFocusOriginDoc = GetFocus()
gsGdriveFocusOriginPath = StringLower(GetDocumentPath())
gbGdriveFocusOnlyIfNotOnRow = onlyIfNotOnRow
gbGdriveFocusRequireSamePath = requireSamePath
giGdriveFocusTimer = ScheduleFunction("GdriveFocusTimerCallback", delayTenths)
EndFunction

int function GdriveIsTrashRoute()
var string path = StringLower(StringTrimLeadingAndTrailingBlanks(GetDocumentPath()))
if StringContains(path, "/drive/trash") || StringContains(path, "/drive/bin")
	return true
endIf
if StringContains(path, "/drive/u/") && (StringContains(path, "/trash") || StringContains(path, "/bin"))
	return true
endIf
return false
EndFunction

string function GdriveGetFocusedItemSignature()
var object el = FSUIAGetFocusedElement()
if !el return cscNull endIf
if el.controlType != UIA_DataItemControlTypeId return cscNull endIf
var string cls = " " + el.className + " "
if StringContains(cls, " yeLJvb ") return cscNull endIf
var string nm = StringTrimLeadingAndTrailingBlanks(el.name)
if StringIsBlank(nm) return cscNull endIf
if StringCompare(nm, "Name", false) == 0 || StringStartsWith(StringLower(nm), "name date modified")
	return cscNull
endIf
var string aid = el.automationId
return IntToString(GetTabID()) + "|" + StringLower(GetDocumentPath()) + "|" + aid + "|" + nm
EndFunction

int function GdriveMixHash(int seed, string text, int mult)
var int h = seed
var int len = StringLength(text)
var int i = 1
while i <= len
	var int ch = GetCharacterValue(SubString(text, i, 1))
	h = ((h * mult) + ch) % 1073741823
	if h < 0 h = 0 - h endIf
	i = i + 1
endWhile
return h
EndFunction

string function GdriveGetSelectionSignature(int ByRef outCount)
outCount = 0 - 1
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if !uia return cscNull endIf
var object doc = GdriveGetDocElement()
if !doc return cscNull endIf
var object gridCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataGridControlTypeId)
var object grid = doc.FindFirst(TreeScope_Descendants, gridCond)
if !grid return cscNull endIf
var object rowCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataItemControlTypeId)
var object selCond = uia.CreateBoolPropertyCondition(UIA_SelectionItemIsSelectedPropertyId, true)
var object bothCond = uia.CreateAndCondition(rowCond, selCond)
var object selRows = grid.FindAll(TreeScope_Descendants, bothCond)
if !selRows
	outCount = 0
	return cscNull
endIf
outCount = selRows.count
if outCount <= 0 return cscNull endIf
; Never silently truncate: if selection exceeds safe full-verification limit, refuse safely.
if outCount > 250
	outCount = 0 - 2
	return cscNull
endIf
var int h1 = 5381
var int h2 = 216613
var int i = 0
while i < outCount
	var object sr = selRows(i)
	if !sr
		outCount = 0 - 1
		return cscNull
	endIf
	var string token = sr.automationId + ":" + StringTrimLeadingAndTrailingBlanks(sr.name) + ";"
	h1 = GdriveMixHash(h1, token, 33)
	h2 = GdriveMixHash(h2, token, 131)
	i = i + 1
endWhile
return IntToString(GetTabID()) + "|" + StringLower(GetDocumentPath()) + "|" + IntToString(outCount) + "|" + IntToString(h1) + ":" + IntToString(h2)
EndFunction

int function GdriveCountSelectedItems()
var int cnt = 0
GdriveGetSelectionSignature(cnt)
if cnt < 0 return 0 endIf
return cnt
EndFunction

string function GdriveGetFocusedItemName()
var object el = FSUIAGetFocusedElement()
if !el return cscNull endIf
if el.controlType != UIA_DataItemControlTypeId return cscNull endIf
var string cls = " " + el.className + " "
if StringContains(cls, " yeLJvb ") return cscNull endIf
var string nm = StringTrimLeadingAndTrailingBlanks(el.name)
if StringIsBlank(nm) return cscNull endIf
if StringCompare(nm, "Name", false) == 0 || StringStartsWith(StringLower(nm), "name date modified")
	return cscNull
endIf
return nm
EndFunction

int function GdriveInEditor()
var int kind = GetObjectSubtypeCode()
if kind == wt_edit || kind == wt_multiline_edit || kind == wt_editCombo || kind == wt_comboBox
	return true
endIf
if IsFormsModeActive()
	var object el = FSUIAGetFocusedElement()
	if el && (el.controlType == UIA_EditControlTypeId || el.controlType == UIA_ComboBoxControlTypeId)
		return true
	endIf
endIf
return false
EndFunction

int function GdriveInDialog()
var object el = FSUIAGetFocusedElement()
var int hops = 0
while el && hops < 12
	var string role = StringLower(el.ariaRole)
	if role == "dialog" || role == "alertdialog"
		return true
	endIf
	if el.controlType == UIA_DocumentControlTypeId return false endIf
	el = FSUIAGetParentOfElement(el)
	hops = hops + 1
endWhile
return false
EndFunction

int function GdriveInPreview()
var string path = StringLower(GetDocumentPath())
if StringContains(path, "/file/d/")
	return true
endIf
var object el = FSUIAGetFocusedElement()
var int hops = 0
while el && hops < 14
	var string cls = el.className
	var string nm = el.name
	if StringContains(cls, "ndfHFb-c4YZDc") || StringContains(cls, "a-b-K") ||
		StringContainsCaseInsensitive(nm, "Showing viewer") || StringContainsCaseInsensitive(nm, "Displaying ")
		return true
	endIf
	if el.controlType == UIA_DocumentControlTypeId return false endIf
	el = FSUIAGetParentOfElement(el)
	hops = hops + 1
endWhile
return false
EndFunction

int function GdriveCanNavigate()
var int sub = GetObjectSubtypeCode()
if sub == wt_menu || MenusActive() return false endIf
return !gbGdriveSuspended && !gbGdriveInPreview && !InHJDialog() && !UserBufferIsActive() && !UserBufferIsActiveResultsViewer() &&
	GdriveInDrive() && !GdriveInEditor() && !GdriveInDialog() && !GdriveInPreview()
EndFunction

void function GdriveSilentlyToggleVPC(int state)
if state
	if !IsVirtualPCCursor()
		SetJcfOption(OPT_VIRTUAL_PC_CURSOR, 1)
	endIf
else
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SetJcfOption(OPT_VIRTUAL_PC_CURSOR, 0)
	endIf
endIf
EndFunction

void function GdriveVpcOffGuard()
giGdriveVpcOffTimer = 0
if gbGdriveSuspended || gbGdriveHelpViewerActive || UserBufferIsActive() || UserBufferIsActiveResultsViewer() || InHJDialog() || !GdriveInDrive()
	giGdriveVpcOffPasses = 0
	return
endIf
if GdriveInPreview()
	gbGdriveInPreview = true
	if !IsVirtualPCCursor()
		GdriveSilentlyToggleVPC(1)
	endIf
	giGdriveVpcOffPasses = 0
	return
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GdriveSilentlyToggleVPC(0)
endIf
if giGdriveVpcOffPasses > 1
	giGdriveVpcOffPasses = giGdriveVpcOffPasses - 1
	giGdriveVpcOffTimer = ScheduleFunction("GdriveVpcOffGuard", 3)
else
	giGdriveVpcOffPasses = 0
endIf
EndFunction

void function GdriveScheduleVpcOff()
if gbGdriveSuspended || gbGdriveHelpViewerActive || UserBufferIsActive() || UserBufferIsActiveResultsViewer() || InHJDialog() || !GdriveInDrive()
	return
endIf
if giGdriveVpcOffTimer
	UnScheduleFunction(giGdriveVpcOffTimer)
	giGdriveVpcOffTimer = 0
endIf
giGdriveVpcOffPasses = 4
giGdriveVpcOffTimer = ScheduleFunction("GdriveVpcOffGuard", 2)
EndFunction

object function GdriveGetDocElement()
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if !uia return Null() endIf
var handle hFocus = GetFocus()
if !hFocus return Null() endIf
var object el = uia.GetElementFromHandle(hFocus)
if el return el endIf
var handle hTop = GetAppMainWindow(hFocus)
if !hTop return Null() endIf
var object topEl = uia.GetElementFromHandle(hTop)
if !topEl return Null() endIf
var object docCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DocumentControlTypeId)
return topEl.FindFirst(TreeScope_Descendants, docCond)
EndFunction

int function GdriveClickSidebarItem(string targetName, string fallbackName)
var object doc = GdriveGetDocElement()
if !doc return false endIf
var object cond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_TreeItemControlTypeId)
if !cond return false endIf
var object items = doc.FindAll(TreeScope_Descendants, cond)
if !items || items.count <= 0 return false endIf
var object matched = Null()
var object fallback = Null()
var int i = 0
while i < items.count
	var object item = items(i)
	if item
		var string nm = StringTrimLeadingAndTrailingBlanks(item.name)
		if StringCompare(nm, targetName, false) == 0 || StringStartsWith(StringLower(nm), StringLower(targetName) + " ")
			matched = item
			i = items.count
		elif !StringIsBlank(fallbackName) && !fallback && (StringCompare(nm, fallbackName, false) == 0 || StringStartsWith(StringLower(nm), StringLower(fallbackName) + " "))
			fallback = item
		endIf
	endIf
	i = i + 1
endWhile
var object target = matched
if !target target = fallback endIf
if !target return false endIf
var string chosenName = StringTrimLeadingAndTrailingBlanks(target.name)
GdriveSilentlyToggleVPC(0)
var object linkCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_HyperlinkControlTypeId)
var object childLink = Null()
if linkCond
	childLink = target.FindFirst(TreeScope_Descendants, linkCond)
endIf
var object inv = Null()
if childLink
	inv = childLink.GetInvokePattern()
endIf
if !inv
	inv = target.GetInvokePattern()
endIf
if inv
	inv.Invoke()
else
	var object sel = target.GetSelectionItemPattern()
	if sel
		sel.Select()
	endIf
	target.SetFocus()
endIf
Say(chosenName + ".", ot_screen_message)
GdriveScheduleListFocus(10, false, false)
return true
EndFunction

int function GdriveFocusItemListInternal()
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if !uia return false endIf
var object doc = GdriveGetDocElement()
if !doc return false endIf
var object gridCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataGridControlTypeId)
if !gridCond return false endIf
var object grid = doc.FindFirst(TreeScope_Descendants, gridCond)
if !grid return false endIf
var object rowCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataItemControlTypeId)
var object focCond = uia.CreateBoolPropertyCondition(UIA_IsKeyboardFocusablePropertyId, true)
var object bothCond = uia.CreateAndCondition(rowCond, focCond)
var object firstRow = grid.FindFirst(TreeScope_Descendants, bothCond)
if firstRow
	var string nm = StringTrimLeadingAndTrailingBlanks(firstRow.name)
	GdriveSilentlyToggleVPC(0)
	firstRow.SetFocus()
	var object sel = firstRow.GetSelectionItemPattern()
	if sel
		sel.Select()
	endIf
	if !StringIsBlank(nm)
		Say(nm, ot_selected_item)
	else
		Say("File list.", ot_screen_message)
	endIf
	return true
endIf
GdriveSilentlyToggleVPC(0)
grid.SetFocus()
Say("File list.", ot_screen_message)
return true
EndFunction

int function GdriveFocusListEdge(int goBottom)
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if !uia return false endIf
var object doc = GdriveGetDocElement()
if !doc return false endIf
var object gridCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataGridControlTypeId)
if !gridCond return false endIf
var object grid = doc.FindFirst(TreeScope_Descendants, gridCond)
if !grid return false endIf
var object rowCond = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataItemControlTypeId)
var object focCond = uia.CreateBoolPropertyCondition(UIA_IsKeyboardFocusablePropertyId, true)
var object bothCond = uia.CreateAndCondition(rowCond, focCond)
var object targetRow = Null()
if goBottom
	var object allRows = grid.FindAll(TreeScope_Descendants, bothCond)
	if allRows && allRows.count > 0
		targetRow = allRows(allRows.count - 1)
	endIf
else
	targetRow = grid.FindFirst(TreeScope_Descendants, bothCond)
endIf
if targetRow
	var string nm = StringTrimLeadingAndTrailingBlanks(targetRow.name)
	GdriveSilentlyToggleVPC(0)
	var object scr = targetRow.GetScrollItemPattern()
	if scr
		scr.ScrollIntoView()
	endIf
	targetRow.SetFocus()
	var object sel = targetRow.GetSelectionItemPattern()
	if sel
		sel.Select()
	endIf
	if !StringIsBlank(nm)
		Say(nm, ot_selected_item)
	else
		Say("File list.", ot_screen_message)
	endIf
	return true
endIf
return false
EndFunction

void function GdriveFocusTimerCallback()
if !giGdriveScheduledGen || giGdriveScheduledGen != giGdriveFocusGen
	return
endIf
var int expTab = giGdriveFocusOriginTab
var handle expWin = ghGdriveFocusOriginWin
var handle expDoc = ghGdriveFocusOriginDoc
var string expPath = gsGdriveFocusOriginPath
var int onlyIfNotOnRow = gbGdriveFocusOnlyIfNotOnRow
var int requireSamePath = gbGdriveFocusRequireSamePath
GdriveCancelFocusTimer()
if gbGdriveSuspended || !GdriveInDrive() || InHJDialog() || UserBufferIsActive() || UserBufferIsActiveResultsViewer() || GdriveInEditor() || GdriveInDialog() || GdriveInPreview()
	return
endIf
if expTab && GetTabID() != expTab
	return
endIf
if expWin && GetAppMainWindow(GetFocus()) != expWin
	return
endIf
if expDoc && GetFocus() != expDoc
	return
endIf
if requireSamePath && !StringIsBlank(expPath) && StringLower(GetDocumentPath()) != expPath
	return
endIf
if onlyIfNotOnRow
	if !StringIsBlank(GdriveGetFocusedItemName())
		return
	endIf
endIf
GdriveFocusItemListInternal()
EndFunction

int function GdriveGoUpViaBreadcrumb()
var object doc = GdriveGetDocElement()
if !doc return false endIf
var object listCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ListControlTypeId)
var object lists = doc.FindAll(TreeScope_Descendants, listCond)
if !lists || lists.count <= 0 return false endIf
var object pathList = Null()
var int i = 0
while i < lists.count
	var object lst = lists(i)
	if lst && StringCompare(StringTrimLeadingAndTrailingBlanks(lst.name), "Folder Path", false) == 0
		pathList = lst
		i = lists.count
	endIf
	i = i + 1
endWhile
if !pathList return false endIf
var object linkCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_HyperlinkControlTypeId)
var object links = pathList.FindAll(TreeScope_Descendants, linkCond)
if !links || links.count <= 0 return false endIf
var object parentLink = links(links.count - 1)
if !parentLink return false endIf
var string parentName = StringTrimLeadingAndTrailingBlanks(parentLink.name)
GdriveSilentlyToggleVPC(0)
var object inv = parentLink.GetInvokePattern()
var object leg = parentLink.GetLegacyIAccessiblePattern()
if inv
	inv.Invoke()
elif leg
	leg.DoDefaultAction()
else
	parentLink.SetFocus()
	TypeKey("Enter")
endIf
Say("Up to " + parentName + ".", ot_screen_message)
GdriveScheduleListFocus(8, false, false)
return true
EndFunction

string function GdriveGetCurrentPathText()
var object doc = GdriveGetDocElement()
if doc
	var object listCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ListControlTypeId)
	var object lists = doc.FindAll(TreeScope_Descendants, listCond)
	if lists && lists.count > 0
		var int i = 0
		while i < lists.count
			var object lst = lists(i)
			if lst && StringCompare(StringTrimLeadingAndTrailingBlanks(lst.name), "Folder Path", false) == 0
				var object itemCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ListItemControlTypeId)
				var object crumbs = lst.FindAll(TreeScope_Descendants, itemCond)
				if crumbs && crumbs.count > 0
					var string fullPath = cscNull
					var int j = 0
					while j < crumbs.count
						var object cr = crumbs(j)
						if cr
							var string part = StringTrimLeadingAndTrailingBlanks(cr.name)
							if !StringIsBlank(part)
								if fullPath fullPath = fullPath + " > " endIf
								fullPath = fullPath + part
							endIf
						endIf
						j = j + 1
					endWhile
					if !StringIsBlank(fullPath) return fullPath endIf
				endIf
				i = lists.count
			endIf
			i = i + 1
		endWhile
	endIf
endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
var int idx = StringContains(title, " - Google Drive")
if idx > 1
	return StringTrimLeadingAndTrailingBlanks(StringLeft(title, idx - 1))
endIf
return "Google Drive"
EndFunction

void function AutoStartEvent()
AutoStartEvent()
if gbGdriveSuspended || !GdriveInDrive() return endIf
if !UserBufferIsActive() && !InHJDialog()
	if GdriveInPreview()
		gbGdriveInPreview = true
		GdriveSilentlyToggleVPC(1)
	else
		gbGdriveInPreview = false
		GdriveSilentlyToggleVPC(0)
		GdriveScheduleVpcOff()
	endIf
endIf
EndFunction

void function AutoFinishEvent()
if giGdriveVpcOffTimer
	UnScheduleFunction(giGdriveVpcOffTimer)
	giGdriveVpcOffTimer = 0
endIf
giGdriveVpcOffPasses = 0
GdriveCancelFocusTimer()
GdriveClearDeletePending()
if giGdriveBugDlgTimer
	UnScheduleFunction(giGdriveBugDlgTimer)
	giGdriveBugDlgTimer = 0
endIf
if giGdrivePendingHelpTimer
	UnScheduleFunction(giGdrivePendingHelpTimer)
	giGdrivePendingHelpTimer = 0
endIf
if giGdriveFrPending > 0
	GdriveFrFlush(cscNull)
endIf
AutoFinishEvent()
EndFunction

void function FocusChangedEventEx(handle hwndFocus, int nObject, int nChild, handle hwndPrevFocus, int nPrevObject, int nPrevChild, int nChangeDepth)
FocusChangedEventEx(hwndFocus, nObject, nChild, hwndPrevFocus, nPrevObject, nPrevChild, nChangeDepth)
if giGdriveFocusTimer
	if !GdriveInDrive() || (giGdriveFocusOriginTab && GetTabID() != giGdriveFocusOriginTab) || (ghGdriveFocusOriginWin && GetAppMainWindow(GetFocus()) != ghGdriveFocusOriginWin)
		GdriveCancelFocusTimer()
	endIf
endIf
if gbGdriveDeletePending
	var string curSig = GdriveGetFocusedItemSignature()
	if !GdriveInDrive() || (giGdriveFocusOriginTab && GetTabID() != giGdriveFocusOriginTab) || (!StringIsBlank(curSig) && curSig != gsGdriveLastDeletedSig)
		GdriveClearDeletePending()
	endIf
endIf
if !gbGdriveSuspended && GdriveInDrive() && !UserBufferIsActive() && !UserBufferIsActiveResultsViewer() && !InHJDialog() && !gbGdriveHelpViewerActive
	if GdriveInPreview()
		gbGdriveInPreview = true
		if !IsVirtualPCCursor()
			GdriveSilentlyToggleVPC(1)
		endIf
	else
		gbGdriveInPreview = false
		if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
			GdriveSilentlyToggleVPC(0)
		endIf
	endIf
endIf
EndFunction
