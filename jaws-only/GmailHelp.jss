; Google Workspace for JAWS 1.4.11-dev.9 - Structured In-Process Help Center, Keyboard Reference, and Context Help (Gmail)
; Uses native JAWS Virtual Viewer UserBuffer APIs inside Gmail.jsb (zero ResultsViewer.exe, myExtensions, or ResultsViewer.jkm required; guaranteed single-Escape dismissal).

string function GfjFormatHelpForUserBuffer(string bodyHtml)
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

int function GfjIsHelpHeadingLine(string lineText)
var string clean = StringTrimLeadingAndTrailingBlanks(lineText)
if !clean || giGfjHelpHeadingCount <= 0 return false endIf
var int i = 1
while i <= giGfjHelpHeadingCount
	if clean == gaGfjHelpHeadings[i]
		return true
	endIf
	i = i + 1
endWhile
return false
EndFunction

; Native JAWS Help link callbacks (matching Freedom Scientific UserBuffer link conventions).
void function GfjJumpHelpSection(int target)
if !gbGfjHelpViewerActive || !UserBufferIsActive() || target < 1 return endIf
var int headingIdx = target + 1
if headingIdx > giGfjHelpHeadingCount
	Say("Section unavailable.", ot_screen_message)
	return
endIf
var string wanted = gaGfjHelpHeadings[headingIdx]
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

void function GfjHelpOpenCenterLink()
GfjShowHelpCenter()
EndFunction

void function GfjHelpOpenLearnLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGfjHelpViewerActive = false
PerformScript GfjLearningCenter()
EndFunction

void function GfjHelpCloseLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGfjHelpViewerActive = false
if !gbGfjHelpPrevVpc && IsVirtualPCCursor()
	SilentlyToggleVPC(0)
endIf
Say("Help closed.", ot_screen_message)
EndFunction

void function GfjShowHtmlHelp(string winTitle, string bodyHtml)
if giGfjPendingHelpTimer
	UnScheduleFunction(giGfjPendingHelpTimer)
	giGfjPendingHelpTimer = 0
endIf
if giGfjVpcOffTimer
	UnScheduleFunction(giGfjVpcOffTimer)
	giGfjVpcOffTimer = 0
endIf
giGfjVpcOffPasses = 0
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
gbGfjHelpPrevVpc = IsVirtualPCCursor()
gbGfjHelpFromList = (!gbGfjHelpPrevVpc && !GfjInEditor() && !GfjInInlineDraft() && !gbConversationMessageIsVirtualized && !IsVirtualDocumentViewRestricted() && !GfjSearchEditFocused())
gbGfjHelpViewerActive = true
gaGfjHelpHeadings = new stringArray[40]
giGfjHelpHeadingCount = 0
var string rendered = GfjFormatHelpForUserBuffer(bodyHtml)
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
		; Never emit raw blank lines from HTML; spacing is added cleanly before headings only.
	elif isFirstLine
		isFirstLine = false
		role = WT_HTML_HEADING1
		UserBufferAddText(clean + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif StringStartsWith(clean, "@@H2@@")
		var string hText = StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6))
		role = WT_HTML_HEADING2
		inContents = (hText == "Table of Contents")
		if hText && giGfjHelpHeadingCount < 38
			giGfjHelpHeadingCount = giGfjHelpHeadingCount + 1
			gaGfjHelpHeadings[giGfjHelpHeadingCount] = hText
		endIf
		UserBufferAddText("")
		UserBufferAddText(hText + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif inContents && StringStartsWith(clean, "@@LI@@")
		sectionIndex = sectionIndex + 1
		var string label = StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6))
		UserBufferAddText(label, "GfjJumpHelpSection(" + IntToString(sectionIndex) + ")", label)
	elif StringStartsWith(clean, "@@LI@@")
		UserBufferAddText(StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6)))
	else
		UserBufferAddText(clean)
	endIf
	role = 0
endWhile
UserBufferAddText("")
if giGfjHelpHeadingCount < 38
	giGfjHelpHeadingCount = giGfjHelpHeadingCount + 1
	gaGfjHelpHeadings[giGfjHelpHeadingCount] = "More Help"
endIf
UserBufferAddText("More Help" + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, WT_HTML_HEADING2, 0)
UserBufferAddText("Open Help Center (Browse all chapters)", "GfjHelpOpenCenterLink()", "Open Help Center")
UserBufferAddText("Open Interactive Learning Center (Safe Practice)", "GfjHelpOpenLearnLink()", "Open Interactive Learning Center")
UserBufferAddText("Close Help", "GfjHelpCloseLink()", "Close Help")
UserBufferAddText("Press Escape to close this message.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndFunction

void function GfjOpenPendingHtmlHelp()
giGfjPendingHelpTimer = 0
if InHJDialog()
	giGfjPendingHelpTimer = ScheduleFunction("GfjOpenPendingHtmlHelp", 2)
	return
endIf
var string title = gsGfjPendingHelpTitle
var string body = gsGfjPendingHelpBody
gsGfjPendingHelpTitle = cscNull
gsGfjPendingHelpBody = cscNull
if !body || gbGfjSuspended || !GfjInGmail() return endIf
GfjShowHtmlHelp(title, body)
EndFunction

Script MoveToNextHeading ()
if gbGfjHelpViewerActive && UserBufferIsActive()
	var int steps = 0
	while steps < 300
		var int prevRow = GetCursorRow()
		if !NextLine() || GetCursorRow() == prevRow
			Say("No more help sections.", ot_screen_message)
			return
		endIf
		steps = steps + 1
		if GfjIsHelpHeadingLine(GetLine())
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
if gbGfjHelpViewerActive && UserBufferIsActive()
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
		if GfjIsHelpHeadingLine(GetLine())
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

string function GfjBuildHotKeyHelpHtml()
var string h =
	"<h1>Gmail Keyboard Command Reference - Google Workspace for JAWS 1.4.11-dev.9</h1>" +
	"<p>Gmail for JAWS is designed to feel like a familiar desktop email program. You start in a list of your emails, press Enter to read one, and press Escape when you are finished to go right back to the same email in your list.</p>" +
	"<p>Use Down Arrow and Up Arrow to read this guide one line at a time. Press H to jump to the next section, Shift+H to go back a section, or Escape at any time to close help and return to Gmail.</p>" +
	"<nav aria-label=\"Table of Contents\"><h2>Table of Contents</h2><ul>" +
	"<li><a href=\"#everyday\">The Basics to Get Started</a></li>" +
	"<li><a href=\"#nav\">Moving Around Your Inbox and Folders</a></li>" +
	"<li><a href=\"#reading\">Reading an Email</a></li>" +
	"<li><a href=\"#threads\">Conversations with Multiple Replies</a></li>" +
	"<li><a href=\"#compose\">Writing, Replying, and Sending</a></li>" +
	"<li><a href=\"#search\">Searching for Emails</a></li>" +
	"<li><a href=\"#organize\">Deleting, Archiving, and Organizing</a></li>" +
	"<li><a href=\"#attachments\">Working with Attachments</a></li>" +
	"<li><a href=\"#settings\">Help, Training, and Settings</a></li>" +
	"</ul></nav>"

h = h +
	"<h2 id=\"everyday\">The Basics to Get Started</h2>" +
	"<p>If you are brand new to Gmail with JAWS, these few keys cover most of what you will do every day.</p><ul>" +
	"<li>To move to the next email in your list, press Down Arrow.</li>" +
	"<li>To move to the previous email in your list, press Up Arrow.</li>" +
	"<li>To open the current email and start reading it, press Enter.</li>" +
	"<li>To close the email and go back to your list, press Escape.</li>" +
	"<li>To write a brand-new email, press Control+N.</li>" +
	"<li>To reply to the person who sent the email, press Control+R.</li>" +
	"<li>To send an email you are writing, press Control+Enter.</li>" +
	"<li>To search your mailbox, press Control+E.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"nav\">Moving Around Your Inbox and Folders</h2>" +
	"<p>In your message list, you do not need to worry about turning Virtual PC Cursor off. JAWS handles that for you so the arrow keys move smoothly through your emails.</p><ul>" +
	"<li>To jump to the first email on the page, press Home.</li>" +
	"<li>To jump to the last email on the page, press End.</li>" +
	"<li>To skip down ten emails at a time, press Page Down.</li>" +
	"<li>To skip up ten emails at a time, press Page Up.</li>" +
	"<li>To jump straight to the next unread email, press Control+Shift+U.</li>" +
	"<li>To hear which folder you are in and how many emails are unread, press Alt+Shift+S.</li>" +
	"<li>To switch to another folder or label such as Sent, Drafts, or Trash, press Alt+2.</li>" +
	"<li>To jump straight back to your Inbox from anywhere in Gmail, press Control+Shift+I.</li>" +
	"<li>To select or unselect the current email so you can act on several at once, press Control+Space.</li>" +
	"<li>To select several emails in a row, hold Shift and press Down Arrow or Up Arrow.</li>" +
	"<li>To move without losing your current selections, hold Control and press Down Arrow or Up Arrow.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"reading\">Reading an Email</h2>" +
	"<p>When you press Enter on an email, JAWS opens it right at the start of the message text and keeps Gmail toolbars out of your way.</p><ul>" +
	"<li>To read line by line, press Down Arrow or Up Arrow.</li>" +
	"<li>To read the entire email continuously, press JAWS Key+Down Arrow.</li>" +
	"<li>To hear who sent the email, press Alt+1. Press Alt+1 twice quickly to copy the sender.</li>" +
	"<li>To hear the date and time it was sent, press Alt+2. Press twice quickly to copy it.</li>" +
	"<li>To hear who the email was sent to, press Alt+3. Press twice quickly to copy it.</li>" +
	"<li>To hear anyone copied on the email, press Alt+4. Press twice quickly to copy it.</li>" +
	"<li>To hear the subject line, press Alt+5. Press twice quickly to copy it.</li>" +
	"<li>To print the open email, press Control+P.</li>" +
	"<li>To close the email and return to the exact row you came from, press Escape.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"threads\">Conversations with Multiple Replies</h2>" +
	"<p>Gmail groups an original email and all of its replies together as one conversation. You can easily pick any single reply to read.</p><ul>" +
	"<li>From the message list, press Right Arrow on a multi-message email to choose which reply to open.</li>" +
	"<li>Inside an open conversation, press Alt+Shift+T to open the list of messages in that thread.</li>" +
	"<li>To step to the next message in the same conversation, press Alt+Down Arrow.</li>" +
	"<li>To step to the previous message in the same conversation, press Alt+Up Arrow.</li>" +
	"<li>To move to the next email conversation without going back to the list, press Control+Period.</li>" +
	"<li>To move to the previous email conversation, press Control+Comma.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"compose\">Writing, Replying, and Sending</h2>" +
	"<p>When you start a new email or reply, JAWS puts you right into the typing area so you can begin immediately.</p><ul>" +
	"<li>To start a new email, press Control+N. Focus starts in the To field.</li>" +
	"<li>To reply only to the sender, press Control+R.</li>" +
	"<li>To reply to everyone on the email, press Control+Shift+R.</li>" +
	"<li>To forward the email to someone else, press Control+F.</li>" +
	"<li>To move forward through To, Subject, and Message Body, press Tab. Press Shift+Tab to move backward.</li>" +
	"<li>To jump straight to the To field, press Alt+1.</li>" +
	"<li>To jump straight to the CC field, press Alt+2.</li>" +
	"<li>To jump straight to the BCC field, press Alt+3.</li>" +
	"<li>To jump straight to the Subject field, press Alt+4.</li>" +
	"<li>To jump straight to the Message Body, press Alt+5.</li>" +
	"<li>To send your email, press Control+Enter.</li>" +
	"<li>To turn the send confirmation prompt on or off, press Alt+Shift+C.</li>" +
	"<li>To close a draft safely, press Escape. JAWS will ask whether you want to keep editing, save the draft, or discard it.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"search\">Searching for Emails</h2>" +
	"<p>Searching lets you find any email by sender, subject, or words inside the message.</p><ul>" +
	"<li>To focus the Search box, press Control+E, type what you are looking for, and press Enter.</li>" +
	"<li>To sort search results by newest first or most relevant, press Alt+Shift+E on the results page.</li>" +
	"<li>To open Advanced Search with fields for From, To, Subject, and Date, press Alt+Shift+O.</li>" +
	"<li>To leave Search Results and return to your Inbox, press Escape.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"organize\">Deleting, Archiving, and Organizing</h2>" +
	"<p>These commands act on the current email, or on all emails you have selected.</p><ul>" +
	"<li>To move an email to Trash, press Delete or Control+D.</li>" +
	"<li>To archive an email so it leaves your Inbox but stays in All Mail, press Control+Shift+A.</li>" +
	"<li>To mark an email as read, press Control+Q.</li>" +
	"<li>To mark an email as unread, press Control+U.</li>" +
	"<li>To add or remove a star, press Control+Shift+S.</li>" +
	"<li>To move an email to a folder, press Control+Shift+V.</li>" +
	"<li>To add or change labels, press Control+Shift+L.</li>" +
	"<li>To report an email as spam, press Control+Shift+J.</li>" +
	"<li>To undo your last action while Gmail shows an Undo notice, press Alt+Shift+U.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"attachments\">Working with Attachments</h2><ul>" +
	"<li>In an open email, press Alt+Shift+H to see a list of attached files so you can preview or download them.</li>" +
	"<li>While writing an email, press Alt+Shift+A to choose a file to attach.</li>" +
	"<li>Press Alt+Shift+A twice quickly while writing an email to hear which files are already attached.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"settings\">Help, Training, and Settings</h2><ul>" +
	"<li>To hear help for the exact place you are in right now, press JAWS Key+F1.</li>" +
	"<li>To open the full 12-chapter Help Center, press Alt+Shift+F1, or press JAWS Key+F1 twice quickly.</li>" +
	"<li>To practice Gmail commands safely without touching your real emails, press Alt+Shift+F2.</li>" +
	"<li>To switch to Calendar, Contacts, Drive, Tasks, or Chat, press Control+Alt+Shift+G.</li>" +
	"<li>To open a new browser window without starting an email, press Control+Alt+N.</li>" +
	"<li>To temporarily pause or resume these Gmail scripts, press Alt+Shift+L.</li>" +
	"<li>To switch between the default reader and Results Viewer, press Alt+Shift+R.</li>" +
	"<li>To hear the script version and diagnostic status, press Control+Shift+F12.</li>" +
	"</ul>"
return h
EndFunction

string function GfjParseReleaseTag(string json)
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

int function GfjIsVersionNewer(string remoteVer, string localVer)
var string rBase = StringSegment(remoteVer, "-", 1)
var string lBase = StringSegment(localVer, "-", 1)
var string rPre = StringSegment(remoteVer, "-", 2)
var string lPre = StringSegment(localVer, "-", 2)
var int r1 = StringToInt(StringSegment(rBase, ".", 1))
var int r2 = StringToInt(StringSegment(rBase, ".", 2))
var int r3 = StringToInt(StringSegment(rBase, ".", 3))
var int l1 = StringToInt(StringSegment(lBase, ".", 1))
var int l2 = StringToInt(StringSegment(lBase, ".", 2))
var int l3 = StringToInt(StringSegment(lBase, ".", 3))
if r1 != l1 return r1 > l1 endIf
if r2 != l2 return r2 > l2 endIf
if r3 != l3 return r3 > l3 endIf
if StringIsBlank(rPre) && !StringIsBlank(lPre) return true endIf
if !StringIsBlank(rPre) && StringIsBlank(lPre) return false endIf
if !StringIsBlank(rPre) && !StringIsBlank(lPre)
	return StringToInt(StringSegment(rPre, ".", 2)) > StringToInt(StringSegment(lPre, ".", 2))
endIf
return false
EndFunction

void function GfjOpenUrlOrFile(string target)
var object sh = CreateObject("Shell.Application")
if sh
	sh.ShellExecute(target, "", "", "open", 1)
endIf
EndFunction

int function GfjDownloadAndInstallUpdate(string remoteVer, int silent)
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
	GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
http.Open("GET", url, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.Send()
if http.Status != 200
	Say("Download failed with status " + IntToString(http.Status) + ". Opening GitHub releases page.", ot_screen_message)
	GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var object stream = CreateObject("ADODB.Stream")
if !stream
	Say("Could not save the downloaded installer. Opening GitHub releases page.", ot_screen_message)
	GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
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
	GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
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

void function GfjCheckForUpdates()
var string localVer = "1.4.11-dev.9"
var string chan = StringLower(IniReadString("Updater", "Channel", "stable", gfjConfirmIni))
var int isDev = (chan == "dev")
var string chanLabel = "Stable (main)"
var string apiUrl = "https://api.github.com/repos/corykad/google-workspace-for-jaws/releases/latest"
var string switchLabel = "Switch update channel to Dev Snapshots (dev branch)"
if isDev
	chanLabel = "Dev Snapshots (dev)"
	apiUrl = "https://api.github.com/repos/corykad/google-workspace-for-jaws/releases?per_page=10"
	switchLabel = "Switch update channel to Stable (main branch)"
endIf
Say("Checking GitHub " + chanLabel + " channel for updates...", ot_screen_message)
var object http = CreateObject("WinHttp.WinHttpRequest.5.1")
if !http
	http = CreateObject("MSXML2.XMLHTTP.6.0")
endIf
if !http
	Say("Could not check for updates on this computer. Visit github.com/corykad/google-workspace-for-jaws/releases.", ot_screen_message)
	return
endIf
http.Open("GET", apiUrl, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.SetRequestHeader("Accept", "application/vnd.github+json")
http.Send()
if http.Status != 200
	Say("Could not reach GitHub right now. Visit github.com/corykad/google-workspace-for-jaws/releases.", ot_screen_message)
	return
endIf
var string remoteVer = GfjParseReleaseTag(http.ResponseText)
if !remoteVer
	Say("Could not read the latest release version from GitHub.", ot_screen_message)
	return
endIf
var int newer = GfjIsVersionNewer(remoteVer, localVer)
var int canSwitchInstall = (!newer && remoteVer != localVer)
if newer || canSwitchInstall
	var string installLabel = "Install update automatically (Setup.exe)"
	var string portLabel = "Portable script-only update (No .exe - best for locked-down work PCs)"
	var string titleStr = "Google Workspace for JAWS " + remoteVer + " is available on " + chanLabel + " (installed: " + localVer + ")"
	if !newer
		installLabel = "Switch to " + chanLabel + " " + remoteVer + " automatically (Setup.exe)"
		portLabel = "Switch to " + chanLabel + " " + remoteVer + " via Portable script-only update (No .exe)"
		titleStr = "Switch to " + chanLabel + " " + remoteVer + "? (installed: " + localVer + ")"
	endIf
	var string opts =
		installLabel + LIST_ITEM_SEPARATOR +
		portLabel + LIST_ITEM_SEPARATOR +
		"Download and open Setup wizard" + LIST_ITEM_SEPARATOR +
		switchLabel + LIST_ITEM_SEPARATOR +
		"Open GitHub Releases page in browser" + LIST_ITEM_SEPARATOR +
		"Not now"
	var int pick = DlgSelectItemInList(opts, titleStr, false, 1)
	if pick == 1
		GfjDownloadAndInstallUpdate(remoteVer, true)
	elif pick == 2
		GfjPortableScriptUpdate(remoteVer)
	elif pick == 3
		GfjDownloadAndInstallUpdate(remoteVer, false)
	elif pick == 4
		if isDev
			IniWriteString("Updater", "Channel", "stable", gfjConfirmIni, true)
			Say("Update channel switched to Stable (main branch). Checking now...", ot_screen_message)
		else
			IniWriteString("Updater", "Channel", "dev", gfjConfirmIni, true)
			Say("Update channel switched to Dev Snapshots (dev branch). Checking now...", ot_screen_message)
		endIf
		GfjCheckForUpdates()
	elif pick == 5
		GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases")
	endIf
else
	var string upOpts =
		"OK - stay on " + chanLabel + " (" + localVer + ")" + LIST_ITEM_SEPARATOR +
		switchLabel + LIST_ITEM_SEPARATOR +
		"Open GitHub Releases page in browser"
	var int upPick = DlgSelectItemInList(upOpts,
		"Google Workspace for JAWS " + localVer + " is up to date on " + chanLabel, false, 1)
	if upPick == 2
		if isDev
			IniWriteString("Updater", "Channel", "stable", gfjConfirmIni, true)
			Say("Update channel switched to Stable (main branch). Checking now...", ot_screen_message)
		else
			IniWriteString("Updater", "Channel", "dev", gfjConfirmIni, true)
			Say("Update channel switched to Dev Snapshots (dev branch). Checking now...", ot_screen_message)
		endIf
		GfjCheckForUpdates()
	elif upPick == 3
		GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases")
	endIf
endIf
EndFunction

void function GfjOpenUserGuide()
var string guide = GetEnvironmentVariable("LOCALAPPDATA") + "\\GoogleWorkspaceForJAWS\\App\\docs\\USER_GUIDE.html"
if FileExists(guide)
	GfjOpenUrlOrFile(guide)
else
	GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws")
endIf
EndFunction

Script GfjWorkspaceLauncher ()
var handle origWin = GetAppMainWindow(GetFocus())
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini") != 0)
var string frLabel = "Diagnostics - Enable Flight Recorder"
if frOn frLabel = "Diagnostics - Disable Flight Recorder (Currently ON)" endIf
var string items =
	"Mail (Gmail)" + LIST_ITEM_SEPARATOR +
	"Calendar (Google Calendar)" + LIST_ITEM_SEPARATOR +
	"Contacts (Google Contacts)" + LIST_ITEM_SEPARATOR +
	"Drive (Google Drive)" + LIST_ITEM_SEPARATOR +
	"Tasks (Google Tasks)" + LIST_ITEM_SEPARATOR +
	"Chat (Google Chat and Spaces)" + LIST_ITEM_SEPARATOR +
	"Updates - Check for Updates (GitHub)" + LIST_ITEM_SEPARATOR +
	"Help - Open Full User Guide" + LIST_ITEM_SEPARATOR +
	frLabel + LIST_ITEM_SEPARATOR +
	"Diagnostics - Send Bug Report to Developer"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS 1.4.11-dev.9 - Launcher", false, 1)
if choice < 1
	Delay(2)
	var handle newWin = GetAppMainWindow(GetFocus())
	if newWin && newWin != origWin
		var string newTitle = GetWindowName(newWin)
		if !StringIsBlank(newTitle)
			Say(newTitle, ot_screen_message)
		endIf
		SayObjectTypeAndText()
	endIf
	return
endIf
if choice == 1
	GfjOpenUrlOrFile("https://mail.google.com")
elif choice == 2
	GfjOpenUrlOrFile("https://calendar.google.com")
elif choice == 3
	GfjOpenUrlOrFile("https://contacts.google.com")
elif choice == 4
	GfjOpenUrlOrFile("https://drive.google.com")
elif choice == 5
	GfjOpenUrlOrFile("https://tasks.google.com")
elif choice == 6
	GfjOpenUrlOrFile("https://chat.google.com")
elif choice == 7
	GfjCheckForUpdates()
elif choice == 8
	GfjOpenUserGuide()
elif choice == 9
	if frOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini", true)
		Say("Flight recorder disabled.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, "GmailForJAWS.ini", true)
		Say("Flight recorder enabled. Press Control+Alt+Shift+D anytime to mark a bug snapshot.", ot_screen_message)
	endIf
elif choice == 10
	GfjSendBugReportDialog("WorkspaceLauncher", "1.4.11-dev.9", "launcher", "fr=" + IntToString(frOn), "vpc=" + IntToString(IsVirtualPCCursor()))
endIf
EndScript

void function GfjShowHelpCenter()
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
var string items =
	"1. Welcome to Google Workspace for JAWS" + LIST_ITEM_SEPARATOR +
	"2. Getting Started" + LIST_ITEM_SEPARATOR +
	"3. Gmail User Guide" + LIST_ITEM_SEPARATOR +
	"4. Google Calendar User Guide" + LIST_ITEM_SEPARATOR +
	"5. Workspace Launcher" + LIST_ITEM_SEPARATOR +
	"6. Keyboard Commands Reference" + LIST_ITEM_SEPARATOR +
	"7. Step-by-Step Tutorials" + LIST_ITEM_SEPARATOR +
	"8. Configuration and Preferences" + LIST_ITEM_SEPARATOR +
	"9. Troubleshooting and FAQs" + LIST_ITEM_SEPARATOR +
	"10. Installation, Updating, and Removal" + LIST_ITEM_SEPARATOR +
	"11. Compatibility and Known Limitations" + LIST_ITEM_SEPARATOR +
	"12. About and Version Information" + LIST_ITEM_SEPARATOR +
	"13. Check for Updates (GitHub)" + LIST_ITEM_SEPARATOR +
	"14. Open Full User Guide in Browser" + LIST_ITEM_SEPARATOR +
	"15. What's New" + LIST_ITEM_SEPARATOR +
	"16. Confirmation Dialog Preferences (Send / Discard / Spam Delete)"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS 1.4.11-dev.9 - Help Center", false, 1)
if choice < 1
	if !gbGfjHelpPrevVpc && IsVirtualPCCursor()
		SilentlyToggleVPC(0)
	endIf
	return
endIf
if choice == 13
	GfjCheckForUpdates()
	return
elif choice == 14
	GfjOpenUserGuide()
	return
elif choice == 15
	GfjShowWhatsNewBugReportGuide()
	return
elif choice == 16
	GfjShowConfirmationPreferences()
	return
endIf
if choice == 6
	GfjShowHtmlHelp("Gmail Keyboard Command Reference - Google Workspace for JAWS 1.4.11-dev.9", GfjBuildHotKeyHelpHtml())
	return
endIf
var string title = "Google Workspace for JAWS 1.4.11-dev.9 - Help Center"
var string body = ""
if choice == 1
	title = "Welcome - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Welcome to Google Workspace for JAWS 1.4.11-dev.9</h1>" +
		"<h2>What Google Workspace for JAWS Does</h2>" +
		"<p>Google Workspace for JAWS is an independently developed collection of native JAWS script enhancements for Gmail and Google Calendar in Google Chrome and Microsoft Edge. It turns the web interfaces into a fast, predictable, Microsoft Outlook-inspired desktop productivity experience.</p>" +
		"<h2>Who Can Benefit</h2><ul>" +
		"<li>Blind and visually impaired JAWS users working in Gmail and Google Calendar daily.</li>" +
		"<li>Employees and students transitioning from Microsoft Outlook to Google Workspace.</li>" +
		"<li>Assistive technology instructors and rehabilitation professionals teaching accessible cloud productivity.</li>" +
		"</ul>" +
		"<h2>Key Benefits</h2><ul>" +
		"<li>Fast keyboard navigation with automatic Virtual PC Cursor management.</li>" +
		"<li>Strict message-body reading isolation with instant cached headers (Alt+1 through Alt+5).</li>" +
		"<li>Efficient Gmail search with Most recent sorting and search-thread previews.</li>" +
		"<li>Outlook-style Calendar appointment editor with streamlined Tab navigation and smart Escape.</li>" +
		"<li>Strict script-only deployment: works by extracting JAWS scripts with no browser extensions, companion apps, or administrator rights required.</li>" +
		"</ul>" +
		"<p><em>Note: Google Workspace for JAWS is an independent community project and is not affiliated with Google, Microsoft, or Freedom Scientific.</em></p>" +
		"<h2>Next Steps</h2><p>Press <strong>Escape</strong> to return to Gmail, then press <strong>Alt+Shift+F1</strong> anytime to open another Help Center chapter or <strong>JAWS Key+H</strong> for the complete Keyboard Command Reference.</p>"
elif choice == 2
	title = "Getting Started - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Getting Started with Google Workspace for JAWS</h1>" +
		"<h2>Step 1: Verify Your Scripts Are Active</h2>" +
		"<p>Open Gmail in Chrome or Edge and press <strong>JAWS Key+Q</strong> (or <strong>Ctrl+Shift+F12</strong>). JAWS should announce <strong>Gmail standalone 1.4.11-dev.9</strong>. In Google Calendar, JAWS should announce <strong>Google Calendar standalone 1.4.11-dev.9</strong>.</p>" +
		"<h2>Step 2: Enable Native Keyboard Shortcuts Once</h2><ul>" +
		"<li><strong>Gmail:</strong> Open Settings -> See all settings -> General -> Keyboard shortcuts -> select <strong>Keyboard shortcuts on</strong> -> Save Changes.</li>" +
		"<li><strong>Google Calendar:</strong> Open Settings -> General -> Keyboard shortcuts -> check <strong>Enable keyboard shortcuts</strong>.</li>" +
		"</ul>" +
		"<h2>Step 3: Try Your First Everyday Commands</h2><ul>" +
		"<li>In Gmail Inbox: Use <strong>Up/Down Arrow</strong> to browse, <strong>Enter</strong> to read, <strong>Alt+1..Alt+5</strong> for headers, <strong>Ctrl+R</strong> to reply, <strong>Ctrl+N</strong> to compose, <strong>Ctrl+E</strong> to search, and <strong>Escape</strong> to return.</li>" +
		"<li>In Google Calendar: Use <strong>Alt+1..Alt+5</strong> for views, <strong>Up/Down Arrow</strong> for events, <strong>Enter</strong> for Event Details, <strong>Ctrl+N</strong> for a new appointment, <strong>Tab</strong> through fields, and <strong>Ctrl+S</strong> to save.</li>" +
		"<li>Need to pause enhancements temporarily? Press <strong>Alt+Shift+L</strong> to suspend or resume scripts at any time.</li>" +
		"</ul>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this guide and return to Gmail.</p>"
elif choice == 3
	title = "Gmail User Guide - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Gmail User Guide</h1>" +
		"<h2>Reading Email and Conversations</h2>" +
		"<p>Press <strong>Enter</strong> on any conversation row to open it in the Improved Native Message Reader at body line 1. JAWS Virtual PC Cursor is restricted to the message body while keeping Quick Navigation (H, 1-6, K, T, P, L) and Braille active. Press <strong>Alt+1</strong> (From), <strong>Alt+2</strong> (Date), <strong>Alt+3</strong> (To), <strong>Alt+4</strong> (CC), or <strong>Alt+5</strong> (Subject) to hear cached headers; double-tap to copy. Press <strong>Alt+Shift+T</strong> (or <strong>Right Arrow</strong> from the list) to open the Thread Chooser for multi-message conversations.</p>" +
		"<h2>Searching Gmail Effectively</h2>" +
		"<p>Press <strong>Ctrl+E</strong>, type your search words or Gmail operators (such as <code>\"exact phrase\"</code>, <code>-exclude</code>, <code>after:2026/12/01</code>, or <code>has:attachment</code>), and press <strong>Enter</strong>. Gmail defaults to <em>Most relevant</em> sorting; press <strong>Alt+Shift+E</strong> on Search Results, choose <strong>Most recent</strong>, and press Enter. Gmail remembers Most recent across subsequent searches. On multi-message search results, press <strong>Alt+Shift+T</strong> to view short body previews and pick the exact matching message before replying.</p>" +
		"<h2>Writing, Replying, and Sending</h2>" +
		"<p>Use <strong>Ctrl+N</strong> (Compose), <strong>Ctrl+R</strong> (Reply), <strong>Ctrl+Shift+R</strong> (Reply All), or <strong>Ctrl+F</strong> (Forward). Navigate with <strong>Tab</strong>/<strong>Shift+Tab</strong> or jump directly with <strong>Alt+1..Alt+5</strong> (To, CC, BCC, Subject, Body). Press <strong>Alt+Shift+A</strong> to attach files, <strong>Ctrl+Enter</strong> to confirm and send with positive delivery verification, or <strong>Escape</strong> for Keep editing / Save draft / Discard draft.</p>" +
		"<h2>Organizing Mail</h2>" +
		"<p>Select multiple rows with <strong>Ctrl+Space</strong> or <strong>Shift+Up/Down</strong>, then Archive (<strong>Ctrl+Shift+A</strong>), Delete (<strong>Delete</strong> or <strong>Ctrl+D</strong>), Mark Read/Unread (<strong>Ctrl+Q</strong>/<strong>Ctrl+U</strong>), Move (<strong>Ctrl+Shift+V</strong>), Label (<strong>Ctrl+Shift+L</strong>), or Undo (<strong>Alt+Shift+U</strong>). Press <strong>Alt+2</strong> in any list for Folders and Labels.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter and return to Gmail.</p>"
elif choice == 4
	title = "Google Calendar User Guide - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Google Calendar User Guide</h1>" +
		"<h2>Views and Schedule Navigation</h2>" +
		"<p>Virtual PC Cursor stays off automatically on the Calendar grid. Switch views with <strong>Alt+1</strong> (Day), <strong>Alt+2</strong> (Week), <strong>Alt+3</strong> (Month), <strong>Alt+4</strong> (4-Day), and <strong>Alt+5</strong> (Schedule). Move periods with <strong>Page Up/Down</strong> or <strong>Ctrl+Left/Right</strong>, return to Today with <strong>Alt+Home</strong>, jump to a date with <strong>Ctrl+G</strong>, search with <strong>Ctrl+E</strong>, hear a schedule briefing with <strong>Alt+Shift+D</strong>, or jump to your next meeting with <strong>Alt+Shift+N</strong>.</p>" +
		"<h2>Outlook-Style Appointment Editor</h2>" +
		"<p>Press <strong>Ctrl+N</strong> to create a new appointment focused directly in Title, or <strong>Ctrl+Shift+E</strong> to edit the selected event. Streamlined <strong>Tab</strong> and <strong>Shift+Tab</strong> move cleanly through: <em>Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save</em> (skipping Start/End Time automatically when All Day is checked). Press <strong>Alt+1..Alt+9</strong> for direct field jumps, <strong>Alt+0</strong> or <strong>Alt+Shift+O</strong> for Advanced Options (Recurrence, Meet, Calendar, Notifications, Visibility), and <strong>Alt+Shift+T</strong> to toggle Full Native Tab Order.</p>" +
		"<h2>Saving, Canceling, Reading, and Invitations</h2>" +
		"<p>Press <strong>Ctrl+S</strong> or <strong>Ctrl+Enter</strong> to save with positive confirmation. Press <strong>Escape</strong> to close immediately if untouched, or choose Keep / Save / Discard if modified. Press <strong>Enter</strong> on any event to read details in a restricted Virtual Cursor reader, <strong>Alt+Shift+R</strong> to RSVP, <strong>Alt+Shift+J</strong> to join a meeting link, and <strong>Alt+Shift+Y</strong> to copy meeting details.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 5
	title = "Workspace Launcher - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Google Workspace Launcher (Optional)</h1>" +
		"<h2>What the Launcher Provides</h2>" +
		"<p>The optional Workspace Launcher gives you a fast desktop hotkey (<strong>Ctrl+Alt+Shift+G</strong>) from any Windows application to jump directly to Gmail (<strong>M</strong>), Google Calendar (<strong>C</strong>), Google Drive (<strong>D</strong>), Contacts (<strong>O</strong>), or Tasks (<strong>T</strong>). If Gmail or Calendar is already open in Chrome, the Launcher switches focus directly to your existing tab instead of opening duplicate tabs.</p>" +
		"<h2>Strictly Optional</h2>" +
		"<p>Ordinary production use of Gmail for JAWS and Google Calendar for JAWS does not require the Launcher. On restricted workplace computers, you can install only the JAWS scripts and open Gmail and Calendar normally in Chrome or Edge.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 7
	title = "Step-by-Step Tutorials - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Step-by-Step Tutorials</h1>" +
		"<h2>Tutorial 1: Find an Older Matching Message in a Gmail Search</h2><ol>" +
		"<li>From Inbox, press <strong>Ctrl+E</strong>, type your search phrase, and press <strong>Enter</strong>.</li>" +
		"<li>If JAWS announces <em>Showing most relevant</em>, press <strong>Alt+Shift+E</strong>, arrow to <strong>Most recent</strong>, and press <strong>Enter</strong>.</li>" +
		"<li>Arrow to the conversation and press <strong>Enter</strong>. If JAWS announces a message choice is required, press <strong>Alt+Shift+T</strong>.</li>" +
		"<li>Arrow through the Thread Chooser entries (each includes sender, date, and a short body preview) and press <strong>Enter</strong> on the matching message.</li>" +
		"<li>Press <strong>Escape</strong> to return to the chooser, and <strong>Escape</strong> again to return to Search Results or Inbox.</li>" +
		"</ol>" +
		"<h2>Tutorial 2: Compose and Send an Email with Direct Field Jumps</h2><ol>" +
		"<li>Press <strong>Ctrl+N</strong>. Focus lands in the <strong>To</strong> field. Type an email address and press <strong>Enter</strong>.</li>" +
		"<li>Press <strong>Tab</strong> (or <strong>Alt+4</strong>) to move to Subject and type your subject.</li>" +
		"<li>Press <strong>Tab</strong> (or <strong>Alt+5</strong>) to move to Message Body and type your message.</li>" +
		"<li>Press <strong>Ctrl+Enter</strong>, confirm Send, and wait for JAWS to announce <em>Message sent</em>.</li>" +
		"</ol>" +
		"<h2>Tutorial 3: Create an Appointment in Google Calendar</h2><ol>" +
		"<li>In Google Calendar, press <strong>Ctrl+N</strong>. Focus lands immediately in Title. Type the appointment title.</li>" +
		"<li>Press <strong>Tab</strong> to move through Start Date, Start Time, End Date, End Time, All Day, Location, Guests, and Description.</li>" +
		"<li>Press <strong>Alt+0</strong> if you need Recurrence, Google Meet, or Notifications.</li>" +
		"<li>Press <strong>Ctrl+S</strong> to save and return to your calendar.</li>" +
		"</ol>" +
		"<p>For all 24 detailed tutorials (12 Gmail + 12 Calendar), open the offline manual <code>docs\\USER_GUIDE.html</code>.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 8
	title = "Configuration and Preferences - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Configuration and Preferences</h1>" +
		"<h2>Message Reader Mode (Alt+Shift+R)</h2>" +
		"<p>By default, Gmail uses the <strong>Improved Native Message Reader</strong> (~396 ms mean open, live HTML, zero shared-script dependency). Press <strong>Alt+Shift+R</strong> to switch to or from the optional JAWS Results Viewer email reader if installed.</p>" +
		"<h2>Send Confirmation Prompt (Alt+Shift+C)</h2>" +
		"<p>By default, pressing <strong>Ctrl+Enter</strong> asks you to confirm before sending. Press <strong>Alt+Shift+C</strong> to toggle this confirmation prompt on or off.</p>" +
		"<h2>Calendar Tab Navigation Mode (Alt+Shift+T)</h2>" +
		"<p>Inside the Google Calendar Event Editor, streamlined Outlook Tab order is active by default. Press <strong>Alt+Shift+T</strong> to toggle between Streamlined Order and Full Native Google Calendar Tab Order.</p>" +
		"<h2>Temporarily Suspending Scripts (Alt+Shift+L)</h2>" +
		"<p>Press <strong>Alt+Shift+L</strong> in Gmail or Google Calendar to pause all enhancements and use standard browser/JAWS behavior. Press <strong>Alt+Shift+L</strong> again to resume.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 9
	title = "Troubleshooting and FAQs - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Troubleshooting and Frequently Asked Questions</h1>" +
		"<h2>How do I know the scripts are running?</h2>" +
		"<p>Press <strong>JAWS Key+Q</strong> or <strong>Ctrl+Shift+F12</strong>. JAWS should announce <em>Gmail standalone 1.4.11-dev.9</em> or <em>Google Calendar standalone 1.4.11-dev.9</em>.</p>" +
		"<h2>Why do I hear the stock Gmail or Chrome script name?</h2>" +
		"<p>Restart JAWS after installation, then verify in JAWS Manage Application Settings that Chrome and Gmail customizations are enabled.</p>" +
		"<h2>Why does Enter not open a message?</h2>" +
		"<p>Confirm <strong>Keyboard shortcuts</strong> are turned <strong>On</strong> in Gmail Settings -> General.</p>" +
		"<h2>Why can I not find a recent email when searching?</h2>" +
		"<p>Gmail defaults to <em>Most relevant</em> sorting. On Search Results, press <strong>Alt+Shift+E</strong>, select <strong>Most recent</strong>, and press Enter. Gmail remembers this preference.</p>" +
		"<h2>Why did Escape prompt me in a draft or appointment?</h2>" +
		"<p>When you have unsaved changes, Escape opens a Keep / Save / Discard prompt so your work is never lost accidentally.</p>" +
		"<h2>How do I collect diagnostic info without PowerShell?</h2>" +
		"<p>Press <strong>Ctrl+Shift+F12</strong> to hear the live version, focus class, domain, and cursor state.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 10
	title = "Installation, Updating, and Removal - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Installation, Updating, and Removal</h1>" +
		"<h2>Setup Installer (Personal Computers)</h2>" +
		"<p>Run <code>GoogleWorkspaceForJAWS-1.4.11-dev.9-Setup.exe</code>. No administrator privileges are required. Existing JAWS scripts are backed up automatically and restored cleanly if you uninstall.</p>" +
		"<h2>Portable Extraction (Restricted Workplace Computers)</h2>" +
		"<p>Extract <code>GoogleWorkspaceForJAWS-1.4.11-dev.9-Portable.zip</code> and copy the prebuilt files from <code>Prebuilt\\JAWS-2027</code> or <code>Prebuilt\\JAWS-2026</code> into <code>%APPDATA%\\Freedom Scientific\\JAWS\\&lt;ver&gt;\\Settings\\enu\\</code>, then restart JAWS. See <code>PORTABLE_INSTALL.txt</code> for exact steps.</p>" +
		"<h2>Uninstallation and Rollback</h2>" +
		"<p>Use Windows Installed Apps (Setup installer) or <code>Uninstall-Portable.cmd</code> (Portable ZIP) to restore your original JAWS scripts cleanly, then restart JAWS.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 11
	title = "Compatibility and Known Limitations - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>Compatibility and Known Limitations</h1>" +
		"<h2>Verified Environments</h2><ul>" +
		"<li><strong>Live Runtime Verified:</strong> Windows + Google Chrome + JAWS 2027 (English, Desktop layout).</li>" +
		"<li><strong>Compilation and Isolated Install/Rollback Verified:</strong> JAWS 2026 (English, including shadowed Leasey DEFAULT.JSD).</li>" +
		"<li><strong>Awaiting Full Live Hardware Verification:</strong> Microsoft Edge, live JAWS 2026 runtime, JAWS 2024/2025, Laptop keyboard layout, and Braille display routing.</li>" +
		"</ul>" +
		"<h2>Known Limitations</h2><ul>" +
		"<li><strong>Gmail Search Sorting:</strong> Gmail's native Sort menu does not allow reliable silent automatic flipping from scripts. Use one-time <strong>Alt+Shift+E</strong> -> <strong>Most recent</strong> -> Enter; Gmail remembers your choice across searches.</li>" +
		"<li><strong>Optional Components:</strong> The Results Viewer email reader fallback and Workspace Launcher are optional; core Gmail, Calendar, and this semantic HTML Help Center require only the extracted JAWS scripts.</li>" +
		"</ul>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
else
	title = "About - Google Workspace for JAWS 1.4.11-dev.9"
	body =
		"<h1>About Google Workspace for JAWS 1.4.11-dev.9</h1>" +
		"<h2>Version and Privacy</h2><ul>" +
		"<li><strong>Version:</strong> 1.4.11-dev.9 (Gmail for JAWS, Google Calendar for JAWS, Integrated Semantic HTML Help Center, Optional Results Viewer Fallback, Optional Workspace Launcher).</li>" +
		"<li><strong>Privacy:</strong> Zero readable email content, subjects, or search queries are ever written to <code>GmailForJAWS.ini</code>.</li>" +
		"<li><strong>Offline Manual:</strong> Open <code>docs\\USER_GUIDE.html</code> or <code>docs\\QUICK_START.txt</code> from your installation or portable folder.</li>" +
		"<li><strong>Independence:</strong> Independently developed assistive technology scripts; not affiliated with Google, Microsoft, or Freedom Scientific.</li>" +
		"</ul>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this window and return to Gmail.</p>"
endIf
gsGfjPendingHelpTitle = title
gsGfjPendingHelpBody = body
if giGfjPendingHelpTimer
	UnScheduleFunction(giGfjPendingHelpTimer)
endIf
giGfjPendingHelpTimer = ScheduleFunction("GfjOpenPendingHtmlHelp", 4)
EndFunction

Script GfjHelpCenter ()
if GfjLearnIsActive()
	GfjLearnHandleAction("help_center")
	return
endIf
if gbGfjSuspended || (!GfjInGmail() && !(UserBufferIsActiveResultsViewer() && gbGfjHelpViewerActive) && !(UserBufferIsActive() && gbGfjHelpViewerActive))
	TypeCurrentScriptKey()
	return
endIf
GfjShowHelpCenter()
EndScript

int function GfjHandleHotKeyHelp()
if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGfjHelpViewerActive && IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
if gbGfjSuspended || !GfjInGmail() return false endIf
if IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
GfjShowHtmlHelp("Gmail Keyboard Command Reference - Google Workspace for JAWS 1.4.11-dev.9", GfjBuildHotKeyHelpHtml())
return true
EndFunction

Script HotKeyHelp ()
if GfjHandleHotKeyHelp() return endIf
PerformScript HotKeyHelp()
EndScript

int function GfjHandleScreenSensitiveHelp()
if GfjLearnSpeakHintIfActive() return true endIf
if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGfjHelpViewerActive && IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
if gbGfjSuspended || !GfjInGmail() return false endIf
if IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
var string fldRaw = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
var string fldName = StringLower(fldRaw)
var int isSearchBox = (GfjSearchEditFocused() || StringContains(fldName, "search mail") || StringContains(fldName, "search in mail") || StringContains(fldName, "search all") || StringContains(fldName, "ask gmail") || fldName == "search")
var string ctxName = ""
var string about = ""
var string cmds = ""
var string tips = ""
if isSearchBox
	ctxName = "Gmail Search Field"
	about = "You are in Gmail's Search mail box. Type keywords or native Gmail search operators and press Enter to search your mailbox."
	cmds =
		"<li><strong>Enter</strong>: Run your search query.</li>" +
		"<li><strong>Right Arrow</strong>: Move to the end of a selected previous query to edit it instead of replacing it.</li>" +
		"<li><strong>Alt+Shift+O</strong>: Open Gmail's native Advanced Search form (From, To, Subject, Date, Attachments, Scope).</li>" +
		"<li><strong>Escape</strong>: Cancel search and return focus to your originating message row.</li>"
	tips = "Useful operators: <code>\"exact phrase\"</code>, <code>-exclude</code>, <code>from:name</code>, <code>after:2026/12/01</code>, <code>has:attachment</code>, <code>filename:pdf</code>, and <code>is:unread</code>."
elif GfjInEditor() || GfjInInlineDraft()
	var object draftBox = GfjUiaDraftContainer()
	var int hasDraftBox = false
	if draftBox hasDraftBox = true endIf
	if !hasDraftBox && (fldName == "from" || fldName == "to" || fldName == "subject" || StringContains(fldName, "has the words") || StringContains(fldName, "doesn't have"))
		ctxName = "Gmail Advanced Search Form"
		about = "You are inside Gmail's native Advanced Search form where you can combine sender, recipient, subject, keywords, exclusions, dates, folder scope, and attachment filters."
		cmds =
			"<li><strong>Tab / Shift+Tab</strong>: Move between From, To, Subject, Has the words, Doesn't have, Size, Date within, Search scope, Has attachment, and Search.</li>" +
			"<li><strong>Enter</strong> (on Search button): Run the search.</li>" +
			"<li><strong>Escape</strong>: Close Advanced Search without searching.</li>"
		tips = "Use <strong>Has the words</strong> with quotes for exact phrases, and <strong>Search</strong> to restrict to Inbox, Sent, or All Mail."
	elif !hasDraftBox && !GfjInInlineDraft()
		ctxName = "Gmail Input Field"
		about = "You are focused on an editable input field in Gmail (" + GfjRvEscapeHtml(fldRaw) + ")."
		cmds =
			"<li><strong>Enter</strong>: Submit or confirm the current field.</li>" +
			"<li><strong>Tab / Shift+Tab</strong>: Move to the next or previous control.</li>" +
			"<li><strong>Escape</strong>: Cancel and return to Gmail.</li>"
		tips = "Press <strong>JAWS Key+H</strong> for the full Gmail Keyboard Command Reference."
	elif GfjDraftFieldNameMatches(fldName, 1) || GfjDraftFieldNameMatches(fldName, 2) || GfjDraftFieldNameMatches(fldName, 3)
		ctxName = "Gmail Recipient Field (" + GfjRvEscapeHtml(fldRaw) + ")"
		about = "You are entering email recipients. Existing recipient chips are announced automatically when you enter the field."
		cmds =
			"<li><strong>Enter</strong>: Confirm a typed email address or autocomplete suggestion as a recipient chip.</li>" +
			"<li><strong>Left / Right Arrow and Delete</strong>: Review or remove existing recipient chips.</li>" +
			"<li><strong>Tab</strong>: Move forward toward Subject and Message Body.</li>" +
			"<li><strong>Alt+1 / Alt+2 / Alt+3 / Alt+4 / Alt+5</strong>: Jump directly to To, CC, BCC, Subject, or Message Body.</li>" +
			"<li><strong>Ctrl+Enter</strong>: Confirm and send the message.</li>" +
			"<li><strong>Escape</strong>: Open Keep editing / Save draft / Discard draft.</li>"
		tips = "Alt+2 and Alt+3 automatically expand CC and BCC if they are currently collapsed."
	elif GfjDraftFieldNameMatches(fldName, 4)
		ctxName = "Gmail Subject Field"
		about = "You are in the email Subject field of your draft."
		cmds =
			"<li><strong>Tab or Alt+5</strong>: Move directly to the Message Body.</li>" +
			"<li><strong>Alt+1 / Alt+2 / Alt+3</strong>: Jump to To, CC, or BCC recipients.</li>" +
			"<li><strong>Alt+Shift+A</strong>: Attach files (double-tap lists attached files).</li>" +
			"<li><strong>Ctrl+Enter</strong>: Confirm and send the message.</li>" +
			"<li><strong>Escape</strong>: Open Keep editing / Save draft / Discard draft.</li>"
		tips = "Your typed subject is preserved automatically when jumping between fields."
	elif GfjDraftFieldNameMatches(fldName, 5)
		ctxName = "Gmail Message Body"
		about = "You are editing the body of your email message or inline reply."
		cmds =
			"<li><strong>Alt+1 / Alt+2 / Alt+3</strong>: Jump to To, CC, or BCC recipients.</li>" +
			"<li><strong>Alt+4</strong>: Jump to Subject (in standalone Compose).</li>" +
			"<li><strong>Alt+Shift+A</strong>: Open the file picker to attach files (double-tap announces attached filenames).</li>" +
			"<li><strong>Ctrl+Enter</strong>: Confirm and send with positive Gmail delivery confirmation.</li>" +
			"<li><strong>Escape</strong>: Open Keep editing / Save draft / Discard draft.</li>"
		tips = "Press <strong>Alt+Shift+C</strong> to toggle the send confirmation dialog on or off."
	else
		ctxName = "Gmail Compose and Draft Control"
		about = "You are on a control inside an open Gmail draft or inline reply."
		cmds =
			"<li><strong>Alt+1 / Alt+2 / Alt+3 / Alt+4 / Alt+5</strong>: Jump directly to To, CC, BCC, Subject, or Message Body.</li>" +
			"<li><strong>Alt+Shift+A</strong>: Attach files.</li>" +
			"<li><strong>Ctrl+Enter</strong>: Confirm and send.</li>" +
			"<li><strong>Escape</strong>: Open Keep editing / Save draft / Discard draft.</li>"
		tips = "Closing this help with Escape keeps your draft open and preserves all unsaved text."
	endIf
elif gbGfjSearchNeedsMessageChoice && !gsGfjCurrentMessage && GfjOnSearchRoute()
	ctxName = "Search Result Conversation (Message Choice Required)"
	about = "Gmail opened a multi-message conversation from Search Results where an older message may have matched your query. Reply and Forward are paused until you confirm which message you want."
	cmds =
		"<li><strong>Alt+Shift+T</strong>: Open the Thread Chooser (shows sender, date, and a short body preview snippet for each message).</li>" +
		"<li><strong>Escape</strong>: Return to Search Results on the same row.</li>"
	tips = "Once you select a message from the Thread Chooser, JAWS restricts reading to that exact message and enables Reply, Reply All, and Forward safely."
elif gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	ctxName = "Improved Native Gmail Message Reader"
	about = "You are reading an open email with JAWS Virtual PC Cursor restricted strictly to the message body so unrelated Gmail controls stay out of your way."
	cmds =
		"<li><strong>Up/Down Arrow, Say All (JAWS Key+Down), H, 1-6, K, T, P, L</strong>: Read and navigate the message body natively.</li>" +
		"<li><strong>Alt+1 / Alt+2 / Alt+3 / Alt+4 / Alt+5</strong>: Read cached From, Date, To, CC, or Subject headers (double-tap any header to copy).</li>" +
		"<li><strong>Alt+Shift+T</strong>: Open the Thread Chooser to jump to another message in this conversation.</li>" +
		"<li><strong>Alt+Up / Alt+Down</strong>: Step to the previous or next message in this thread.</li>" +
		"<li><strong>Alt+Shift+H</strong>: List and preview attachments across the conversation.</li>" +
		"<li><strong>Ctrl+R / Ctrl+Shift+R / Ctrl+F</strong>: Reply, Reply All, or Forward.</li>" +
		"<li><strong>Alt+Shift+R</strong>: Switch between the default Native Reader and optional Results Viewer reader.</li>" +
		"<li><strong>Escape</strong>: Close the message and return to your exact list row.</li>"
	tips = "Your reading position is preserved when you close this help window with Escape."
elif GfjSearchResultsTitle()
	ctxName = "Gmail Search Results List"
	about = "You are browsing conversations that matched your Gmail search. Gmail returns full conversations even when only an older message inside the thread matched."
	cmds =
		"<li><strong>Up/Down Arrow, Home, End, Page Up, Page Down</strong>: Navigate matching conversations.</li>" +
		"<li><strong>Alt+Shift+E</strong>: Open Gmail's native Sort menu to switch between <strong>Most recent</strong> and <strong>Most relevant</strong>.</li>" +
		"<li><strong>Alt+Shift+S</strong>: Announce page count, row position, unread count, and active sort mode.</li>" +
		"<li><strong>Alt+Shift+O</strong>: Refine your query in Advanced Search.</li>" +
		"<li><strong>Ctrl+E</strong>: Enter a new search query.</li>" +
		"<li><strong>Enter</strong>: Open the focused search result (use Alt+Shift+T inside multi-message threads to pick the matching message).</li>" +
		"<li><strong>Escape</strong>: Exit Search Results and return to your originating folder and row.</li>"
	tips = "Gmail remembers <strong>Most recent</strong> across subsequent searches once selected via Alt+Shift+E."
else
	var string winTitle = StringLower(GetWindowName(GetAppMainWindow(GetFocus())))
	if StringContains(winTitle, "drafts")
		ctxName = "Gmail Drafts List"
		about = "You are browsing saved drafts in your Drafts folder."
		cmds =
			"<li><strong>Up/Down Arrow</strong>: Browse saved drafts.</li>" +
			"<li><strong>Enter</strong>: Open the focused draft in Compose to continue editing.</li>" +
			"<li><strong>Delete or Ctrl+D</strong>: Confirm discarding the focused or selected draft directly from the list.</li>" +
			"<li><strong>Ctrl+N</strong>: Start a brand-new message.</li>" +
			"<li><strong>Ctrl+Shift+I or Alt+2</strong>: Return to Inbox or choose another folder.</li>"
		tips = "Discarding a draft always asks for confirmation before deleting it."
	elif StringContains(winTitle, "trash") || StringContains(winTitle, "bin") || StringContains(winTitle, "spam")
		ctxName = "Gmail Trash or Spam List"
		about = "You are browsing messages in Trash or Spam. Permanent deletion commands in this folder ask for confirmation first."
		cmds =
			"<li><strong>Up/Down Arrow</strong>: Browse messages.</li>" +
			"<li><strong>Delete or Ctrl+D</strong>: Prompt before permanently deleting the focused or selected item(s).</li>" +
			"<li><strong>Ctrl+Shift+V</strong>: Move a message back to Inbox or another label.</li>" +
			"<li><strong>Ctrl+Shift+I or Alt+2</strong>: Return to Inbox or switch folders.</li>"
		tips = "Cancel is the default choice in permanent-deletion confirmation prompts."
	else
		ctxName = "Gmail Message List"
		about = "You are in a Gmail message list with Virtual PC Cursor off for fast Outlook-style navigation."
		cmds =
			"<li><strong>Up/Down, Home, End, Page Up, Page Down</strong>: Navigate conversations with single-spoken summaries.</li>" +
			"<li><strong>Enter</strong>: Open the focused conversation in the Improved Native Message Reader.</li>" +
			"<li><strong>Right Arrow</strong>: Open the Thread Chooser on a multi-message conversation.</li>" +
			"<li><strong>Ctrl+Shift+U</strong>: Jump to the next unread conversation.</li>" +
			"<li><strong>Ctrl+N / Ctrl+R / Ctrl+Shift+R / Ctrl+F</strong>: Compose, Reply, Reply All, or Forward.</li>" +
			"<li><strong>Delete / Ctrl+Shift+A / Ctrl+Q / Ctrl+U</strong>: Delete, Archive, Mark Read, or Mark Unread.</li>" +
			"<li><strong>Ctrl+E / Alt+2</strong>: Search Gmail or open Folders and Labels.</li>"
		tips = "Press <strong>Ctrl+Space</strong> or <strong>Shift+Up/Down</strong> to select multiple conversations before archiving, deleting, or moving."
	endIf
endIf
var string doc =
	"<h1>Context Help: " + ctxName + "</h1>" +
	"<h2>About This Area</h2><p>" + about + "</p>" +
	"<h2>Essential Keyboard Commands</h2><ul>" + cmds + "</ul>" +
	"<h2>Tips and Expected Behavior</h2><p>" + tips + "</p>" +
	"<h2>Leaving This Area and More Help</h2><ul>" +
	"<li><strong>Escape</strong>: Close this help window and return directly to " + ctxName + ".</li>" +
	"<li><strong>JAWS Key+H</strong>: Open the complete Gmail Keyboard Command Reference.</li>" +
	"<li><strong>Alt+Shift+F1</strong>: Open the 12-chapter Google Workspace for JAWS Help Center.</li>" +
	"<li><strong>Alt+Shift+F2</strong>: Open the 10-lesson Interactive Learning Center (Safe Practice Mode).</li>" +
	"<li><strong>Alt+Shift+L</strong>: Temporarily suspend or resume script enhancements.</li>" +
	"</ul>"
GfjShowHtmlHelp("Context Help: " + ctxName + " - Google Workspace for JAWS 1.4.11-dev.9", doc)
return true
EndFunction

Script ScreenSensitiveHelp ()
if GfjHandleScreenSensitiveHelp() return endIf
PerformScript ScreenSensitiveHelp()
EndScript
