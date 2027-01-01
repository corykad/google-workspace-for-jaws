; Google Drive for JAWS 1.5.0-dev.3 - Native JAWS Help Center & Workspace Launcher

void function GdriveOpenPendingHtmlHelp()
giGdrivePendingHelpTimer = 0
if StringIsBlank(gsGdrivePendingHelpBody) return endIf
gbGdriveHelpPrevVpc = IsVirtualPCCursor()
gbGdriveHelpViewerActive = true
UserBufferClear()
UserBufferAddText(gsGdrivePendingHelpBody)
UserBufferActivate()
Say(gsGdrivePendingHelpTitle + ". Press H to move by heading, or Escape to close.", ot_screen_message)
gsGdrivePendingHelpTitle = cscNull
gsGdrivePendingHelpBody = cscNull
EndFunction

void function GdriveShowHtmlHelp(string title, string htmlBody)
gsGdrivePendingHelpTitle = title
gsGdrivePendingHelpBody = htmlBody
if giGdrivePendingHelpTimer
	UnScheduleFunction(giGdrivePendingHelpTimer)
endIf
giGdrivePendingHelpTimer = ScheduleFunction("GdriveOpenPendingHtmlHelp", 4)
EndFunction

string function GdriveBuildHotKeyHelpHtml()
return
	"<h1>Google Drive for JAWS " + gdriveVersion + " - Keyboard Command Reference</h1>" +
	"<p>Google Drive for JAWS works like Windows Explorer with single-key commands and zero layered chords.</p>" +
	"<h2>Browsing and Navigation</h2><ul>" +
	"<li>Up / Down / Home / End: Move through files and folders</li>" +
	"<li>Enter: Open focused folder or preview file</li>" +
	"<li>Backspace or Alt+Left Arrow: Go up one folder / Back</li>" +
	"<li>Alt+Shift+G: Focus the main File List</li>" +
	"<li>Alt+Shift+B: Focus the Folders and views sidebar</li>" +
	"<li>Alt+0: Announce current folder location (double-tap to copy)</li>" +
	"<li>Control+E: Jump to Search Drive</li>" +
	"</ul><h2>Instant View Jumps</h2><ul>" +
	"<li>Alt+1: My Drive</li>" +
	"<li>Alt+2: Shared with me</li>" +
	"<li>Alt+3: Recent</li>" +
	"<li>Alt+4: Starred</li>" +
	"<li>Alt+5: Trash</li>" +
	"<li>Alt+6: Shared drives (or Home)</li>" +
	"</ul><h2>Windows-Explorer File Actions</h2><ul>" +
	"<li>F2: Rename focused file or folder</li>" +
	"<li>Control+Shift+N: Create a New Folder</li>" +
	"<li>Delete: Move selected item(s) to Trash (confirms in Trash)</li>" +
	"<li>Control+C / Control+X / Control+V: Copy / Cut / Paste files and folders</li>" +
	"<li>Control+A / Space / Shift+Arrows: Select all or multiple items</li>" +
	"<li>Control+Shift+S: Share focused item</li>" +
	"<li>Control+Shift+D: Download focused file</li>" +
	"<li>Control+Shift+L: Copy link to focused item</li>" +
	"<li>Alt+Shift+U: Upload file; Alt+Shift+F: Upload folder</li>" +
	"<li>Alt+Enter: Toggle File/Folder Details and Info</li>" +
	"<li>Shift+F10 or Applications key: Open Drive context menu</li>" +
	"</ul><h2>Help, Launcher and Diagnostics</h2><ul>" +
	"<li>JAWS Key+H: Open this Keyboard Command Reference</li>" +
	"<li>Alt+Shift+F1: Open Google Drive Help Center</li>" +
	"<li>Alt+Shift+L: Suspend or resume Google Drive scripts</li>" +
	"<li>Control+Alt+Shift+G: Open Google Workspace Launcher</li>" +
	"<li>Control+Alt+Shift+D: Send Bug Report (double-tap toggles Flight Recorder)</li>" +
	"<li>Control+Shift+F12: Announce profile and diagnostic info</li>" +
	"</ul><p>Press Escape to close Help and return to Google Drive.</p>"
EndFunction

void function GdriveShowHelpCenter()
if UserBufferIsActive()
	UserBufferDeactivate()
endIf
var string items =
	"1. Keyboard Commands Reference" + LIST_ITEM_SEPARATOR +
	"2. Getting Started with Google Drive for JAWS" + LIST_ITEM_SEPARATOR +
	"3. Check for Updates (GitHub)" + LIST_ITEM_SEPARATOR +
	"4. Open Full User Guide in Browser"
var int choice = DlgSelectItemInList(items, "Google Drive for JAWS " + gdriveVersion + " - Help Center", false, 1)
if choice < 1 return endIf
if choice == 1
	GdriveShowHtmlHelp("Google Drive Keyboard Reference", GdriveBuildHotKeyHelpHtml())
elif choice == 2
	var string startHtml =
		"<h1>Getting Started with Google Drive for JAWS " + gdriveVersion + "</h1>" +
		"<p>Google Drive for JAWS keeps Virtual PC Cursor off in the file list so Up, Down, Enter, Backspace, F2, Delete, Control+C, Control+X, and Control+V work just like Windows Explorer.</p>" +
		"<p>Use Alt+1 through Alt+6 to jump straight to My Drive, Shared with me, Recent, Starred, Trash, or Shared drives without Google's two-key layered commands.</p>" +
		"<p>Press Escape to close this guide.</p>"
	GdriveShowHtmlHelp("Getting Started - Google Drive", startHtml)
elif choice == 3
	PerformScriptByName("GfjWorkspaceLauncher")
elif choice == 4
	var object sh = CreateObject("Shell.Application")
	if sh
		var string guide = GetEnvironmentVariable("LOCALAPPDATA") + "\\GoogleWorkspaceForJAWS\\App\\docs\\USER_GUIDE.html"
		if FileExists(guide)
			sh.ShellExecute(guide, "", "", "open", 1)
		else
			sh.ShellExecute("https://github.com/corykad/google-workspace-for-jaws", "", "", "open", 1)
		endIf
	endIf
endIf
EndFunction

Script ScreenSensitiveHelp ()
if !GdriveInDrive() || gbGdriveSuspended
	PerformScript ScreenSensitiveHelp()
	return
endIf
if IsSameScript()
	GdriveShowHelpCenter()
	return
endIf
if GdriveInPreview()
	Say("Google Drive file preview. Virtual PC Cursor is on so you can read with Up and Down arrows or Insert+Down. Press Escape to close the preview and return to the file list.", ot_screen_message)
elif GdriveInDialog()
	Say("Google Drive dialog. Use Tab and Shift+Tab to move between fields, Enter to confirm, or Escape to close and return to the file list.", ot_screen_message)
elif GdriveInEditor()
	Say("Google Drive search or text field. Type your text and press Enter, or press Escape to return to the file list.", ot_screen_message)
else
	Say("Google Drive file list (" + GdriveGetCurrentPathText() + "). Use Up, Down, Home, End, or first letters to browse. Press Enter to open a folder or preview a file, Backspace to go up a folder, Alt+1 through Alt+6 to switch views, F2 to rename, Control+Shift+N for a new folder, Control+Shift+S to share, Control+Shift+D to download, Control+Shift+L to copy link, Alt+Enter for details, or press JAWS Key+F1 twice for the Drive Help Center.", ot_screen_message)
endIf
EndScript

Script HotKeyHelp ()
if !GdriveInDrive() || gbGdriveSuspended
	PerformScript HotKeyHelp()
	return
endIf
GdriveShowHtmlHelp("Google Drive Keyboard Reference", GdriveBuildHotKeyHelpHtml())
EndScript

Script GdriveHelpCenter ()
if !GdriveInDrive() || gbGdriveSuspended
	TypeCurrentScriptKey()
	return
endIf
GdriveShowHelpCenter()
EndScript

Script GdriveWorkspaceLauncher ()
PerformScriptByName("GfjWorkspaceLauncher")
EndScript

Script UpALevel ()
if gbGdriveHelpViewerActive && UserBufferIsActive()
	gbGdriveHelpViewerActive = false
	UserBufferDeactivate()
	if !gbGdriveHelpPrevVpc && IsVirtualPCCursor()
		GdriveSilentlyToggleVPC(0)
	endIf
	SayObjectTypeAndText()
	return
endIf
if !gbGdriveSuspended && GdriveInDrive() && !InHJDialog() && !UserBufferIsActive() && (gbGdriveInPreview || GdriveInPreview())
	gbGdriveInPreview = false
	GdriveSilentlyToggleVPC(0)
	TypeKey("Escape")
	GdriveScheduleListFocus(5, true, false)
	return
endIf
if !gbGdriveSuspended && GdriveInDrive() && !InHJDialog() && !UserBufferIsActive() && GdriveInDialog()
	PerformScript UpALevel()
	GdriveScheduleListFocus(5, true, true)
	return
endIf
if !gbGdriveSuspended && GdriveInDrive() && GdriveInEditor() && !InHJDialog() && !UserBufferIsActive()
	var object ed = FSUIAGetFocusedElement()
	if ed && (StringContainsCaseInsensitive(ed.name, "Ask Drive") || StringContainsCaseInsensitive(ed.name, "Search"))
		PerformScript UpALevel()
		GdriveScheduleListFocus(3, true, true)
		return
	endIf
endIf
PerformScript UpALevel()
EndScript
