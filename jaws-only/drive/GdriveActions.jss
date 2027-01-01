; Google Drive for JAWS 1.5.0-dev.2 - Windows-Explorer-style actions & commands

int function GdriveInvokeNewMenuOption(string optionText, string announceText)
var object doc = GdriveGetDocElement()
if !doc return false endIf
var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
var object btns = doc.FindAll(TreeScope_Descendants, btnCond)
if !btns return false endIf
var object newBtn = Null()
var int i = 0
while i < btns.count
	var object b = btns(i)
	if b && StringCompare(StringTrimLeadingAndTrailingBlanks(b.name), "New", false) == 0
		newBtn = b
		i = btns.count
	endIf
	i = i + 1
endWhile
if !newBtn return false endIf
GdriveSilentlyToggleVPC(0)
SpeechOff()
newBtn.SetFocus()
var object inv = newBtn.GetInvokePattern()
if inv
	inv.Invoke()
else
	TypeKey("Enter")
endIf
Delay(3)
; Find the requested menu item inside Drive's open New menu
var int activated = false
var object miCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_MenuItemControlTypeId)
var object items = doc.FindAll(TreeScope_Descendants, miCond)
if items && items.count > 0
	var int j = 0
	while j < items.count
		var object mi = items(j)
		if mi && StringContainsCaseInsensitive(mi.name, optionText)
			mi.SetFocus()
			Delay(1)
			TypeKey("Enter")
			Delay(2)
			activated = true
			j = items.count
		endIf
		j = j + 1
	endWhile
endIf
if !activated
	TypeKey("Escape")
	Delay(1)
endIf
SpeechOn()
if activated && !StringIsBlank(announceText)
	Say(announceText, ot_screen_message)
endIf
return activated
EndFunction

Script GdriveViewMyDrive ()
GdriveFrBread("Alt+1")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveClickSidebarItem("My Drive", cscNull)
	Say("My Drive not found in sidebar.", ot_screen_message)
endIf
EndScript

Script GdriveViewSharedWithMe ()
GdriveFrBread("Alt+2")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveClickSidebarItem("Shared with me", cscNull)
	Say("Shared with me not found in sidebar.", ot_screen_message)
endIf
EndScript

Script GdriveViewRecent ()
GdriveFrBread("Alt+3")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveClickSidebarItem("Recent", cscNull)
	Say("Recent not found in sidebar.", ot_screen_message)
endIf
EndScript

Script GdriveViewStarred ()
GdriveFrBread("Alt+4")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveClickSidebarItem("Starred", cscNull)
	Say("Starred not found in sidebar.", ot_screen_message)
endIf
EndScript

Script GdriveViewTrash ()
GdriveFrBread("Alt+5")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveClickSidebarItem("Trash", "Bin")
	Say("Trash not found in sidebar.", ot_screen_message)
endIf
EndScript

Script GdriveViewSharedOrHome ()
GdriveFrBread("Alt+6")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveClickSidebarItem("Shared drives", "Home")
	Say("Shared drives and Home not found in sidebar.", ot_screen_message)
endIf
EndScript

Script GdriveAnnouncePath ()
GdriveFrBread("Alt+0")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
var string pathText = GdriveGetCurrentPathText()
if IsSameScript()
	CopyToClipboard(pathText)
	Say("Copied location: " + pathText, ot_screen_message)
else
	Say("Location: " + pathText, ot_screen_message)
endIf
EndScript

Script GdriveFocusFileList ()
GdriveFrBread("Alt+Shift+G")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
if !GdriveFocusItemListInternal()
	Say("File list not found.", ot_screen_message)
endIf
EndScript

Script GdriveFocusSidebar ()
GdriveFrBread("Alt+Shift+B")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
var object doc = GdriveGetDocElement()
if doc
	var object treeCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_TreeControlTypeId)
	var object tree = doc.FindFirst(TreeScope_Descendants, treeCond)
	if tree
		GdriveSilentlyToggleVPC(0)
		tree.SetFocus()
		Say("Folders and views.", ot_screen_message)
		return
	endIf
endIf
Say("Folders sidebar not found.", ot_screen_message)
EndScript

Script GdriveSearch ()
GdriveFrBread("Ctrl+E")
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
var object doc = GdriveGetDocElement()
if doc
	var object edCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_EditControlTypeId)
	var object edits = doc.FindAll(TreeScope_Descendants, edCond)
	if edits && edits.count > 0
		var int i = 0
		while i < edits.count
			var object ed = edits(i)
			if ed && (StringContainsCaseInsensitive(ed.name, "Search") || StringContainsCaseInsensitive(ed.name, "Ask Drive"))
				GdriveSilentlyToggleVPC(0)
				ed.SetFocus()
				Say("Search Drive edit.", ot_screen_message)
				return
			endIf
			i = i + 1
		endWhile
	endIf
endIf
GdriveSilentlyToggleVPC(0)
TypeString("/")
EndScript

Script GdriveRename ()
GdriveFrBread("F2")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
if StringIsBlank(GdriveGetFocusedItemName())
	Say("No file or folder selected. Press Alt+Shift+G to focus the file list.", ot_screen_message)
	return
endIf
GdriveSilentlyToggleVPC(0)
TypeKey("Control+Alt+E")
EndScript

Script GdriveNewFolder ()
GdriveFrBread("Ctrl+Shift+N")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
if !GdriveInvokeNewMenuOption("New folder", "New folder.")
	Say("Could not open New folder dialog.", ot_screen_message)
endIf
EndScript

Script GdriveUploadFile ()
GdriveFrBread("Alt+Shift+U")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
if !GdriveInvokeNewMenuOption("File upload", "Upload file.")
	Say("Could not open File upload dialog.", ot_screen_message)
endIf
EndScript

Script GdriveUploadFolder ()
GdriveFrBread("Alt+Shift+F")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
if !GdriveInvokeNewMenuOption("Folder upload", "Upload folder.")
	Say("Could not open Folder upload dialog.", ot_screen_message)
endIf
EndScript

Script GdriveShare ()
GdriveFrBread("Ctrl+Shift+S")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
if StringIsBlank(GdriveGetFocusedItemName())
	Say("No file or folder selected. Press Alt+Shift+G to focus the file list.", ot_screen_message)
	return
endIf
GdriveSilentlyToggleVPC(0)
TypeKey("Control+Alt+A")
EndScript

Script GdriveDetails ()
GdriveFrBread("Alt+Enter")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
var object doc = GdriveGetDocElement()
if doc
	var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
	var object btns = doc.FindAll(TreeScope_Descendants, btnCond)
	if btns && btns.count > 0
		var int i = 0
		while i < btns.count
			var object b = btns(i)
			if b && (StringContainsCaseInsensitive(b.name, "View details") || StringContainsCaseInsensitive(b.name, "Hide details"))
				GdriveSilentlyToggleVPC(0)
				var object inv = b.GetInvokePattern()
				if inv
					inv.Invoke()
				else
					b.SetFocus()
					TypeKey("Enter")
				endIf
				return
			endIf
			i = i + 1
		endWhile
	endIf
endIf
Say("Details button not found.", ot_screen_message)
EndScript

Script GdriveCopyLink ()
GdriveFrBread("Ctrl+Shift+L")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
var string itemName = GdriveGetFocusedItemName()
if StringIsBlank(itemName)
	Say("No file or folder selected. Press Alt+Shift+G to focus the file list.", ot_screen_message)
	return
endIf
var string prevClip = GetClipboardText()
GdriveSilentlyToggleVPC(0)
SpeechOff()
TypeKey("Shift+F10")
Delay(3)
var int triggered = false
var object doc = GdriveGetDocElement()
if doc
	var object miCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_MenuItemControlTypeId)
	var object items = doc.FindAll(TreeScope_Descendants, miCond)
	if items && items.count > 0
		var object shareItem = Null()
		var int i = 0
		while i < items.count
			var object mi = items(i)
			if mi
				if StringContainsCaseInsensitive(mi.name, "Copy link")
					mi.SetFocus()
					Delay(1)
					TypeKey("Enter")
					triggered = true
					i = items.count
				elif !shareItem && StringStartsWith(StringLower(StringTrimLeadingAndTrailingBlanks(mi.name)), "share")
					shareItem = mi
				endIf
			endIf
			i = i + 1
		endWhile
		if !triggered && shareItem
			shareItem.SetFocus()
			Delay(1)
			TypeKey("RightArrow")
			Delay(3)
			var object subItems = doc.FindAll(TreeScope_Descendants, miCond)
			if subItems && subItems.count > 0
				var int j = 0
				while j < subItems.count
					var object smi = subItems(j)
					if smi && StringContainsCaseInsensitive(smi.name, "Copy link")
						smi.SetFocus()
						Delay(1)
						TypeKey("Enter")
						triggered = true
						j = subItems.count
					endIf
					j = j + 1
				endWhile
			endIf
		endIf
	endIf
endIf
if !triggered
	TypeKey("Escape")
	Delay(1)
	TypeKey("Escape")
endIf
var int verified = false
var int alreadySame = false
if triggered
	var int poll = 0
	while poll < 8 && !verified
		Delay(1)
		var string newClip = StringTrimLeadingAndTrailingBlanks(GetClipboardText())
		var string lowClip = StringLower(newClip)
		if StringStartsWith(lowClip, "https://drive.google.com/") || StringStartsWith(lowClip, "https://docs.google.com/")
			if newClip != prevClip
				verified = true
			elif poll >= 3
				verified = true
				alreadySame = true
			endIf
		endIf
		poll = poll + 1
	endWhile
endIf
SpeechOn()
if verified
	if alreadySame
		Say("Link already on clipboard.", ot_screen_message)
	else
		Say("Link copied.", ot_screen_message)
	endIf
else
	; Only restore plain text if clipboard had text originally AND was overwritten with non-Drive text.
	if !StringIsBlank(prevClip)
		var string curClip = GetClipboardText()
		if curClip != prevClip
			CopyToClipboard(prevClip)
		endIf
	endIf
	if triggered
		Say("Copy link did not return a verified Google Drive URL.", ot_screen_message)
	else
		Say("Copy link option not found.", ot_screen_message)
	endIf
endIf
EndScript

Script GdriveDownload ()
GdriveFrBread("Ctrl+Shift+D")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
var string itemName = GdriveGetFocusedItemName()
if StringIsBlank(itemName)
	Say("No file or folder selected. Press Alt+Shift+G to focus the file list.", ot_screen_message)
	return
endIf
GdriveSilentlyToggleVPC(0)
SpeechOff()
TypeKey("Shift+F10")
Delay(3)
var int started = false
var object doc = GdriveGetDocElement()
if doc
	var object miCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_MenuItemControlTypeId)
	var object items = doc.FindAll(TreeScope_Descendants, miCond)
	if items && items.count > 0
		var int i = 0
		while i < items.count
			var object mi = items(i)
			if mi && StringContainsCaseInsensitive(mi.name, "Download")
				mi.SetFocus()
				Delay(1)
				TypeKey("Enter")
				Delay(2)
				started = true
				i = items.count
			endIf
			i = i + 1
		endWhile
	endIf
endIf
if !started
	TypeKey("Escape")
	Delay(1)
endIf
SpeechOn()
if started
	Say("Download requested.", ot_screen_message)
else
	Say("Download option not available for this item.", ot_screen_message)
endIf
EndScript

Script GdriveTopOfList ()
if GdriveCanNavigate()
	GdriveFrBread("Home")
	if !GdriveFocusListEdge(false)
		PerformScript JAWSHome()
	endIf
	return
endIf
PerformScript JAWSHome()
EndScript

Script GdriveBottomOfList ()
if GdriveCanNavigate()
	GdriveFrBread("End")
	if !GdriveFocusListEdge(true)
		PerformScript JAWSEnd()
	endIf
	return
endIf
PerformScript JAWSEnd()
EndScript

Script GdriveGoUpFolder ()
GdriveFrBread("GoUp")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
if !GdriveGoUpViaBreadcrumb()
	Say("Already at top level: " + GdriveGetCurrentPathText() + ".", ot_screen_message)
endIf
EndScript

Script JAWSBackspace ()
if GdriveCanNavigate()
	GdriveFrBread("Backspace")
	if !GdriveGoUpViaBreadcrumb()
		Say("Already at top level: " + GdriveGetCurrentPathText() + ".", ot_screen_message)
	endIf
	return
endIf
PerformScript JAWSBackspace()
EndScript

Script JAWSDelete ()
if GdriveCanNavigate()
	GdriveFrBread("Delete")
	var int nowTick = GetTickCount()
	var string itemSig = GdriveGetFocusedItemSignature()
	var string itemName = GdriveGetFocusedItemName()
	if StringIsBlank(itemName) || StringIsBlank(itemSig)
		Say("No file or folder selected. Press Alt+Shift+G to focus the file list.", ot_screen_message)
		return
	endIf
	; Settle guard: do not allow duplicate Delete while the exact same item is still mid-removal.
	if gbGdriveDeletePending && itemSig == gsGdriveLastDeletedSig && (nowTick - giGdriveLastDeleteTick) < 1500
		return
	endIf
	var int originTab = GetTabID()
	var int selCount = GdriveCountSelectedItems()
	var int inTrash = GdriveIsTrashRoute()
	if inTrash
		var string trashPrompt = "Permanently delete \"" + itemName + "\" from Trash?"
		if selCount > 1
			trashPrompt = "Permanently delete " + IntToString(selCount) + " selected items from Trash?"
		endIf
		var int pick = DlgSelectItemInList("Cancel" + LIST_ITEM_SEPARATOR + "Delete forever", trashPrompt, false, 1)
		if pick != 2
			Say("Canceled.", ot_screen_message)
			return
		endIf
		; Revalidate tab & target identity after confirmation dialog.
		if GetTabID() != originTab || GdriveGetFocusedItemSignature() != itemSig
			Say("Selection or tab changed. Permanent delete canceled.", ot_screen_message)
			return
		endIf
	elif selCount > 1
		var int multiPick = DlgSelectItemInList("Cancel" + LIST_ITEM_SEPARATOR + "Move " + IntToString(selCount) + " items to Trash", "Move " + IntToString(selCount) + " selected items to Trash?", false, 1)
		if multiPick != 2
			Say("Canceled.", ot_screen_message)
			return
		endIf
		if GetTabID() != originTab || GdriveGetFocusedItemSignature() != itemSig
			Say("Selection or tab changed. Delete canceled.", ot_screen_message)
			return
		endIf
	endIf
	giGdriveLastDeleteTick = GetTickCount()
	gbGdriveDeletePending = true
	gsGdriveLastDeletedSig = itemSig
	GdriveSilentlyToggleVPC(0)
	TypeKey("Delete")
	GdriveScheduleListFocus(7, true, true)
	return
endIf
PerformScript JAWSDelete()
EndScript

Script GdriveToggleStandalone ()
if !GdriveInDrive()
	TypeCurrentScriptKey()
	return
endIf
if gbGdriveSuspended
	gbGdriveSuspended = false
	GdriveSilentlyToggleVPC(0)
	Say("Google Drive for JAWS scripts enabled.", ot_screen_message)
else
	gbGdriveSuspended = true
	GdriveCancelFocusTimer()
	if giGdriveVpcOffTimer
		UnScheduleFunction(giGdriveVpcOffTimer)
		giGdriveVpcOffTimer = 0
	endIf
	Say("Google Drive for JAWS scripts suspended. Standard browser mode active.", ot_screen_message)
endIf
EndScript

Script GdriveProfileCheck ()
Say("Google Drive standalone " + gdriveVersion + " diagnostic. Class " + GetWindowClass(GetFocus()) +
	", domain " + GetDomainName() + ", subtype " + IntToString(GetObjectSubtypeCode()) +
	", virtual " + IntToString(IsVirtualPCCursor()) + ", forms " + IntToString(IsFormsModeActive()) +
	", location " + GdriveGetCurrentPathText() + ".", ot_screen_message)
EndScript
