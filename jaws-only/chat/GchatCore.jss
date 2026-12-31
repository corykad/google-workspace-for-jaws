; Google Chat & Spaces for JAWS 1.4.11-dev.8 - Classic MSN Messenger / AIM experience.
; Compiled standalone for JAWS 2024-2027 as chat.google.com.jsb.
; 100% native JAWS script-only deployment (zero companion apps, extensions, or PowerShell).

include "hjConst.jsh"
include "common.jsm"
include "MSAAconst.jsh"
include "UIA.jsh"
import "UIA.jsd"

prototype object function GetFSXMLDomDoc(optional string byRef XMLString)
prototype object function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)
prototype string function GetXMLDomNodeText(object node)
prototype string function GetObjectIA2Attribute(string attributeName, optional int level)
prototype int function GetTabID()

prototype void function GchatShowHelpCenter()
prototype void function GchatShowLauncher()
prototype int function GchatFocusComposeInput(optional int announce)
prototype void function GchatOpenConversationByID(string fsID, string label)
prototype int function GchatInvokeFocusedRowOptions()
prototype int function GchatFocusConvAt(int targetIdx, optional string prefixSpeech, optional int forceRefresh)
prototype int function GchatClickFocusedObject()
prototype int function GchatGetConvList(stringArray ByRef labelsOut, stringArray ByRef idsOut, optional int forceRefresh)
prototype int function GchatFocusBrowseSearch(optional int announce)
prototype int function GchatFocusBrowseAt(int targetIdx, optional string prefixSpeech)
prototype void function GchatPromptBrowseAction()

const
	gchatVersion = "1.4.11-dev.8",
	gchatIniFile = "GmailForJAWS.ini",
	gchatJobNone = 0,
	gchatJobFocusCompose = 1,
	gchatJobCreateSpace = 2,
	gchatJobNewDirect = 3,
	gchatJobDeleteOpenMenu = 4,
	gchatJobDeletePickItem = 5,
	gchatJobDeleteConfirm = 6,
	gchatJobDeleteFinish = 7,
	gchatJobClickFocused = 8,
	gchatJobBrowseOpen = 9,
	gchatJobBrowseToResults = 10,
	gchatJobBrowsePreview = 11,
	; Verified chat.google.com DOM/XML selectors (live UIA audit Dec 25-26, 2026)
	gchatMsgNodes = "//*[contains(concat(' ',@class,' '),' nF6pT ') and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatComposeNodes = "//*[(self::Edit or @role='textbox') and (contains(concat(' ',@class,' '),' hj99tb ') or contains(concat(' ',@class,' '),' editable ')) and not(@name='Edit message' or @aria-label='Edit message') and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatConvLinks = "//*[contains(concat(' ',@class,' '),' IL9EXe ') and not(ancestor-or-self::*[@aria-hidden='true'])]//Link[contains(concat(' ',@class,' '),' LoYJxb ')]",
	gchatConvItems = "//*[contains(concat(' ',@class,' '),' IL9EXe ') and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatNewChatBtn = "//*[(self::Button or @role='button') and (@fsText='New chat' or @fsPrompt='New chat' or @aria-label='New chat' or @name='New chat' or contains(concat(' ',@class,' '),' T2watc ')) and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatSearchBtn = "//*[(@fsText='Search chat' or @fsPrompt='Search chat' or @name='Search chat' or @aria-label='Search chat') and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatCreateSpaceItem = "//*[(@name='Create a space' or @aria-label='Create a space' or normalize-space(.)='Create a space') and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatSpaceNameEdit = "//Edit[contains(@name,'Enter space name') or contains(@aria-label,'Enter space name')]",
	gchatUploadBtn = "//Button[(@name='Upload file' or @aria-label='Upload file' or contains(@name,'Upload file')) and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatHeaderMenuBtn = "//*[contains(concat(' ',@class,' '),' Bqp03e ')]//Button[contains(concat(' ',@class,' '),' ofAD3 ') or contains(@aria-label,'options') or contains(@name,'options')]",
	gchatBrowseSpacesBtn = "//Button[(@name='Browse spaces' or @aria-label='Browse spaces' or contains(concat(' ',@class,' '),' Yzhf2c ')) and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatBrowseSearchEdit = "//Edit[(@name='Search spaces' or @aria-label='Search spaces' or contains(concat(' ',@class,' '),' GfUqDb ')) and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatBrowseItems = "//*[(contains(concat(' ',@class,' '),' RRisJb ') or contains(concat(' ',@class,' '),' OBIkHd ') or (self::ListItem and (ancestor::List[@name='Spaces that might interest you'] or ancestor::List[@name='Browse Spaces Results']))) and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatBrowseJoinBtn = "//Button[(@name='Join' or @aria-label='Join' or contains(concat(' ',@class,' '),' eGtg6 ')) and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatBrowsePreviewCloseBtn = "//Button[contains(concat(' ',@class,' '),' VfJHQd ') and contains(concat(' ',@class,' '),' AlKKaf ') and not(ancestor-or-self::*[@aria-hidden='true'])]",
	gchatBrowseBackBtn = "//Button[(@name='Go back' or @aria-label='Go back') and contains(concat(' ',@class,' '),' MWUdIb ') and not(ancestor-or-self::*[@aria-hidden='true'])]"

globals
	int gbGchatSuspended,
	int giGchatAutoSpeak,
	int giGchatVpcTimer,
	int giGchatVpcPasses,
	int giGchatWatchTimer,
	int giGchatJob,
	int giGchatAttempts,
	int giGchatTimer,
	int gbGchatQuietDelete,
	int giGchatQuietUntil,
	string gsGchatPrevTitle,
	string gsGchatPrevPath,
	string gsGchatDeletedName,
	int giGchatDeletedCount,
	handle ghGchatDoc,
	handle ghGchatBrowser,
	string gsGchatLastRoute,
	string gsGchatLastNewestMsg,
	string gsGchatLastReadMsg,
	string gsGchatPendingLabel,
	int giGchatListIdx,
	int giGchatBrowseIdx,
	string gsGchatBrowsePendingName,
	stringArray gaGchatListLabels,
	stringArray gaGchatListIds,
	int giGchatListCount,
	int giGchatListStamp,
	int giGchatCacheStamp,
	string gsGchatCachePath,
	stringArray gaGchatMsgCache,
	int giGchatMsgCacheCount,
	int gbGchatHelpViewerActive,
	stringArray gaGchatHelpHeadings,
	int giGchatHelpHeadingCount,
	int giGchatPendingHelpTimer,
	string gsGchatPendingHelpTitle,
	string gsGchatPendingHelpBody,
	int gbGchatHelpPrevVpc,
	int giGchatFrMode,
	int giGchatBugDlgTimer,
	string gsGchatBugSnapState,
	stringArray gaGchatFrRing,
	int giGchatFrHead,
	int giGchatFrPending,
	string gsGchatFrAct,
	string gsGchatFrExp,
	int giGchatFrStart,
	stringArray gaGchatFrTrail,
	intArray gaGchatFrTrailAt,
	int giGchatFrTrailHead,
	int giGchatFrTrailCount

script ScriptFileName()
ScriptAndAppNames("Google Chat standalone " + gchatVersion)
EndScript

void function GchatFrBread(string cmd)
if !giGchatFrTrailHead
	gaGchatFrTrail = new stringArray[6]
	gaGchatFrTrailAt = new intArray[6]
endIf
giGchatFrTrailHead = giGchatFrTrailHead + 1
if giGchatFrTrailHead > 5 giGchatFrTrailHead = 1 endIf
gaGchatFrTrail[giGchatFrTrailHead] = cmd
gaGchatFrTrailAt[giGchatFrTrailHead] = GetTickCount()
if giGchatFrTrailCount < 5 giGchatFrTrailCount = giGchatFrTrailCount + 1 endIf
EndFunction

string function GchatFrTrailText()
if giGchatFrTrailCount <= 0 return "none" endIf
var int nowTick = GetTickCount()
var string out = cscNull
var int i = 0
while i < giGchatFrTrailCount
	var int slot = giGchatFrTrailHead - i
	while slot <= 0 slot = slot + 5 endWhile
	var int age = nowTick - gaGchatFrTrailAt[slot]
	if age < 0 age = 0 endIf
	var string ageStr = IntToString(age) + "ms"
	if age >= 10000
		ageStr = IntToString(age / 1000) + "s"
	endIf
	if out out = out + ">" endIf
	out = out + gaGchatFrTrail[slot] + "(-" + ageStr + ")"
	i = i + 1
endWhile
return out
EndFunction

int function GchatFrActive()
if giGchatFrMode == 0
	if IniReadInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile) != 0
		giGchatFrMode = 1
	else
		giGchatFrMode = 2
	endIf
endIf
return giGchatFrMode == 1
EndFunction

string function GchatSafeRoute()
var string p = StringLower(GetDocumentPath())
if StringContains(p, "/room/") || StringContains(p, "/space/") return "/space" endIf
if StringContains(p, "/dm/") return "/dm" endIf
if StringContains(p, "/home") return "/home" endIf
if StringContains(p, "/mentions") return "/mentions" endIf
if StringContains(p, "/starred") return "/starred" endIf
return "/chat"
EndFunction

string function GchatFrState()
return "cls=" + GetWindowClass(GetFocus()) +
	" dom=" + GetDomainName() +
	" route=" + GchatSafeRoute() +
	" sub=" + IntToString(GetObjectSubtypeCode()) +
	" vpc=" + IntToString(IsVirtualPCCursor()) +
	" forms=" + IntToString(IsFormsModeActive()) +
	" vpcOpt=" + IntToString(GetJCFOption(OPT_VIRTUAL_PC_CURSOR)) +
	" job=" + IntToString(giGchatJob) +
	" att=" + IntToString(giGchatAttempts) +
	" trail=" + GchatFrTrailText()
EndFunction

void function GchatFrFlush(string reason)
if giGchatFrPending <= 0 && !reason return endIf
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
if giGchatFrPending > 0
	var int count = giGchatFrPending
	if count > 20 count = 20 endIf
	var int startSlot = giGchatFrHead - count + 1
	while startSlot <= 0 startSlot = startSlot + 20 endWhile
	var int idx = 0
	while idx < count
		var int slot = startSlot + idx
		while slot > 20 slot = slot - 20 endWhile
		if gaGchatFrRing[slot]
			ts.WriteLine(gaGchatFrRing[slot])
		endIf
		idx = idx + 1
	endWhile
	giGchatFrPending = 0
endIf
if reason
	ts.WriteLine("[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [CHAT] [" + reason + "] " + GchatFrState())
endIf
ts.Close()
EndFunction

void function GchatFrPush(string tag, string action, string expected, string actual, int elapsedMs, int forceFlush, optional string frozenState)
if !GchatFrActive() && !forceFlush return endIf
if !giGchatFrHead
	gaGchatFrRing = new stringArray[21]
endIf
giGchatFrHead = giGchatFrHead + 1
if giGchatFrHead > 20 giGchatFrHead = 1 endIf
var string stateStr = frozenState
if !stateStr stateStr = GchatFrState() endIf
gaGchatFrRing[giGchatFrHead] = "[" + SysGetDate("yyyy-MM-dd") + " " + SysGetTime("HH:mm:ss") + "] [CHAT] [" + tag + "] action=" + action +
	" | EXPECTED=" + expected + " | ACTUAL=" + actual + " | elapsed=" + IntToString(elapsedMs) + "ms | " + stateStr
giGchatFrPending = giGchatFrPending + 1
if forceFlush || giGchatFrPending >= 20
	GchatFrFlush(cscNull)
endIf
EndFunction

void function GchatFrExpect(string action, string expected)
GchatFrBread(action)
if !GchatFrActive() return endIf
gsGchatFrAct = action
gsGchatFrExp = expected
giGchatFrStart = GetTickCount()
EndFunction

void function GchatFrActual(string action, string actual, int isError)
if !GchatFrActive() return endIf
var int elapsed = 0
var string exp = "normal"
if gsGchatFrAct == action && giGchatFrStart > 0
	elapsed = GetTickCount() - giGchatFrStart
	if elapsed < 0 elapsed = 0 endIf
	exp = gsGchatFrExp
	gsGchatFrAct = cscNull
endIf
var string tag = "OK"
var int flushNow = isError
if isError
	tag = "MISMATCH"
elif elapsed >= 800
	tag = "STALL"
	flushNow = true
endIf
GchatFrPush(tag, action, exp, actual, elapsed, flushNow)
EndFunction

void function GchatOpenBugSnapshotDialog()
giGchatBugDlgTimer = 0
if InHJDialog() || UserBufferIsActive() return endIf
var string snapState = gsGchatBugSnapState
if StringIsBlank(snapState) snapState = GchatFrState() endIf
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile) != 0)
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
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile, true)
		giGchatFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gchatIniFile, true)
		giGchatFrMode = 1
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
	if !InputBox("Briefly describe what you pressed and what happened (no private chat text is collected):", "Send Bug Report Note", customNote)
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
	customNote = StringTrimLeadingAndTrailingBlanks(customNote)
	if !StringIsBlank(customNote)
		note = StringReplaceSubStrings(customNote, "|", "/")
	endIf
endIf
GchatFrPush("USER_BUG_SNAPSHOT", "ManualMark", "working-state", note, 0, true, snapState)
if pick == 7
	Say("Local bug snapshot saved.", ot_screen_message)
	return
endIf
GfjSendBugReportWithNote("Chat", gchatVersion, "chat", "autoSpeak=" + IntToString(IniReadInteger("Chat", "AutoSpeak", 1, gchatIniFile)) + " fr=" + IntToString(GchatFrActive()), snapState, note)
EndFunction

Script GchatMarkBugSnapshot ()
if giGchatBugDlgTimer || IsSameScript()
	if giGchatBugDlgTimer
		UnScheduleFunction(giGchatBugDlgTimer)
		giGchatBugDlgTimer = 0
	endIf
	var int curOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile) != 0)
	if curOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile, true)
		giGchatFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gchatIniFile, true)
		giGchatFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
	return
endIf
gsGchatBugSnapState = GchatFrState()
giGchatBugDlgTimer = ScheduleFunction("GchatOpenBugSnapshotDialog", 4)
EndScript

int function GchatInChat()
if GetWindowClass(GetFocus()) != "Chrome_RenderWidgetHostHWND" return false endIf
var string dom = StringLower(GetDomainName())
if StringContains(dom, "chat.google.com") return true endIf
var string path = StringLower(GetDocumentPath())
if StringContains(dom, "mail.google.com") && StringContains(path, "#chat") return true endIf
if !IsOnWebPage() return false endIf
return false
EndFunction

int function GchatAutoSpeakEnabled()
if giGchatAutoSpeak == 0
	if IniReadInteger("Chat", "AutoSpeak", 1, gchatIniFile) != 0
		giGchatAutoSpeak = 1
	else
		giGchatAutoSpeak = 2
	endIf
endIf
return giGchatAutoSpeak == 1
EndFunction

object function GchatDoc()
var object doc = GetFSXMLDomDocUnrestricted()
if !doc doc = GetFSXMLDomDoc() endIf
return doc
EndFunction

string function GchatAttr(object ByRef node, string attrName)
if !node return cscNull endIf
var object a = node.attributes.getNamedItem(attrName)
if a return a.nodeValue endIf
return cscNull
EndFunction

string function GchatCleanSpaces(string raw)
var string s = StringTrimLeadingAndTrailingBlanks(raw)
while StringContains(s, "  ")
	s = StringReplaceSubStrings(s, "  ", " ")
endWhile
return s
EndFunction

string function GchatCleanMessageLabel(string raw)
var string s = GchatCleanSpaces(raw)
if !s return cscNull endIf
while StringContains(s, " Add reaction")
	s = StringReplaceSubStrings(s, " Add reaction", "")
endWhile
s = GchatCleanSpaces(s)
s = StringReplaceSubStrings(s, " , ", ", ")
s = StringReplaceSubStrings(s, " ,", ",")
if StringEndsWith(StringLower(s), ", loading")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 9))
elif StringEndsWith(StringLower(s), " loading")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 8))
endIf
while StringRight(s, 1) == "," || StringRight(s, 1) == " "
	s = StringChopRight(s, 1)
endWhile
return StringTrimLeadingAndTrailingBlanks(s)
EndFunction

int function GchatQuietActive()
if gbGchatQuietDelete return true endIf
if giGchatQuietUntil > 0
	var int rem = giGchatQuietUntil - GetTickCount()
	if rem > 0 && rem < 3000
		return true
	endIf
	giGchatQuietUntil = 0
endIf
return false
EndFunction

void function GchatArmQuiet(int ms)
giGchatQuietUntil = GetTickCount() + ms
EndFunction

string function GchatCleanConvName(string raw)
var string s = GchatCleanSpaces(raw)
if !s return cscNull endIf
var int cutPos = StringContains(s, " Press tab for more options")
if cutPos > 1
	s = StringTrimLeadingAndTrailingBlanks(StringLeft(s, cutPos - 1))
endIf
s = StringReplaceSubStrings(s, "Press tab for more options.", "")
if StringStartsWith(StringLower(s), "unread ")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 7))
elif StringLength(s) > 6 && StringStartsWith(s, "Unread")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 6))
endIf
if StringStartsWith(StringLower(s), "away ")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 5))
elif StringLength(s) > 4 && StringStartsWith(s, "Away")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 4))
elif StringStartsWith(StringLower(s), "active ")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 7))
elif StringLength(s) > 6 && StringStartsWith(s, "Active")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 6))
elif StringStartsWith(StringLower(s), "do not disturb ")
	s = StringTrimLeadingBlanks(StringChopLeft(s, 15))
endIf
var int notifPos = StringContains(StringLower(s), " notification")
if notifPos > 1
	; Trim trailing "<N> Notification(s)" whether spaced or concatenated onto "Conversation"
	var string beforeNotif = StringTrimLeadingAndTrailingBlanks(StringLeft(s, notifPos - 1))
	while StringLength(beforeNotif) > 1 && StringContains("0123456789 ", StringRight(beforeNotif, 1))
		beforeNotif = StringChopRight(beforeNotif, 1)
	endWhile
	s = StringTrimLeadingAndTrailingBlanks(beforeNotif)
endIf
if StringEndsWith(StringLower(s), " conversation")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 13))
elif StringLength(s) > 12 && StringEndsWith(s, "Conversation")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 12))
elif StringEndsWith(StringLower(s), " space")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 6))
elif StringLength(s) > 5 && StringEndsWith(s, "Space")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 5))
elif StringEndsWith(StringLower(s), " direct message")
	s = StringTrimLeadingAndTrailingBlanks(StringChopRight(s, 15))
endIf
return StringTrimLeadingAndTrailingBlanks(s)
EndFunction

string function GchatActiveTitle()
var string t = StringTrimLeadingAndTrailingBlanks(GetWindowName(GetAppMainWindow(GetFocus())))
var int idx = StringContains(t, " - Chat - ")
if idx > 1
	return StringTrimLeadingAndTrailingBlanks(StringLeft(t, idx - 1))
endIf
idx = StringContains(t, " - Google Chrome")
if idx > 1
	t = StringTrimLeadingAndTrailingBlanks(StringLeft(t, idx - 1))
endIf
idx = StringContains(t, " - Microsoft Edge")
if idx > 1
	t = StringTrimLeadingAndTrailingBlanks(StringLeft(t, idx - 1))
endIf
if StringLower(t) == "chat" return "Chat Home" endIf
return t
EndFunction

string function GchatActiveKind()
var string p = StringLower(GetDocumentPath())
if StringContains(p, "/space/") || StringContains(p, "/room/")
	return "Space"
elif StringContains(p, "/dm/")
	return "Direct chat"
endIf
return "Chat"
EndFunction

int function GchatInAnyEdit()
var int sub = GetObjectSubtypeCode()
return sub == wt_edit || sub == wt_multiline_edit || sub == wt_editCombo
EndFunction

int function GchatInComposeBox()
var int sub = GetObjectSubtypeCode()
if sub == wt_edit || sub == wt_multiline_edit
	var string cls = " " + GetObjectIA2Attribute("class") + " "
	if StringContains(cls, " hj99tb ") || StringContains(cls, " editable ")
		return true
	endIf
endIf
return false
EndFunction

void function GchatInvalidateMsgCache()
giGchatCacheStamp = 0
gsGchatCachePath = cscNull
giGchatMsgCacheCount = 0
EndFunction

void function GchatInvalidateListCache()
giGchatListStamp = 0
giGchatListCount = 0
EndFunction

string function GchatExtractSender(object ByRef n)
if !n return cscNull endIf
var object sBtn = n.selectSingleNode(".//Button[contains(concat(' ',@class,' '),' ZTmjQb ')]")
if sBtn
	var string sName = GchatAttr(sBtn, "name")
	if !sName sName = GetXMLDomNodeText(sBtn) endIf
	sName = GchatCleanSpaces(sName)
	if sName return sName endIf
endIf
var object sTxt = n.selectSingleNode(".//*[contains(concat(' ',@class,' '),' klxd8e ')]")
if sTxt
	var string tName = GchatAttr(sTxt, "name")
	if !tName tName = GetXMLDomNodeText(sTxt) endIf
	tName = GchatCleanSpaces(tName)
	if tName return tName endIf
endIf
return cscNull
EndFunction

string function GchatExtractNodeText(object ByRef n, string knownSender)
if !n return cscNull endIf
var string lowSender = StringLower(knownSender)
var object parts = n.selectNodes(".//Text | .//Link | .//Edit")
if parts && parts.length > 0
	var string joined = cscNull
	var int pIdx = 0
	var int pCount = parts.length
	while pIdx < pCount
		var object pNode = parts.item(pIdx)
		var string piece = GchatCleanSpaces(GetXMLDomNodeText(pNode))
		var string lowP = StringLower(piece)
		if piece && piece != "," && lowP != "loading" && lowP != "add reaction" &&
			lowP != "update" && lowP != "cancel" && lowP != "formatting options" &&
			lowP != "add emoji" && lowP != "add gif or sticker" && lowP != "upload file" &&
			lowP != "edit message" &&
			!(pIdx == 0 && lowSender && lowP == lowSender)
			if !joined
				joined = piece
			else
				joined = joined + ", " + piece
			endIf
		endIf
		pIdx = pIdx + 1
	endWhile
	if joined
		joined = GchatCleanMessageLabel(joined)
		if knownSender && !StringStartsWith(StringLower(joined), lowSender + ":")
			if StringStartsWith(StringLower(joined), lowSender + " ")
				joined = knownSender + ": " + StringTrimLeadingBlanks(StringChopLeft(joined, StringLength(knownSender) + 1))
			else
				joined = knownSender + ": " + joined
			endIf
		endIf
		return joined
	endIf
endIf
var string fallback = GchatAttr(n, "aria-label")
if !fallback fallback = GchatAttr(n, "name") endIf
if !fallback fallback = GetXMLDomNodeText(n) endIf
fallback = GchatCleanMessageLabel(fallback)
if knownSender && fallback && !StringStartsWith(StringLower(fallback), lowSender + ":")
	if StringStartsWith(StringLower(fallback), lowSender + " ")
		fallback = knownSender + ": " + StringTrimLeadingBlanks(StringChopLeft(fallback, StringLength(knownSender) + 1))
	else
		fallback = knownSender + ": " + fallback
	endIf
endIf
return fallback
EndFunction

int function GchatRefreshMessages(optional int forceRefresh)
var string curPath = GetDocumentPath()
var int age = GetTickCount() - giGchatCacheStamp
if !forceRefresh && giGchatCacheStamp > 0 && age >= 0 && age < 600 && curPath == gsGchatCachePath && giGchatMsgCacheCount > 0
	return giGchatMsgCacheCount
endIf
var object doc = GchatDoc()
if !doc return 0 endIf
var object nodes = doc.selectNodes(gchatMsgNodes)
if !nodes || nodes.length <= 0
	giGchatMsgCacheCount = 0
	giGchatCacheStamp = GetTickCount()
	gsGchatCachePath = curPath
	return 0
endIf
var int total = nodes.length
var int take = total
if take > 25 take = 25 endIf
var int startIdx = total - take
; Walk forward (oldest -> newest) so grouped continuation messages inherit their sender.
var string curSender = cscNull
var int seedIdx = startIdx - 5
if seedIdx < 0 seedIdx = 0 endIf
while seedIdx < startIdx
	var string sSeed = GchatExtractSender(nodes.item(seedIdx))
	if sSeed curSender = sSeed endIf
	seedIdx = seedIdx + 1
endWhile
var stringArray chrono = new stringArray[take + 1]
var int chronoCount = 0
var int i = startIdx
while i < total
	var object n = nodes.item(i)
	var string s = GchatExtractSender(n)
	if s curSender = s endIf
	var string label = GchatExtractNodeText(n, curSender)
	if label
		chronoCount = chronoCount + 1
		chrono[chronoCount] = label
	endIf
	i = i + 1
endWhile
gaGchatMsgCache = new stringArray[chronoCount + 1]
var int slot = 1
while slot <= chronoCount
	; Newest-first: slot 1 = latest message (chrono[chronoCount])
	gaGchatMsgCache[slot] = chrono[chronoCount - slot + 1]
	slot = slot + 1
endWhile
giGchatMsgCacheCount = chronoCount
giGchatCacheStamp = GetTickCount()
gsGchatCachePath = curPath
return chronoCount
EndFunction

void function GchatCancelJob()
if giGchatTimer
	UnScheduleFunction(giGchatTimer)
	giGchatTimer = 0
endIf
giGchatJob = gchatJobNone
giGchatAttempts = 0
gbGchatQuietDelete = false
EndFunction

void function GchatStartJob(int job, optional int attempts, optional int delayTicks)
GchatFrBread("Job:" + IntToString(job))
GchatCancelJob()
ghGchatDoc = GetFocus()
ghGchatBrowser = GetAppMainWindow(ghGchatDoc)
giGchatJob = job
if attempts > 0
	giGchatAttempts = attempts
else
	giGchatAttempts = 12
endIf
var int waitTicks = delayTicks
if waitTicks <= 0 waitTicks = 2 endIf
giGchatTimer = ScheduleFunction("GchatRunJob", waitTicks)
EndFunction

void function GchatRunJob()
giGchatTimer = 0
if !giGchatJob return endIf
var int tickStart = GetTickCount()
var int activeJob = giGchatJob
if !GchatInChat() || GetAppMainWindow(GetFocus()) != ghGchatBrowser
	GchatCancelJob()
	return
endIf
if giGchatJob == gchatJobClickFocused
	GchatClickFocusedObject()
	GchatStartJob(gchatJobFocusCompose, 14, 3)
	return
elif giGchatJob == gchatJobFocusCompose
	var string curPath = GetDocumentPath()
	var string curTitle = GchatActiveTitle()
	var int routeChanged = (curPath != gsGchatPrevPath) || (StringLower(curTitle) != StringLower(gsGchatPrevTitle))
	; Wait for Google Chat to actually switch conversations before declaring success
	; (allow completion after 6 ticks if user re-opened the already-active conversation).
	if (routeChanged || giGchatAttempts <= 8) && GchatFocusComposeInput(false)
		var string openedName = GchatActiveKind() + ": " + curTitle
		gsGchatPendingLabel = cscNull
		; Seed latest message silently so switching chats does not auto-speak old history.
		if GchatRefreshMessages(true) > 0
			gsGchatLastNewestMsg = gaGchatMsgCache[1]
			gsGchatLastRoute = curPath
		endIf
		GchatArmQuiet(450)
		Say(openedName + ". Message input.", ot_screen_message)
		GchatFrActual("OpenConversation", "compose-focused", false)
		GchatCancelJob()
		return
	endIf
elif giGchatJob == gchatJobCreateSpace
	var object doc = GchatDoc()
	if doc
		var object spEd = doc.selectSingleNode(gchatSpaceNameEdit)
		if spEd
			var string edId = GchatAttr(spEd, "fsID")
			if edId
				PerformActionOnElementWithID(Action_setFocus, hexToDec(edId))
			endIf
			Say("Enter space name.", ot_screen_message)
			GchatCancelJob()
			return
		endIf
		var object spItem = doc.selectSingleNode(gchatCreateSpaceItem)
		if spItem
			var string spId = GchatAttr(spItem, "fsID")
			if spId
				PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(spId))
			endIf
		endIf
	endIf
elif giGchatJob == gchatJobDeleteOpenMenu
	gbGchatQuietDelete = true
	if GchatInvokeFocusedRowOptions()
		GchatStartJob(gchatJobDeletePickItem, 16, 1)
		gbGchatQuietDelete = true
		return
	endIf
elif giGchatJob == gchatJobDeletePickItem
	gbGchatQuietDelete = true
	; Use UIA directly from the focused menu item. Wait for focus to actually land on bestItem
	; BEFORE pressing Enter so we NEVER accidentally press Enter on "Mark as unread"!
	var object curEl = FSUIAGetFocusedElement()
	if curEl && curEl.controlType == UIA_MenuItemControlTypeId
		var string curMName = GchatCleanSpaces(curEl.name)
		var string lowCurM = StringLower(curMName)
		if StringContains(lowCurM, "delete") || StringStartsWith(lowCurM, "leave") || StringStartsWith(lowCurM, "hide")
			TypeKey("Enter")
			gsGchatPendingLabel = curMName
			GchatInvalidateListCache()
			if StringStartsWith(lowCurM, "hide")
				; "Hide conversation" has no modal confirmation dialog.
				GchatStartJob(gchatJobDeleteFinish, 6, 3)
			else
				GchatStartJob(gchatJobDeleteConfirm, 20, 1)
			endIf
			gbGchatQuietDelete = true
			return
		endIf
	endIf
	var object menuRoot = curEl
	var int d = 0
	while menuRoot && d < 8
		if menuRoot.controlType == UIA_MenuControlTypeId || StringContains(" " + menuRoot.className + " ", " O68mGe ")
			d = 8
		else
			menuRoot = FSUIAGetParentOfElement(menuRoot)
			d = d + 1
		endIf
	endWhile
	if !menuRoot menuRoot = FSUIAGetParentOfElement(curEl) endIf
	if menuRoot
		var object miCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_MenuItemControlTypeId)
		if miCond
			var object mItems = menuRoot.FindAll(TreeScope_Descendants, miCond)
			if mItems && mItems.count > 0
				var int mIdx = 0
				var object bestItem = Null()
				var string bestLabel = cscNull
				while mIdx < mItems.count
					var object mNode = mItems(mIdx)
					var string mName = GchatCleanSpaces(mNode.name)
					var string lowM = StringLower(mName)
					if StringContains(lowM, "delete") || StringStartsWith(lowM, "leave")
						bestItem = mNode
						bestLabel = mName
						mIdx = mItems.count
					elif !bestItem && StringStartsWith(lowM, "hide")
						bestItem = mNode
						bestLabel = mName
					endIf
					mIdx = mIdx + 1
				endWhile
				if bestItem
					; Focus bestItem now; next 100ms tick verifies focus landed before pressing Enter.
					bestItem.SetFocus()
					gsGchatPendingLabel = bestLabel
				elif StringContains(StringLower(GchatCleanSpaces(menuRoot.name)), "home") || giGchatAttempts <= 12
					; Menu is open (e.g. Home item menu) and has no Delete/Leave/Hide option; close cleanly.
					TypeKey("Escape")
					gbGchatQuietDelete = false
					GchatCancelJob()
					if StringContains(StringLower(GchatCleanSpaces(menuRoot.name)), "home")
						Say("Delete is only available from the sidebar conversation list, not Home. Press Escape to open the sidebar list.", ot_screen_message)
					else
						Say("Delete or Leave is not available for this item.", ot_screen_message)
					endIf
					return
				endIf
			endIf
		endIf
	endIf
elif giGchatJob == gchatJobDeleteConfirm
	gbGchatQuietDelete = true
	var object cFocus = FSUIAGetFocusedElement()
	; Google Chat focuses the confirmation "Delete"/"Leave" button directly inside its modal dialog.
	if cFocus && cFocus.controlType == UIA_ButtonControlTypeId
		var string focName = StringLower(GchatCleanSpaces(cFocus.name))
		if focName == "delete" || focName == "delete conversation" || focName == "delete direct message" ||
			focName == "leave" || focName == "leave space" || focName == "yes, leave" || focName == "hide"
			TypeKey("Enter")
			GchatInvalidateListCache()
			GchatStartJob(gchatJobDeleteFinish, 6, 3)
			gbGchatQuietDelete = true
			return
		endIf
	endIf
	var object dlgRoot = cFocus
	var int dd = 0
	while dlgRoot && dd < 10
		if dlgRoot.ariaRole == "dialog" || dlgRoot.ariaRole == "alertdialog" || dlgRoot.controlType == UIA_WindowControlTypeId
			dd = 10
		else
			dlgRoot = FSUIAGetParentOfElement(dlgRoot)
			dd = dd + 1
		endIf
	endWhile
	if dlgRoot
		var object bCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
		if bCond
			var object cBtns = dlgRoot.FindAll(TreeScope_Descendants, bCond)
			if cBtns && cBtns.count > 0
				var int cIdx = 0
				while cIdx < cBtns.count
					var object cBtn = cBtns(cIdx)
					var string cName = GchatCleanSpaces(cBtn.name)
					var string lowC = StringLower(cName)
					if lowC == "delete" || lowC == "delete conversation" || lowC == "delete direct message" ||
						lowC == "leave" || lowC == "leave space" || lowC == "yes, leave" || lowC == "hide"
						; Focus button; next 100ms tick verifies focus and presses Enter.
						cBtn.SetFocus()
						cIdx = cBtns.count
					endIf
					cIdx = cIdx + 1
				endWhile
			endIf
		endIf
	endIf
	if giGchatAttempts <= 1
		; Before reporting error, check if the conversation already disappeared without a modal dialog.
		GchatInvalidateListCache()
		var stringArray chkLabels
		var stringArray chkIds
		var int chkCount = GchatGetConvList(chkLabels, chkIds, true)
		gbGchatQuietDelete = false
		GchatCancelJob()
		StopSpeech()
		if giGchatDeletedCount > 0 && chkCount < giGchatDeletedCount
			var int nxt = giGchatListIdx
			if nxt < 1 nxt = 1 endIf
			if nxt > chkCount nxt = chkCount endIf
			if !GchatFocusConvAt(nxt, "Deleted.", false)
				Say("Deleted.", ot_screen_message)
			endIf
		else
			Say("Could not confirm delete.", ot_error)
		endIf
		return
	endIf
elif giGchatJob == gchatJobDeleteFinish
	; Wait for positive evidence that Google Chat removed the deleted row from the sidebar.
	; Uses forceRefresh=true to populate the cache ONCE, then GchatFocusConvAt reuses that cache (0ms!).
	var stringArray fLabels
	var stringArray fIds
	var int fCount = GchatGetConvList(fLabels, fIds, true)
	var int removed = false
	if giGchatDeletedCount > 0 && fCount < giGchatDeletedCount
		removed = true
	elif fCount > 0 && gsGchatDeletedName
		var int checkIdx = giGchatListIdx
		if checkIdx < 1 checkIdx = 1 endIf
		if checkIdx > fCount checkIdx = fCount endIf
		if !StringContains(StringLower(fLabels[checkIdx]), gsGchatDeletedName)
			removed = true
		endIf
	endIf
	if removed || giGchatAttempts <= 1
		gbGchatQuietDelete = false
		GchatCancelJob()
		StopSpeech()
		if fCount > 0
			var int nextIdx = giGchatListIdx
			if nextIdx < 1 nextIdx = 1 endIf
			if nextIdx > fCount nextIdx = fCount endIf
			if !GchatFocusConvAt(nextIdx, "Deleted.", false)
				Say("Deleted.", ot_screen_message)
			endIf
		else
			Say("Deleted.", ot_screen_message)
		endIf
		return
	endIf
elif giGchatJob == gchatJobBrowseOpen
	if GchatFocusBrowseSearch(false)
		GchatCancelJob()
		Say("Browse spaces. Type to search, press Down Arrow to browse spaces, or Escape to return.", ot_screen_message)
		return
	endIf
elif giGchatJob == gchatJobBrowseToResults
	GchatCancelJob()
	if !GchatFocusBrowseAt(1, "Search results.")
		Say("No spaces found. Edit your search or press Escape to return.", ot_screen_message)
	endIf
	return
elif giGchatJob == gchatJobBrowsePreview
	var object pDoc = GchatDoc()
	if pDoc
		var object pvJoinBtn = pDoc.selectSingleNode(gchatBrowseJoinBtn)
		var object pvCloseBtn = pDoc.selectSingleNode(gchatBrowsePreviewCloseBtn)
		if pvJoinBtn || pvCloseBtn
			GchatCancelJob()
			GchatPromptBrowseAction()
			return
		endIf
	endIf
	if giGchatAttempts <= 1
		GchatCancelJob()
		Say("Could not open space preview.", ot_error)
		return
	endIf
endIf
var int tickElapsed = GetTickCount() - tickStart
if tickElapsed >= 450
	GchatFrPush("STALL", "GchatRunJob:" + IntToString(activeJob), "tick<450ms", "tick-blocked", tickElapsed, true)
endIf
giGchatAttempts = giGchatAttempts - 1
if giGchatAttempts > 0
	if giGchatJob == gchatJobDeleteOpenMenu || giGchatJob == gchatJobDeletePickItem || giGchatJob == gchatJobDeleteConfirm
		giGchatTimer = ScheduleFunction("GchatRunJob", 1)
	elif giGchatJob == gchatJobDeleteFinish
		giGchatTimer = ScheduleFunction("GchatRunJob", 2)
	else
		giGchatTimer = ScheduleFunction("GchatRunJob", 4)
	endIf
else
	GchatFrPush("TIMEOUT", "GchatRunJob:" + IntToString(activeJob), "job-complete", "attempts-exhausted", tickElapsed, true)
	GchatCancelJob()
endIf
EndFunction

void function GchatSetVpc(int onOff)
SetJCFOption(OPT_VIRTUAL_PC_CURSOR, onOff)
EndFunction

int function GchatInMenu()
var int sub = GetObjectSubtypeCode()
return sub == wt_menu || sub == wt_contextMenu
EndFunction

void function GchatScheduleVpcOff()
if giGchatVpcTimer
	UnScheduleFunction(giGchatVpcTimer)
	giGchatVpcTimer = 0
endIf
if gbGchatSuspended || !GchatInChat() || InHJDialog() || UserBufferIsActive() return endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GchatSetVpc(0)
endIf
giGchatVpcPasses = 3
giGchatVpcTimer = ScheduleFunction("GchatRunVpcOffGuard", 4)
EndFunction

void function GchatRunVpcOffGuard()
giGchatVpcTimer = 0
if gbGchatSuspended || gbGchatHelpViewerActive || !GchatInChat() || InHJDialog() || UserBufferIsActive()
	giGchatVpcPasses = 0
	return
endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GchatSetVpc(0)
endIf
if giGchatVpcPasses > 1
	giGchatVpcPasses = giGchatVpcPasses - 1
	giGchatVpcTimer = ScheduleFunction("GchatRunVpcOffGuard", 4)
else
	giGchatVpcPasses = 0
endIf
EndFunction

void function GchatScheduleWatch()
if giGchatWatchTimer
	UnScheduleFunction(giGchatWatchTimer)
	giGchatWatchTimer = 0
endIf
if gbGchatSuspended || !GchatAutoSpeakEnabled() return endIf
giGchatWatchTimer = ScheduleFunction("GchatPollIncoming", 20)
EndFunction

void function GchatPollIncoming()
giGchatWatchTimer = 0
if gbGchatSuspended || !GchatAutoSpeakEnabled() || !GchatInChat() || InHJDialog() || UserBufferIsActive() || giGchatJob
	return
endIf
var string curRoute = GetDocumentPath()
var string safe = GchatSafeRoute()
if safe == "/space" || safe == "/dm"
	var int n = GchatRefreshMessages(true)
	if n > 0
		var string newest = gaGchatMsgCache[1]
		if curRoute != gsGchatLastRoute || StringIsBlank(gsGchatLastNewestMsg)
			gsGchatLastRoute = curRoute
			gsGchatLastNewestMsg = newest
		elif newest != gsGchatLastNewestMsg
			gsGchatLastNewestMsg = newest
			; Avoid re-announcing messages we just sent ourselves ("You ...").
			if !StringStartsWith(StringLower(newest), "you ")
				Say(newest, ot_screen_message)
			endIf
		endIf
	endIf
endIf
GchatScheduleWatch()
EndFunction

void function MenuModeEvent(handle winHandle, int mode)
if GchatQuietActive() return endIf
MenuModeEvent(winHandle, mode)
EndFunction

int function FocusRedirectedOnFocusChangedEventEx (
	handle hwndFocus, int nObject, int nChild,
	handle hwndPrevFocus, int nPrevObject, int nPrevChild,
	int nChangeDepth)
if GchatQuietActive() return true endIf
return FocusRedirectedOnFocusChangedEventEx (hwndFocus, nObject, nChild, hwndPrevFocus, nPrevObject, nPrevChild, nChangeDepth)
EndFunction

void function SayObjectTypeAndText(optional int nLevel, int includeContainerName, int drawHighLight)
if GchatQuietActive() return endIf
SayObjectTypeAndText(nLevel, includeContainerName, drawHighLight)
EndFunction

int function ShouldProcessLiveRegion(string text, string attribs)
if GchatQuietActive() return false endIf
return ShouldProcessLiveRegion(text, attribs)
EndFunction

int function SpeakLiveRegionEvent(string text, int suggestedOutputType, int containsSpeechMarkup)
if GchatQuietActive() return false endIf
return SpeakLiveRegionEvent(text, suggestedOutputType, containsSpeechMarkup)
EndFunction

void function FocusChangedEvent(handle FocusWindow, handle PrevWindow)
if GchatQuietActive() return endIf
FocusChangedEvent(FocusWindow, PrevWindow)
EndFunction

void function AutoStartEvent()
AutoStartEvent()
GchatInvalidateMsgCache()
GchatScheduleVpcOff()
GchatScheduleWatch()
EndFunction

void function AutoFinishEvent()
if giGchatFrPending > 0
	GchatFrFlush(cscNull)
endIf
if giGchatWatchTimer
	UnScheduleFunction(giGchatWatchTimer)
	giGchatWatchTimer = 0
endIf
if giGchatVpcTimer
	UnScheduleFunction(giGchatVpcTimer)
	giGchatVpcTimer = 0
	giGchatVpcPasses = 0
endIf
if !InHJDialog()
	GchatCancelJob()
endIf
AutoFinishEvent()
EndFunction

void function DocumentLoadedEvent()
GchatInvalidateMsgCache()
GchatInvalidateListCache()
if !gbGchatSuspended && GchatInChat()
	GchatScheduleVpcOff()
	GchatScheduleWatch()
	return
endIf
DocumentLoadedEvent()
EndFunction
