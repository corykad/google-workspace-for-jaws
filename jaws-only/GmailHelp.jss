; Google Workspace for JAWS 2.0.2 - Structured In-Process Help Center, Keyboard Reference, and Context Help (Gmail)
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
		if hText && giGfjHelpHeadingCount < 38
			giGfjHelpHeadingCount = giGfjHelpHeadingCount + 1
			gaGfjHelpHeadings[giGfjHelpHeadingCount] = hText
		endIf
	endIf
	if role
		UserBufferAddText(part, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, role, 0)
	elif inContents && StringStartsWith(part, "@@LI@@")
		sectionIndex = sectionIndex + 1
		var string label = StringTrimLeadingAndTrailingBlanks(StringChopLeft(part, 6))
		UserBufferAddText(label, "GfjJumpHelpSection(" + IntToString(sectionIndex) + ")", label)
	elif StringStartsWith(part, "@@LI@@")
		UserBufferAddText(StringChopLeft(part, 6))
	else
		UserBufferAddText(part)
	endIf
	role = 0
endWhile
; Native JAWS-style footer with interactive action links and standard Escape prompt.
UserBufferAddText(nl)
if giGfjHelpHeadingCount < 38
	giGfjHelpHeadingCount = giGfjHelpHeadingCount + 1
	gaGfjHelpHeadings[giGfjHelpHeadingCount] = "More Help Options"
endIf
UserBufferAddText("More Help Options" + nl, cscNull, cscNull, "Arial", 12, 0, 0, 16777215, false, WT_HTML_HEADING2, 0)
UserBufferAddText("Open Help Center (Browse all chapters)", "GfjHelpOpenCenterLink()", "Open Help Center")
UserBufferAddText("Open Interactive Learning Center (Safe Practice)", "GfjHelpOpenLearnLink()", "Open Interactive Learning Center")
UserBufferAddText("Close Help", "GfjHelpCloseLink()", "Close Help")
UserBufferAddText(nl + "Press Escape to close this message.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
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
	"<h1>Gmail Keyboard Command Reference - Google Workspace for JAWS 2.0.2</h1>" +
	"<p>Google Workspace for JAWS is an independently developed collection of native JAWS script enhancements that brings fast, Microsoft Outlook-inspired desktop workflows to Gmail and Google Calendar. It is not affiliated with Google, Microsoft, or Freedom Scientific.</p>" +
	"<p><strong>Navigating this help:</strong> Press <strong>H</strong> or <strong>Shift+H</strong> to move between headings, <strong>JAWS Key+F6</strong> for the Headings List, <strong>Up/Down Arrow</strong> or <strong>Say All (JAWS Key+Down)</strong> to read, <strong>Ctrl+F</strong> to search this help, and <strong>Escape</strong> to close and return to Gmail. Press <strong>Alt+Shift+F1</strong> anytime in Gmail to open the 12-chapter Help Center. Note: JAWS Key refers to Insert or Caps Lock depending on your keyboard layout.</p>" +
	"<nav aria-label=\"Table of Contents\"><h2>Table of Contents</h2><ul>" +
	"<li><a href=\"#everyday\">Everyday Commands at a Glance</a></li>" +
	"<li><a href=\"#context\">Context-Dependent Shortcuts</a></li>" +
	"<li><a href=\"#nav\">Navigating Your Mailbox</a></li>" +
	"<li><a href=\"#reading\">Reading Email</a></li>" +
	"<li><a href=\"#threads\">Conversations and Threads</a></li>" +
	"<li><a href=\"#compose\">Writing and Sending Messages</a></li>" +
	"<li><a href=\"#search\">Searching Gmail</a></li>" +
	"<li><a href=\"#organize\">Organizing Email</a></li>" +
	"<li><a href=\"#attachments\">Attachments</a></li>" +
	"<li><a href=\"#settings\">Settings, Reader Mode, and Help</a></li>" +
	"<li><a href=\"#troubleshoot\">Troubleshooting and Additional Help</a></li>" +
	"</ul></nav>"

h = h +
	"<h2 id=\"everyday\">Everyday Commands at a Glance</h2><ul>" +
	"<li><strong>Up / Down Arrow</strong> (Message list): Move one conversation with single-spoken summary.</li>" +
	"<li><strong>Enter</strong> (Message list): Open the focused conversation in the Improved Native Message Reader at body line 1.</li>" +
	"<li><strong>Escape</strong> (Anywhere): Close the open message, thread chooser, search, or dialog and return to your originating row.</li>" +
	"<li><strong>Ctrl+N</strong> (Anywhere in Gmail): Compose a new message with focus in the To field.</li>" +
	"<li><strong>Ctrl+R / Ctrl+Shift+R / Ctrl+F</strong> (Reader or list): Reply, Reply All, or Forward.</li>" +
	"<li><strong>Ctrl+Enter</strong> (Compose or reply): Confirm and send with positive Gmail delivery verification.</li>" +
	"<li><strong>Ctrl+E</strong> (Message list): Focus Gmail Search mail and select any previous query.</li>" +
	"<li><strong>Alt+Shift+E</strong> (Search results): Open Gmail's native Sort menu (Most recent vs Most relevant).</li>" +
	"<li><strong>Alt+Shift+T</strong> (Open conversation): Open the Thread Chooser to pick an individual message.</li>" +
	"<li><strong>Alt+Shift+F1</strong> (Anywhere in Gmail): Open the interactive 12-chapter Help Center.</li>" +
	"<li><strong>Alt+Shift+F2</strong> (Anywhere in Gmail): Open the 10-lesson Interactive Learning Center with Safe Practice Mode (press again during practice for Training Controls).</li>" +
	"</ul>"

h = h +
	"<h2 id=\"context\">Context-Dependent Shortcuts</h2>" +
	"<p>Several Alt+number shortcuts adapt to where you are in Gmail so related tasks stay easy to reach:</p><ul>" +
	"<li><strong>Alt+1</strong>: Reads the <em>From</em> header in the Message Reader (double-tap copies), or jumps to the <em>To</em> field in Compose.</li>" +
	"<li><strong>Alt+2</strong>: Opens the <em>Folders and Labels</em> picker in a Message List, reads the <em>Date and Time</em> header in the Message Reader (double-tap copies), or jumps to <em>CC</em> in Compose (auto-expanding CC if collapsed).</li>" +
	"<li><strong>Alt+3</strong>: Reads the <em>To</em> header in the Message Reader (double-tap copies), or jumps to <em>BCC</em> in Compose (auto-expanding BCC if collapsed).</li>" +
	"<li><strong>Alt+4</strong>: Reads the <em>CC</em> header in the Message Reader (double-tap copies), or jumps to <em>Subject</em> in standalone Compose.</li>" +
	"<li><strong>Alt+5</strong>: Reads the <em>Subject</em> header in the Message Reader (double-tap copies), or jumps to <em>Message Body</em> in Compose or inline reply.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"nav\">Navigating Your Mailbox</h2>" +
	"<p>In message lists, Virtual PC Cursor stays off automatically for responsive Outlook-style list navigation. Gmail Keyboard Shortcuts must be enabled in Gmail Settings -> General.</p><ul>" +
	"<li><strong>Up Arrow / Down Arrow (Move by Conversation)</strong>: Clears any multi-message selection and moves one row up or down, announcing the conversation summary once.</li>" +
	"<li><strong>Home / End (First or Last Row)</strong>: Moves to the first or last conversation on the current page.</li>" +
	"<li><strong>Page Up / Page Down (Jump 10 Rows)</strong>: Moves up or down by 10 conversations on the current page.</li>" +
	"<li><strong>Ctrl+Shift+U (Next Unread)</strong>: Jumps directly to the next unread conversation on the page, wrapping to the top if needed.</li>" +
	"<li><strong>Alt+Shift+S (Folder or Search Status)</strong>: Announces your current folder or search view, row position, unread count, selection count, and active search sort order.</li>" +
	"<li><strong>Ctrl+Space (Toggle Selection)</strong>: Selects or unselects the focused conversation without moving focus.</li>" +
	"<li><strong>Shift+Up Arrow / Shift+Down Arrow (Extend Selection)</strong>: Extends or shrinks a contiguous range of selected conversations.</li>" +
	"<li><strong>Ctrl+Up Arrow / Ctrl+Down Arrow (Move Without Clearing Selection)</strong>: Moves focus to another row while preserving your existing selections so you can pick non-adjacent conversations with Ctrl+Space.</li>" +
	"<li><strong>Ctrl+Shift+I (Go to Inbox)</strong>: Jumps directly to Inbox from any list or open message. Blocked safely while editing a draft so you do not lose unsaved text.</li>" +
	"<li><strong>Alt+2 (Folders and Labels Picker)</strong>: In any message list, opens an accessible chooser for Inbox, Sent, Drafts, All Mail, Spam, Trash, and your custom labels. Press Escape to cancel and return to your row.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"reading\">Reading Email</h2>" +
	"<p>The Improved Native Message Reader is the primary default. It restricts JAWS Virtual PC Cursor strictly to the open message body so Gmail sidebars and toolbars never interrupt your reading.</p><ul>" +
	"<li><strong>Enter (Open Message)</strong>: Opens the focused conversation and places the reading cursor at body line 1. In the Drafts folder, Enter resumes editing the draft in Compose instead.</li>" +
	"<li><strong>Up/Down Arrow, Say All (JAWS Key+Down), and Quick Navigation</strong>: All standard JAWS reading commands work natively inside the open message, including Headings (H, 1-6), Links (K, JAWS Key+F7), Tables (T, Ctrl+Alt+Arrows), Paragraphs (P), Lists (L), and Braille.</li>" +
	"<li><strong>Alt+1 through Alt+5 (Cached Message Headers)</strong>: Instantly announces From, Date, To, CC, or Subject without moving your reading position. Press any header shortcut twice quickly to copy it to the clipboard.</li>" +
	"<li><strong>Ctrl+P (Print Conversation)</strong>: Triggers Gmail's native print view for the open conversation.</li>" +
	"<li><strong>Escape (Close Message)</strong>: Closes the open message and restores focus to your exact originating row in Inbox, a folder, or Search Results.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"threads\">Conversations and Threads</h2>" +
	"<p>Gmail groups an original email and all of its replies into a single conversation. When a thread has multiple messages, the Thread Chooser lets you inspect and open any specific message without expanding every reply manually.</p><ul>" +
	"<li><strong>Right Arrow (Open Thread Chooser from List)</strong>: On a multi-message conversation row, opens a dialog listing each message with its sender and date. On a single-message conversation, announces that there is only one message.</li>" +
	"<li><strong>Alt+Shift+T (Thread Chooser from Open Conversation)</strong>: Lists every message in the active conversation. When opened from Search Results, each item also includes a short body preview snippet so you can spot an older matching message quickly. Press Enter to open a message, or Escape to return.</li>" +
	"<li><strong>Alt+Up Arrow / Alt+Down Arrow (Previous or Next Message in Thread)</strong>: Steps directly to the earlier or later message within the open conversation.</li>" +
	"<li><strong>Ctrl+Comma / Ctrl+Period (Previous or Next Conversation)</strong>: Moves to the adjacent conversation while staying in the reader.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"compose\">Writing and Sending Messages</h2><ul>" +
	"<li><strong>Ctrl+N (New Message)</strong>: Opens Compose and focuses the To recipients field in Forms Mode for immediate typing.</li>" +
	"<li><strong>Ctrl+R (Reply)</strong>: Replies to the focused message. Works inside the Message Reader and directly from the message list. On multi-message search results, Reply is paused until you select the intended message via Alt+Shift+T.</li>" +
	"<li><strong>Ctrl+Shift+R (Reply All)</strong>: Replies to all recipients of the verified message.</li>" +
	"<li><strong>Ctrl+F (Forward)</strong>: Forwards the verified message and places focus in the To field.</li>" +
	"<li><strong>Tab / Shift+Tab (Navigate Compose Fields)</strong>: Moves forward and backward through To, Subject, Message Body, and Send while keeping recipient autocomplete and address chips working naturally.</li>" +
	"<li><strong>Alt+1 through Alt+5 (Direct Draft Field Jumps)</strong>: Jumps directly to To (Alt+1, automatically speaking existing recipient chips), CC (Alt+2), BCC (Alt+3), Subject (Alt+4 in standalone Compose), or Message Body (Alt+5).</li>" +
	"<li><strong>Ctrl+Enter (Confirm and Send)</strong>: Prompts for confirmation (unless disabled with Alt+Shift+C) and waits for positive Gmail delivery evidence before announcing Message sent. Never announces success if Gmail rejects a send or shows an error dialog.</li>" +
	"<li><strong>Alt+Shift+C (Toggle Send Confirmation)</strong>: Turns the pre-send confirmation prompt on or off persistently.</li>" +
	"<li><strong>Escape (Close Draft Safely)</strong>: Opens a Keep editing / Save draft / Discard draft prompt so unsaved writing is never silently lost.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"search\">Searching Gmail</h2>" +
	"<p>Gmail defaults to <strong>Most relevant</strong> sorting, which ranks conversations by relevance rather than date and can place older messages ahead of newer ones. Switching to <strong>Most recent</strong> orders matching conversations newest first.</p><ul>" +
	"<li><strong>Ctrl+E (Quick Search)</strong>: Focuses Gmail's Search mail box and selects any existing query so you can type a new search and press Enter immediately, or press Right Arrow to edit the previous query. Press Escape to cancel and return to your originating row.</li>" +
	"<li><strong>Alt+Shift+E (Search Sort Options)</strong>: On Search Results, opens Gmail's native Sort menu so you can select <strong>Most recent</strong> or <strong>Most relevant</strong> with the arrow keys and Enter. Gmail remembers Most recent across Inbox navigation and subsequent searches in that account.</li>" +
	"<li><strong>Alt+Shift+O (Advanced Search Options)</strong>: Opens Gmail's native Advanced Search form on the From field. Tab through To, Subject, Has the words, Doesn't have, Size, Date within, Search scope, and Has attachment. Press Escape to close.</li>" +
	"<li><strong>Native Search Operators</strong>: Type Gmail syntax directly in Ctrl+E, such as <code>\"exact phrase\"</code>, <code>-excluded</code>, <code>from:name</code>, <code>after:2026/12/01</code>, <code>has:attachment</code>, <code>filename:pdf</code>, <code>in:inbox</code>, or <code>is:unread</code>.</li>" +
	"<li><strong>Escape from Search Results</strong>: Returns to your originating folder and exact starting row when available.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"organize\">Organizing Email</h2>" +
	"<p>Management commands apply to all selected conversations, or to the single focused or open conversation when none are selected.</p><ul>" +
	"<li><strong>Delete or Ctrl+D (Delete)</strong>: Moves messages to Trash. In Trash, Spam, or Drafts, asks for confirmation before permanent deletion or discarding drafts.</li>" +
	"<li><strong>Ctrl+Shift+A (Archive)</strong>: Removes messages from Inbox while keeping them in All Mail.</li>" +
	"<li><strong>Ctrl+Q / Ctrl+U (Mark Read / Mark Unread)</strong>: Marks verified conversations as read or unread.</li>" +
	"<li><strong>Ctrl+Shift+S (Star / Unstar)</strong>: Toggles the star on the focused conversation.</li>" +
	"<li><strong>Ctrl+Shift+J (Report Spam)</strong>: Reports the focused or selected conversation as spam.</li>" +
	"<li><strong>Ctrl+Shift+V (Move To)</strong>: Opens Gmail's Move To menu. Press Escape to cancel and restore your row.</li>" +
	"<li><strong>Ctrl+Shift+L (Labels)</strong>: Opens Gmail's Labels menu. Press Escape to cancel and restore your row.</li>" +
	"<li><strong>Alt+Shift+U (Undo)</strong>: Activates Gmail's Undo control when an Undo alert is visible.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"attachments\">Attachments</h2><ul>" +
	"<li><strong>Alt+Shift+H (List and Preview Attachments)</strong>: In an open conversation, lists all attachments across the thread so you can inspect filenames and open Gmail's preview or download controls.</li>" +
	"<li><strong>Alt+Shift+A (Attach Files in Compose)</strong>: Opens the native file picker to attach a file to your draft. Press Alt+Shift+A twice quickly to hear the list of currently attached files.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"settings\">Settings, Reader Mode, and Help</h2><ul>" +
	"<li><strong>Alt+Shift+R (Toggle Message Reader Mode)</strong>: Switches between the default Improved Native Message Reader (faster, live HTML) and the optional JAWS Results Viewer email reader (if installed).</li>" +
	"<li><strong>Alt+Shift+L (Suspend or Resume Scripts)</strong>: Temporarily pauses all Google Workspace for JAWS enhancements to restore standard Gmail behavior. Press Alt+Shift+L again to re-enable.</li>" +
	"<li><strong>Alt+Shift+F1 (Interactive Help Center)</strong>: Opens the 12-chapter Help Center directly from anywhere in Gmail.</li>" +
	"<li><strong>JAWS Key+F1 (Context-Sensitive Help)</strong>: Opens focused help for your exact current location in Gmail.</li>" +
	"<li><strong>JAWS Key+H (Keyboard Command Reference)</strong>: Opens this complete Gmail keyboard reference.</li>" +
	"<li><strong>Ctrl+Alt+Shift+G (Workspace Launcher)</strong>: Opens the optional Google Workspace Launcher (Mail, Calendar, Drive, Contacts, Tasks).</li>" +
	"<li><strong>Ctrl+Alt+N (New Browser Window)</strong>: Opens a new browser window while keeping Ctrl+N reserved for Compose.</li>" +
	"<li><strong>Ctrl+Shift+F12 (Live Diagnostic Status)</strong>: Speaks the loaded script version, focus subtype, and cursor mode for troubleshooting.</li>" +
	"</ul>"

h = h +
	"<h2 id=\"troubleshoot\">Troubleshooting and Additional Help</h2><ul>" +
	"<li>If Enter does not open messages, confirm <strong>Keyboard shortcuts</strong> are turned <strong>On</strong> in Gmail Settings -> General.</li>" +
	"<li>If you hear stock Gmail or Chrome announcements, restart JAWS and confirm Chrome and Gmail customizations are enabled in JAWS Manage Application Settings.</li>" +
	"<li>For the full offline manual with 24 step-by-step tutorials and 22 FAQs, open <code>docs\\USER_GUIDE.html</code> from your Start Menu or portable folder.</li>" +
	"<li><strong>Close this help:</strong> Press <strong>Escape</strong> to return to Gmail.</li>" +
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
var string localVer = "2.0.2"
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
var string remoteVer = GfjParseReleaseTag(http.ResponseText)
if !remoteVer
	Say("Could not read the latest release version from GitHub.", ot_screen_message)
	return
endIf
if GfjIsVersionNewer(remoteVer, localVer)
	var string opts =
		"Install update automatically" + LIST_ITEM_SEPARATOR +
		"Download and open Setup wizard" + LIST_ITEM_SEPARATOR +
		"Open GitHub Releases page in browser" + LIST_ITEM_SEPARATOR +
		"Not now"
	var int pick = DlgSelectItemInList(opts,
		"Google Workspace for JAWS " + remoteVer + " is available (installed: " + localVer + ")", false, 1)
	if pick == 1
		GfjDownloadAndInstallUpdate(remoteVer, true)
	elif pick == 2
		GfjDownloadAndInstallUpdate(remoteVer, false)
	elif pick == 3
		GfjOpenUrlOrFile("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	endIf
else
	Say("Google Workspace for JAWS " + localVer + " is up to date.", ot_screen_message)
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
	frLabel
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS 2.0.2 - Launcher", false, 1)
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
	"14. Open Full User Guide in Browser"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS 2.0.2 - Help Center", false, 1)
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
endIf
if choice == 6
	GfjShowHtmlHelp("Gmail Keyboard Command Reference - Google Workspace for JAWS 2.0.2", GfjBuildHotKeyHelpHtml())
	return
endIf
var string title = "Google Workspace for JAWS 2.0.2 - Help Center"
var string body = ""
if choice == 1
	title = "Welcome - Google Workspace for JAWS 2.0.2"
	body =
		"<h1>Welcome to Google Workspace for JAWS 2.0.2</h1>" +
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
	title = "Getting Started - Google Workspace for JAWS 2.0.2"
	body =
		"<h1>Getting Started with Google Workspace for JAWS</h1>" +
		"<h2>Step 1: Verify Your Scripts Are Active</h2>" +
		"<p>Open Gmail in Chrome or Edge and press <strong>JAWS Key+Q</strong> (or <strong>Ctrl+Shift+F12</strong>). JAWS should announce <strong>Gmail standalone 2.0.2</strong>. In Google Calendar, JAWS should announce <strong>Google Calendar standalone 2.0.2</strong>.</p>" +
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
	title = "Gmail User Guide - Google Workspace for JAWS 2.0.2"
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
	title = "Google Calendar User Guide - Google Workspace for JAWS 2.0.2"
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
	title = "Workspace Launcher - Google Workspace for JAWS 2.0.2"
	body =
		"<h1>Google Workspace Launcher (Optional)</h1>" +
		"<h2>What the Launcher Provides</h2>" +
		"<p>The optional Workspace Launcher gives you a fast desktop hotkey (<strong>Ctrl+Alt+Shift+G</strong>) from any Windows application to jump directly to Gmail (<strong>M</strong>), Google Calendar (<strong>C</strong>), Google Drive (<strong>D</strong>), Contacts (<strong>O</strong>), or Tasks (<strong>T</strong>). If Gmail or Calendar is already open in Chrome, the Launcher switches focus directly to your existing tab instead of opening duplicate tabs.</p>" +
		"<h2>Strictly Optional</h2>" +
		"<p>Ordinary production use of Gmail for JAWS and Google Calendar for JAWS does not require the Launcher. On restricted workplace computers, you can install only the JAWS scripts and open Gmail and Calendar normally in Chrome or Edge.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 7
	title = "Step-by-Step Tutorials - Google Workspace for JAWS 2.0.2"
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
	title = "Configuration and Preferences - Google Workspace for JAWS 2.0.2"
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
	title = "Troubleshooting and FAQs - Google Workspace for JAWS 2.0.2"
	body =
		"<h1>Troubleshooting and Frequently Asked Questions</h1>" +
		"<h2>How do I know the scripts are running?</h2>" +
		"<p>Press <strong>JAWS Key+Q</strong> or <strong>Ctrl+Shift+F12</strong>. JAWS should announce <em>Gmail standalone 2.0.2</em> or <em>Google Calendar standalone 2.0.2</em>.</p>" +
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
	title = "Installation, Updating, and Removal - Google Workspace for JAWS 2.0.2"
	body =
		"<h1>Installation, Updating, and Removal</h1>" +
		"<h2>Setup Installer (Personal Computers)</h2>" +
		"<p>Run <code>GoogleWorkspaceForJAWS-2.0.2-Setup.exe</code>. No administrator privileges are required. Existing JAWS scripts are backed up automatically and restored cleanly if you uninstall.</p>" +
		"<h2>Portable Extraction (Restricted Workplace Computers)</h2>" +
		"<p>Extract <code>GoogleWorkspaceForJAWS-2.0.2-Portable.zip</code> and copy the prebuilt files from <code>Prebuilt\\JAWS-2027</code> or <code>Prebuilt\\JAWS-2026</code> into <code>%APPDATA%\\Freedom Scientific\\JAWS\\&lt;ver&gt;\\Settings\\enu\\</code>, then restart JAWS. See <code>PORTABLE_INSTALL.txt</code> for exact steps.</p>" +
		"<h2>Uninstallation and Rollback</h2>" +
		"<p>Use Windows Installed Apps (Setup installer) or <code>Uninstall-Portable.cmd</code> (Portable ZIP) to restore your original JAWS scripts cleanly, then restart JAWS.</p>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this chapter.</p>"
elif choice == 11
	title = "Compatibility and Known Limitations - Google Workspace for JAWS 2.0.2"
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
	title = "About - Google Workspace for JAWS 2.0.2"
	body =
		"<h1>About Google Workspace for JAWS 2.0.2</h1>" +
		"<h2>Version and Privacy</h2><ul>" +
		"<li><strong>Version:</strong> 2.0.2 (Gmail for JAWS, Google Calendar for JAWS, Integrated Semantic HTML Help Center, Optional Results Viewer Fallback, Optional Workspace Launcher).</li>" +
		"<li><strong>Privacy:</strong> Zero readable email content, subjects, or search queries are ever written to <code>GmailForJAWS.ini</code>.</li>" +
		"<li><strong>Offline Manual:</strong> Open <code>docs\\USER_GUIDE.html</code> or <code>docs\\QUICK_START.txt</code> from your installation or portable folder.</li>" +
		"<li><strong>Independence:</strong> Independently developed assistive technology scripts; not affiliated with Google, Microsoft, or Freedom Scientific.</li>" +
		"</ul>" +
		"<h2>Closing Help</h2><p>Press <strong>Escape</strong> to close this window and return to Gmail.</p>"
endIf
GfjShowHtmlHelp(title, body)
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
GfjShowHtmlHelp("Gmail Keyboard Command Reference - Google Workspace for JAWS 2.0.2", GfjBuildHotKeyHelpHtml())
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
GfjShowHtmlHelp("Context Help: " + ctxName + " - Google Workspace for JAWS 2.0.2", doc)
return true
EndFunction

Script ScreenSensitiveHelp ()
if GfjHandleScreenSensitiveHelp() return endIf
PerformScript ScreenSensitiveHelp()
EndScript
