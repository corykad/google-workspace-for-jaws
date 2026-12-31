; Google Drive for JAWS 1.5.0-dev.1 - Windows-Explorer-style actions & commands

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
newBtn.SetFocus()
var object inv = newBtn.GetInvokePattern()
if inv
	inv.Invoke()
else
	TypeKey("Enter")
endIf
Delay(3)
; Find the requested menu item inside Drive's open New menu
var object miCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_MenuItemControlTypeId)
var object items = doc.FindAll(TreeScope_Descendants, miCond)
if items && items.count > 0
	var int j = 0
	while j < items.count
		var object mi = items(j)
		if mi && StringContainsCaseInsensitive(mi.name, optionText)
			mi.SetFocus()
			var object mInv = mi.GetInvokePattern()
			if mInv
				mInv.Invoke()
			else
				TypeKey("Enter")
			endIf
			if !StringIsBlank(announceText)
				Say(announceText, ot_screen_message)
			endIf
			return true
		endIf
		j = j + 1
	endWhile
endIf
return false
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
GdriveSilentlyToggleVPC(0)
TypeString("n")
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
GdriveSilentlyToggleVPC(0)
TypeString(".")
EndScript

Script GdriveDetails ()
GdriveFrBread("Alt+Enter")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
GdriveSilentlyToggleVPC(0)
TypeString("i")
EndScript

Script GdriveCopyLink ()
GdriveFrBread("Alt+Shift+C")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
; Open Drive's native More actions / Share link flow via Shift+F10 or '.'
GdriveSilentlyToggleVPC(0)
TypeKey("Control+Shift+C")
Say("Copy link.", ot_screen_message)
EndScript

Script GdriveDownload ()
GdriveFrBread("Ctrl+Shift+D")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
GdriveSilentlyToggleVPC(0)
TypeKey("Shift+F10")
Delay(3)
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
				var object inv = mi.GetInvokePattern()
				if inv
					inv.Invoke()
				else
					TypeKey("Enter")
				endIf
				Say("Downloading.", ot_screen_message)
				return
			endIf
			i = i + 1
		endWhile
	endIf
endIf
Say("Download option not found in menu.", ot_screen_message)
EndScript

Script GdriveGoUpFolder ()
GdriveFrBread("Alt+Left")
if !GdriveCanNavigate()
	TypeCurrentScriptKey()
	return
endIf
GdriveSilentlyToggleVPC(0)
TypeKey("Alt+LeftArrow")
Say("Back.", ot_screen_message)
EndScript

Script JAWSBackspace ()
if GdriveCanNavigate()
	GdriveFrBread("Backspace")
	GdriveSilentlyToggleVPC(0)
	TypeKey("Alt+LeftArrow")
	Say("Back.", ot_screen_message)
	return
endIf
PerformScript JAWSBackspace()
EndScript

Script JAWSDelete ()
if GdriveCanNavigate()
	GdriveFrBread("Delete")
	var string loc = StringLower(GdriveGetCurrentPathText())
	if StringContains(loc, "trash") || StringContains(loc, "bin")
		var int pick = DlgSelectItemInList("Cancel" + LIST_ITEM_SEPARATOR + "Delete forever", "Permanently delete selected item from Trash?", false, 1)
		if pick != 2
			Say("Canceled.", ot_screen_message)
			return
		endIf
	endIf
	GdriveSilentlyToggleVPC(0)
	TypeKey("Delete")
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
	Say("Google Drive for JAWS scripts suspended. Standard browser mode active.", ot_screen_message)
endIf
EndScript

Script GdriveProfileCheck ()
Say("Google Drive standalone " + gdriveVersion + " diagnostic. Class " + GetWindowClass(GetFocus()) +
	", domain " + GetDomainName() + ", subtype " + IntToString(GetObjectSubtypeCode()) +
	", virtual " + IntToString(IsVirtualPCCursor()) + ", forms " + IntToString(IsFormsModeActive()) +
	", location " + GdriveGetCurrentPathText() + ".", ot_screen_message)
EndScript
