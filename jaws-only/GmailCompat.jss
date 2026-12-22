; Compatibility helpers for JAWS 2027 builds whose vendor Gmail.jss does not yet
; define Gmail grid helpers or conversation-message virtualization.

prototype void function RestrictToElementsWithUniqueIDs(intArray ids, int idsCount)
prototype void function MoveToElementWithUniqueID(int id)
prototype void function GfjSendTrace(string eventName)
prototype int function GfjRestoreKnownReaderBody()
prototype int function GfjOpeningReader()
prototype int function GfjDeferShellVirtualize(int messageID)
prototype int function GfjBeginAutoBodyRead()
prototype int function GfjHandleQuickNavKeyMode()
prototype void function GfjRestoreManageSpeech()
prototype void function GfjOnAutoFinish()
prototype int function GfjHandleInlineDraftFocus()

globals
	int gbConversationMessageIsVirtualized,
	int giVirtualizedConversationMessageID,
	int giSavedVPCMode,
	int giSavedQuickNavKeyMode,
	int gbSilentVPCToggle

string function GetGMailNodeAttribute(object ByRef node, string attrName)
if !node return cscNull endIf
var object attr = node.attributes.GetNamedItem(attrName)
if !attr return cscNull endIf
return attr.nodeValue
EndFunction

int function IsFocusOnMenu()
var int role = GetObjectRole()
if role == ROLE_SYSTEM_MENUPOPUP || role == ROLE_SYSTEM_MENUITEM || role == ROLE_SYSTEM_MENUBAR
	return true
endIf
var string roles = GetObjectIA2Attribute("xml-roles")
return StringContains(roles, "menu")
EndFunction

int function SetFocusToGMailXMLDomElement(object ByRef node)
if !node return false endIf
var string id = GetGMailNodeAttribute(node, "fsID")
if !id return false endIf
var object cur = GetFSXMLElementNode()
if cur && GetGMailNodeAttribute(cur, "fsID") == id
	SayObjectTypeAndText()
	return true
endIf
return PerformActionOnElementWithID(Action_setFocus, hexToDec(id))
EndFunction

object function GetGMailFocusedGridRow(object ByRef doc)
if !doc doc = GetFSXMLDomDoc() endIf
if !doc return Null() endIf
var object row = GetXMLDomDocFocusAncestorElementWithNodeName("Row")
if !row return Null() endIf
if !row.selectSingleNode("TableCell[@role='gridcell']") return Null() endIf
return row
EndFunction

object function GetGMailFocusedMessageGrid(object ByRef doc)
if !IsOnWebPage() || StringStartsWith(GetWindowClass(GetFocus()), "Chrome_WidgetWin") return Null() endIf
var int subtype = GetObjectSubtypeCode()
if subtype != wt_row && subtype != wt_checkBox && subtype != wt_grid && subtype != wt_table &&
	subtype != wt_tableCell && subtype != wt_link
	var object uiaFocus = FSUIAGetFocusedElement()
	if !uiaFocus || (uiaFocus.ariaRole != "grid" && uiaFocus.ariaRole != "row" &&
		!FSUIAGetAncestorOfAriaRole(uiaFocus, "grid"))
		return Null()
	endIf
endIf
doc = GetFSXMLDomDoc()
if !doc return Null() endIf
var object grid = GetXMLDomDocFocusAncestorElementWithNodeName("Grid")
if !grid
	var object focused = FSUIAGetFocusedElement()
	if focused
		var object gridElem = focused
		if gridElem.ariaRole != "grid" gridElem = FSUIAGetAncestorOfAriaRole(focused, "grid") endIf
		if gridElem && gridElem.automationId
			grid = doc.selectSingleNode("//MainRegion//Grid[@id='" + gridElem.automationId + "']")
		endIf
	endIf
endIf
if !grid return Null() endIf
if !grid.selectSingleNode("ancestor::MainRegion") return Null() endIf
if !grid.selectSingleNode(".//Row[@role='row' and .//CheckBox]") &&
	!grid.selectSingleNode(".//Row[TableCell[@role='gridcell'] and .//CheckBox]")
	return Null()
endIf
return grid
EndFunction

int function IsGMailThreadMessageAtLevel(int level)
var int subtype = GetObjectSubtypeCode(SOURCE_CACHED_DATA, level)
var string roles = GetObjectIA2Attribute("xml-roles", level)
if subtype != wt_listItem && !StringContains(roles, "listitem") return false endIf
var int i, int depth = GetAncestorCount()
for i = level + 1 to depth
	if GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region ||
		StringContains(GetObjectIA2Attribute("xml-roles", i), "main")
		return true
	endIf
endFor
return false
EndFunction

int function GetFocusedGMailThreadMessageID(optional int ByRef outLevel)
if !IsOnWebPage() return 0 endIf
var int i, int depth = GetAncestorCount()
for i = 0 to depth
	if IsGMailThreadMessageAtLevel(i)
		outLevel = i
		return GetObjectIA2UniqueID(i)
	endIf
endFor
return 0
EndFunction

void function SilentlyToggleVPC(int mode)
gbSilentVPCToggle = true
if mode && IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
endIf
if !mode && IsVirtualDocumentViewRestricted()
	Refresh()
endIf
if GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != mode
	SetJcfOption(OPT_VIRTUAL_PC_CURSOR, mode)
endIf
gbSilentVPCToggle = false
EndFunction

void function VirtualCursorChangedEvent(int vCursorSetting)
if gbSilentVPCToggle return endIf
VirtualCursorChangedEvent(vCursorSetting)
EndFunction

int function RestrictToConversationMessage(int messageID)
if !messageID return false endIf
var intArray ids = new intArray[1]
ids[1] = messageID
GfjSendTrace("restrict-request:" + IntToString(messageID))
RestrictToElementsWithUniqueIDs(ids, 1)
GfjSendTrace("restrict-flag:" + IntToString(IsVirtualDocumentViewRestricted()))
return true
EndFunction

void function RestoreConversationMessageRestriction()
if gbConversationMessageIsVirtualized && giVirtualizedConversationMessageID
	if IsFormsModeActive() TurnOffFormsMode(FormsModeEventSpeechSilent) endIf
	if !IsVirtualPCCursor() SilentlyToggleVPC(1) endIf
	if !GfjRestoreKnownReaderBody() RestrictToConversationMessage(giVirtualizedConversationMessageID) endIf
endIf
EndFunction

void function SetQuickNavKeyModeForConversationMessage(int mode)
if GfjHandleQuickNavKeyMode() return endIf
if mode == 1
	giSavedQuickNavKeyMode = GetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE)
	SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, 0)
elif mode == 2
	SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, giSavedQuickNavKeyMode)
endIf
EndFunction

void function VirtualizeConversationMessage(int messageID)
if GfjDeferShellVirtualize(messageID) return endIf
if !gbConversationMessageIsVirtualized
	giSavedVPCMode = GetJcfOption(OPT_VIRTUAL_PC_CURSOR)
endIf
if IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
endIf
if GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 1 || !IsVirtualPCCursor()
	SilentlyToggleVPC(1)
endIf
if RestrictToConversationMessage(messageID)
	gbConversationMessageIsVirtualized = true
	giVirtualizedConversationMessageID = messageID
	SetQuickNavKeyModeForConversationMessage(1)
endIf
EndFunction

void function DevirtualizeConversationMessage()
if !gbConversationMessageIsVirtualized
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	return
endIf
gbConversationMessageIsVirtualized = false
giVirtualizedConversationMessageID = 0
SetQuickNavKeyModeForConversationMessage(2)
if IsVirtualDocumentViewRestricted() Refresh() endIf
SilentlyToggleVPC(giSavedVPCMode)
EndFunction

int function HandleConversationMessageFocus()
var int messageLevel
var int messageID = GetFocusedGMailThreadMessageID(messageLevel)
GfjSendTrace("focus:" + IntToString(messageID) + ":" + IntToString(messageLevel))
if !messageID
	if gbConversationMessageIsVirtualized && !IsFocusOnMenu() && !GfjOpeningReader()
		DevirtualizeConversationMessage()
	endIf
	return false
endIf
if IsFocusOnMenu() return false endIf
if messageLevel > 0 && GfjHandleInlineDraftFocus() return false endIf
; Virtual movement can report a fresh focus event on the same shell.
; Reapplying restriction here resets the virtual cursor to the header.
if gbConversationMessageIsVirtualized && giVirtualizedConversationMessageID == messageID && IsVirtualPCCursor() && IsVirtualDocumentViewRestricted()
	if messageLevel == 0 return true endIf
	return false
endIf
if !gbConversationMessageIsVirtualized || giVirtualizedConversationMessageID != messageID
	VirtualizeConversationMessage(messageID)
elif !IsVirtualDocumentViewRestricted()
	RestoreConversationMessageRestriction()
endIf
if messageLevel == 0
	if GfjOpeningReader() return true endIf
	if GfjBeginAutoBodyRead() return true endIf
	;The focus is on the message itself
	PerformScript TopOfFile()
	PerformScript SayAll()
	return true
endIf
return false
EndFunction

void function ProcessEventOnFocusChangedEventEx(
	handle hwndFocus, int nObject, int nChild,
	handle hwndPrevFocus, int nPrevObject, int nPrevChild,
	int nChangeDepth, string sClass, int nType)
if HandleConversationMessageFocus() return endIf
ProcessEventOnFocusChangedEventEx(hwndFocus, nObject, nChild, hwndPrevFocus, nPrevObject, nPrevChild, nChangeDepth, sClass, nType)
EndFunction

void function AutoFinishEvent()
GfjOnAutoFinish()
DevirtualizeConversationMessage()
AutoFinishEvent()
EndFunction
