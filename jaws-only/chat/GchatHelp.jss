; Google Chat & Spaces for JAWS 1.4.11-dev.3 - Structured In-Process Help Center, Keyboard Reference, Context Help, and Launcher.
; Modeled on native Freedom Scientific JAWS Help (clean headings, clickable topic/action links, double-tap JAWSKey+F1).

string function GchatFormatHelpForUserBuffer(string bodyHtml)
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

int function GchatIsHelpHeadingLine(string lineText)
var string clean = StringTrimLeadingAndTrailingBlanks(lineText)
if !clean || giGchatHelpHeadingCount <= 0 return false endIf
var int i = 1
while i <= giGchatHelpHeadingCount
	if clean == gaGchatHelpHeadings[i]
		return true
	endIf
	i = i + 1
endWhile
return false
EndFunction

void function GchatJumpHelpSection(int target)
if !gbGchatHelpViewerActive || !UserBufferIsActive() || target < 1 return endIf
var int headingIdx = target + 1
if headingIdx > giGchatHelpHeadingCount
	Say("Section unavailable.", ot_screen_message)
	return
endIf
var string wanted = gaGchatHelpHeadings[headingIdx]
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

void function GchatHelpOpenCenterLink()
GchatShowHelpCenter()
EndFunction

void function GchatHelpOpenSwitcherLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGchatHelpViewerActive = false
PerformScript GchatSwitcher()
EndFunction

void function GchatHelpOpenBrowseLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGchatHelpViewerActive = false
PerformScript GchatBrowseSpaces()
EndFunction

void function GchatHelpCloseLink()
if UserBufferIsActive() UserBufferDeactivate() endIf
gbGchatHelpViewerActive = false
if !gbGchatHelpPrevVpc && IsVirtualPCCursor()
	GchatSetVpc(0)
endIf
Say("Help closed.", ot_screen_message)
EndFunction

void function GchatShowHtmlHelp(string winTitle, string bodyHtml)
if giGchatPendingHelpTimer
	UnScheduleFunction(giGchatPendingHelpTimer)
	giGchatPendingHelpTimer = 0
endIf
if giGchatVpcTimer
	UnScheduleFunction(giGchatVpcTimer)
	giGchatVpcTimer = 0
endIf
giGchatVpcPasses = 0
if UserBufferIsActive()
	UserBufferDeactivate()
endIf
gbGchatHelpPrevVpc = IsVirtualPCCursor()
gbGchatHelpViewerActive = true
gaGchatHelpHeadings = new stringArray[40]
giGchatHelpHeadingCount = 0
var string rendered = GchatFormatHelpForUserBuffer(bodyHtml)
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
		if hText && giGchatHelpHeadingCount < 38
			giGchatHelpHeadingCount = giGchatHelpHeadingCount + 1
			gaGchatHelpHeadings[giGchatHelpHeadingCount] = hText
		endIf
		UserBufferAddText("")
		UserBufferAddText(hText + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif inContents && StringStartsWith(clean, "@@LI@@")
		sectionIndex = sectionIndex + 1
		var string label = StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6))
		UserBufferAddText(label, "GchatJumpHelpSection(" + IntToString(sectionIndex) + ")", label)
	elif StringStartsWith(clean, "@@LI@@")
		UserBufferAddText(StringTrimLeadingAndTrailingBlanks(StringChopLeft(clean, 6)))
	else
		UserBufferAddText(clean)
	endIf
	role = 0
endWhile
UserBufferAddText("")
if giGchatHelpHeadingCount < 38
	giGchatHelpHeadingCount = giGchatHelpHeadingCount + 1
	gaGchatHelpHeadings[giGchatHelpHeadingCount] = "More Help"
endIf
UserBufferAddText("More Help" + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, WT_HTML_HEADING2, 0)
UserBufferAddText("Open Google Chat Help Center (Browse all chapters)", "GchatHelpOpenCenterLink()", "Open Help Center")
UserBufferAddText("Open Chats and Spaces Switcher", "GchatHelpOpenSwitcherLink()", "Open Switcher")
UserBufferAddText("Browse, Search, and Join Spaces", "GchatHelpOpenBrowseLink()", "Browse Spaces")
UserBufferAddText("Close Help", "GchatHelpCloseLink()", "Close Help")
UserBufferAddText("Press Escape to close this message.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndFunction

void function GchatOpenPendingHtmlHelp()
giGchatPendingHelpTimer = 0
if InHJDialog()
	giGchatPendingHelpTimer = ScheduleFunction("GchatOpenPendingHtmlHelp", 2)
	return
endIf
var string title = gsGchatPendingHelpTitle
var string body = gsGchatPendingHelpBody
gsGchatPendingHelpTitle = cscNull
gsGchatPendingHelpBody = cscNull
if !body || gbGchatSuspended || !GchatInChat() return endIf
GchatShowHtmlHelp(title, body)
EndFunction

Script MoveToNextHeading ()
if gbGchatHelpViewerActive && UserBufferIsActive()
	var int steps = 0
	while steps < 300
		var int prevRow = GetCursorRow()
		if !NextLine() || GetCursorRow() == prevRow
			Say("No more help sections.", ot_screen_message)
			return
		endIf
		steps = steps + 1
		if GchatIsHelpHeadingLine(GetLine())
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
if gbGchatHelpViewerActive && UserBufferIsActive()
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
		if GchatIsHelpHeadingLine(GetLine())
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

string function GchatBuildHotKeyHelpHtml()
var string h =
	"<h1>Google Chat and Spaces Keyboard Command Reference - Google Workspace for JAWS " + gchatVersion + "</h1>" +
	"<p>Google Chat and Spaces for JAWS turns Google Chat into a calm, desktop-style messenger inspired by classic MSN Messenger and AIM. Virtual PC Cursor stays off automatically so arrow keys move cleanly through your conversations and typing goes directly into your message box.</p>" +
	"<p>Use H and Shift+H to move between sections, Tab to move between links, Up and Down Arrow to read at your own pace, or Escape to close this message. Press JAWS Key+F1 twice quickly, or Alt+Shift+F1 anytime, to open the full Google Chat Help Center.</p>" +
	"<nav aria-label=\"Table of Contents\"><h2>Table of Contents</h2><ul>" +
	"<li><a href=\"#list\">Conversation List (MSN and AIM Style)</a></li>" +
	"<li><a href=\"#messages\">Reading Recent Messages and Auto-Speak</a></li>" +
	"<li><a href=\"#spaces\">Browsing, Searching, and Joining Spaces</a></li>" +
	"<li><a href=\"#switch\">Switching Chats and Starting Conversations</a></li>" +
	"<li><a href=\"#manage\">Managing, Deleting, and Leaving Conversations</a></li>" +
	"<li><a href=\"#help\">Status, Diagnostics, and Launcher</a></li>" +
	"</ul></nav>"

h = h +
	"<h2 id=\"list\">Conversation List (MSN and AIM Style)</h2>" +
	"<p>Your Direct Messages and Spaces are combined into one unified list so you never have to hunt through separate sidebars.</p><ul>" +
	"<li>Up Arrow and Down Arrow move one conversation at a time, clearly announcing Direct or Space and whether it is unread.</li>" +
	"<li>Home and End jump to the top or bottom of your conversation list.</li>" +
	"<li>Enter opens the focused conversation and places you straight into the Message Input box.</li>" +
	"<li>Escape returns from an open conversation straight back to that exact row in your conversation list.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"messages\">Reading Recent Messages and Auto-Speak</h2>" +
	"<p>You can review recent messages at any time without leaving the Message Input box.</p><ul>" +
	"<li>Alt+1 through Alt+9 read the 1st (newest) through 9th recent message, including who sent each message.</li>" +
	"<li>Alt+0 reads the 10th recent message.</li>" +
	"<li>Press any Alt+1 through Alt+0 shortcut twice quickly to copy that message to your clipboard.</li>" +
	"<li>Alt+Shift+V opens the last message you read in JAWS Virtual Viewer so you can inspect it word by word.</li>" +
	"<li>Alt+Shift+H opens the recent conversation history in JAWS Virtual Viewer from oldest to newest.</li>" +
	"<li>Alt+Shift+M turns automatic speaking of new incoming messages on or off.</li>" +
	"<li>Alt+Shift+A opens Google Chat's file picker to attach or upload a file in the current conversation.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"spaces\">Browsing, Searching, and Joining Spaces</h2>" +
	"<p>Browse Spaces lets you discover and join Spaces in your organization without navigating complex web cards.</p><ul>" +
	"<li>Alt+Shift+B opens Browse Spaces and focuses the Search spaces box.</li>" +
	"<li>Type a search term and press Enter or Down Arrow to move straight into the matching spaces list.</li>" +
	"<li>Use Up Arrow, Down Arrow, Home, and End to browse spaces. Pressing Up Arrow from the first space returns directly to the Search spaces box.</li>" +
	"<li>Press Enter on any space to open a simple action menu where you can Join the space, preview it in the browser, or return to the list.</li>" +
	"<li>Press Escape to close a preview or return to your conversation list.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"switch\">Switching Chats and Starting Conversations</h2><ul>" +
	"<li>Control+K or Alt+Shift+C opens the Unified Chats and Spaces Switcher with unread conversations listed first.</li>" +
	"<li>Control+Shift+U jumps directly to the next unread Direct Message or Space.</li>" +
	"<li>Alt+Shift+D opens a picker for Direct Messages only, and Alt+Shift+S opens a picker for Spaces only.</li>" +
	"<li>Control+N opens a menu to start a new Direct Message, create a new Space, or browse and join Spaces.</li>" +
	"<li>Alt+M jumps directly back to the Message Input box of your open conversation.</li>" +
	"<li>Control+E focuses Search (or Search spaces when Browse Spaces is open).</li>" +
	"</ul>"

h = h +
	"<h2 id=\"manage\">Managing, Deleting, and Leaving Conversations</h2><ul>" +
	"<li>Delete (on a conversation in the sidebar list) asks for confirmation, then silently deletes the Direct Message or leaves the Space and places focus on the next conversation.</li>" +
	"<li>Applications or Shift+F10 opens the conversation options menu (Mark as unread, Pin, Mute, Block, Delete, or Leave).</li>" +
	"<li>Alt+Shift+O opens options for the currently open chat or space from inside the conversation.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"help\">Status, Diagnostics, and Launcher</h2><ul>" +
	"<li>Alt+Shift+W announces the active chat or space name, loaded message count, and auto-speak status.</li>" +
	"<li>Control+Alt+Shift+G opens the Google Workspace Launcher (Gmail, Calendar, Contacts, Drive, Tasks, Chat).</li>" +
	"<li>Control+Alt+Shift+D saves a Flight Recorder bug snapshot (press twice quickly to toggle continuous logging).</li>" +
	"<li>Alt+Shift+L pauses or resumes Google Chat scripts.</li>" +
	"<li>Control+Shift+F12 speaks the script version and live diagnostic status.</li>" +
	"<li>JAWS Key+H opens this Keyboard Command Reference, JAWS Key+F1 opens Context Help (twice quickly for the Help Center), and Alt+Shift+F1 opens the Help Center.</li>" +
	"</ul>"
return h
EndFunction

Script HotKeyHelp ()
if gbGchatSuspended
	PerformScript HotKeyHelp()
	return
endIf
if UserBufferIsActive() && gbGchatHelpViewerActive && IsSameScript()
	GchatShowHelpCenter()
	return
endIf
GchatShowHtmlHelp("Google Chat Keyboard Command Reference - Google Workspace for JAWS " + gchatVersion, GchatBuildHotKeyHelpHtml())
EndScript

Script ScreenSensitiveHelp ()
if gbGchatSuspended
	PerformScript ScreenSensitiveHelp()
	return
endIf
if (UserBufferIsActive() && gbGchatHelpViewerActive && IsSameScript()) || IsSameScript()
	GchatShowHelpCenter()
	return
endIf
var string kind = GchatActiveKind()
var string title = GchatActiveTitle()
var string areaTitle = "Google Chat"
var string about = cscNull
var string cmds = cscNull
var string tip = cscNull
if GchatInBrowseSearchEdit()
	areaTitle = "Browse Spaces Search Box"
	about = "You are in the Search spaces edit box inside Google Chat Browse Spaces. Type keywords to filter available Spaces in your organization."
	cmds =
		"<li>Type a space name and press Enter to run the search and move to the first result.</li>" +
		"<li>Press Down Arrow to move directly into the listed Spaces without running a new search.</li>" +
		"<li>Press Escape to return straight to your conversation list.</li>"
	tip = "Once you are in the Spaces list, pressing Up Arrow from the first space brings you right back to this search box."
elif GchatFocusedIsBrowseItem()
	areaTitle = "Browse Spaces Results"
	about = "You are browsing available Spaces that you can preview or join."
	cmds =
		"<li>Use Up Arrow, Down Arrow, Home, and End to review each space name, member count, and description.</li>" +
		"<li>Press Enter on any space to open an action menu where you can Join the space, preview its messages, or go back to the list.</li>" +
		"<li>Press Up Arrow from the first space, or press Control+E, to jump back to the Search spaces box.</li>" +
		"<li>Press Escape to return to your conversation list.</li>"
	tip = "Joining a space automatically updates your sidebar conversation list so it appears right away."
elif GchatInComposeBox()
	areaTitle = kind + ": " + title + " (Message Input)"
	about = "You are in the Message Input box for " + title + ". Type your message and press Enter to send, or Shift+Enter for a new line."
	cmds =
		"<li>Press Alt+1 through Alt+9 (and Alt+0) to hear the 10 most recent messages without leaving this edit box. Double-tap any number to copy that message.</li>" +
		"<li>Press Alt+Shift+H to read recent message history in JAWS Virtual Viewer, or Alt+Shift+V to inspect the last message you read.</li>" +
		"<li>Press Alt+Shift+M to toggle automatic speaking of new incoming messages on or off.</li>" +
		"<li>Press Alt+Shift+A to attach or upload a file.</li>" +
		"<li>Press Escape to return directly to your conversation list.</li>"
	tip = "Press Control+K anytime to switch to another Direct Message or Space, or Alt+Shift+B to browse and join new Spaces."
else
	areaTitle = "Google Chat Conversation List"
	about = "You are in the MSN and AIM style conversation list, which combines your Direct Messages and Spaces into one simple list."
	cmds =
		"<li>Use Up Arrow, Down Arrow, Home, and End to move through your conversations.</li>" +
		"<li>Press Enter to open the focused conversation and jump straight to its Message Input box.</li>" +
		"<li>Press Delete to confirm deleting a Direct Message or leaving a Space cleanly.</li>" +
		"<li>Press Applications or Shift+F10 for extra options like Mark as unread, Pin, or Mute.</li>" +
		"<li>Press Control+N to start a new chat or Space, or Alt+Shift+B to browse and join Spaces.</li>"
	tip = "Press Control+Shift+U to jump directly to your next unread chat or space."
endIf
var string doc =
	"<h1>Context Help: " + areaTitle + "</h1>" +
	"<h2>Where You Are</h2><p>" + about + "</p>" +
	"<h2>Helpful Keys Right Here</h2><ul>" + cmds + "</ul>" +
	"<h2>Good to Know</h2><p>" + tip + "</p>" +
	"<p>Press JAWS Key+F1 twice quickly to open the full Google Chat Help Center, or press JAWS Key+H for the complete keyboard command reference.</p>"
GchatShowHtmlHelp("Context Help: " + areaTitle, doc)
EndScript

void function GchatShowLauncher()
var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile) != 0)
var string frLabel = "Diagnostics - Enable Flight Recorder"
if frOn frLabel = "Diagnostics - Disable Flight Recorder (Currently ON)" endIf
var string items =
	"Mail (Gmail)" + LIST_ITEM_SEPARATOR +
	"Calendar (Google Calendar)" + LIST_ITEM_SEPARATOR +
	"Contacts (Google Contacts)" + LIST_ITEM_SEPARATOR +
	"Drive (Google Drive)" + LIST_ITEM_SEPARATOR +
	"Tasks (Google Tasks)" + LIST_ITEM_SEPARATOR +
	"Chat (Google Chat and Spaces)" + LIST_ITEM_SEPARATOR +
	"Help - Open Google Chat Help Center" + LIST_ITEM_SEPARATOR +
	frLabel
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS " + gchatVersion + " - Launcher", false, 6)
if choice == 1
	Run("https://mail.google.com/mail/u/0/")
elif choice == 2
	Run("https://calendar.google.com/calendar/u/0/r")
elif choice == 3
	Run("https://contacts.google.com/")
elif choice == 4
	Run("https://drive.google.com/drive/u/0/my-drive")
elif choice == 5
	Run("https://tasks.google.com/")
elif choice == 6
	Run("https://chat.google.com/")
elif choice == 7
	GchatShowHelpCenter()
elif choice == 8
	if frOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile, true)
		giGchatFrMode = 2
		Say("Flight recorder disabled.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gchatIniFile, true)
		giGchatFrMode = 1
		Say("Flight recorder enabled.", ot_screen_message)
	endIf
endIf
EndFunction

void function GchatShowHelpCenter()
if UserBufferIsActive()
	UserBufferDeactivate()
endIf
var string items =
	"1. Welcome and MSN/AIM Workflow" + LIST_ITEM_SEPARATOR +
	"2. Navigating the Conversation List" + LIST_ITEM_SEPARATOR +
	"3. Reading Messages and Auto-Speak" + LIST_ITEM_SEPARATOR +
	"4. Browsing, Searching, and Joining Spaces" + LIST_ITEM_SEPARATOR +
	"5. Managing, Deleting, and Leaving Conversations" + LIST_ITEM_SEPARATOR +
	"6. Complete Keyboard Command Reference" + LIST_ITEM_SEPARATOR +
	"7. Context Help for Where You Are Now" + LIST_ITEM_SEPARATOR +
	"8. Toggle Auto-Speak Incoming Messages"
var int choice = DlgSelectItemInList(items, "Google Chat for JAWS " + gchatVersion + " - Help Center", false, 1)
if choice <= 0
	if !gbGchatHelpPrevVpc && IsVirtualPCCursor()
		GchatSetVpc(0)
	endIf
	return
endIf
if choice == 6
	gsGchatPendingHelpTitle = "Google Chat Keyboard Command Reference"
	gsGchatPendingHelpBody = GchatBuildHotKeyHelpHtml()
	if giGchatPendingHelpTimer
		UnScheduleFunction(giGchatPendingHelpTimer)
	endIf
	giGchatPendingHelpTimer = ScheduleFunction("GchatOpenPendingHtmlHelp", 4)
	return
elif choice == 7
	PerformScript ScreenSensitiveHelp()
	return
elif choice == 8
	PerformScript GchatToggleAutoSpeak()
	return
endIf
var string body = cscNull
var string title = "Google Chat Help"
if choice == 1
	title = "Welcome to Google Chat for JAWS"
	body = "<h1>Welcome to Google Chat and Spaces for JAWS " + gchatVersion + "</h1>" +
		"<p>Google Chat for JAWS is designed to feel like classic MSN Messenger or AIM: simple, predictable, and fast. You start in a unified list of your Direct Messages and Spaces, press Enter to jump straight into a conversation's Message Input box, and press Escape to return to your list.</p>" +
		"<h2>Core Flow</h2><ul>" +
		"<li>Up and Down Arrow browse all your Direct Messages and Spaces in one list.</li>" +
		"<li>Enter opens a conversation and focuses the Message Input box automatically.</li>" +
		"<li>Alt+1 through Alt+9 and Alt+0 read the 10 newest messages without leaving the Message Input box.</li>" +
		"<li>Escape returns straight back to your conversation list.</li>" +
		"</ul>"
elif choice == 2
	title = "Navigating the Conversation List"
	body = "<h1>Navigating the Conversation List</h1>" +
		"<p>Both Direct Messages and Spaces appear together in your sidebar list so you do not have to switch between separate lists. Each row clearly states whether it is a Direct Message or Space, plus any unread status.</p>" +
		"<h2>Navigation Commands</h2><ul>" +
		"<li>Up Arrow and Down Arrow move one conversation at a time.</li>" +
		"<li>Home and End jump to the first or last conversation.</li>" +
		"<li>Control+K or Alt+Shift+C opens a searchable switcher with unread conversations at the top.</li>" +
		"<li>Control+Shift+U jumps straight to the next unread conversation.</li>" +
		"<li>Alt+Shift+D lists Direct Messages only, and Alt+Shift+S lists Spaces only.</li>" +
		"</ul>"
elif choice == 3
	title = "Reading Messages and Auto-Speak"
	body = "<h1>Reading Messages and Auto-Speak</h1>" +
		"<p>While typing in an open Direct Message or Space, you never have to leave the Message Input box to check what people said.</p>" +
		"<h2>Message Commands</h2><ul>" +
		"<li>Alt+1 reads the newest message, Alt+2 reads the second newest, all the way through Alt+0 for the 10th newest message.</li>" +
		"<li>Double-tap any Alt+1 through Alt+0 key to copy that message to your clipboard.</li>" +
		"<li>Alt+Shift+V opens the last read message in JAWS Virtual Viewer.</li>" +
		"<li>Alt+Shift+H opens the recent conversation history in JAWS Virtual Viewer from oldest to newest.</li>" +
		"<li>Alt+Shift+M toggles automatic speaking of new incoming messages on or off.</li>" +
		"</ul>"
elif choice == 4
	title = "Browsing, Searching, and Joining Spaces"
	body = "<h1>Browsing, Searching, and Joining Spaces</h1>" +
		"<p>Finding and joining organization Spaces is completely keyboard driven with zero web-card clutter.</p>" +
		"<h2>Step-by-Step</h2><ul>" +
		"<li>Press Alt+Shift+B (or choose Browse and join Spaces from Control+N or Control+K) to open Browse Spaces with focus in Search spaces.</li>" +
		"<li>Type keywords and press Enter, or press Down Arrow immediately to browse recommended Spaces.</li>" +
		"<li>Arrow through results with Up, Down, Home, and End. Pressing Up from item 1 returns to Search spaces.</li>" +
		"<li>Press Enter on any space to open the action menu: Join this space, Preview space in browser, or Back to Browse Spaces list.</li>" +
		"<li>Press Escape to close a preview or return to your conversation list.</li>" +
		"</ul>"
elif choice == 5
	title = "Managing, Deleting, and Leaving Conversations"
	body = "<h1>Managing, Deleting, and Leaving Conversations</h1>" +
		"<p>You can clean up old chats or leave Spaces directly from the conversation list without wrestling with web popups.</p>" +
		"<h2>Management Commands</h2><ul>" +
		"<li>Press Delete on a conversation in the sidebar list to open a confirmation prompt. Confirming silently deletes the Direct Message or leaves the Space and focuses the next remaining conversation.</li>" +
		"<li>Press Applications or Shift+F10 on any conversation to open its full options menu (Mark as unread, Pin, Mute, Block, Delete, or Leave).</li>" +
		"<li>Press Alt+Shift+O inside an open chat or space to open its header options menu.</li>" +
		"</ul>"
endIf
gsGchatPendingHelpTitle = title
gsGchatPendingHelpBody = body
if giGchatPendingHelpTimer
	UnScheduleFunction(giGchatPendingHelpTimer)
endIf
giGchatPendingHelpTimer = ScheduleFunction("GchatOpenPendingHtmlHelp", 4)
EndFunction
