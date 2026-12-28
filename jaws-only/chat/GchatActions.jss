; Google Chat & Spaces for JAWS 1.4.0 - MSN/AIM-style actions, Alt+1..0 reader, unified switcher.

int function GchatFocusComposeInput(optional int announce)
if gbGchatSuspended || !GchatInChat() return false endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GchatSetVpc(0)
endIf
if GchatInComposeBox()
	if announce Say("Message input.", ot_screen_message) endIf
	return true
endIf
var object doc = GchatDoc()
if !doc return false endIf
var object nodes = doc.selectNodes(gchatComposeNodes)
if !nodes || nodes.length <= 0 return false endIf
; Prefer the last visible compose box (thread reply or main chat input).
var object ed = nodes.item(nodes.length - 1)
var string fsID = GchatAttr(ed, "fsID")
if !fsID return false endIf
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
if PerformActionOnElementWithID(Action_setFocus, decID)
	if announce Say("Message input.", ot_screen_message) endIf
	return true
endIf
return false
EndFunction

void function GchatReadRecent(int index)
GchatFrBread("Alt+" + IntToString(index))
if gbGchatSuspended || !GchatInChat()
	Say("Google Chat scripts are paused.", ot_error)
	return
endIf
var int count = GchatRefreshMessages(false)
if count <= 0
	count = GchatRefreshMessages(true)
endIf
if count <= 0
	Say("No messages in this conversation. Press Control+K to choose a chat or space.", ot_error)
	return
endIf
if index > count
	Say("Only " + IntToString(count) + " messages loaded in this chat.", ot_error)
	return
endIf
var string msg = gaGchatMsgCache[index]
gsGchatLastReadMsg = msg
if IsSameScript()
	CopyToClipboard(msg)
	Say("Copied message " + IntToString(index) + ".", ot_screen_message)
	return
endIf
Say(msg, ot_screen_message)
EndFunction

int function GchatClickFocusedObject()
var int iLeft, int iRight, int iTop, int iBottom
if !GetObjectRect(iLeft, iRight, iTop, iBottom) return false endIf
if iRight <= iLeft || iBottom <= iTop return false endIf
var int cx = iLeft + ((iRight - iLeft) / 4)
if cx <= iLeft cx = (iLeft + iRight) / 2 endIf
var int cy = (iTop + iBottom) / 2
SaveCursor()
JAWSCursor()
MoveTo(cx, cy)
LeftMouseButton()
RestoreCursor()
return true
EndFunction

void function GchatOpenConversationByID(string fsID, string label)
if !fsID return endIf
GchatFrExpect("OpenConversation", "focus-chat-compose")
gsGchatPendingLabel = label
gsGchatPrevTitle = GchatActiveTitle()
gsGchatPrevPath = GetDocumentPath()
GchatInvalidateMsgCache()
GchatArmQuiet(600)
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
PerformActionOnElementWithID(Action_setFocus, decID)
GchatStartJob(gchatJobClickFocused, 6, 2)
EndFunction

void function GchatShowConversationSwitcher(int filterMode)
; filterMode: 0 = All (Unified DMs + Spaces), 1 = Direct Messages only, 2 = Spaces only, 3 = Jump to first Unread
GchatFrBread("Switcher:" + IntToString(filterMode))
if gbGchatSuspended || !GchatInChat()
	Say("Google Chat scripts are paused.", ot_error)
	return
endIf
var object doc = GchatDoc()
if !doc
	Say("Could not read Google Chat sidebar.", ot_error)
	return
endIf
var object items = doc.selectNodes(gchatConvItems)
var int total = 0
if items total = items.length endIf
var stringArray unreadLabels = new stringArray[total + 2]
var stringArray unreadIds = new stringArray[total + 2]
var int unreadCount = 0
var stringArray normalLabels = new stringArray[total + 2]
var stringArray normalIds = new stringArray[total + 2]
var int normalCount = 0
var int i = 0
while i < total
	var object item = items.item(i)
	var string itemIdAttr = StringLower(GchatAttr(item, "id"))
	var object link = item.selectSingleNode(".//Link[contains(concat(' ',@class,' '),' LoYJxb ')]")
	if !link link = item endIf
	var string fsID = GchatAttr(link, "fsID")
	var string rawName = GchatAttr(link, "name")
	if !rawName rawName = GchatAttr(item, "name") endIf
	if !rawName rawName = GetXMLDomNodeText(link) endIf
	var string lowRaw = StringLower(rawName)
	var int isSpace = StringContains(itemIdAttr, "space/") || StringContains(lowRaw, " space ") || StringEndsWith(lowRaw, " space")
	var int isDirect = !isSpace
	var int isUnread = StringContains(lowRaw, "unread") || StringContains(lowRaw, "new message")
	var int includeItem = true
	if filterMode == 1 && !isDirect includeItem = false endIf
	if filterMode == 2 && !isSpace includeItem = false endIf
	if filterMode == 3 && !isUnread includeItem = false endIf
	var string cleanName = GchatCleanConvName(rawName)
	if includeItem && fsID && cleanName
		var string prefix = "Direct: "
		if isSpace prefix = "Space: " endIf
		var string display = prefix + cleanName
		if isUnread
			display = "[Unread] " + display
			unreadCount = unreadCount + 1
			unreadLabels[unreadCount] = display
			unreadIds[unreadCount] = fsID
		else
			normalCount = normalCount + 1
			normalLabels[normalCount] = display
			normalIds[normalCount] = fsID
		endIf
	endIf
	i = i + 1
endWhile

if filterMode == 3
	if unreadCount > 0
		GchatOpenConversationByID(unreadIds[1], unreadLabels[1])
	else
		Say("No unread chats or spaces.", ot_screen_message)
	endIf
	return
endIf

var int combinedCount = unreadCount + normalCount
var stringArray pickIds = new stringArray[combinedCount + 4]
var stringArray pickLabels = new stringArray[combinedCount + 4]
var string listText = cscNull
var int idx = 0
var int u = 1
while u <= unreadCount
	idx = idx + 1
	pickIds[idx] = unreadIds[u]
	pickLabels[idx] = unreadLabels[u]
	if listText listText = listText + LIST_ITEM_SEPARATOR endIf
	listText = listText + unreadLabels[u]
	u = u + 1
endWhile
var int r = 1
while r <= normalCount
	idx = idx + 1
	pickIds[idx] = normalIds[r]
	pickLabels[idx] = normalLabels[r]
	if listText listText = listText + LIST_ITEM_SEPARATOR endIf
	listText = listText + normalLabels[r]
	r = r + 1
endWhile

var int newChatOption = idx + 1
if listText listText = listText + LIST_ITEM_SEPARATOR endIf
listText = listText + "+ Start a new Direct Message or Space"
var int browseOption = idx + 2
listText = listText + LIST_ITEM_SEPARATOR + "+ Browse and join Spaces"

var string title = "Chats and Spaces (" + IntToString(combinedCount) + ")"
if filterMode == 1
	title = "Direct Messages (" + IntToString(combinedCount) + ")"
elif filterMode == 2
	title = "Spaces (" + IntToString(combinedCount) + ")"
endIf

var int chosen = DlgSelectItemInList(listText, title, false, 1)
if chosen <= 0 return endIf
if chosen == newChatOption
	PerformScript GchatNewChatOrSpace()
	return
elif chosen == browseOption
	PerformScript GchatBrowseSpaces()
	return
endIf
GchatOpenConversationByID(pickIds[chosen], pickLabels[chosen])
EndFunction

Script GchatReadMsg1 ()
GchatReadRecent(1)
EndScript

Script GchatReadMsg2 ()
GchatReadRecent(2)
EndScript

Script GchatReadMsg3 ()
GchatReadRecent(3)
EndScript

Script GchatReadMsg4 ()
GchatReadRecent(4)
EndScript

Script GchatReadMsg5 ()
GchatReadRecent(5)
EndScript

Script GchatReadMsg6 ()
GchatReadRecent(6)
EndScript

Script GchatReadMsg7 ()
GchatReadRecent(7)
EndScript

Script GchatReadMsg8 ()
GchatReadRecent(8)
EndScript

Script GchatReadMsg9 ()
GchatReadRecent(9)
EndScript

Script GchatReadMsg10 ()
GchatReadRecent(10)
EndScript

Script GchatSwitcher ()
GchatShowConversationSwitcher(0)
EndScript

Script GchatDirectMessages ()
GchatShowConversationSwitcher(1)
EndScript

Script GchatSpaces ()
GchatShowConversationSwitcher(2)
EndScript

Script GchatNextUnread ()
GchatShowConversationSwitcher(3)
EndScript

Script GchatFocusMessageInput ()
GchatFrBread("Alt+M")
if !GchatFocusComposeInput(true)
	Say("No message input found. Press Control+K to open a chat or space.", ot_error)
endIf
EndScript

int function GchatActivateNewChatBtn()
; Fast pure-UIA lookup first (works even right after DlgSelectItemInList closes without full XML dump).
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if uia
	var handle rootWin = GetAppMainWindow(GetFocus())
	if rootWin
		var object rootEl = uia.GetElementFromHandle(rootWin)
		if rootEl
			var object cType = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
			var object cName = uia.CreateStringPropertyCondition(UIA_NamePropertyId, "New chat")
			var object cBoth = uia.CreateAndCondition(cType, cName)
			var object uiaBtn = rootEl.FindFirst(TreeScope_Descendants, cBoth)
			if uiaBtn
				var object inv = uiaBtn.GetInvokePattern()
				if inv
					inv.Invoke()
					return true
				endIf
				uiaBtn.SetFocus()
				TypeKey("Enter")
				return true
			endIf
		endIf
	endIf
endIf
var object doc = GchatDoc()
if !doc return false endIf
var object btn = doc.selectSingleNode(gchatNewChatBtn)
if !btn return false endIf
var string btnId = GchatAttr(btn, "fsID")
if !btnId return false endIf
PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(btnId))
return true
EndFunction

Script GchatNewChatOrSpace ()
GchatFrBread("Ctrl+N")
if gbGchatSuspended || !GchatInChat()
	TypeCurrentScriptKey()
	return
endIf
var string opts =
	"1. Start a new Direct Message" + LIST_ITEM_SEPARATOR +
	"2. Create a new Space" + LIST_ITEM_SEPARATOR +
	"3. Browse and join Spaces"
var int pick = DlgSelectItemInList(opts, "New Google Chat or Space", false, 1)
if pick <= 0 return endIf
if pick == 3
	PerformScript GchatBrowseSpaces()
	return
endIf
if !GchatActivateNewChatBtn()
	Say("Could not find New chat button.", ot_error)
	return
endIf
if pick == 1
	Say("New chat opened. Type a person's name or email.", ot_screen_message)
elif pick == 2
	GchatStartJob(gchatJobCreateSpace, 12, 3)
endIf
EndScript

Script GchatNewBrowserWindow ()
TypeKey("Control+N")
EndScript

Script GchatSearch ()
GchatFrBread("Ctrl+E")
if gbGchatSuspended || !GchatInChat()
	TypeCurrentScriptKey()
	return
endIf
if GchatFocusBrowseSearch(true)
	return
endIf
var object uia = CreateObjectEx("FreedomSci.UIA", false, "UIAScriptAPI.x.manifest")
if uia
	var handle rootWin = GetAppMainWindow(GetFocus())
	if rootWin
		var object rootEl = uia.GetElementFromHandle(rootWin)
		if rootEl
			var object cType = uia.CreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ComboBoxControlTypeId)
			var object cName = uia.CreateStringPropertyCondition(UIA_NamePropertyId, "Search chat")
			var object cBoth = uia.CreateAndCondition(cType, cName)
			var object sbUia = rootEl.FindFirst(TreeScope_Descendants, cBoth)
			if sbUia
				sbUia.SetFocus()
				Say("Search chat.", ot_screen_message)
				return
			endIf
		endIf
	endIf
endIf
var object doc = GchatDoc()
if doc
	var object sb = doc.selectSingleNode(gchatSearchBtn)
	if sb
		var string fsID = GchatAttr(sb, "fsID")
		if fsID
			PerformActionOnElementWithID(Action_setFocus, hexToDec(fsID))
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(fsID))
			Say("Search chat.", ot_screen_message)
			return
		endIf
	endIf
endIf
TypeKey("/")
EndScript

Script GchatToggleAutoSpeak ()
GchatFrBread("ToggleAutoSpeak")
var int cur = GchatAutoSpeakEnabled()
if cur
	IniWriteInteger("Chat", "AutoSpeak", 0, gchatIniFile, true)
	giGchatAutoSpeak = 2
	if giGchatWatchTimer
		UnScheduleFunction(giGchatWatchTimer)
		giGchatWatchTimer = 0
	endIf
	Say("Auto-speak incoming chat messages off.", ot_screen_message)
else
	IniWriteInteger("Chat", "AutoSpeak", 1, gchatIniFile, true)
	giGchatAutoSpeak = 1
	GchatScheduleWatch()
	Say("Auto-speak incoming chat messages on.", ot_screen_message)
endIf
EndScript

Script GchatStatusSummary ()
GchatFrBread("Status")
var int count = GchatRefreshMessages(false)
var string speakState = "off"
if GchatAutoSpeakEnabled() speakState = "on" endIf
Say(GchatActiveKind() + ": " + GchatActiveTitle() + ". " +
	IntToString(count) + " recent messages. Auto-speak " + speakState + ".", ot_screen_message)
EndScript

Script GchatVirtualizeLastMessage ()
GchatFrBread("VirtLastMsg")
var string msg = gsGchatLastReadMsg
if !msg
	if GchatRefreshMessages(true) > 0
		msg = gaGchatMsgCache[1]
	endIf
endIf
if !msg
	Say("No message available to inspect.", ot_error)
	return
endIf
gbGchatHelpPrevVpc = IsVirtualPCCursor()
gbGchatHelpViewerActive = true
UserBufferClear()
UserBufferAddText("GOOGLE CHAT MESSAGE INSPECTOR")
UserBufferAddText("=============================")
UserBufferAddText(GchatActiveKind() + ": " + GchatActiveTitle())
UserBufferAddText("")
UserBufferAddText(msg)
UserBufferAddText("")
UserBufferAddText("Press Escape to return to the message input box.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndScript

Script GchatMessageHistoryViewer ()
GchatFrBread("HistoryViewer")
var int count = GchatRefreshMessages(true)
if count <= 0
	Say("No messages loaded in this conversation.", ot_error)
	return
endIf
gbGchatHelpPrevVpc = IsVirtualPCCursor()
gbGchatHelpViewerActive = true
UserBufferClear()
UserBufferAddText("GOOGLE CHAT HISTORY - " + GchatActiveKind() + ": " + GchatActiveTitle())
UserBufferAddText("====================================================")
UserBufferAddText("Showing " + IntToString(count) + " recent messages (oldest to newest). Press Escape to return.")
UserBufferAddText("")
var int i = count
while i >= 1
	UserBufferAddText(IntToString(i) + ". " + gaGchatMsgCache[i])
	i = i - 1
endWhile
UserBufferActivate()
JAWSBottomOfFile()
SayLine()
EndScript

int function GchatGetConvList(stringArray ByRef labelsOut, stringArray ByRef idsOut, optional int forceRefresh)
var int age = GetTickCount() - giGchatListStamp
if !forceRefresh && giGchatListStamp > 0 && age >= 0 && age < 5000 && giGchatListCount > 0
	labelsOut = gaGchatListLabels
	idsOut = gaGchatListIds
	return giGchatListCount
endIf
var object doc = GchatDoc()
if !doc return 0 endIf
var object items = doc.selectNodes(gchatConvItems)
if !items || items.length <= 0
	giGchatListCount = 0
	giGchatListStamp = GetTickCount()
	return 0
endIf
var int total = items.length
labelsOut = new stringArray[total + 2]
idsOut = new stringArray[total + 2]
var int count = 0
var int i = 0
while i < total
	var object item = items.item(i)
	var string itemIdAttr = StringLower(GchatAttr(item, "id"))
	var object link = item.selectSingleNode(".//Link[contains(concat(' ',@class,' '),' LoYJxb ')]")
	if !link link = item endIf
	var string fsID = GchatAttr(link, "fsID")
	var string rawName = GchatAttr(link, "name")
	if !rawName rawName = GchatAttr(item, "name") endIf
	if !rawName rawName = GetXMLDomNodeText(link) endIf
	var string lowRaw = StringLower(rawName)
	var int isSpace = StringContains(itemIdAttr, "space/") || StringContains(lowRaw, " space ") || StringEndsWith(lowRaw, " space")
	var int isUnread = StringContains(lowRaw, "unread") || StringContains(lowRaw, "new message")
	var string cleanName = GchatCleanConvName(rawName)
	if fsID && cleanName
		var string prefix = "Direct: "
		if isSpace prefix = "Space: " endIf
		var string display = prefix + cleanName
		if isUnread display = "Unread, " + display endIf
		count = count + 1
		labelsOut[count] = display
		idsOut[count] = fsID
	endIf
	i = i + 1
endWhile
gaGchatListLabels = labelsOut
gaGchatListIds = idsOut
giGchatListCount = count
giGchatListStamp = GetTickCount()
return count
EndFunction

int function GchatFindFocusedConvIndex(stringArray ByRef ids, int count)
var int curId = GetObjectIA2UniqueID(0)
var int parentId = GetObjectIA2UniqueID(1)
var int i = 1
while i <= count
	var int targetDec = hexToDec(ids[i])
	if targetDec && (targetDec == curId || targetDec == parentId)
		giGchatListIdx = i
		return i
	endIf
	i = i + 1
endWhile
if giGchatListIdx >= 1 && giGchatListIdx <= count
	return giGchatListIdx
endIf
return 0
EndFunction

int function GchatFocusConvAt(int targetIdx, optional string prefixSpeech, optional int forceRefresh)
var stringArray labels
var stringArray ids
var int count = GchatGetConvList(labels, ids, forceRefresh)
if count <= 0
	Say("No conversations found in sidebar.", ot_error)
	return false
endIf
if targetIdx < 1 targetIdx = 1 endIf
if targetIdx > count targetIdx = count endIf
giGchatListIdx = targetIdx
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GchatSetVpc(0)
endIf
GchatArmQuiet(550)
var int decID = hexToDec(ids[targetIdx])
PerformActionOnElementWithID(Action_makeVisible, decID)
PerformActionOnElementWithID(Action_setFocus, decID)
var string spoken = labels[targetIdx] + ", " + IntToString(targetIdx) + " of " + IntToString(count)
if prefixSpeech
	spoken = prefixSpeech + " " + spoken
endIf
Say(spoken, ot_selected_item)
return true
EndFunction

void function GchatMoveConvList(int delta)
var stringArray labels
var stringArray ids
var int count = GchatGetConvList(labels, ids)
if count <= 0
	Say("No conversations found.", ot_error)
	return
endIf
var int cur = GchatFindFocusedConvIndex(ids, count)
var int nextIdx = cur + delta
if cur <= 0
	if delta < 0 nextIdx = count else nextIdx = 1 endIf
endIf
if nextIdx < 1
	nextIdx = 1
	Say("Top of list.", ot_screen_message)
elif nextIdx > count
	nextIdx = count
	Say("Bottom of list.", ot_screen_message)
endIf
giGchatListIdx = nextIdx
GchatArmQuiet(550)
var int decID = hexToDec(ids[nextIdx])
PerformActionOnElementWithID(Action_makeVisible, decID)
PerformActionOnElementWithID(Action_setFocus, decID)
Say(labels[nextIdx] + ", " + IntToString(nextIdx) + " of " + IntToString(count), ot_selected_item)
EndFunction

int function GchatReturnToConvList()
var stringArray labels
var stringArray ids
var int count = GchatGetConvList(labels, ids, true)
if count <= 0
	Say("No conversations in list.", ot_error)
	return false
endIf
var string curTitle = StringLower(GchatActiveTitle())
var int matchIdx = 1
var int i = 1
while i <= count
	if curTitle && curTitle != "chat home" && StringContains(StringLower(labels[i]), curTitle)
		matchIdx = i
		i = count + 1
	endIf
	i = i + 1
endWhile
return GchatFocusConvAt(matchIdx, "Conversation list.", false)
EndFunction

int function GchatInBrowseSearchEdit()
var object el = FSUIAGetFocusedElement()
if !el return false endIf
if StringContains(" " + el.className + " ", " GfUqDb ") return true endIf
if el.controlType == UIA_EditControlTypeId && StringLower(GchatCleanSpaces(el.name)) == "search spaces"
	return true
endIf
return false
EndFunction

int function GchatFocusedIsBrowseItem()
var object el = FSUIAGetFocusedElement()
if !el return false endIf
var int d = 0
while el && d < 6
	var string cls = " " + el.className + " "
	if StringContains(cls, " RRisJb ") || StringContains(cls, " OBIkHd ")
		return true
	endIf
	if el.ariaRole == "dialog" || el.ariaRole == "alertdialog" || el.controlType == UIA_MenuControlTypeId
		return false
	endIf
	el = FSUIAGetParentOfElement(el)
	d = d + 1
endWhile
return false
EndFunction

int function GchatFocusBrowseSearch(optional int announce)
var object doc = GchatDoc()
if !doc return false endIf
var object sb = doc.selectSingleNode(gchatBrowseSearchEdit)
if !sb return false endIf
var string fsID = GchatAttr(sb, "fsID")
if !fsID return false endIf
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GchatSetVpc(0)
endIf
GchatArmQuiet(450)
var int decID = hexToDec(fsID)
PerformActionOnElementWithID(Action_makeVisible, decID)
PerformActionOnElementWithID(Action_setFocus, decID)
if announce
	Say("Search spaces edit. Type to search, or press Down Arrow to browse results.", ot_screen_message)
endIf
return true
EndFunction

int function GchatGetBrowseList(stringArray ByRef labelsOut, stringArray ByRef idsOut)
var object doc = GchatDoc()
if !doc return 0 endIf
var object items = doc.selectNodes(gchatBrowseItems)
if !items || items.length <= 0 return 0 endIf
var int total = items.length
labelsOut = new stringArray[total + 2]
idsOut = new stringArray[total + 2]
var int count = 0
var int i = 0
while i < total
	var object item = items.item(i)
	var string fsID = GchatAttr(item, "fsID")
	var string rawName = GchatCleanSpaces(GchatAttr(item, "aria-label"))
	if !rawName rawName = GchatCleanSpaces(GchatAttr(item, "name")) endIf
	if !rawName rawName = GchatCleanSpaces(GchatAttr(item, "fsText")) endIf
	if !rawName rawName = GchatCleanSpaces(GetXMLDomNodeText(item)) endIf
	if fsID && rawName
		count = count + 1
		labelsOut[count] = rawName
		idsOut[count] = fsID
	endIf
	i = i + 1
endWhile
return count
EndFunction

int function GchatFocusBrowseAt(int targetIdx, optional string prefixSpeech)
var stringArray labels
var stringArray ids
var int count = GchatGetBrowseList(labels, ids)
if count <= 0 return false endIf
if targetIdx < 1 targetIdx = 1 endIf
if targetIdx > count targetIdx = count endIf
giGchatBrowseIdx = targetIdx
if IsVirtualPCCursor() || GetJCFOption(OPT_VIRTUAL_PC_CURSOR) != 0
	GchatSetVpc(0)
endIf
GchatArmQuiet(450)
var int decID = hexToDec(ids[targetIdx])
PerformActionOnElementWithID(Action_makeVisible, decID)
PerformActionOnElementWithID(Action_setFocus, decID)
var string liveLabel = GchatCleanSpaces(GetObjectName())
if !liveLabel liveLabel = labels[targetIdx] endIf
var string spoken = liveLabel + ", " + IntToString(targetIdx) + " of " + IntToString(count)
if prefixSpeech
	spoken = prefixSpeech + " " + spoken
endIf
Say(spoken, ot_selected_item)
return true
EndFunction

void function GchatMoveBrowseList(int delta)
var stringArray labels
var stringArray ids
var int count = GchatGetBrowseList(labels, ids)
if count <= 0
	Say("No spaces found. Press Escape or Alt+Shift+B to search.", ot_screen_message)
	return
endIf
var int cur = giGchatBrowseIdx
if cur < 1 || cur > count cur = 1 endIf
var int nextIdx = cur + delta
if nextIdx < 1
	; Up from the first space returns straight to the Search spaces edit box!
	if GchatFocusBrowseSearch(true)
		return
	endIf
	nextIdx = 1
	Say("Top of spaces list.", ot_screen_message)
elif nextIdx > count
	nextIdx = count
	Say("Bottom of spaces list.", ot_screen_message)
endIf
GchatFocusBrowseAt(nextIdx)
EndFunction

int function GchatCloseBrowsePreview()
var object doc = GchatDoc()
if !doc return false endIf
var object closeBtn = doc.selectSingleNode(gchatBrowsePreviewCloseBtn)
if !closeBtn return false endIf
var string fsID = GchatAttr(closeBtn, "fsID")
if !fsID return false endIf
GchatArmQuiet(400)
PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(fsID))
return true
EndFunction

void function GchatPromptBrowseAction()
var string spName = gsGchatBrowsePendingName
if !spName spName = "this space" endIf
var object doc = GchatDoc()
var int hasJoin = false
var string joinId = cscNull
if doc
	var object jBtn = doc.selectSingleNode(gchatBrowseJoinBtn)
	if jBtn
		joinId = GchatAttr(jBtn, "fsID")
		if joinId hasJoin = true endIf
	endIf
endIf
var string opts = cscNull
if hasJoin
	opts = "Join this space" + LIST_ITEM_SEPARATOR +
		"Preview space in browser" + LIST_ITEM_SEPARATOR +
		"Back to Browse Spaces list"
else
	opts = "View space in browser" + LIST_ITEM_SEPARATOR +
		"Back to Browse Spaces list"
endIf
var int choice = DlgSelectItemInList(opts, spName, false, 1)
if hasJoin
	if choice == 1
		GchatArmQuiet(500)
		PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(joinId))
		GchatInvalidateListCache()
		Say("Joined " + spName + ".", ot_screen_message)
		return
	elif choice == 2
		Say("Previewing " + spName + ". Press Escape to close preview.", ot_screen_message)
		return
	else
		GchatCloseBrowsePreview()
		GchatFocusBrowseAt(giGchatBrowseIdx, "Closed preview.")
		return
	endIf
else
	if choice == 1
		Say("Viewing " + spName + ". Press Escape to return.", ot_screen_message)
		return
	else
		GchatCloseBrowsePreview()
		GchatFocusBrowseAt(giGchatBrowseIdx, "Closed preview.")
		return
	endIf
endIf
EndFunction

Script GchatBrowseSpaces ()
GchatFrBread("BrowseSpaces")
if gbGchatSuspended || !GchatInChat()
	TypeCurrentScriptKey()
	return
endIf
; If Browse Spaces is already open and user is inside Search spaces, jump straight to results; otherwise focus Search spaces.
if GchatInBrowseSearchEdit()
	if !GchatFocusBrowseAt(1, "Browse spaces results.")
		Say("No spaces shown. Type a space name and press Enter to search.", ot_screen_message)
	endIf
	return
endIf
if GchatFocusBrowseSearch(true)
	return
endIf
var object doc = GchatDoc()
if !doc
	Say("Could not read Google Chat.", ot_error)
	return
endIf
var object btn = doc.selectSingleNode(gchatBrowseSpacesBtn)
if !btn
	Say("Browse spaces button not found.", ot_error)
	return
endIf
var string fsID = GchatAttr(btn, "fsID")
if !fsID return endIf
GchatArmQuiet(500)
PerformActionOnElementWithID(Action_makeVisible, hexToDec(fsID))
PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(fsID))
GchatStartJob(gchatJobBrowseOpen, 14, 2)
EndScript

prototype int function GchatFocusedIsConvItem()

int function GchatInPopupOrForeignList()
var int sub = GetObjectSubtypeCode()
if sub == wt_listBox || sub == wt_listBoxItem || sub == wt_comboBox || sub == wt_editCombo || sub == wt_menu || sub == wt_contextMenu
	return true
endIf
var object el = FSUIAGetFocusedElement()
if !el return false endIf
if GchatFocusedIsConvItem() || GchatFocusedIsBrowseItem()
	return false
endIf
var int d = 0
while el && d < 6
	var string r = StringLower(el.ariaRole)
	if r == "option" || r == "listbox" || r == "combobox" || r == "menu" || r == "menuitem" || r == "dialog" || r == "alertdialog"
		return true
	endIf
	if el.controlType == UIA_ListItemControlTypeId || el.controlType == UIA_ListControlTypeId ||
		el.controlType == UIA_ComboBoxControlTypeId || el.controlType == UIA_MenuItemControlTypeId
		return true
	endIf
	el = FSUIAGetParentOfElement(el)
	d = d + 1
endWhile
return false
EndFunction

Script GchatMoveUp ()
if gbGchatSuspended || InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor() || !GchatInChat()
	if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
		PerformScript SayPriorLine()
	else
		TypeCurrentScriptKey()
	endIf
	return
endIf
if GchatFocusedIsBrowseItem()
	GchatFrBread("BrowseUp")
	GchatMoveBrowseList(0 - 1)
	return
endIf
if GchatInAnyEdit() || GchatInMenu() || GchatInPopupOrForeignList()
	TypeCurrentScriptKey()
	return
endIf
GchatFrBread("ListUp")
GchatMoveConvList(0 - 1)
EndScript

Script GchatMoveDown ()
if gbGchatSuspended || InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor() || !GchatInChat()
	if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
		PerformScript SayNextLine()
	else
		TypeCurrentScriptKey()
	endIf
	return
endIf
if GchatInBrowseSearchEdit()
	GchatFrBread("BrowseSearchDown")
	if !GchatFocusBrowseAt(1, "Browse spaces.")
		Say("No spaces listed. Type a space name and press Enter.", ot_screen_message)
	endIf
	return
endIf
if GchatFocusedIsBrowseItem()
	GchatFrBread("BrowseDown")
	GchatMoveBrowseList(1)
	return
endIf
if GchatInAnyEdit() || GchatInMenu() || GchatInPopupOrForeignList()
	TypeCurrentScriptKey()
	return
endIf
GchatFrBread("ListDown")
GchatMoveConvList(1)
EndScript

Script GchatMoveHome ()
if gbGchatSuspended || InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor() || GchatInAnyEdit() || GchatInMenu() || GchatInPopupOrForeignList() || !GchatInChat()
	if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
		PerformScript JAWSHome()
	else
		TypeCurrentScriptKey()
	endIf
	return
endIf
if GchatFocusedIsBrowseItem()
	GchatFrBread("BrowseHome")
	GchatFocusBrowseAt(1)
	return
endIf
GchatFrBread("ListHome")
GchatFocusConvAt(1)
EndScript

Script GchatMoveEnd ()
if gbGchatSuspended || InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor() || GchatInAnyEdit() || GchatInMenu() || GchatInPopupOrForeignList() || !GchatInChat()
	if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
		PerformScript JAWSEnd()
	else
		TypeCurrentScriptKey()
	endIf
	return
endIf
if GchatFocusedIsBrowseItem()
	GchatFrBread("BrowseEnd")
	var stringArray bLabels
	var stringArray bIds
	var int bCount = GchatGetBrowseList(bLabels, bIds)
	if bCount > 0
		GchatFocusBrowseAt(bCount)
	endIf
	return
endIf
GchatFrBread("ListEnd")
var stringArray labels
var stringArray ids
var int count = GchatGetConvList(labels, ids)
if count > 0
	GchatFocusConvAt(count)
endIf
EndScript

int function GchatFocusedIsConvItem()
var object el = FSUIAGetFocusedElement()
if !el return false endIf
if el.controlType == UIA_ButtonControlTypeId || el.controlType == UIA_MenuItemControlTypeId
	return false
endIf
var int d = 0
while el && d < 6
	if StringContains(" " + el.className + " ", " IL9EXe ")
		return true
	endIf
	if el.ariaRole == "dialog" || el.ariaRole == "alertdialog" || el.controlType == UIA_MenuControlTypeId
		return false
	endIf
	el = FSUIAGetParentOfElement(el)
	d = d + 1
endWhile
return false
EndFunction

Script GchatEnter ()
if !gbGchatSuspended && !InHJDialog() && !UserBufferIsActive() && !IsVirtualPCCursor() && !GchatInMenu() && GchatInChat()
	if GchatInBrowseSearchEdit()
		GchatFrBread("BrowseSearchEnter")
		TypeKey("Enter")
		GchatStartJob(gchatJobBrowseToResults, 1, 5)
		return
	endIf
	if GchatFocusedIsBrowseItem()
		GchatFrBread("BrowseEnter")
		gsGchatBrowsePendingName = GchatCleanSpaces(GetObjectName())
		var object bEl = FSUIAGetFocusedElement()
		var int bd = 0
		while bEl && bd < 6
			var string bCls = " " + bEl.className + " "
			if StringContains(bCls, " RRisJb ") || StringContains(bCls, " OBIkHd ")
				var object inv = bEl.GetInvokePattern()
				if inv
					GchatArmQuiet(500)
					inv.Invoke()
					GchatStartJob(gchatJobBrowsePreview, 12, 3)
					return
				endIf
				bd = 6
			else
				bEl = FSUIAGetParentOfElement(bEl)
				bd = bd + 1
			endIf
		endWhile
		GchatArmQuiet(500)
		GchatClickFocusedObject()
		GchatStartJob(gchatJobBrowsePreview, 12, 3)
		return
	endIf
endIf
if gbGchatSuspended || InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor() || GchatInAnyEdit() || GchatInMenu() || !GchatInChat() || !GchatFocusedIsConvItem()
	if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
		PerformScript Enter()
	else
		TypeKey("Enter")
	endIf
	return
endIf
GchatFrBread("Enter")
GchatFrExpect("OpenConversation", "focus-chat-compose")
gsGchatPrevTitle = GchatActiveTitle()
gsGchatPrevPath = GetDocumentPath()
gsGchatPendingLabel = GchatCleanConvName(GetObjectName())
GchatInvalidateMsgCache()
GchatArmQuiet(500)
if GchatClickFocusedObject()
	GchatStartJob(gchatJobFocusCompose, 14, 3)
	return
endIf
TypeKey("Enter")
EndScript

int function GchatInModalDialog()
var object el = FSUIAGetFocusedElement()
var int d = 0
while el && d < 8
	if el.ariaRole == "dialog" || el.ariaRole == "alertdialog"
		return true
	endIf
	el = FSUIAGetParentOfElement(el)
	d = d + 1
endWhile
return false
EndFunction

Script GchatEscape ()
GchatFrBread("Escape")
if UserBufferIsActive()
	if gbGchatHelpViewerActive
		gbGchatHelpViewerActive = false
		UserBufferDeactivate()
		if !gbGchatHelpPrevVpc && IsVirtualPCCursor()
			GchatSetVpc(0)
		endIf
		GchatFocusComposeInput(false)
		Say("Returned to chat.", ot_screen_message)
		return
	endIf
	PerformScript UpALevel()
	return
endIf
if !gbGchatSuspended && GchatInChat() && !GchatInMenu() && !GchatInModalDialog()
	; If a Browse Spaces preview pane is open, close the preview first and return to the Browse Spaces list.
	if GchatCloseBrowsePreview()
		GchatFocusBrowseAt(giGchatBrowseIdx, "Closed preview.")
		return
	endIf
	; If user is inside an inline "Edit message" box, let Escape cancel that edit first.
	if GchatInAnyEdit() && StringContainsCaseInsensitive(GetObjectName(), "Edit message")
		TypeKey("Escape")
		return
	endIf
	; From the Message Input box or Browse Spaces, Escape returns straight to the Conversation List!
	if GchatReturnToConvList()
		return
	endIf
endIf
TypeKey("Escape")
EndScript

Script GchatToggleStandalone ()
gbGchatSuspended = !gbGchatSuspended
if gbGchatSuspended
	GchatCancelJob()
	Say("Google Chat standalone scripts paused. Press Alt+Shift+L to resume.", ot_screen_message)
else
	GchatScheduleVpcOff()
	GchatScheduleWatch()
	Say("Google Chat standalone scripts resumed.", ot_screen_message)
endIf
EndScript

Script GchatProfileCheck ()
var string state = "active"
if gbGchatSuspended state = "paused" endIf
var string autoStr = "off"
if GchatAutoSpeakEnabled() autoStr = "on" endIf
Say("Google Chat standalone " + gchatVersion + ", " + state +
	", " + GchatActiveKind() + " " + GchatActiveTitle() +
	", auto-speak " + autoStr + ".", ot_screen_message)
EndScript

Script GchatWorkspaceLauncher ()
GchatShowLauncher()
EndScript

Script GchatHelpCenter ()
GchatShowHelpCenter()
EndScript

int function GchatInvokeFocusedRowOptions()
var object el = FSUIAGetFocusedElement()
var int depth = 0
while el && depth < 8
	var string cls = " " + el.className + " "
	if StringContains(cls, " IL9EXe ")
		var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
		if btnCond
			var object btns = el.FindAll(TreeScope_Descendants, btnCond)
			if btns && btns.count > 0
				var int bi = 0
				while bi < btns.count
					var object b = btns(bi)
					if b && (StringLower(b.name) == "options" || StringContains(" " + b.className + " ", " xP6kcb "))
						var object ec = b.GetExpandCollapsePattern()
						if ec
							ec.Expand()
							return true
						endIf
						var object inv = b.GetInvokePattern()
						if inv
							inv.Invoke()
							return true
						endIf
					endIf
					bi = bi + 1
				endWhile
			endIf
		endIf
		return false
	endIf
	el = FSUIAGetParentOfElement(el)
	depth = depth + 1
endWhile
return false
EndFunction

Script GchatConversationOptions ()
GchatFrBread("ConvOptions")
if gbGchatSuspended || !GchatInChat()
	TypeCurrentScriptKey()
	return
endIf
if !GchatInAnyEdit() && !GchatInMenu()
	if GchatInvokeFocusedRowOptions()
		Say("Conversation options.", ot_screen_message)
		return
	endIf
endIf
; Inside an open conversation: activate the conversation header menu button.
var object doc = GchatDoc()
if doc
	var object hBtn = doc.selectSingleNode(gchatHeaderMenuBtn)
	if hBtn
		var string fsID = GchatAttr(hBtn, "fsID")
		if fsID
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(fsID))
			Say("Chat and space options menu.", ot_screen_message)
			return
		endIf
	endIf
endIf
Say("Move to a conversation in the list and press Applications for options.", ot_screen_message)
EndScript

Script GchatDeleteOrLeave ()
if gbGchatSuspended || InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor() || GchatInAnyEdit() || GchatInMenu() || !GchatInChat()
	PerformScript JAWSDelete()
	return
endIf
GchatFrBread("DeleteConv")
var string convName = GchatCleanConvName(GetObjectName())
if !convName convName = "this conversation" endIf
var int choice = DlgSelectItemInList(
	"Cancel" + LIST_ITEM_SEPARATOR + "Yes, delete or leave",
	"Delete or leave " + convName + "?", false, 1)
if choice != 2
	Say("Canceled.", ot_screen_message)
	return
endIf
; Use cached count (0ms) so we start the UIA delete immediately without a blocking XML dump.
giGchatDeletedCount = giGchatListCount
gsGchatDeletedName = StringLower(convName)
gbGchatQuietDelete = true
GchatStartJob(gchatJobDeleteOpenMenu, 14, 1)
gbGchatQuietDelete = true
EndScript

Script GchatAttachFile ()
GchatFrBread("AttachFile")
if gbGchatSuspended || !GchatInChat()
	TypeCurrentScriptKey()
	return
endIf
var object doc = GchatDoc()
if doc
	var object uBtn = doc.selectSingleNode(gchatUploadBtn)
	if uBtn
		var string fsID = GchatAttr(uBtn, "fsID")
		if fsID
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(fsID))
			Say("Upload file.", ot_screen_message)
			return
		endIf
	endIf
endIf
Say("Upload file button not found. Open a chat or space first.", ot_error)
EndScript
