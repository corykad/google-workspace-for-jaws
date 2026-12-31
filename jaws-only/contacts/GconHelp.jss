; Google Contacts for JAWS 1.4.11-dev.6 - Structured In-Process Help Center, Keyboard Reference, and Context Help
; Uses native JAWS Virtual Viewer UserBuffer APIs inside contacts.google.com.jsb (zero ResultsViewer.exe dependency; single-Escape dismissal).

string function GconFormatHelpForUserBuffer(string bodyHtml)
var string nl = cscBufferNewLine
var string s = bodyHtml
s = StringReplaceSubStrings(s, "<h1>", cscNull)
s = StringReplaceSubStrings(s, "</h1>", nl + nl)
s = StringReplaceSubStrings(s, "<h2>", nl + "@@H2@@")
s = StringReplaceSubStrings(s, "<h2 ", nl + "@@H2@@<h2 ")
s = StringReplaceSubStrings(s, "</h2>", nl)
s = StringReplaceSubStrings(s, "<p>", cscNull)
s = StringReplaceSubStrings(s, "</p>", nl + nl)
s = StringReplaceSubStrings(s, "<li>", "@@LI@@")
s = StringReplaceSubStrings(s, "</li>", nl)
s = StringReplaceSubStrings(s, "</ul>", nl)
s = StringReplaceSubStrings(s, "</ol>", nl)
s = StringReplaceSubStrings(s, "<ul>", cscNull)
s = StringReplaceSubStrings(s, "<ol>", cscNull)
s = StringReplaceSubStrings(s, "</nav>", cscNull)
s = StringReplaceSubStrings(s, "<strong>", cscNull)
s = StringReplaceSubStrings(s, "</strong>", cscNull)
s = StringReplaceSubStrings(s, "<em>", cscNull)
s = StringReplaceSubStrings(s, "</em>", cscNull)
s = StringReplaceSubStrings(s, "<code>", cscNull)
s = StringReplaceSubStrings(s, "</code>", cscNull)
s = StringReplaceSubStrings(s, "</a>", cscNull)
var int guard = 0
var int lt = StringContains(s, "<")
while lt > 0 && guard < 160
	var int gt = StringContains(SubString(s, lt, StringLength(s) - lt + 1), ">")
	if gt > 0
		var string before = cscNull
		if lt > 1 before = StringLeft(s, lt - 1) endIf
		var int afterStart = lt + gt
		var string after = cscNull
		if afterStart <= StringLength(s)
			after = SubString(s, afterStart, StringLength(s) - afterStart + 1)
		endIf
		s = before + after
		lt = StringContains(s, "<")
	else
		lt = 0
	endIf
	guard = guard + 1
endWhile
s = StringReplaceSubStrings(s, "&quot;", "\"")
s = StringReplaceSubStrings(s, "&#39;", "'")
s = StringReplaceSubStrings(s, "&lt;", "<")
s = StringReplaceSubStrings(s, "&gt;", ">")
s = StringReplaceSubStrings(s, "&amp;", "&")
return StringTrimLeadingAndTrailingBlanks(s)
EndFunction

int function GconIsHelpHeadingLine(string lineText)
var string clean = StringTrimLeadingAndTrailingBlanks(lineText)
if !clean || giGconHelpHeadingCount <= 0 return false endIf
var int i = 1
while i <= giGconHelpHeadingCount
	if clean == gaGconHelpHeadings[i]
		return true
	endIf
	i = i + 1
endWhile
return false
EndFunction

void function GconJumpHelpSection(int target)
if !gbGconHelpViewerActive || !UserBufferIsActive() || target < 1 return endIf
var int headingIdx = target + 1
if headingIdx > giGconHelpHeadingCount
	Say("Section unavailable.", ot_screen_message)
	return
endIf
var string wanted = gaGconHelpHeadings[headingIdx]
JAWSTopOfFile()
var int steps = 0
while steps < 500 && NextLine()
	steps = steps + 1
	if StringTrimLeadingAndTrailingBlanks(GetLine()) == wanted
		StopSpeech()
		SayLine()
		return
	endIf
endWhile
Say("Section unavailable.", ot_screen_message)
EndFunction

void function GconHelpOpenCenterLink()
GconShowHelpCenter()
EndFunction

void function GconHelpOpenLearnLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGconHelpViewerActive = false
PerformScript GconLearningCenter()
EndFunction

void function GconHelpCloseLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGconHelpViewerActive = false
if !gbGconHelpPrevVpc && IsVirtualPCCursor()
	GconSilentlyToggleVPC(0)
endIf
Say("Help closed.", ot_screen_message)
EndFunction

void function GconShowHtmlHelp(string winTitle, string bodyHtml)
if giGconPendingHelpTimer
	UnScheduleFunction(giGconPendingHelpTimer)
	giGconPendingHelpTimer = 0
endIf
if GconInDetailsVirtualReader()
	giGconDetailsHelpRow = GetCursorRow()
	gbGconRestoreDetailsAfterHelp = true
	gbGconInDetailsReader = false
endIf
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
if !gbGconRestoreDetailsAfterHelp
	gbGconHelpPrevVpc = IsVirtualPCCursor()
endIf
gbGconHelpViewerActive = true
gaGconHelpHeadings = new stringArray[40]
giGconHelpHeadingCount = 0
var string rendered = GconFormatHelpForUserBuffer(bodyHtml)
UserBufferClear()
var string nl = cscBufferNewLine
var int isFirstLine = true
var int inContents = false
var int sectionIndex = 0
var int role = 0
while StringLength(rendered) > 0
	var int stopAt = StringContains(rendered, nl)
	var string part = rendered
	if stopAt > 0
		part = StringLeft(rendered, stopAt - 1)
		rendered = StringChopLeft(rendered, stopAt - 1 + StringLength(nl))
	else
		rendered = cscNull
	endIf
	var string clean = StringTrimLeadingAndTrailingBlanks(part)
	if !clean
		; No stray blank lines inside sections.
	elif isFirstLine
		isFirstLine = false
		role = WT_HTML_HEADING1
		UserBufferAddText(clean + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif StringStartsWith(clean, "@@H2@@")
		var string hText = StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6))
		role = WT_HTML_HEADING2
		inContents = (hText == "Table of Contents")
		if hText && giGconHelpHeadingCount < 38
			giGconHelpHeadingCount = giGconHelpHeadingCount + 1
			gaGconHelpHeadings[giGconHelpHeadingCount] = hText
		endIf
		UserBufferAddText("")
		UserBufferAddText(hText + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif inContents && StringStartsWith(clean, "@@LI@@")
		sectionIndex = sectionIndex + 1
		var string label = StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6))
		UserBufferAddText(label, "GconJumpHelpSection(" + IntToString(sectionIndex) + ")", label)
	elif StringStartsWith(clean, "@@LI@@")
		UserBufferAddText(StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6)))
	else
		UserBufferAddText(clean)
	endIf
	role = 0
endWhile
UserBufferAddText("")
if giGconHelpHeadingCount < 38
	giGconHelpHeadingCount = giGconHelpHeadingCount + 1
	gaGconHelpHeadings[giGconHelpHeadingCount] = "More Help"
endIf
UserBufferAddText("More Help" + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, WT_HTML_HEADING2, 0)
UserBufferAddText("Open Help Center (Browse all chapters)", "GconHelpOpenCenterLink()", "Open Help Center")
UserBufferAddText("Open Interactive Learning Center (Safe Practice)", "GconHelpOpenLearnLink()", "Open Interactive Learning Center")
UserBufferAddText("Close Help", "GconHelpCloseLink()", "Close Help")
UserBufferAddText("Press Escape to close this message.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndFunction

string function GconBuildHotKeyHelpHtml()
var string h =
	"<h1>Google Contacts Keyboard Command Reference - Google Workspace for JAWS " + gconVersion + "</h1>" +
	"<p>Google Contacts for JAWS works like an address book. You arrow through your contacts, press Enter to read someone's phone number or email address, and press Escape to return to your list.</p>" +
	"<p>Use Down Arrow and Up Arrow to read this guide one line at a time. Press H to jump to the next section, Shift+H to go back a section, or Escape at any time to close help.</p>" +
	"<nav aria-label=\"Table of Contents\"><h2>Table of Contents</h2><ul>" +
	"<li><a href=\"#list\">Browsing Your Contact List</a></li>" +
	"<li><a href=\"#details\">Reading and Copying Contact Details</a></li>" +
	"<li><a href=\"#editor\">Adding and Editing a Contact</a></li>" +
	"<li><a href=\"#search\">Searching, Labels, and Cleanup</a></li>" +
	"<li><a href=\"#workspace\">Emailing or Meeting with a Contact</a></li>" +
	"<li><a href=\"#help\">Help, Training, and Settings</a></li>" +
	"</ul></nav>"

h = h +
	"<h2 id=\"list\">Browsing Your Contact List</h2><ul>" +
	"<li>To move to the next contact, press Down Arrow.</li>" +
	"<li>To move to the previous contact, press Up Arrow.</li>" +
	"<li>To jump to the first contact, press Home.</li>" +
	"<li>To jump to the last contact, press End.</li>" +
	"<li>To skip down ten contacts, press Page Down.</li>" +
	"<li>To skip up ten contacts, press Page Up.</li>" +
	"<li>To select or unselect the current contact, press Control+Space.</li>" +
	"<li>To hear which view you are in and how many contacts are shown, press Alt+Shift+S.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"details\">Reading and Copying Contact Details</h2>" +
	"<p>Press Enter on any contact to open their details cleanly. You can read line by line with Down Arrow, or press Alt+1 through Alt+9 to hear a specific detail right away.</p><ul>" +
	"<li>To hear the contact's name, press Alt+1.</li>" +
	"<li>To hear their email address, press Alt+2. Press Alt+2 twice quickly to copy it.</li>" +
	"<li>To hear their phone number, press Alt+3. Press Alt+3 twice quickly to copy it.</li>" +
	"<li>To hear their company and job title, press Alt+4.</li>" +
	"<li>To hear their mailing address, press Alt+5.</li>" +
	"<li>To hear their birthday, press Alt+6.</li>" +
	"<li>To hear their notes, press Alt+7.</li>" +
	"<li>To hear their labels, press Alt+8.</li>" +
	"<li>To hear their website, press Alt+9.</li>" +
	"<li>To close Contact Details and return to your list, press Escape.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"editor\">Adding and Editing a Contact</h2><ul>" +
	"<li>To add a new contact, press Control+N. Focus starts in First name.</li>" +
	"<li>To edit the current contact, press Control+Shift+E.</li>" +
	"<li>To move through the contact fields, press Tab or Shift+Tab.</li>" +
	"<li>To switch between streamlined Tab order and full Google Contacts Tab order, press Alt+Shift+T.</li>" +
	"<li>To open extra options such as labels, additional phone numbers, or favorites, press Alt+0 or Alt+Shift+O.</li>" +
	"<li>To save the contact, press Control+S or Control+Enter.</li>" +
	"<li>To close the editor, press Escape. If you made changes, JAWS will ask whether to keep editing, save, or discard them.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"search\">Searching, Labels, and Cleanup</h2><ul>" +
	"<li>To search your contacts, press Control+E, type a name or email, and press Enter.</li>" +
	"<li>To switch views or labels such as Frequent, Other contacts, or Trash, press Alt+Shift+V.</li>" +
	"<li>To review and merge duplicate contacts, press Alt+Shift+M.</li>" +
	"<li>To import, export, or print contacts, press Alt+Shift+I.</li>" +
	"<li>To move the current or selected contacts to Trash, press Delete or Control+D.</li>" +
	"<li>To undo your last action, press Alt+Shift+U.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"workspace\">Emailing or Meeting with a Contact</h2><ul>" +
	"<li>To start a Gmail draft addressed to the current contact, press Alt+Shift+W.</li>" +
	"<li>To start a Google Calendar appointment with the current contact, press Alt+Shift+K.</li>" +
	"<li>To open the Google Workspace Launcher, press Control+Alt+Shift+G.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"help\">Help, Training, and Settings</h2><ul>" +
	"<li>To hear help for where you are right now, press JAWS Key+F1.</li>" +
	"<li>To open the full Help Center, press Alt+Shift+F1, or press JAWS Key+F1 twice quickly.</li>" +
	"<li>To practice Contacts commands safely without changing your real contacts, press Alt+Shift+F2.</li>" +
	"<li>To temporarily pause or resume these Contacts scripts, press Alt+Shift+L.</li>" +
	"<li>To hear the script version and diagnostic status, press Control+Shift+F12.</li>" +
	"</ul>"
return h
EndFunction

void function GconOpenPendingHtmlHelp()
giGconPendingHelpTimer = 0
if InHJDialog()
	giGconPendingHelpTimer = ScheduleFunction("GconOpenPendingHtmlHelp", 2)
	return
endIf
gbGconHelpModalReturning = false
var string title = gsGconPendingHelpTitle
var string body = gsGconPendingHelpBody
gsGconPendingHelpTitle = cscNull
gsGconPendingHelpBody = cscNull
if !body || gbGconSuspended return endIf
if gbGconRestoreDetailsAfterHelp
	if !GconReaderOwnsCurrentDocument()
		GconInvalidateReader()
		return
	endIf
elif !GconInContacts()
	return
endIf
GconShowHtmlHelp(title, body)
EndFunction

string function GconParseReleaseTag(string json)
var int pos = StringContains(json, "\"tag_name\"")
if pos <= 0 return cscNull endIf
var string tail = StringRight(json, StringLength(json) - pos - 9)
var int colon = StringContains(tail, ":")
if colon <= 0 return cscNull endIf
tail = StringRight(tail, StringLength(tail) - colon)
var int q1 = StringContains(tail, "\"")
if q1 <= 0 return cscNull endIf
tail = StringRight(tail, StringLength(tail) - q1)
var int q2 = StringContains(tail, "\"")
if q2 <= 1 return cscNull endIf
var string tag = StringLeft(tail, q2 - 1)
if StringLeft(tag, 1) == "v" || StringLeft(tag, 1) == "V"
	tag = StringRight(tag, StringLength(tag) - 1)
endIf
return tag
EndFunction

int function GconIsVersionNewer(string remoteVer, string localVer)
var int r1 = StringToInt(StringSegment(remoteVer, ".", 1))
var int r2 = StringToInt(StringSegment(remoteVer, ".", 2))
var int r3 = StringToInt(StringSegment(remoteVer, ".", 3))
var int l1 = StringToInt(StringSegment(localVer, ".", 1))
var int l2 = StringToInt(StringSegment(localVer, ".", 2))
var int l3 = StringToInt(StringSegment(localVer, ".", 3))
if r1 != l1 return r1 > l1 endIf
if r2 != l2 return r2 > l2 endIf
return r3 > l3
EndFunction

void function GconOpenUrlOrFile(string target)
var object sh = CreateObject("Shell.Application")
if sh
	sh.ShellExecute(target, "", "", "open", 1)
endIf
EndFunction

int function GconDownloadAndInstallUpdate(string remoteVer, int silent)
Say("Downloading Google Workspace for JAWS " + remoteVer + ". Please wait.", ot_screen_message)
Delay(2)
var string url = "https://github.com/corykad/google-workspace-for-jaws/releases/download/v" +
	remoteVer + "/GoogleWorkspaceForJAWS-" + remoteVer + "-Setup.exe"
var object http = CreateObject("WinHttp.WinHttpRequest.5.1")
if !http
	http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
endIf
if !http
	Say("Could not download the update on this computer. Opening GitHub releases page.", ot_screen_message)
	GconOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
http.Open("GET", url, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.Send()
if http.Status != 200
	Say("Download failed with status " + IntToString(http.Status) + ". Opening GitHub releases page.", ot_screen_message)
	GconOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var object stream = CreateObject("ADODB.Stream")
if !stream
	Say("Could not save the downloaded installer. Opening GitHub releases page.", ot_screen_message)
	GconOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var string tempDir = GetEnvironmentVariable("TEMP")
if !tempDir tempDir = GetEnvironmentVariable("LOCALAPPDATA") endIf
var string dest = tempDir + "\\GoogleWorkspaceForJAWS-" + remoteVer + "-Setup.exe"
stream.Type = 1
stream.Open()
stream.Write(http.ResponseBody)
stream.SaveToFile(dest, 2)
stream.Close()
if !FileExists(dest)
	Say("Could not verify the downloaded installer. Opening GitHub releases page.", ot_screen_message)
	GconOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var object sh = CreateObject("Shell.Application")
if !sh
	Say("Downloaded installer to " + dest + ", but could not launch it automatically.", ot_screen_message)
	return false
endIf
if silent
	Say("Download complete. Installing Google Workspace for JAWS " + remoteVer + ". JAWS will restart automatically when finished.", ot_screen_message)
	Delay(2)
	sh.ShellExecute(dest, "/SILENT /NORESTART /GFJAUTOUPDATE", "", "open", 1)
else
	Say("Download complete. Starting Google Workspace for JAWS " + remoteVer + " Setup.", ot_screen_message)
	Delay(2)
	sh.ShellExecute(dest, "", "", "open", 1)
endIf
return true
EndFunction

void function GconCheckForUpdates()
Say("Checking GitHub for updates...", ot_screen_message)
var object http = CreateObject("WinHttp.WinHttpRequest.5.1")
if !http
	http = CreateObject("MSXML2.XMLHTTP.6.0")
endIf
if !http
	Say("Could not check for updates on this computer. Visit github.com/corykad/google-workspace-for-jaws/releases.", ot_screen_message)
	return
endIf
http.Open("GET", "https://api.github.com/repos/corykad/google-workspace-for-jaws/releases/latest", false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.SetRequestHeader("Accept", "application/vnd.github+json")
http.Send()
if http.Status != 200
	Say("Could not reach GitHub right now. Visit github.com/corykad/google-workspace-for-jaws/releases.", ot_screen_message)
	return
endIf
var string remoteVer = GconParseReleaseTag(http.ResponseText)
if !remoteVer
	Say("Could not read the latest release version from GitHub.", ot_screen_message)
	return
endIf
if GconIsVersionNewer(remoteVer, gconVersion)
	var string opts =
		"Install update automatically|Download and open Setup wizard|Open GitHub Releases page in browser|Not now"
	var int pick = DlgSelectItemInList(opts,
		"Google Workspace for JAWS " + remoteVer + " is available (installed: " + gconVersion + ")", false)
	if pick == 1
		GconDownloadAndInstallUpdate(remoteVer, true)
	elif pick == 2
		GconDownloadAndInstallUpdate(remoteVer, false)
	elif pick == 3
		GconOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	endIf
else
	Say("Google Workspace for JAWS " + gconVersion + " is up to date.", ot_screen_message)
endIf
EndFunction

void function GconOpenUserGuide()
var string guide = GetEnvironmentVariable("LOCALAPPDATA") + "\\GoogleWorkspaceForJAWS\\App\\docs\\USER_GUIDE.html"
if FileExists(guide)
	GconOpenUrlOrFile(guide)
else
	GconOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws")
endIf
EndFunction

Script GconWorkspaceLauncher ()
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini") != 0)
var string frLabel = "Diagnostics - Enable Flight Recorder"
if frOn frLabel = "Diagnostics - Disable Flight Recorder (Currently ON)" endIf
var string items =
	"Mail (Gmail)|" +
	"Calendar (Google Calendar)|" +
	"Contacts (Google Contacts)|" +
	"Drive (Google Drive)|" +
	"Tasks (Google Tasks)|" +
	"Chat (Google Chat and Spaces)|" +
	"Updates - Check for Updates (GitHub)|" +
	"Help - Open Full User Guide|" +
	frLabel
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS " + gconVersion + " - Launcher", false)
if choice == 1
	GconOpenUrlOrFile("https://mail.google.com")
elif choice == 2
	GconOpenUrlOrFile("https://calendar.google.com")
elif choice == 3
	GconOpenUrlOrFile("https://contacts.google.com")
elif choice == 4
	GconOpenUrlOrFile("https://drive.google.com")
elif choice == 5
	GconOpenUrlOrFile("https://tasks.google.com")
elif choice == 6
	GconOpenUrlOrFile("https://chat.google.com")
elif choice == 7
	GconCheckForUpdates()
elif choice == 8
	GconOpenUserGuide()
elif choice == 9
	if frOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini", true)
		Say("Flight recorder disabled.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, "GmailForJAWS.ini", true)
		Say("Flight recorder enabled. Press Control+Alt+Shift+D anytime to mark a bug snapshot.", ot_screen_message)
	endIf
endIf
EndScript

void function GconShowHelpCenter()
var int fromDetails = false
if GconInDetailsVirtualReader()
	fromDetails = true
	giGconDetailsHelpRow = GetCursorRow()
	gbGconRestoreDetailsAfterHelp = true
	gbGconInDetailsReader = false
	gbGconHelpPrevVpc = true
elif gbGconRestoreDetailsAfterHelp
	fromDetails = true
else
	gbGconHelpPrevVpc = IsVirtualPCCursor()
endIf
var string items =
	"1. Welcome to Google Workspace for JAWS|" +
	"2. Getting Started with Google Contacts|" +
	"3. Contact List Navigation and Selection|" +
	"4. Reading Contact Details and Copying Fields|" +
	"5. Creating and Editing Contacts (Outlook Tab Order)|" +
	"6. Complete Contacts Keyboard Reference|" +
	"7. Searching, Labels, and Views|" +
	"8. Duplicates (Merge & Fix), Import, Export, and Trash|" +
	"9. Gmail and Google Calendar Integration|" +
	"10. Interactive Learning Center (Alt+Shift+F2)|" +
	"11. Troubleshooting and Privacy|" +
	"12. About Google Workspace for JAWS " + gconVersion + "|" +
	"13. Check for Updates (GitHub)|" +
	"14. Open Full User Guide in Browser"
gbGconHelpModalReturning = true
var int choice = DlgSelectItemInList(items, "Google Contacts for JAWS " + gconVersion + " - Help Center", false)
if choice <= 0
	if fromDetails && gbGconRestoreDetailsAfterHelp && !giGconHelpRestoreTimer
		giGconHelpRestoreTimer = ScheduleFunction("GconRestoreReaderAfterHelp", 4)
		return
	endIf
	gbGconHelpModalReturning = false
	if !gbGconHelpPrevVpc && IsVirtualPCCursor()
		GconSilentlyToggleVPC(0)
	endIf
	return
endIf
if choice == 13
	gbGconHelpModalReturning = false
	GconCheckForUpdates()
	if fromDetails && gbGconRestoreDetailsAfterHelp && !giGconHelpRestoreTimer
		giGconHelpRestoreTimer = ScheduleFunction("GconRestoreReaderAfterHelp", 4)
	endIf
	return
elif choice == 14
	gbGconHelpModalReturning = false
	GconOpenUserGuide()
	return
elif choice == 10
	gbGconHelpModalReturning = false
	if fromDetails GconInvalidateReader() endIf
	PerformScript GconLearningCenter()
	return
endIf
var string title = "Google Contacts Help Center - Google Workspace for JAWS " + gconVersion
var string body = cscNull
if choice == 6
	title = "Google Contacts Keyboard Command Reference - Google Workspace for JAWS " + gconVersion
	body = GconBuildHotKeyHelpHtml()
elif choice == 1
	title = "Welcome - Google Workspace for JAWS " + gconVersion
	body = "<h1>Welcome to Google Workspace for JAWS " + gconVersion + "</h1><h2>Outlook-Style Mail, Calendar, and Contacts</h2><p>Google Workspace for JAWS brings a unified, fast, Outlook-inspired experience to Gmail, Google Calendar, and Google Contacts using pure native JAWS scripts with zero browser extensions or companion apps.</p><h2>Closing</h2><p>Press <strong>Escape</strong> to return to Google Contacts.</p>"
elif choice == 2
	title = "Getting Started - Google Contacts for JAWS " + gconVersion
	body = "<h1>Getting Started with Google Contacts</h1><h2>Quick Checklist</h2><ol><li>Open <code>contacts.google.com</code> in Chrome or Edge.</li><li>Press <strong>Ctrl+Shift+F12</strong> to confirm <em>Google Contacts standalone " + gconVersion + "</em> is loaded.</li><li>Use <strong>Up/Down</strong> to browse contacts, <strong>Enter</strong> to read details, <strong>Ctrl+N</strong> to create a contact, and <strong>Alt+Shift+F2</strong> for Safe Practice Training.</li></ol><h2>Closing</h2><p>Press <strong>Escape</strong> to close.</p>"
elif choice == 3
	title = "Contact List and Selection - Google Contacts"
	body = "<h1>Contact List Navigation and Selection</h1><h2>Moving and Selecting</h2><p>Virtual PC Cursor stays off in the list for fast desktop-style browsing. Use <strong>Up/Down</strong>, <strong>Home/End</strong>, <strong>Page Up/Down</strong>, <strong>Ctrl+Space</strong> to select contacts, and <strong>Alt+Shift+S</strong> for list status.</p><h2>Closing</h2><p>Press <strong>Escape</strong> to close.</p>"
elif choice == 4
	title = "Reading Contact Details - Google Contacts"
	body = "<h1>Reading Contact Details and Direct Fields</h1><h2>Direct Shortcuts</h2><p>Press <strong>Enter</strong> to open Contact Details in a restricted Virtual Cursor reader. Press <strong>Alt+1</strong> (Name), <strong>Alt+2</strong> (Email), <strong>Alt+3</strong> (Phone), <strong>Alt+4</strong> (Company/Title), <strong>Alt+5</strong> (Address), <strong>Alt+6</strong> (Birthday), <strong>Alt+7</strong> (Notes), <strong>Alt+8</strong> (Labels), or <strong>Alt+9</strong> (Website). Double-tap any shortcut to copy to clipboard. Press <strong>Escape</strong> to return to your exact list row.</p>"
elif choice == 5
	title = "Creating and Editing Contacts - Google Contacts"
	body = "<h1>Creating and Editing Contacts</h1><h2>Streamlined Outlook Tab Order</h2><p>Press <strong>Ctrl+N</strong> (new) or <strong>Ctrl+Shift+E</strong> (edit). <strong>Tab</strong> and <strong>Shift+Tab</strong> step cleanly through First name, Last name, Company, Job title, Email, Phone, Address, Birthday month, Notes, and Save. Press <strong>Alt+Shift+T</strong> for Full Native Tab Order, <strong>Alt+0</strong> for Advanced Options, <strong>Ctrl+S</strong> to save, and <strong>Escape</strong> to cancel safely with unsaved-changes protection.</p>"
elif choice == 7
	title = "Searching and Labels - Google Contacts"
	body = "<h1>Searching, Labels, and Views</h1><h2>Finding People and Groups</h2><p>Press <strong>Ctrl+E</strong> to focus Google Contacts Search. Press <strong>Alt+Shift+V</strong> to switch between Contacts, Frequent, Other contacts, Merge &amp; fix, Trash, and your custom labels.</p>"
elif choice == 8
	title = "Duplicates, Import, Export, and Trash"
	body = "<h1>Duplicates, Import, Export, and Trash</h1><h2>Safe Contact Maintenance</h2><p>Press <strong>Alt+Shift+M</strong> to review native Merge &amp; fix duplicate suggestions (never auto-merged). Press <strong>Alt+Shift+I</strong> for Import, Export, and Print. Press <strong>Delete</strong> or <strong>Ctrl+D</strong> (outside edit fields) for confirmed Trash deletion, and <strong>Alt+Shift+U</strong> to Undo.</p>"
elif choice == 9
	title = "Gmail and Calendar Integration"
	body = "<h1>Using Google Contacts with Gmail and Calendar</h1><h2>Safe Draft Workflows</h2><p>On an open contact with an email address, press <strong>Alt+Shift+W</strong> to open a Gmail Compose draft (never auto-sent) or <strong>Alt+Shift+K</strong> to open a draft Google Calendar appointment (never auto-saved or emailed). When a contact has multiple email addresses, JAWS lets you pick the exact address first. If the account cannot be verified, choose its account index explicitly or copy the address and use the intended account manually.</p>"
elif choice == 11
	title = "Troubleshooting and Privacy"
	body = "<h1>Troubleshooting and Privacy</h1><h2>Zero Local Contact Database</h2><p>Google Contacts for JAWS never stores your contact names, emails, phones, or notes in INI files or local databases. If a shortcut does not respond, press <strong>Ctrl+Shift+F12</strong> to check script status or <strong>Alt+Shift+L</strong> to resume if suspended.</p>"
else
	title = "About Google Workspace for JAWS " + gconVersion
	body = "<h1>About Google Workspace for JAWS " + gconVersion + "</h1><p>Version " + gconVersion + " includes Outlook-style Gmail, Google Calendar, Google Contacts, Semantic HTML Help Center, and Interactive Learning Center using pure native JAWS scripts. Not affiliated with Google, Microsoft, or Freedom Scientific.</p>"
endIf
if giGconPendingHelpTimer
	UnScheduleFunction(giGconPendingHelpTimer)
	giGconPendingHelpTimer = 0
endIf
gsGconPendingHelpTitle = title
gsGconPendingHelpBody = body
; Wait for the modal chooser to return focus to Chrome before activating UserBuffer.
giGconPendingHelpTimer = ScheduleFunction("GconOpenPendingHtmlHelp", 4)
EndFunction

Script GconHelpCenter ()
if GconLearnIsActive()
	GconLearnHandleAction("help_center")
	return
endIf
if gbGconSuspended || (!GconInContacts() && !(UserBufferIsActiveResultsViewer() && gbGconHelpViewerActive) && !(UserBufferIsActive() && gbGconHelpViewerActive))
	TypeCurrentScriptKey()
	return
endIf
GconShowHelpCenter()
EndScript

Script HotKeyHelp ()
if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGconHelpViewerActive && IsSameScript()
	GconShowHelpCenter()
	return
endIf
if gbGconSuspended || !GconInContacts()
	PerformScript HotKeyHelp()
	return
endIf
if IsSameScript()
	GconShowHelpCenter()
	return
endIf
GconShowHtmlHelp("Google Contacts Keyboard Command Reference - Google Workspace for JAWS " + gconVersion, GconBuildHotKeyHelpHtml())
EndScript

Script ScreenSensitiveHelp ()
if GconLearnSpeakHintIfActive() return endIf
if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGconHelpViewerActive && IsSameScript()
	GconShowHelpCenter()
	return
endIf
if gbGconSuspended || !GconInContacts()
	PerformScript ScreenSensitiveHelp()
	return
endIf
if IsSameScript()
	GconShowHelpCenter()
	return
endIf
var object doc = GconDoc()
var string ctxTitle = "Google Contacts List"
var string about = "You are browsing Google Contacts with Virtual PC Cursor off for fast desktop-style navigation."
var string cmds =
	"<li><strong>Up/Down, Home, End, Page Up/Down</strong>: Browse contacts.</li>" +
	"<li><strong>Enter</strong>: Open Contact Details.</li>" +
	"<li><strong>Ctrl+N / Ctrl+Shift+E</strong>: Create or edit a contact.</li>" +
	"<li><strong>Ctrl+E / Alt+Shift+V / Alt+Shift+M</strong>: Search, Views/Labels, or Merge &amp; fix.</li>" +
	"<li><strong>Ctrl+Space / Delete</strong>: Select or move to Trash with confirmation.</li>"
var string tips = "Press <strong>Alt+Shift+F2</strong> anytime for Safe Practice Training."
var string fldName = StringLower(GconCleanText(GetObjectName(SOURCE_CACHED_DATA)))
if StringContains(fldName, "search")
	ctxTitle = "Google Contacts Search Field"
	about = "You are in Google Contacts Search. Type a name, email, phone, or company and press Enter."
	cmds = "<li><strong>Enter</strong>: Show matching contacts.</li><li><strong>Escape</strong>: Clear or exit search.</li>"
	tips = "Contacts with identical names are distinguished by email and details in the list."
elif doc && GconIsEditorPage(doc)
	ctxTitle = "Google Contacts Editor"
	if fldName ctxTitle = "Contact Editor - " + GconCleanText(GetObjectName(SOURCE_CACHED_DATA)) endIf
	about = "You are creating or editing a contact using Streamlined Outlook Tab Order."
	cmds =
		"<li><strong>Tab / Shift+Tab</strong>: Step cleanly through Name, Company, Job title, Email, Phone, Address, Birthday, Notes, and Save.</li>" +
		"<li><strong>Alt+1 through Alt+9</strong>: Jump directly to First name, Email, Phone, Company, Address, Birthday, Notes, Labels, or Job title.</li>" +
		"<li><strong>Alt+0 / Alt+Shift+T</strong>: Open Advanced Options or toggle Full Native Tab Order.</li>" +
		"<li><strong>Ctrl+S / Ctrl+Enter</strong>: Save with positive confirmation.</li>" +
		"<li><strong>Escape</strong>: Close immediately if untouched, or Keep / Save / Discard if modified.</li>"
	tips = "Inside edit fields, Delete edits text normally and never deletes the contact."
elif gbGconInDetailsReader || (doc && GconIsDetailsPage(doc))
	ctxTitle = "Contact Details Reader"
	about = "You are reading a contact's structured Contact Details card with all webpage clutter removed."
	cmds =
		"<li><strong>Up/Down, Say All, H / Shift+H</strong>: Read all fields and jump cleanly between contact sections.</li>" +
		"<li><strong>Alt+1 through Alt+9</strong>: Read Name, Email, Phone, Company, Address, Birthday, Notes, Labels, or Website (double-tap copies; opens a chooser when multiple values exist).</li>" +
		"<li><strong>Ctrl+Shift+E</strong>: Edit this contact.</li>" +
		"<li><strong>Alt+Shift+W / Alt+Shift+K</strong>: Start a confirmed Gmail draft or Calendar appointment with this contact.</li>" +
		"<li><strong>Escape</strong>: Return to your exact originating row in the contact list or search results.</li>"
	tips = "Closing Help with Escape returns you right back to this Contact Details card."
endIf
var string h =
	"<h1>Context Help: " + ctxTitle + "</h1>" +
	"<h2>About This Area</h2><p>" + about + "</p>" +
	"<h2>Essential Keyboard Commands</h2><ul>" + cmds + "</ul>" +
	"<h2>Tips</h2><p>" + tips + "</p>" +
	"<h2>More Help</h2><ul>" +
	"<li><strong>Escape</strong>: Close this help window and return to " + ctxTitle + ".</li>" +
	"<li><strong>JAWS Key+H</strong>: Complete Google Contacts Keyboard Command Reference.</li>" +
	"<li><strong>Alt+Shift+F1</strong>: 12-chapter Help Center.</li>" +
	"<li><strong>Alt+Shift+F2</strong>: Interactive Learning Center (Safe Practice Mode).</li>" +
	"</ul>"
GconShowHtmlHelp("Context Help: " + ctxTitle + " - Google Workspace for JAWS " + gconVersion, h)
EndScript
