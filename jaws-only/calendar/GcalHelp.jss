; Google Workspace for JAWS 2.0.2 - Structured In-Process Help Center, Keyboard Reference, and Context Help (Google Calendar)
; Uses native JAWS Virtual Viewer UserBuffer APIs inside calendar.google.com.jsb (zero ResultsViewer.exe dependency; single-Escape dismissal).

string function GcalEscapeHtml(string text)
if StringIsBlank(text) return cscNull endIf
var string s = text
if StringContains(s, "&") let s = StringReplaceSubstrings(s, "&", "&amp;") endIf
if StringContains(s, "<") let s = StringReplaceSubstrings(s, "<", "&lt;") endIf
if StringContains(s, ">") let s = StringReplaceSubstrings(s, ">", "&gt;") endIf
if StringContains(s, "\"") let s = StringReplaceSubstrings(s, "\"", "&quot;") endIf
return s
EndFunction

string function GcalFormatHelpForUserBuffer(string bodyHtml)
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

int function GcalIsHelpHeadingLine(string lineText)
var string clean = StringTrimLeadingAndTrailingBlanks(lineText)
if !clean || giGcalHelpHeadingCount <= 0 return false endIf
var int i = 1
while i <= giGcalHelpHeadingCount
	if clean == gaGcalHelpHeadings[i]
		return true
	endIf
	i = i + 1
endWhile
return false
EndFunction

void function GcalJumpHelpSection(int target)
if !gbGcalHelpViewerActive || !UserBufferIsActive() || target < 1 return endIf
var int headingIdx = target + 1
if headingIdx > giGcalHelpHeadingCount
	Say("Section unavailable.", ot_screen_message)
	return
endIf
var string wanted = gaGcalHelpHeadings[headingIdx]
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

void function GcalHelpOpenCenterLink()
GcalShowHelpCenter()
EndFunction

void function GcalHelpOpenLearnLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGcalHelpViewerActive = false
PerformScript GcalLearningCenter()
EndFunction

void function GcalHelpCloseLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGcalHelpViewerActive = false
if !gbGcalHelpPrevVpc && IsVirtualPCCursor()
	GcalSilentlyToggleVPC(0)
endIf
Say("Help closed.", ot_screen_message)
EndFunction

void function GcalShowHtmlHelp(string winTitle, string bodyHtml)
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
gbGcalHelpPrevVpc = IsVirtualPCCursor()
gbGcalHelpViewerActive = true
gaGcalHelpHeadings = new stringArray[40]
giGcalHelpHeadingCount = 0
var string rendered = GcalFormatHelpForUserBuffer(bodyHtml)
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
		if hText && giGcalHelpHeadingCount < 38
			giGcalHelpHeadingCount = giGcalHelpHeadingCount + 1
			gaGcalHelpHeadings[giGcalHelpHeadingCount] = hText
		endIf
	endIf
	if role
		UserBufferAddText(part, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif inContents && StringStartsWith(part, "@@LI@@")
		sectionIndex = sectionIndex + 1
		var string label = StringTrimLeadingAndTrailingBlanks(StringChopLeft(part, 6))
		UserBufferAddText(label, "GcalJumpHelpSection(" + IntToString(sectionIndex) + ")", label)
	elif StringStartsWith(part, "@@LI@@")
		UserBufferAddText(StringChopLeft(part, 6))
	else
		UserBufferAddText(part)
	endIf
	role = 0
endWhile
UserBufferAddText(nl)
if giGcalHelpHeadingCount < 38
	giGcalHelpHeadingCount = giGcalHelpHeadingCount + 1
	gaGcalHelpHeadings[giGcalHelpHeadingCount] = "More Help Options"
endIf
UserBufferAddText("More Help Options" + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, WT_HTML_HEADING2, 0)
UserBufferAddText("Open Help Center (Browse all chapters)", "GcalHelpOpenCenterLink()", "Open Help Center")
UserBufferAddText("Open Interactive Learning Center (Safe Practice)", "GcalHelpOpenLearnLink()", "Open Interactive Learning Center")
UserBufferAddText("Close Help", "GcalHelpCloseLink()", "Close Help")
UserBufferAddText(nl + "Press Escape to close this message.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndFunction

Script MoveToNextHeading ()
if gbGcalHelpViewerActive && UserBufferIsActive()
	var int steps = 0
	while steps < 300
		var int prevRow = GetCursorRow()
		if !NextLine() || GetCursorRow() == prevRow
			Say("No more help sections.", ot_screen_message)
			return
		endIf
		steps = steps + 1
		if GcalIsHelpHeadingLine(GetLine())
			StopSpeech()
			SayLine()
			return
		endIf
	endWhile
	Say("No more help sections.", ot_screen_message)
	return
endIf
PerformScript MoveToNextHeading()
EndScript

Script MoveToPriorHeading ()
if gbGcalHelpViewerActive && UserBufferIsActive()
	var int steps = 0
	while steps < 300
		var int prevRow = GetCursorRow()
		if !PriorLine() || GetCursorRow() == prevRow
			JAWSTopOfFile()
			StopSpeech()
			SayLine()
			return
		endIf
		steps = steps + 1
		if GcalIsHelpHeadingLine(GetLine())
			StopSpeech()
			SayLine()
			return
		endIf
	endWhile
	JAWSTopOfFile()
	StopSpeech()
	SayLine()
	return
endIf
PerformScript MoveToPriorHeading()
EndScript

string function GcalBuildHotKeyHelpHtml()
var string h =
	"<h1>Google Calendar Keyboard Command Reference - Google Workspace for JAWS " + gcalVersion + "</h1>" +
	"<p>Google Workspace for JAWS is an independently developed collection of native JAWS script enhancements that brings a fast, Microsoft Outlook-inspired desktop calendar experience to Google Calendar. It is not affiliated with Google, Microsoft, or Freedom Scientific.</p>" +
	"<p><strong>Navigating this help:</strong> Press <strong>H</strong> or <strong>Shift+H</strong> to move between headings, <strong>JAWS Key+F6</strong> for the Headings List, <strong>Up/Down Arrow</strong> or <strong>Say All (JAWS Key+Down)</strong> to read, <strong>Ctrl+F</strong> to search this help, and <strong>Escape</strong> to close and return to Google Calendar. Press <strong>Alt+Shift+F1</strong> anytime in Calendar to open the 12-chapter Help Center.</p>" +
	"<nav aria-label=\"Table of Contents\"><h2>Table of Contents</h2><ul>" +
	"<li><a href=\"#everyday\">Everyday Commands at a Glance</a></li>" +
	"<li><a href=\"#context\">Context-Dependent Shortcuts</a></li>" +
	"<li><a href=\"#views\">Calendar Views and Date Navigation</a></li>" +
	"<li><a href=\"#events\">Navigating and Reading Appointments</a></li>" +
	"<li><a href=\"#editor\">Creating, Editing, and Saving Appointments</a></li>" +
	"<li><a href=\"#fields\">Direct Field Jumps and Advanced Options</a></li>" +
	"<li><a href=\"#meetings\">Invitations, RSVP, and Online Meetings</a></li>" +
	"<li><a href=\"#help\">Launcher, Help, and Diagnostics</a></li>" +
	"</ul></nav>"

h = h +
	"<h2 id=\"everyday\">Everyday Commands at a Glance</h2><ul>" +
	"<li><strong>Up / Down Arrow</strong> (Calendar grid): Move between visible appointments with single-spoken titles, times, and positions.</li>" +
	"<li><strong>Enter</strong> (Calendar grid): Open Appointment Details in a fast native restricted Virtual Cursor reader.</li>" +
	"<li><strong>Ctrl+N</strong> (Calendar grid): Create a new appointment with focus directly in the Title field.</li>" +
	"<li><strong>Tab / Shift+Tab</strong> (Appointment editor): Move through streamlined Outlook field order (Alt+Shift+T toggles full native order).</li>" +
	"<li><strong>Ctrl+S or Ctrl+Enter</strong> (Appointment editor): Save and close with positive Google Calendar confirmation.</li>" +
	"<li><strong>Escape</strong> (Anywhere): Close Event Details, Search, Go to Date, or an untouched editor immediately; prompts Keep / Save / Discard if modified.</li>" +
	"<li><strong>Alt+Shift+D</strong> (Calendar grid): Announce a Schedule Briefing (double-press opens a full list).</li>" +
	"<li><strong>Alt+Shift+N / Alt+Shift+J</strong>: Jump to your next upcoming appointment, then join its online meeting link.</li>" +
	"<li><strong>Alt+Shift+F1</strong>: Open the 12-chapter Google Workspace for JAWS Help Center.</li>" +
	"<li><strong>Alt+Shift+F2</strong>: Open the 10-lesson Interactive Learning Center (Safe Practice Mode).</li>" +
	"</ul>"

h = h +
	"<h2 id=\"context\">Context-Dependent Shortcuts</h2>" +
	"<p>Alt+1 through Alt+5 perform different actions on the Calendar grid versus inside the Appointment Editor:</p><ul>" +
	"<li><strong>On the Calendar grid:</strong> Alt+1 (Day), Alt+2 (Week), Alt+3 (Month), Alt+4 (4-Day), and Alt+5 (Schedule) switch calendar views.</li>" +
	"<li><strong>Inside the Appointment Editor:</strong> Alt+1 through Alt+9 jump directly to Title, Start Date, Start Time, End Time, Location, Guests, Description, End Date, and All Day.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"views\">Calendar Views and Date Navigation</h2>" +
	"<p>Virtual PC Cursor stays off automatically on the Calendar grid. Enable Keyboard Shortcuts once in Google Calendar Settings.</p><ul>" +
	"<li><strong>Alt+1 / Alt+2 / Alt+3 / Alt+4 / Alt+5</strong>: Switch to Day, Week, Month, 4-Day, or Schedule (Agenda) view.</li>" +
	"<li><strong>Page Up or Ctrl+Left Arrow</strong>: Move to the previous day, week, or month period.</li>" +
	"<li><strong>Page Down or Ctrl+Right Arrow</strong>: Move to the next day, week, or month period.</li>" +
	"<li><strong>Alt+Home or Ctrl+Shift+T</strong>: Jump directly to Today.</li>" +
	"<li><strong>Ctrl+G (Go to Date)</strong>: Opens Go to Date; type a date and press Enter, or Escape to cancel.</li>" +
	"<li><strong>Ctrl+E (Search Calendar)</strong>: Focuses Calendar search; type keywords and press Enter, or Escape to return to your calendar.</li>" +
	"<li><strong>Alt+Shift+D (Schedule Briefing)</strong>: Speaks a summary of visible appointments (press twice quickly to read the complete list in Virtual Viewer).</li>" +
	"<li><strong>Alt+Shift+N (Next Upcoming Appointment)</strong>: Jumps directly to your next upcoming event.</li>" +
	"<li><strong>Alt+Shift+C (Show or Hide Calendars)</strong>: Opens the Google Calendars visibility picker; press Enter on any calendar to toggle Shown or Hidden.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"events\">Navigating and Reading Appointments</h2><ul>" +
	"<li><strong>Up Arrow / Down Arrow</strong>: Move to the previous or next visible appointment chronologically.</li>" +
	"<li><strong>Home / End</strong>: Jump to the first or last visible appointment in the current view.</li>" +
	"<li><strong>Right Arrow or Alt+Shift+E (Appointment Chooser)</strong>: Opens an accessible dialog listing all visible appointments so you can jump directly to any event.</li>" +
	"<li><strong>Enter (Open Appointment Details)</strong>: Opens Event Details in a restricted Virtual PC Cursor reader so unrelated calendar chrome is excluded. Read with Up/Down Arrow or Say All.</li>" +
	"<li><strong>Alt+Shift+Y (Copy Meeting Link or Details)</strong>: Copies the online meeting link or event details to the clipboard.</li>" +
	"<li><strong>Escape (Close Details)</strong>: Closes Event Details and restores focus to your originating appointment on the grid.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"editor\">Creating, Editing, and Saving Appointments</h2>" +
	"<p>Google Calendar's web editor contains dozens of incidental controls. Streamlined Tab navigation moves cleanly through the essential Outlook appointment fields while preserving native autocomplete, pickers, and rich-text editing.</p><ul>" +
	"<li><strong>Ctrl+N (New Appointment)</strong>: Opens a new appointment focused directly in the Title field so you can type immediately.</li>" +
	"<li><strong>Ctrl+Shift+E (Edit Appointment)</strong>: Opens the selected or currently viewed appointment in the editor while preserving all existing values.</li>" +
	"<li><strong>Tab / Shift+Tab (Streamlined Outlook Field Order)</strong>: Moves forward or backward through: <em>Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save -> Title</em>. Start Time and End Time are skipped automatically when All Day is checked.</li>" +
	"<li><strong>Alt+Shift+T (Toggle Full Native Tab Order)</strong>: Switches between Streamlined Outlook Tab Order and Google Calendar's full native Tab order so every native control remains reachable.</li>" +
	"<li><strong>Ctrl+S or Ctrl+Enter (Save and Close)</strong>: Saves the appointment, waits for positive Google Calendar confirmation, preserves recurring-event or guest-invitation dialogs if shown, and returns focus to your calendar.</li>" +
	"<li><strong>Escape (Smart Cancel)</strong>: Closes immediately with no prompt if you made no changes; prompts Keep Editing / Save / Discard if you modified any field.</li>" +
	"<li><strong>Delete or Ctrl+D (Delete Appointment)</strong>: Deletes the selected appointment while preserving Google Calendar's recurring-event confirmation dialog.</li>" +
	"<li><strong>Alt+Shift+U (Undo)</strong>: Activates Google Calendar's Undo button when available.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"fields\">Direct Field Jumps and Advanced Options</h2>" +
	"<p>Inside the Appointment Editor, jump directly to any field at any time without pressing Tab repeatedly:</p><ul>" +
	"<li><strong>Alt+1</strong>: Event Title.</li>" +
	"<li><strong>Alt+2</strong>: Start Date (type directly, for example Apr 15, 2026).</li>" +
	"<li><strong>Alt+3</strong>: Start Time (type directly, for example 2:30pm, or press Down Arrow).</li>" +
	"<li><strong>Alt+4</strong>: End Time.</li>" +
	"<li><strong>Alt+5</strong>: Location.</li>" +
	"<li><strong>Alt+6</strong>: Guests / Attendees.</li>" +
	"<li><strong>Alt+7</strong>: Description.</li>" +
	"<li><strong>Alt+8</strong>: End Date (for multiday appointments).</li>" +
	"<li><strong>Alt+9</strong>: All Day checkbox (Space toggles All Day on or off).</li>" +
	"<li><strong>Alt+0 or Alt+Shift+O (Advanced Options)</strong>: Opens an accessible chooser for Recurrence / Repeat, Google Meet conferencing, Calendar selection, Notifications, Availability (Busy/Free), Visibility, Time Zone, Attachments, Guest Permissions, and Event Color.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"meetings\">Invitations, RSVP, and Online Meetings</h2><ul>" +
	"<li><strong>Alt+Shift+R (RSVP)</strong>: Opens a Yes / No / Maybe chooser for the selected or open meeting invitation.</li>" +
	"<li><strong>Alt+Shift+J (Join Meeting)</strong>: Opens the online meeting link (Google Meet, Zoom, Microsoft Teams, etc.) for the selected or open appointment.</li>" +
	"<li><strong>Alt+Shift+Y (Copy Meeting Link)</strong>: Copies the meeting link or event details to the clipboard.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"help\">Launcher, Help, and Diagnostics</h2><ul>" +
	"<li><strong>Alt+Shift+F1 (Interactive Help Center)</strong>: Opens the 12-chapter Help Center directly.</li>" +
	"<li><strong>JAWS Key+F1 (Context-Sensitive Help)</strong>: Opens focused help for your exact current Calendar view or appointment field.</li>" +
	"<li><strong>JAWS Key+H (Keyboard Command Reference)</strong>: Opens this complete Calendar keyboard reference.</li>" +
	"<li><strong>Ctrl+Alt+Shift+G (Workspace Launcher)</strong>: Opens the optional Google Workspace Launcher.</li>" +
	"<li><strong>Ctrl+Alt+N (New Browser Window)</strong>: Opens a new browser window while keeping Ctrl+N for New Appointment.</li>" +
	"<li><strong>Alt+Shift+L (Suspend or Resume Scripts)</strong>: Temporarily pauses or re-enables Google Calendar scripts.</li>" +
	"<li><strong>Ctrl+Shift+F12 (Diagnostic Status)</strong>: Speaks the loaded version, domain, and cursor state.</li>" +
	"</ul>" +
	"<p><strong>Close this help:</strong> Press <strong>Escape</strong> to return to Google Calendar. For the full offline manual with 24 tutorials, open <code>docs\\USER_GUIDE.html</code>.</p>"

return h
EndFunction

string function GcalParseReleaseTag(string json)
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

int function GcalIsVersionNewer(string remoteVer, string localVer)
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

void function GcalOpenUrlOrFile(string target)
var object sh = CreateObject("Shell.Application")
if sh
	sh.ShellExecute(target, "", "", "open", 1)
endIf
EndFunction

int function GcalDownloadAndInstallUpdate(string remoteVer, int silent)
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
	GcalOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
http.Open("GET", url, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.Send()
if http.Status != 200
	Say("Download failed with status " + IntToString(http.Status) + ". Opening GitHub releases page.", ot_screen_message)
	GcalOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var object stream = CreateObject("ADODB.Stream")
if !stream
	Say("Could not save the downloaded installer. Opening GitHub releases page.", ot_screen_message)
	GcalOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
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
	GcalOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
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

void function GcalCheckForUpdates()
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
var string remoteVer = GcalParseReleaseTag(http.ResponseText)
if !remoteVer
	Say("Could not read the latest release version from GitHub.", ot_screen_message)
	return
endIf
if GcalIsVersionNewer(remoteVer, gcalVersion)
	var string opts =
		"Install update automatically|Download and open Setup wizard|Open GitHub Releases page in browser|Not now"
	var int pick = DlgSelectItemInList(opts,
		"Google Workspace for JAWS " + remoteVer + " is available (installed: " + gcalVersion + ")", false)
	if pick == 1
		GcalDownloadAndInstallUpdate(remoteVer, true)
	elif pick == 2
		GcalDownloadAndInstallUpdate(remoteVer, false)
	elif pick == 3
		GcalOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	endIf
else
	Say("Google Workspace for JAWS " + gcalVersion + " is up to date.", ot_screen_message)
endIf
EndFunction

void function GcalOpenUserGuide()
var string guide = GetEnvironmentVariable("LOCALAPPDATA") + "\\GoogleWorkspaceForJAWS\\App\\docs\\USER_GUIDE.html"
if FileExists(guide)
	GcalOpenUrlOrFile(guide)
else
	GcalOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws")
endIf
EndFunction

Script GcalWorkspaceLauncher ()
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
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS " + gcalVersion + " - Launcher", false)
if choice == 1
	GcalOpenUrlOrFile("https://mail.google.com")
elif choice == 2
	GcalOpenUrlOrFile("https://calendar.google.com")
elif choice == 3
	GcalOpenUrlOrFile("https://contacts.google.com")
elif choice == 4
	GcalOpenUrlOrFile("https://drive.google.com")
elif choice == 5
	GcalOpenUrlOrFile("https://tasks.google.com")
elif choice == 6
	GcalOpenUrlOrFile("https://chat.google.com")
elif choice == 7
	GcalCheckForUpdates()
elif choice == 8
	GcalOpenUserGuide()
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

void function GcalShowHelpCenter ()
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
var string items =
	"1. Welcome to Google Workspace for JAWS|" +
	"2. Getting Started|" +
	"3. Google Calendar Views and Navigation|" +
	"4. Creating and Editing Appointments (Outlook Tab Order)|" +
	"5. Direct Field Jumps and Advanced Options|" +
	"6. Complete Calendar Keyboard Reference|" +
	"7. Step-by-Step Calendar Tutorials|" +
	"8. Invitations, RSVP, and Online Meetings|" +
	"9. Configuration and Preferences|" +
	"10. Troubleshooting and FAQs|" +
	"11. Compatibility and Known Limitations|" +
	"12. About and Version Information|" +
	"13. Check for Updates (GitHub)|" +
	"14. Open Full User Guide in Browser"
var int choice = DlgSelectItemInList(items, "Google Calendar for JAWS " + gcalVersion + " - Help Center", false)
if choice <= 0
	if !gbGcalHelpPrevVpc && IsVirtualPCCursor()
		GcalSilentlyToggleVPC(0)
	endIf
	return
endIf
if choice == 13
	GcalCheckForUpdates()
	return
elif choice == 14
	GcalOpenUserGuide()
	return
endIf
if choice == 6
	GcalShowHtmlHelp("Google Calendar Keyboard Command Reference - Google Workspace for JAWS " + gcalVersion, GcalBuildHotKeyHelpHtml())
	return
endIf
var string title = "Google Calendar for JAWS " + gcalVersion + " - Help Center"
var string body = ""
if choice == 1
	title = "Welcome - Google Workspace for JAWS " + gcalVersion
	body =
		"<h1>Welcome to Google Workspace for JAWS " + gcalVersion + "</h1>" +
		"<h2>What This Product Does</h2>" +
		"<p>Google Workspace for JAWS enhances Gmail and Google Calendar using pure native JAWS scripts to deliver a fast, Outlook-inspired desktop experience with automatic Virtual PC Cursor management and zero companion apps or browser extensions.</p>" +
		"<p><em>Independent community accessibility project; not affiliated with Google, Microsoft, or Freedom Scientific.</em></p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to return to Google Calendar, or press <strong>Alt+Shift+F1</strong> anytime to pick another Help Center chapter.</p>"
elif choice == 2
	title = "Getting Started - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Getting Started with Google Calendar for JAWS</h1>" +
		"<h2>Checklist</h2><ol>" +
		"<li>Press <strong>Ctrl+Shift+F12</strong> to confirm <em>Google Calendar standalone " + gcalVersion + "</em> is loaded.</li>" +
		"<li>Enable <strong>Keyboard shortcuts</strong> once in Google Calendar Settings -> General.</li>" +
		"<li>Switch views with <strong>Alt+1..Alt+5</strong>, browse events with <strong>Up/Down Arrow</strong>, press <strong>Enter</strong> to read details, and <strong>Ctrl+N</strong> to create a new appointment.</li>" +
		"</ol><h2>Closing Help</h2><p>Press <strong>Escape</strong> to close and return to Google Calendar.</p>"
elif choice == 3
	title = "Views and Navigation - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Calendar Views and Schedule Navigation</h1>" +
		"<h2>Switching Views</h2><p>On the Calendar grid, use <strong>Alt+1</strong> (Day), <strong>Alt+2</strong> (Week), <strong>Alt+3</strong> (Month), <strong>Alt+4</strong> (4-Day), and <strong>Alt+5</strong> (Schedule).</p>" +
		"<h2>Moving Through Time and Events</h2><p>Use <strong>Page Up/Down</strong> or <strong>Ctrl+Left/Right</strong> for periods, <strong>Alt+Home</strong> for Today, <strong>Ctrl+G</strong> for Go to Date, <strong>Ctrl+E</strong> for Search, <strong>Up/Down/Home/End</strong> for visible events, <strong>Alt+Shift+D</strong> for Schedule Briefing, <strong>Alt+Shift+N</strong> for Next Upcoming Event, and <strong>Alt+Shift+C</strong> to show or hide calendars.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 4
	title = "Creating and Editing Appointments - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Creating and Editing Appointments</h1>" +
		"<h2>Streamlined Outlook Tab Order</h2>" +
		"<p>Press <strong>Ctrl+N</strong> (new appointment) or <strong>Ctrl+Shift+E</strong> (edit selected). <strong>Tab</strong> and <strong>Shift+Tab</strong> move cleanly through <em>Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save</em>, skipping times automatically for All-Day appointments. Press <strong>Alt+Shift+T</strong> to toggle Full Native Tab Order.</p>" +
		"<h2>Saving, Canceling, and Deleting</h2>" +
		"<p>Press <strong>Ctrl+S</strong> or <strong>Ctrl+Enter</strong> to save with positive confirmation. Press <strong>Escape</strong> to close immediately if untouched, or choose Keep / Save / Discard if modified. Press <strong>Delete</strong> or <strong>Ctrl+D</strong> to delete an appointment, and <strong>Alt+Shift+U</strong> to undo.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 5
	title = "Direct Field Jumps and Advanced Options - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Direct Field Jumps and Advanced Options</h1>" +
		"<h2>Direct Shortcuts Inside the Appointment Editor</h2><ul>" +
		"<li><strong>Alt+1</strong> Title, <strong>Alt+2</strong> Start Date, <strong>Alt+3</strong> Start Time, <strong>Alt+4</strong> End Time, <strong>Alt+5</strong> Location, <strong>Alt+6</strong> Guests, <strong>Alt+7</strong> Description, <strong>Alt+8</strong> End Date, <strong>Alt+9</strong> All Day.</li>" +
		"</ul>" +
		"<h2>Advanced Options (Alt+0 or Alt+Shift+O)</h2>" +
		"<p>Opens an accessible chooser for Recurrence / Repeat, Google Meet conferencing, Calendar selection, Notifications, Availability, Visibility, Time Zone, Attachments, Guest Permissions, and Event Color.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 7
	title = "Calendar Tutorials - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Step-by-Step Calendar Tutorials</h1>" +
		"<h2>Create a Timed Appointment</h2><ol>" +
		"<li>Press <strong>Ctrl+N</strong>. Type the title immediately.</li>" +
		"<li>Press <strong>Tab</strong> to adjust Start Date, Start Time, End Date, and End Time.</li>" +
		"<li>Press <strong>Tab</strong> through Location, Guests, and Description as needed.</li>" +
		"<li>Press <strong>Ctrl+S</strong> to save and return to your calendar.</li>" +
		"</ol>" +
		"<h2>Create an All-Day or Multiday Appointment</h2><ol>" +
		"<li>Press <strong>Ctrl+N</strong> and type the title.</li>" +
		"<li>Press <strong>Alt+9</strong> and press <strong>Space</strong> to check All Day.</li>" +
		"<li>Press <strong>Alt+2</strong> (Start Date) and <strong>Alt+8</strong> (End Date) to set your dates; streamlined Tab automatically skips Start/End Time.</li>" +
		"<li>Press <strong>Ctrl+S</strong> to save.</li>" +
		"</ol>" +
		"<p>For all 12 Calendar tutorials (including recurring events, guests, and RSVPs), open <code>docs\\USER_GUIDE.html</code>.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 8
	title = "Invitations, RSVP, and Meetings - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Invitations, RSVP, and Online Meetings</h1>" +
		"<h2>Reading and Responding</h2>" +
		"<p>Press <strong>Enter</strong> on any invitation to read details in a restricted Virtual Cursor reader. Press <strong>Alt+Shift+R</strong> to respond Yes, No, or Maybe, <strong>Alt+Shift+J</strong> to join the online meeting link, and <strong>Alt+Shift+Y</strong> to copy the meeting link or event details.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 9
	title = "Configuration and Preferences - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Configuration and Preferences</h1><ul>" +
		"<li><strong>Alt+Shift+T</strong> (in editor): Toggle between Streamlined Outlook Tab Order and Full Native Tab Order.</li>" +
		"<li><strong>Alt+Shift+C</strong> (on grid): Show or hide individual Google Calendars.</li>" +
		"<li><strong>Alt+Shift+L</strong>: Temporarily suspend or resume Google Calendar scripts.</li>" +
		"</ul><h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 10
	title = "Troubleshooting and FAQs - Google Calendar for JAWS " + gcalVersion
	body =
		"<h1>Troubleshooting and FAQs</h1>" +
		"<h2>Why does Tab skip some Calendar controls?</h2>" +
		"<p>Streamlined Outlook Tab order skips incidental buttons for speed. Press <strong>Alt+0</strong> for Advanced Options or <strong>Alt+Shift+T</strong> for Full Native Tab Order.</p>" +
		"<h2>Why do Alt+1 through Alt+5 behave differently on the grid vs editor?</h2>" +
		"<p>On the Calendar grid they switch views; inside the Appointment Editor they jump directly to Title, Start Date, Start Time, End Time, and Location.</p>" +
		"<h2>How do I verify the scripts are active?</h2>" +
		"<p>Press <strong>Ctrl+Shift+F12</strong> to hear <em>Google Calendar standalone " + gcalVersion + "</em>.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 11
	title = "Compatibility and Limitations - Google Workspace for JAWS " + gcalVersion
	body =
		"<h1>Compatibility and Known Limitations</h1>" +
		"<h2>Verified Environments</h2><ul>" +
		"<li><strong>Live Runtime Verified:</strong> Windows + Google Chrome + JAWS 2027 (English, Desktop layout).</li>" +
		"<li><strong>Compiled and Install/Rollback Verified:</strong> JAWS 2026 (English).</li>" +
		"<li><strong>Awaiting Live Hardware Verification:</strong> Microsoft Edge, live JAWS 2026 runtime, JAWS 2024/2025, Laptop layout, and Braille display routing.</li>" +
		"</ul><h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
else
	title = "About - Google Workspace for JAWS " + gcalVersion
	body =
		"<h1>About Google Workspace for JAWS " + gcalVersion + "</h1>" +
		"<p>Version " + gcalVersion + " - Strictly script-only deployment with integrated semantic HTML Help Center, offline HTML manual (<code>docs\\USER_GUIDE.html</code>), and optional Workspace Launcher. Not affiliated with Google, Microsoft, or Freedom Scientific.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this window.</p>"
endIf
GcalShowHtmlHelp(title, body)
EndFunction

Script GcalHelpCenter ()
if GcalLearnIsActive()
	GcalLearnHandleAction("help_center")
	return
endIf
if gbGcalSuspended || (!GcalInCalendar() && !(UserBufferIsActiveResultsViewer() && gbGcalHelpViewerActive) && !(UserBufferIsActive() && gbGcalHelpViewerActive))
	TypeCurrentScriptKey()
	return
endIf
GcalShowHelpCenter()
EndScript

Script HotKeyHelp ()
if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGcalHelpViewerActive && IsSameScript()
	GcalShowHelpCenter()
	return
endIf
if gbGcalSuspended || !GcalInCalendar()
	PerformScript HotKeyHelp()
	return
endIf
if IsSameScript()
	GcalShowHelpCenter()
	return
endIf
GcalShowHtmlHelp("Google Calendar Keyboard Command Reference - Google Workspace for JAWS " + gcalVersion, GcalBuildHotKeyHelpHtml())
EndScript

Script ScreenSensitiveHelp ()
if GcalLearnSpeakHintIfActive() return endIf
if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGcalHelpViewerActive && IsSameScript()
	GcalShowHelpCenter()
	return
endIf
if gbGcalSuspended || !GcalInCalendar()
	PerformScript ScreenSensitiveHelp()
	return
endIf
if IsSameScript()
	GcalShowHelpCenter()
	return
endIf
var string id = StringLower(GetObjectIA2Attribute("id"))
var string nameRaw = StringTrimLeadingAndTrailingBlanks(GetObjectName(true))
var string name = StringLower(nameRaw)
var int st = GetObjectSubtypeCode()
var string ctxTitle = ""
var string about = ""
var string cmds = ""
var string tips = ""
var string orderNote = "Streamlined Outlook Tab order is active (press Alt+Shift+T for full native Tab order)."
if gbGcalNativeTabBypass
	orderNote = "Full native Tab order is currently active (press Alt+Shift+T to return to streamlined Outlook order)."
endIf
if GcalInEditor()
	if id == "xtiin" || StringContains(name, "add title") || name == "title"
		ctxTitle = "Appointment Editor - Title Field"
		about = "You are in the Appointment Title field. Type the appointment subject directly."
		cmds =
			"<li><strong>Tab</strong>: Move to Start Date (or use Alt+2 through Alt+9 for direct field jumps).</li>" +
			"<li><strong>Alt+0 or Alt+Shift+O</strong>: Open Advanced Options (Recurrence, Meet, Calendar, Notifications, Visibility).</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close the appointment.</li>" +
			"<li><strong>Escape</strong>: Closes immediately if unchanged; prompts Keep / Save / Discard if modified.</li>"
		tips = orderNote
	elif id == "xstdain" || StringContains(name, "start date")
		ctxTitle = "Appointment Editor - Start Date Field"
		about = "You are in the Start Date field. Type a date directly (for example, Apr 15, 2026) or use the date picker."
		cmds =
			"<li><strong>Tab</strong>: Move to Start Time (or End Date if All Day is checked).</li>" +
			"<li><strong>Alt+8 / Alt+9</strong>: Jump to End Date or All Day checkbox.</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif id == "xsttiin" || StringContains(name, "start time")
		ctxTitle = "Appointment Editor - Start Time Field"
		about = "You are in the Start Time field. Type a time directly (for example, 2:30pm) or press Down Arrow to pick from the list."
		cmds =
			"<li><strong>Tab / Shift+Tab</strong>: Move to End Date or back to Start Date.</li>" +
			"<li><strong>Alt+4 / Alt+9</strong>: Jump to End Time or All Day checkbox.</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif id == "xendain" || StringContains(name, "end date")
		ctxTitle = "Appointment Editor - End Date Field"
		about = "You are in the End Date field. Change this date to create a multiday appointment."
		cmds =
			"<li><strong>Tab / Shift+Tab</strong>: Move to End Time (or All Day) or back to Start Time (or Start Date).</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif id == "xentiin" || StringContains(name, "end time")
		ctxTitle = "Appointment Editor - End Time Field"
		about = "You are in the End Time field. Type an end time or press Down Arrow to pick from the list."
		cmds =
			"<li><strong>Tab / Shift+Tab</strong>: Move to All Day checkbox or back to End Date.</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif st == WT_CHECKBOX && StringContains(name, "all day")
		ctxTitle = "Appointment Editor - All Day Checkbox"
		about = "You are on the All Day checkbox. Press Space to toggle All Day on or off."
		cmds =
			"<li><strong>Space</strong>: Toggle All Day (when checked, streamlined Tab automatically skips Start Time and End Time).</li>" +
			"<li><strong>Tab / Shift+Tab</strong>: Move to Location or back to End Time (or End Date).</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif id == "xlocin" || StringContains(name, "location")
		ctxTitle = "Appointment Editor - Location Field"
		about = "You are in the Location field. Type a room, address, or place."
		cmds =
			"<li><strong>Down Arrow and Enter</strong>: Select an autocomplete suggestion if displayed.</li>" +
			"<li><strong>Tab / Shift+Tab</strong>: Move to Guests or back to All Day.</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif StringContains(name, "guest")
		ctxTitle = "Appointment Editor - Guests Field"
		about = "You are in the Guests field. Type an email address or name to invite attendees."
		cmds =
			"<li><strong>Down Arrow and Enter</strong>: Select a suggested guest.</li>" +
			"<li><strong>Tab / Shift+Tab</strong>: Move to Description or back to Location.</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save (Google Calendar may display a Send / Don't send invitation prompt).</li>"
		tips = orderNote
	elif StringContains(name, "description")
		ctxTitle = "Appointment Editor - Description Field"
		about = "You are in the rich-text Event Description field. Type notes, agenda items, or links."
		cmds =
			"<li><strong>Tab / Shift+Tab</strong>: Move to Save button or back to Guests.</li>" +
			"<li><strong>Alt+0 or Alt+Shift+O</strong>: Open Advanced Options (Recurrence, Meet, Calendar, Notifications).</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>"
		tips = orderNote
	elif id == "xsavebu" || (st == WT_BUTTON && name == "save")
		ctxTitle = "Appointment Editor - Save Button"
		about = "You are on the Save button for this appointment."
		cmds =
			"<li><strong>Enter, Space, or Ctrl+S</strong>: Save the appointment and return to your calendar.</li>" +
			"<li><strong>Shift+Tab</strong>: Return to Description.</li>" +
			"<li><strong>Escape</strong>: Close or prompt Keep / Save / Discard if modified.</li>"
		tips = orderNote
	elif StringContains(name, "search")
		ctxTitle = "Google Calendar - Search Field"
		about = "You are in the Calendar Search field. Type keywords to find matching appointments."
		cmds =
			"<li><strong>Enter</strong>: Run your Calendar search.</li>" +
			"<li><strong>Escape</strong>: Close Search and return to your originating calendar view.</li>"
		tips = "Use Up and Down Arrow to browse matching appointments once results appear."
	elif StringContains(name, "go to date")
		ctxTitle = "Google Calendar - Go to Date"
		about = "You are in the Go to Date dialog."
		cmds =
			"<li><strong>Enter</strong>: Jump directly to the date you typed.</li>" +
			"<li><strong>Escape</strong>: Cancel and return to your calendar.</li>"
		tips = "You can also press Alt+Home anytime on the grid to return to Today."
	else
		ctxTitle = "Appointment Editor - Control"
		about = "You are inside the Google Calendar Appointment Editor (" + GcalEscapeHtml(nameRaw) + ")."
		cmds =
			"<li><strong>Tab / Shift+Tab</strong>: Move through appointment fields.</li>" +
			"<li><strong>Alt+1 through Alt+9</strong>: Jump directly to Title, Start Date, Start Time, End Time, Location, Guests, Description, End Date, or All Day.</li>" +
			"<li><strong>Alt+0 or Alt+Shift+O</strong>: Open Advanced Options.</li>" +
			"<li><strong>Ctrl+S or Ctrl+Enter</strong>: Save and close.</li>" +
			"<li><strong>Escape</strong>: Close (prompts only if modified).</li>"
		tips = orderNote
	endIf
elif gbGcalInDetailsReader || IsVirtualDocumentViewRestricted()
	ctxTitle = "Appointment Details Reader"
	about = "You are reading Event Details with Virtual PC Cursor restricted strictly to the appointment popup so unrelated calendar chrome is excluded."
	cmds =
		"<li><strong>Up/Down Arrow or Say All</strong>: Read title, date, time, location, organizer, guests, meeting link, and description.</li>" +
		"<li><strong>Alt+Shift+Y</strong>: Copy meeting link or event details to clipboard.</li>" +
		"<li><strong>Ctrl+Shift+E</strong>: Edit this appointment.</li>" +
		"<li><strong>Delete or Ctrl+D</strong>: Delete this appointment.</li>" +
		"<li><strong>Alt+Shift+R / Alt+Shift+J</strong>: RSVP (Yes / No / Maybe) or Join online meeting link.</li>" +
		"<li><strong>Escape</strong>: Close Event Details and return focus to the calendar.</li>"
	tips = "Press Escape after reading to return to the exact appointment on your calendar."
else
	ctxTitle = "Google Calendar - Main View"
	about = "You are on the Google Calendar grid with Virtual PC Cursor off for Outlook-style appointment navigation."
	cmds =
		"<li><strong>Up/Down, Home, End</strong>: Navigate visible appointments chronologically.</li>" +
		"<li><strong>Right Arrow or Alt+Shift+E</strong>: Open the Appointment Chooser dialog.</li>" +
		"<li><strong>Enter</strong>: Open Appointment Details.</li>" +
		"<li><strong>Ctrl+N / Ctrl+Shift+E</strong>: Create a new appointment or edit the selected one.</li>" +
		"<li><strong>Alt+1 through Alt+5</strong>: Switch to Day, Week, Month, 4-Day, or Schedule view.</li>" +
		"<li><strong>Page Up / Page Down / Alt+Home / Ctrl+G / Ctrl+E</strong>: Change period, Today, Go to Date, or Search.</li>" +
		"<li><strong>Alt+Shift+D / Alt+Shift+N / Alt+Shift+C</strong>: Schedule Briefing, Next Upcoming Event, or Show/Hide Calendars.</li>"
	tips = "Press <strong>Alt+Shift+F1</strong> anytime for the 12-chapter Help Center."
endIf
var string doc =
	"<h1>Context Help: " + ctxTitle + "</h1>" +
	"<h2>About This Area</h2><p>" + about + "</p>" +
	"<h2>Essential Keyboard Commands</h2><ul>" + cmds + "</ul>" +
	"<h2>Tips and Expected Behavior</h2><p>" + tips + "</p>" +
	"<h2>Leaving This Area and More Help</h2><ul>" +
	"<li><strong>Escape</strong>: Close this help window and return to " + ctxTitle + ".</li>" +
	"<li><strong>JAWS Key+H</strong>: Open the complete Google Calendar Keyboard Command Reference.</li>" +
	"<li><strong>Alt+Shift+F1</strong>: Open the 12-chapter Google Workspace for JAWS Help Center.</li>" +
	"<li><strong>Alt+Shift+F2</strong>: Open the 10-lesson Interactive Learning Center (Safe Practice Mode).</li>" +
	"<li><strong>Alt+Shift+L</strong>: Temporarily suspend or resume Calendar scripts.</li>" +
	"</ul>"
GcalShowHtmlHelp("Context Help: " + ctxTitle + " - Google Workspace for JAWS " + gcalVersion, doc)
EndScript
