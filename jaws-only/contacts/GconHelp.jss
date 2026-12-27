; Google Contacts for JAWS 2.0.2 - Structured In-Process Help Center, Keyboard Reference, and Context Help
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
var int role = WT_HTML_HEADING1
var int inContents = false
var int sectionIndex = 0
while StringLength(rendered) > 0
	var int stopAt = StringContains(rendered, nl)
	var string part = rendered
	if stopAt > 0
		part = StringLeft(rendered, stopAt - 1 + StringLength(nl))
		rendered = StringChopLeft(rendered, StringLength(part))
	else
		rendered = cscNull
	endIf
	if StringStartsWith(part, "@@H2@@")
		part = StringChopLeft(part, 6)
		var string hText = StringTrimLeadingAndTrailingBlanks(part)
		role = WT_HTML_HEADING2
		inContents = (hText == "Table of Contents")
		if hText && giGconHelpHeadingCount < 38
			giGconHelpHeadingCount = giGconHelpHeadingCount + 1
			gaGconHelpHeadings[giGconHelpHeadingCount] = hText
		endIf
	endIf
	if role
		UserBufferAddText(part, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif inContents && StringStartsWith(part, "@@LI@@")
		sectionIndex = sectionIndex + 1
		var string label = StringTrimLeadingAndTrailingBlanks(StringChopLeft(part, 6))
		UserBufferAddText(label, "GconJumpHelpSection(" + IntToString(sectionIndex) + ")", label)
	elif StringStartsWith(part, "@@LI@@")
		UserBufferAddText(StringChopLeft(part, 6))
	else
		UserBufferAddText(part)
	endIf
	role = 0
endWhile
UserBufferAddText(nl)
if giGconHelpHeadingCount < 38
	giGconHelpHeadingCount = giGconHelpHeadingCount + 1
	gaGconHelpHeadings[giGconHelpHeadingCount] = "More Help Options"
endIf
UserBufferAddText("More Help Options" + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, WT_HTML_HEADING2, 0)
UserBufferAddText("Open Help Center (Browse all chapters)", "GconHelpOpenCenterLink()", "Open Help Center")
UserBufferAddText("Open Interactive Learning Center (Safe Practice)", "GconHelpOpenLearnLink()", "Open Interactive Learning Center")
UserBufferAddText("Close Help", "GconHelpCloseLink()", "Close Help")
UserBufferAddText(nl + "Press Escape to close this message.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndFunction

string function GconBuildHotKeyHelpHtml()
var string h =
	"<h1>Google Contacts Keyboard Command Reference - Google Workspace for JAWS " + gconVersion + "</h1>" +
	"<p>Google Workspace for JAWS brings a fast, Microsoft Outlook People-inspired desktop experience to Google Contacts using pure native JAWS scripts. Not affiliated with Google, Microsoft, or Freedom Scientific.</p>" +
	"<p><strong>Navigating this help:</strong> Press <strong>H</strong> or <strong>Shift+H</strong> for headings, <strong>JAWS Key+F6</strong> for the Headings List, <strong>Up/Down</strong> or <strong>Say All (JAWS Key+Down)</strong> to read, <strong>Ctrl+F</strong> to search, and <strong>Escape</strong> to close and return to Google Contacts. Press <strong>Alt+Shift+F1</strong> for the Help Center or <strong>Alt+Shift+F2</strong> for Interactive Safe Practice Training.</p>" +
	"<nav aria-label=\"Table of Contents\"><h2>Table of Contents</h2><ul>" +
	"<li><a href=\"#everyday\">Everyday Commands at a Glance</a></li>" +
	"<li><a href=\"#list\">Navigating Your Contact List</a></li>" +
	"<li><a href=\"#details\">Reading Contact Details and Direct Fields</a></li>" +
	"<li><a href=\"#editor\">Creating and Editing Contacts (Outlook Tab Order)</a></li>" +
	"<li><a href=\"#search\">Searching, Labels, Duplicates, and Organization</a></li>" +
	"<li><a href=\"#workspace\">Gmail and Calendar Integration</a></li>" +
	"<li><a href=\"#help\">Help, Training, and Controls</a></li>" +
	"</ul></nav>"

h = h +
	"<h2 id=\"everyday\">Everyday Commands at a Glance</h2><ul>" +
	"<li><strong>Up / Down Arrow, Home, End, Page Up / Down</strong>: Browse contacts with concise single-spoken summaries.</li>" +
	"<li><strong>Enter</strong>: Open the focused contact in a restricted Contact Details reader.</li>" +
	"<li><strong>Escape</strong>: Close Contact Details or the Editor (prompts Keep / Save / Discard if modified) and return to your exact originating contact.</li>" +
	"<li><strong>Ctrl+N / Ctrl+Shift+E</strong>: Create a new contact or edit the focused contact.</li>" +
	"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save the contact with positive confirmation.</li>" +
	"<li><strong>Ctrl+E</strong>: Focus Google Contacts Search.</li>" +
	"<li><strong>Alt+1 through Alt+9</strong>: Read (double-tap copies) or jump directly to Name, Email, Phone, Company, Address, Birthday, Notes, Labels, and Job Title / Website.</li>" +
	"<li><strong>Alt+Shift+W / Alt+Shift+K</strong>: Start a Gmail draft or draft Calendar meeting with the contact (never sends automatically).</li>" +
	"</ul>"

h = h +
	"<h2 id=\"list\">Navigating Your Contact List</h2><ul>" +
	"<li><strong>Up / Down Arrow</strong>: Move one contact with name, primary email or phone, selection state, and position.</li>" +
	"<li><strong>Home / End / Page Up / Page Down</strong>: Jump to first, last, or 10 contacts away.</li>" +
	"<li><strong>Ctrl+Space</strong>: Toggle selection on the focused contact.</li>" +
	"<li><strong>Alt+Shift+S</strong>: Announce current view, visible contact count, position, and selection count.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"details\">Reading Contact Details and Direct Fields</h2><ul>" +
	"<li><strong>Enter</strong>: Opens the focused contact in a dedicated clutter-free Contact Details reader with structured sections (Name and Employment, Email Addresses, Phone Numbers, Mailing Addresses, Birthday, Websites, Notes, Labels). Press <strong>H</strong> / <strong>Shift+H</strong> to jump between sections, or <strong>Up/Down</strong> and <strong>Say All</strong> to read.</li>" +
	"<li><strong>Alt+1</strong>: Name (Editor: First name).</li>" +
	"<li><strong>Alt+2</strong>: Email addresses (Editor: Email). Double-tap in Details to copy.</li>" +
	"<li><strong>Alt+3</strong>: Phone numbers (Editor: Phone). Double-tap in Details to copy.</li>" +
	"<li><strong>Alt+4</strong>: Company and job title (Editor: Company).</li>" +
	"<li><strong>Alt+5</strong>: Mailing address (Editor: Street / Add address).</li>" +
	"<li><strong>Alt+6</strong>: Birthday (Editor: Birthday month).</li>" +
	"<li><strong>Alt+7</strong>: Notes (Editor: Notes).</li>" +
	"<li><strong>Alt+8</strong>: Labels (Editor: Manage labels).</li>" +
	"<li><strong>Alt+9</strong>: Website / additional info (Editor: Job title).</li>" +
	"</ul>"

h = h +
	"<h2 id=\"editor\">Creating and Editing Contacts (Outlook Tab Order)</h2><ul>" +
	"<li><strong>Ctrl+N</strong>: Opens New Contact focused directly in First name.</li>" +
	"<li><strong>Ctrl+Shift+E</strong>: Edits the focused contact.</li>" +
	"<li><strong>Tab / Shift+Tab</strong>: Moves cleanly through First name, Last name, Company, Job title, Email, Phone, Address, Birthday month, Notes, and Save, skipping Remove and clutter buttons.</li>" +
	"<li><strong>Alt+Shift+T</strong>: Toggles between Streamlined Outlook Tab Order and Full Native Google Contacts Tab Order.</li>" +
	"<li><strong>Alt+0 or Alt+Shift+O</strong>: Opens Advanced Options (Manage labels, Add email, Add phone, Add address, Show more fields, Add to favorites, Set contact photo).</li>" +
	"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Saves and waits for positive Google Contacts confirmation.</li>" +
	"<li><strong>Escape</strong>: Closes immediately if untouched, or asks Keep editing / Save changes / Discard changes if modified.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"search\">Searching, Labels, Duplicates, and Organization</h2><ul>" +
	"<li><strong>Ctrl+E</strong>: Focuses Google Contacts Search and selects any previous query.</li>" +
	"<li><strong>Alt+Shift+V</strong>: Opens Views and Labels chooser (Contacts, Frequent, Other contacts, Merge & fix, Trash, and all user labels).</li>" +
	"<li><strong>Alt+Shift+M</strong>: Opens Merge & fix for native duplicate review (never auto-merges without your approval).</li>" +
	"<li><strong>Alt+Shift+I</strong>: Opens Import, Export, and Print chooser.</li>" +
	"<li><strong>Delete or Ctrl+D</strong> (outside edit fields): Confirms moving the focused or selected contact(s) to Trash. Inside edit fields, Delete edits text normally.</li>" +
	"<li><strong>Alt+Shift+U</strong>: Activates Google Contacts' Undo button when available.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"workspace\">Gmail and Calendar Integration</h2><ul>" +
	"<li><strong>Alt+Shift+W</strong>: Opens a confirmed Gmail Compose draft addressed to the open contact (with a chooser if multiple email addresses exist; never sends automatically).</li>" +
	"<li><strong>Alt+Shift+K</strong>: Opens a confirmed draft Google Calendar appointment with the open contact as guest (never saves or sends invitations automatically).</li>" +
	"<li><strong>Ctrl+Alt+Shift+G</strong>: Opens the optional Google Workspace Launcher (Mail, Calendar, Contacts, Drive, Tasks).</li>" +
	"</ul>"

h = h +
	"<h2 id=\"help\">Help, Training, and Controls</h2><ul>" +
	"<li><strong>JAWS Key+H</strong>: This Keyboard Command Reference.</li>" +
	"<li><strong>JAWS Key+F1</strong>: Context-Sensitive Help (or current step hint during Safe Practice Mode).</li>" +
	"<li><strong>Alt+Shift+F1</strong>: 12-chapter Google Workspace for JAWS Help Center.</li>" +
	"<li><strong>Alt+Shift+F2</strong>: Interactive Google Contacts Learning Center (7 Safe Practice Lessons).</li>" +
	"<li><strong>Alt+Shift+L</strong>: Temporarily suspend or resume Google Contacts scripts.</li>" +
	"<li><strong>Ctrl+Shift+F12</strong>: Speak live version and diagnostic status.</li>" +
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
