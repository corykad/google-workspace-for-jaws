; Google Workspace for JAWS - Native Script-Only Results Viewer Reader & Secure XML-to-HTML Serializer
; Uses only native JAWS MSXML (GetFSXMLDomDocUnrestricted) and Results Viewer APIs.
; Zero PowerShell, zero clipboard CF_HTML, zero companion executables, zero browser extensions.

const
	gfjRvMaxDepth = 32,
	gfjRvMaxNodes = 3500,
	gfjRvIniFile = "GmailForJAWS.ini",
	gfjRvInertPixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
	gfjRvCspMeta = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data:; style-src 'none'; script-src 'none';\">"

globals
	int gbGfjRvOptInEnabled,
	int gbGfjRvActiveSession,
	int gbGfjRvComposePending,
	string gsGfjRvComposeOriginKey,
	int giGfjRvPendingRestoreGen,
	int giGfjRvRestoreAttempts,
	handle ghGfjRvRestoreDoc,
	handle ghGfjRvRestoreBrowser,
	string gsGfjRvRestoreAccount,
	string gsGfjRvRestorePath,
	int giGfjRvRestoreMsgID,
	string gsGfjRvRestoreMsgKey,
	int giGfjRvSerNodes,
	int gbGfjRvSerIneligible,
	string gsGfjRvSerReason

string function GfjRvEscapeHtml(string text)
if StringIsBlank(text) return cscNull endIf
var string s = text
if StringContains(s, "&") let s = StringReplaceSubstrings(s, "&", "&amp;") endIf
if StringContains(s, "<") let s = StringReplaceSubstrings(s, "<", "&lt;") endIf
if StringContains(s, ">") let s = StringReplaceSubstrings(s, ">", "&gt;") endIf
if StringContains(s, "\"") let s = StringReplaceSubstrings(s, "\"", "&quot;") endIf
if StringContains(s, "'") let s = StringReplaceSubstrings(s, "'", "&#39;") endIf
return s
EndFunction

string function GfjRvSafeHref(string rawUrl)
var string u = StringTrimLeadingAndTrailingBlanks(rawUrl)
if StringIsBlank(u) return cscNull endIf
var string lower = StringLower(u)
if StringStartsWith(lower, "http://") ||
	StringStartsWith(lower, "https://") ||
	StringStartsWith(lower, "mailto:")
	return GfjRvEscapeHtml(u)
endIf
return cscNull
EndFunction

string function GfjRvSafeSpanAttr(object ByRef node, string attrName)
var string raw = StringTrimLeadingAndTrailingBlanks(GetGMailNodeAttribute(node, attrName))
if StringIsBlank(raw) return cscNull endIf
var int n = StringToInt(raw)
if n > 1 && n <= 100 && IntToString(n) == raw
	return " " + attrName + "=\"" + IntToString(n) + "\""
endIf
return cscNull
EndFunction

string function GfjRvExtractAccountFromTitle(string title)
if StringIsBlank(title) return cscNull endIf
; Gmail window titles follow "<Subject> - <account@domain> - Gmail - <Browser>".
var int segCount = StringSegmentCount(title, " - ")
var int i
for i = 1 to segCount
	var string seg = StringTrimLeadingAndTrailingBlanks(StringSegment(title, " - ", i))
	if StringContains(seg, "@") && !StringContains(seg, " ")
		return StringLower(seg)
	endIf
endFor
return cscNull
EndFunction

int function GfjRvIsTrimmedContentNode(object ByRef node)
if !node return false endIf
var string cls = " " + StringLower(GetGMailNodeAttribute(node, "class")) + " "
if StringContains(cls, " ajr ") || StringContains(cls, " ajt ")
	return true
endIf
var string label = StringLower(
	GetGMailNodeAttribute(node, "aria-label") + " " +
	GetGMailNodeAttribute(node, "fsPrompt") + " " +
	GetGMailNodeAttribute(node, "data-tooltip"))
if StringContains(label, "show trimmed content") || StringContains(label, "hide expanded content")
	return true
endIf
return false
EndFunction

int function GfjRvIsSkippedTag(string nodeName, string fsTag)
var string n = StringLower(nodeName)
var string t = StringLower(fsTag)
return n == "script" || n == "style" || n == "iframe" || n == "object" || n == "embed" ||
	t == "script" || t == "style" || t == "iframe" || t == "object" || t == "embed"
EndFunction

string function GfjRvHeadingTag(object ByRef node, string fsTag)
var string lvl = GetGMailNodeAttribute(node, "aria-level")
if lvl == "1" || lvl == "2" || lvl == "3" || lvl == "4" || lvl == "5" || lvl == "6"
	return "h" + lvl
endIf
var string t = StringLower(fsTag)
if t == "h1" || t == "h2" || t == "h3" || t == "h4" || t == "h5" || t == "h6"
	return t
endIf
return "h2"
EndFunction

; Extract a short normalized body snippet from a message shell to disambiguate
; messages from the same sender with identical displayed timestamps.
string function GfjRvBodySnippet(object ByRef shell)
if !shell return cscNull endIf
var object body = shell.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' a3s ')])[1]")
if !body return cscNull endIf
var object stList = body.selectNodes(".//Static[@fsText!='']")
if !stList return cscNull endIf
var string nbsp = MakeCharacterFromValue(160)
var string nnbsp = MakeCharacterFromValue(8239)
var object st
ForEach st in stList
	var string txt = GetGMailNodeAttribute(st, "fsText")
	let txt = StringReplaceSubstrings(txt, nbsp, " ")
	let txt = StringReplaceSubstrings(txt, nnbsp, " ")
	let txt = StringTrimLeadingAndTrailingBlanks(txt)
	if !StringIsBlank(txt)
		if StringLength(txt) > 48
			let txt = StringLeft(txt, 48)
		endIf
		return txt
	endIf
EndForEach
return cscNull
EndFunction

; Pure native JSL dual rolling hash so persisted [NativeOrigin] fingerprints
; remain completely opaque (no readable sender, date, or email body prose on disk)
; while preserving exact equality and ambiguity rejection.
string function GfjRvOpaqueHash(string raw)
var int len = StringLength(raw)
var int h1 = 5381
var int h2 = 216613
var int i
var int ch
for i = 1 to len
	let ch = GetCharacterValue(SubString(raw, i, 1))
	if ch < 0 let ch = 0 - ch endIf
	let h1 = ((h1 * 31) + ch) % 10000007
	let h2 = ((h2 * 131) + ch + i) % 10000019
endFor
return IntToString(h1) + ":" + IntToString(h2) + ":" + IntToString(len)
EndFunction

; Stable per-message identity: prefers Gmail's immutable data-message-id/data-legacy-message-id;
; falls back to an opaque dual-hash of Sender + exact Date header + body snippet when Chrome omits
; data-* attributes so identity survives accessibility tree rebuilds without persisting email prose.
string function GfjRvMessageFingerprint(object ByRef doc, object ByRef shell)
if !shell return cscNull endIf
var string key = GfjMessageKey(shell)
if !StringIsBlank(key) && !StringStartsWith(key, "fsID:")
	return key
endIf
var string hdrFrom = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 1))
var string hdrDate = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 2))
var string snip = GfjRvBodySnippet(shell)
if !StringIsBlank(hdrFrom) && !StringIsBlank(hdrDate)
	var string fp = "hdr:" + hdrFrom + "|" + hdrDate + "|" + snip
	let fp = StringReplaceSubstrings(fp, MakeCharacterFromValue(160), " ")
	let fp = StringReplaceSubstrings(fp, MakeCharacterFromValue(8239), " ")
	return "h:" + GfjRvOpaqueHash(fp)
endIf
return key
EndFunction

; Resolve a message shell authoritatively and unambiguously:
; 1. Scan thread shells for fingerprint matches; reject if 0 or >1 shells match (ambiguous).
; 2. If a cached IA2 ID was supplied and resolves to a shell, require it to agree with the unique match.
; 3. Never rely on a volatile fsID-only fallback across accessibility tree rebuilds.
object function GfjRvResolveVerifiedShell(object ByRef doc, int expMsgID, string expMsgKey)
if !doc || StringIsBlank(expMsgKey) return Null() endIf
if StringStartsWith(expMsgKey, "fsID:")
	; Do not treat a volatile fsID-only key as stable identity across accessibility tree rebuilds.
	CallFunctionByName("GfjRvTrace", "resolve-rejected-volatile-fsid")
	return Null()
endIf
var object thread = GfjThreadList(doc)
if !thread return Null() endIf
var object shells = thread.selectNodes(gfjShells)
if !shells return Null() endIf
var object uniqueMatch = Null()
var int matchCount = 0
var object cand
ForEach cand in shells
	if GfjRvMessageFingerprint(doc, cand) == expMsgKey
		let matchCount = matchCount + 1
		let uniqueMatch = cand
	endIf
EndForEach
if matchCount != 1
	; 0 matches (missing) or >=2 matches (ambiguous): fail safely.
	if matchCount > 1
		CallFunctionByName("GfjRvTrace", "resolve-rejected-ambiguous-" + IntToString(matchCount))
	endIf
	return Null()
endIf
return uniqueMatch
EndFunction

; Iterative (non-recursive) MSXML-to-HTML serializer.
; JAWS Script Language does not support recursive function calls, so we walk
; firstChild -> nextSibling -> parentNode with an explicit delimiter-separated closing-tag stack.
string function GfjRvSerializeBodyIterative(object ByRef rootNode)
if !rootNode return cscNull endIf
var object cur = rootNode
var int depth = 0
var string out = cscNull
var stringArray closeTags = new stringArray[gfjRvMaxDepth + 4]
var int stackLen = 0
var int goingDown = true
while cur
	if goingDown
		let giGfjRvSerNodes = giGfjRvSerNodes + 1
		if giGfjRvSerNodes > gfjRvMaxNodes
			let gbGfjRvSerIneligible = true
			let gsGfjRvSerReason = "max-nodes"
			return cscNull
		endIf
		if depth > gfjRvMaxDepth
			let gbGfjRvSerIneligible = true
			let gsGfjRvSerReason = "max-depth"
			return cscNull
		endIf
		var string nodeName = cur.nodeName
		var string lowerName = StringLower(nodeName)
		if lowerName != "static" && lowerName != "#text" && GfjRvIsTrimmedContentNode(cur)
			let gbGfjRvSerIneligible = true
			let gsGfjRvSerReason = "trimmed-content"
			return cscNull
		endIf
		var string fsTag = GetGMailNodeAttribute(cur, "fsTag")
		var string lowerTag = StringLower(fsTag)
		var string role = StringLower(GetGMailNodeAttribute(cur, "role"))
		var int handledLeaf = false
		var string openTag = cscNull
		var string closeTag = cscNull

		if lowerName == "#text" || lowerName == "listmarker" || GfjRvIsSkippedTag(nodeName, fsTag)
			let handledLeaf = true
		elif lowerName == "static"
			var string ft = GetGMailNodeAttribute(cur, "fsText")
			if !StringIsBlank(ft)
				let out = out + GfjRvEscapeHtml(ft)
			else
				var string fp = GetGMailNodeAttribute(cur, "fsPrompt")
				if fp == "\n" || fp == "\r\n"
					let out = out + "<br/>"
				endIf
			endIf
			let handledLeaf = true
		elif lowerName == "linebreak" || lowerTag == "br"
			let out = out + "<br/>"
			let handledLeaf = true
		elif lowerName == "graphic" || lowerTag == "img"
			var string alt = GetGMailNodeAttribute(cur, "alt")
			if StringIsBlank(alt) alt = GetGMailNodeAttribute(cur, "fsPrompt") endIf
			if StringIsBlank(alt) alt = GetGMailNodeAttribute(cur, "name") endIf
			if !StringIsBlank(alt)
				let out = out + "<img alt=\"" + GfjRvEscapeHtml(alt) + "\" src=\"" + gfjRvInertPixel + "\"/>"
			endIf
			let handledLeaf = true
		elif lowerName == "link" || lowerTag == "a"
			var string safeHref = GfjRvSafeHref(GetGMailNodeAttribute(cur, "href"))
			if safeHref
				if !StringIsBlank(out) && StringRight(out, 1) != " " && StringRight(out, 1) != ">"
					let out = out + " "
				endIf
				let openTag = "<a href=\"" + safeHref + "\">"
				let closeTag = "</a>"
			endIf
		elif lowerName == "heading" || role == "heading" ||
			lowerTag == "h1" || lowerTag == "h2" || lowerTag == "h3" ||
			lowerTag == "h4" || lowerTag == "h5" || lowerTag == "h6"
			var string hTag = GfjRvHeadingTag(cur, fsTag)
			let openTag = "<" + hTag + ">"
			let closeTag = "</" + hTag + ">"
		elif lowerName == "paragraph" || lowerTag == "p"
			let openTag = "<p>"
			let closeTag = "</p>"
		elif lowerName == "list" || lowerTag == "ul" || lowerTag == "ol"
			if lowerTag == "ol"
				let openTag = "<ol>"
				let closeTag = "</ol>"
			else
				let openTag = "<ul>"
				let closeTag = "</ul>"
			endIf
		elif lowerName == "listitem" || lowerTag == "li"
			let openTag = "<li>"
			let closeTag = "</li>"
		elif lowerName == "table" || lowerTag == "table"
			let openTag = "<table>"
			let closeTag = "</table>"
		elif lowerName == "caption" || lowerTag == "caption"
			let openTag = "<caption>"
			let closeTag = "</caption>"
		elif lowerName == "tablerow" || lowerTag == "tr"
			let openTag = "<tr>"
			let closeTag = "</tr>"
		elif lowerName == "tableheader" || lowerTag == "th" || role == "columnheader" || role == "rowheader"
			var string thAttrs = GfjRvSafeSpanAttr(cur, "rowspan") + GfjRvSafeSpanAttr(cur, "colspan")
			if role == "columnheader"
				let thAttrs = thAttrs + " scope=\"col\""
			elif role == "rowheader"
				let thAttrs = thAttrs + " scope=\"row\""
			endIf
			let openTag = "<th" + thAttrs + ">"
			let closeTag = "</th>"
		elif lowerName == "tablecell" || lowerTag == "td" || role == "cell" || role == "gridcell"
			var string tdAttrs = GfjRvSafeSpanAttr(cur, "rowspan") + GfjRvSafeSpanAttr(cur, "colspan")
			let openTag = "<td" + tdAttrs + ">"
			let closeTag = "</td>"
		elif lowerName == "blockquote" || lowerTag == "blockquote"
			let openTag = "<blockquote>"
			let closeTag = "</blockquote>"
		elif lowerName == "pre" || lowerTag == "pre"
			let openTag = "<pre>"
			let closeTag = "</pre>"
		elif lowerName == "div" || lowerTag == "div"
			let openTag = "<div>"
			let closeTag = "</div>"
		endIf

		if !handledLeaf
			var object fc = cur.firstChild
			if fc
				if openTag let out = out + openTag endIf
				let stackLen = stackLen + 1
				let closeTags[stackLen] = closeTag
				let cur = fc
				let depth = depth + 1
			else
				; Leaf container with no child nodes: preserve accessible text so content is not silently dropped.
				var string leafText = GetGMailNodeAttribute(cur, "fsText")
				if StringIsBlank(leafText) && (lowerName == "link" || lowerTag == "a")
					let leafText = GfjNodeName(cur)
				endIf
				if !StringIsBlank(leafText)
					let out = out + openTag + GfjRvEscapeHtml(leafText) + closeTag
				endIf
				let goingDown = false
			endIf
		else
			let goingDown = false
		endIf
	else
		; Exiting current node: advance to nextSibling, or pop parent closing tag.
		if depth == 0
			let cur = Null()
		else
			var object ns = cur.nextSibling
			if ns
				let cur = ns
				let goingDown = true
			else
				let cur = cur.parentNode
				let depth = depth - 1
				if stackLen > 0
					var string topClose = closeTags[stackLen]
					if topClose let out = out + topClose endIf
					let stackLen = stackLen - 1
				endIf
			endIf
		endIf
	endIf
endWhile
return out
EndFunction

string function GfjRvBuildDocumentHtml(object ByRef bodyNode, string sessionMarker)
if !bodyNode || StringIsBlank(sessionMarker) return cscNull endIf
let giGfjRvSerNodes = 0
let gbGfjRvSerIneligible = false
let gsGfjRvSerReason = cscNull
var string bodyHtml = GfjRvSerializeBodyIterative(bodyNode)
if gbGfjRvSerIneligible || StringIsBlank(bodyHtml)
	return cscNull
endIf
return "<!DOCTYPE html><html><head><meta charset=\"utf-8\">" + gfjRvCspMeta +
	"</head><body><div id=\"" + sessionMarker + "\">" + bodyHtml + "</div></body></html>"
EndFunction

int function GfjRvOpenMessageShell(object ByRef doc, object ByRef shell, int msgID)
if !GfjInGmail() || UserBufferIsActiveResultsViewer() || UserBufferIsActive()
	return false
endIf
if !msgID || !doc || !shell return false endIf
var object body = shell.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' a3s ')])[1]")
if !body return false endIf
var handle originDoc = GetFocus()
var handle originBrowser = GetAppMainWindow(originDoc)
var string originTitle = GetWindowName(originBrowser)
var string originAccount = GfjRvExtractAccountFromTitle(originTitle)
var string originPath = GetDocumentPath()
; Capture verified headers once and reuse From/Date for stable fingerprinting.
var string hdrFrom = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 1))
var string hdrDate = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 2))
var string hdrTo = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 3))
var string hdrCc = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 4))
var string hdrSubject = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 5))
var string originMsgKey = GfjMessageKey(shell)
if StringIsBlank(originMsgKey) || StringStartsWith(originMsgKey, "fsID:")
	var string snip = GfjRvBodySnippet(shell)
	if !StringIsBlank(hdrFrom) && !StringIsBlank(hdrDate)
		let originMsgKey = "hdr:" + hdrFrom + "|" + hdrDate + "|" + snip
	endIf
endIf
var string marker = CallFunctionByName("GfjRvBeginSession",
	originDoc, originBrowser, originTitle, originAccount, originPath, msgID, originMsgKey)
if StringIsBlank(marker)
	let gsGfjRvSerReason = "blank-marker"
	return false
endIf
var string html = GfjRvBuildDocumentHtml(body, marker)
if StringIsBlank(html)
	if StringIsBlank(gsGfjRvSerReason) let gsGfjRvSerReason = "empty-html-nodes=" + IntToString(giGfjRvSerNodes) endIf
	CallFunctionByName("GfjRvInvalidateSession")
	return false
endIf
CallFunctionByName("GfjRvSetSessionHeaders", hdrFrom, hdrDate, hdrTo, hdrCc, hdrSubject)
var string viewerTitle = "Gmail Reader"
if !StringIsBlank(hdrSubject)
	let viewerTitle = hdrSubject + " - Gmail Reader"
endIf
CallFunctionByName("GfjRvCacheReaderDocument", viewerTitle, html)
let gbGfjRvActiveSession = true
UserBufferClearResultsViewer()
UpdateResultsViewerTitle(viewerTitle)
UserBufferAddTextResultsViewer(html)
UserBufferActivate()
return true
EndFunction

int function GfjRvOpenFocusedMessage()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() || UserBufferIsActive()
	return false
endIf
var int msgID = GetFocusedGMailThreadMessageID()
if !msgID return false endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object shell = GfjMessageByIA2ID(doc, msgID)
return GfjRvOpenMessageShell(doc, shell, msgID)
EndFunction

int function GfjRvTryConsumeOnAutoStart()
if !GfjInGmail() return false endIf
let gbGfjRvActiveSession = false
if !CallFunctionByName("GfjRvHasPendingIntent")
	return false
endIf
var handle curDoc = GetFocus()
var handle curBrowser = GetAppMainWindow(curDoc)
var string curTitle = GetWindowName(curBrowser)
var string curAccount = GfjRvExtractAccountFromTitle(curTitle)
var string curPath = GetDocumentPath()
var int curMsgID = GetFocusedGMailThreadMessageID()
var object doc = GetFSXMLDomDocUnrestricted()
var object shell = Null()
if curMsgID
	let shell = GfjMessageByIA2ID(doc, curMsgID)
endIf
if !shell
	var int expMsgID = CallFunctionByName("GfjRvGetOriginMsgID")
	var string expMsgKey = CallFunctionByName("GfjRvGetOriginMsgKey")
	let shell = GfjRvResolveVerifiedShell(doc, expMsgID, expMsgKey)
	if shell
		let curMsgID = hexToDec(GetGMailNodeAttribute(shell, "fsID"))
	endIf
endIf
var string curMsgKey = GfjRvMessageFingerprint(doc, shell)
var string action = CallFunctionByName("GfjRvConsumeVerifiedIntent",
	curDoc, curBrowser, curTitle, curAccount, curPath, curMsgID, curMsgKey)
if StringIsBlank(action)
	return false
endIf
if action == "HeaderFrom"
	GfjSpeakHeaderField(1, "From")
	return true
elif action == "HeaderDate"
	GfjSpeakHeaderField(2, "Date")
	return true
elif action == "HeaderTo"
	GfjSpeakHeaderField(3, "To")
	return true
elif action == "HeaderCc"
	GfjSpeakHeaderField(4, "CC")
	return true
elif action == "HeaderSubject"
	GfjSpeakHeaderField(5, "Subject")
	return true
elif action == "Reply"
	let gbGfjRvComposePending = true
	let gsGfjRvComposeOriginKey = curMsgKey
	IniWriteInteger("ReaderRv", "ReopenPending", 1, gfjRvIniFile)
	CallFunctionByName("GfjRvSetReopenAfterCompose", 1)
	GfjComposeShortcut("r", "Control+R", true)
	return true
elif action == "ReplyAll"
	let gbGfjRvComposePending = true
	let gsGfjRvComposeOriginKey = curMsgKey
	IniWriteInteger("ReaderRv", "ReopenPending", 1, gfjRvIniFile)
	CallFunctionByName("GfjRvSetReopenAfterCompose", 1)
	GfjComposeShortcut("a", "Control+Shift+R", true)
	return true
elif action == "Forward"
	let gbGfjRvComposePending = true
	let gsGfjRvComposeOriginKey = curMsgKey
	IniWriteInteger("ReaderRv", "ReopenPending", 1, gfjRvIniFile)
	CallFunctionByName("GfjRvSetReopenAfterCompose", 1)
	GfjComposeShortcut("f", "Control+Shift+F", true)
	return true
elif action == "Back"
	var object backThread = GfjThreadList(doc)
	if curMsgID || backThread
		if gbGfjReadFromChooser && backThread && (!gsGfjCurrentMessage || GfjMessageByKey(backThread.selectNodes(gfjShells), gsGfjCurrentMessage))
			GfjStartJob(gfjThread)
		else
			GfjGoBackToList(doc)
		endIf
	else
		PerformScript GfjBack()
	endIf
	return true
elif action == "Delete"
	PerformScript GfjDelete()
	return true
elif action == "Archive"
	PerformScript GfjArchive()
	return true
elif action == "MarkUnread"
	PerformScript GfjMarkUnread()
	return true
elif action == "ReportSpam"
	PerformScript GfjReportSpam()
	return true
elif action == "MoveTo"
	PerformScript GfjMoveTo()
	return true
elif action == "LabelsMenu"
	PerformScript GfjLabelsMenu()
	return true
elif action == "Attachments"
	PerformScript GfjAttachments()
	return true
elif action == "ThreadChooser"
	PerformScript GfjThreadChooser()
	return true
elif action == "PriorMessage"
	PerformScript GfjPriorThreadMessage()
	return true
elif action == "NextMessage"
	PerformScript GfjNextThreadMessage()
	return true
elif action == "NextConversation"
	PerformScript GfjNextConversation()
	return true
elif action == "PriorConversation"
	PerformScript GfjPriorConversation()
	return true
elif action == "Print"
	PerformScript GfjPrint()
	return true
endIf
return false
EndFunction

int function GfjRvIsPrimaryReader()
return IniReadInteger("ReaderRv", "UseResultsViewer", 0, gfjRvIniFile) != 0
EndFunction

Script GfjToggleReaderMode ()
if GfjLearnIsActive()
	GfjLearnHandleAction("reader_mode")
	return
endIf
if GfjRvIsPrimaryReader()
	IniWriteInteger("ReaderRv", "UseResultsViewer", 0, gfjRvIniFile)
	Say("Message reader mode: Native Gmail reader.", ot_screen_message)
else
	IniWriteInteger("ReaderRv", "UseResultsViewer", 1, gfjRvIniFile)
	Say("Message reader mode: JAWS Results Viewer.", ot_screen_message)
endIf
EndScript

Script GfjRvOpenReader ()
if !GfjRvOpenFocusedMessage()
	if gsGfjRvSerReason
		Say("Results Viewer reader unavailable (" + gsGfjRvSerReason + ").", ot_screen_message)
	else
		Say("No eligible open Gmail message for Results Viewer reader.", ot_screen_message)
	endIf
endIf
EndScript

Script GfjRvDiagRunSecuritySuite ()
var int passed = 0
; 1. Script-looking text & angle brackets escaped
var string esc1 = GfjRvEscapeHtml("<script>alert('x')</script>")
if esc1 == "&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;" let passed = passed + 1 endIf
; 2. Ampersand & double quotes & marker spoofing escaped
var string esc2 = GfjRvEscapeHtml("A & B <div id=\"gfj-session-1-1\">")
if esc2 == "A &amp; B &lt;div id=&quot;gfj-session-1-1&quot;&gt;" let passed = passed + 1 endIf
; 3. Unsafe URL schemes rejected
if StringIsBlank(GfjRvSafeHref("javascript:alert(1)")) &&
	StringIsBlank(GfjRvSafeHref("vbscript:msgbox(1)")) &&
	StringIsBlank(GfjRvSafeHref("data:text/html,<script>alert(1)</script>")) &&
	StringIsBlank(GfjRvSafeHref("file:///C:/Windows/win.ini"))
	let passed = passed + 1
endIf
; 4. Safe URL schemes allowed and ampersands/quotes escaped
var string safe1 = GfjRvSafeHref("https://example.com/a?x=1&y=2")
var string safe2 = GfjRvSafeHref("mailto:test@example.com")
if safe1 == "https://example.com/a?x=1&amp;y=2" && safe2 == "mailto:test@example.com"
	let passed = passed + 1
endIf
; 5. Volatile fsID-only key rejected by GfjRvResolveVerifiedShell
var object doc = GetFSXMLDomDocUnrestricted()
if !GfjRvResolveVerifiedShell(doc, 12345, "fsID:deadbeef")
	let passed = passed + 1
endIf
SayString("RvSecSuite: " + IntToString(passed) + "/5 passed.")
EndScript

void function GfjRvClearPendingRestore()
let giGfjRvPendingRestoreGen = 0
let giGfjRvRestoreAttempts = 0
let ghGfjRvRestoreDoc = Null()
let ghGfjRvRestoreBrowser = Null()
let gsGfjRvRestoreAccount = cscNull
let gsGfjRvRestorePath = cscNull
let giGfjRvRestoreMsgID = 0
let gsGfjRvRestoreMsgKey = cscNull
EndFunction

void function GfjRvReopenAfterDraftTimer()
var int expectedGen = giGfjRvPendingRestoreGen
var handle expDoc = ghGfjRvRestoreDoc
var handle expBrowser = ghGfjRvRestoreBrowser
var string expAccount = gsGfjRvRestoreAccount
var string expPath = gsGfjRvRestorePath
var int expMsgID = giGfjRvRestoreMsgID
var string expMsgKey = gsGfjRvRestoreMsgKey
if !expectedGen
	GfjRvClearPendingRestore()
	return
endIf
if !GfjInGmail() || GfjInEditor() || UserBufferIsActiveResultsViewer() || UserBufferIsActive()
	GfjRvClearPendingRestore()
	CallFunctionByName("GfjRvTrace", "restore-rejected-state")
	return
endIf
if CallFunctionByName("GfjRvGetRestoreGen") != expectedGen
	GfjRvClearPendingRestore()
	CallFunctionByName("GfjRvTrace", "restore-rejected-superseded")
	return
endIf
var handle curDoc = GetFocus()
var handle curBrowser = GetAppMainWindow(curDoc)
if !curDoc || curDoc != expDoc || !curBrowser || curBrowser != expBrowser
	GfjRvClearPendingRestore()
	CallFunctionByName("GfjRvTrace", "restore-rejected-window")
	return
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(curBrowser))
if StringIsBlank(expAccount) || curAccount != expAccount
	GfjRvClearPendingRestore()
	CallFunctionByName("GfjRvTrace", "restore-rejected-account")
	return
endIf
var string curPath = GetDocumentPath()
if StringIsBlank(expPath) || curPath != expPath
	GfjRvClearPendingRestore()
	CallFunctionByName("GfjRvTrace", "restore-rejected-path")
	return
endIf
var int curMsgID = GetFocusedGMailThreadMessageID()
var object doc = GetFSXMLDomDocUnrestricted()
var object focusedShell = Null()
if curMsgID
	let focusedShell = GfjMessageByIA2ID(doc, curMsgID)
endIf
var string focusedKey = GfjRvMessageFingerprint(doc, focusedShell)
if StringIsBlank(expMsgKey) || focusedKey != expMsgKey
	let giGfjRvRestoreAttempts = giGfjRvRestoreAttempts + 1
	if giGfjRvRestoreAttempts <= 6
		; Bounded settle wait (no focus forcing) while Gmail finishes post-send focus transition.
		ScheduleFunction("GfjRvReopenAfterDraftTimer", 2)
		return
	endIf
	GfjRvClearPendingRestore()
	CallFunctionByName("GfjRvTrace", "restore-rejected-msg-mismatch")
	return
endIf
GfjRvClearPendingRestore()
CallFunctionByName("GfjRvTrace", "restore-verified-reopen")
GfjRvOpenMessageShell(doc, focusedShell, curMsgID)
EndFunction

int function GfjRvTryRestoreAfterDraft(string status)
var int iniPending = IniReadInteger("ReaderRv", "ReopenPending", 0, gfjRvIniFile)
if !gbGfjRvComposePending && !iniPending
	return false
endIf
let gbGfjRvComposePending = false
if iniPending
	IniWriteInteger("ReaderRv", "ReopenPending", 0, gfjRvIniFile)
endIf
if !CallFunctionByName("GfjRvShouldReopenAfterCompose")
	return false
endIf
CallFunctionByName("GfjRvSetReopenAfterCompose", 0)
if !GfjInGmail() return false endIf
var handle curDoc = GetFocus()
var handle curBrowser = GetAppMainWindow(curDoc)
var handle expDoc = CallFunctionByName("GfjRvGetOriginDoc")
var handle expBrowser = CallFunctionByName("GfjRvGetOriginBrowser")
if !curDoc || curDoc != expDoc || !curBrowser || curBrowser != expBrowser
	CallFunctionByName("GfjRvTrace", "draft-restore-rejected-window")
	return false
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(curBrowser))
var string expAccount = CallFunctionByName("GfjRvGetOriginAccount")
if StringIsBlank(expAccount) || curAccount != expAccount
	CallFunctionByName("GfjRvTrace", "draft-restore-rejected-account")
	return false
endIf
var string curPath = GetDocumentPath()
var string expPath = CallFunctionByName("GfjRvGetOriginPath")
if StringIsBlank(expPath) || curPath != expPath
	CallFunctionByName("GfjRvTrace", "draft-restore-rejected-path")
	return false
endIf
var int expMsgID = CallFunctionByName("GfjRvGetOriginMsgID")
var string expMsgKey = CallFunctionByName("GfjRvGetOriginMsgKey")
if StringIsBlank(expMsgKey)
	CallFunctionByName("GfjRvTrace", "draft-restore-rejected-no-key")
	return false
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object target = GfjRvResolveVerifiedShell(doc, expMsgID, expMsgKey)
if !target
	CallFunctionByName("GfjRvTrace", "draft-restore-rejected-no-shell")
	return false
endIf
; Carry the verified identity through to the delayed reopen timer.
let giGfjRvPendingRestoreGen = CallFunctionByName("GfjRvGetRestoreGen")
let giGfjRvRestoreAttempts = 0
let ghGfjRvRestoreDoc = expDoc
let ghGfjRvRestoreBrowser = expBrowser
let gsGfjRvRestoreAccount = expAccount
let gsGfjRvRestorePath = expPath
let giGfjRvRestoreMsgID = hexToDec(GetGMailNodeAttribute(target, "fsID"))
let gsGfjRvRestoreMsgKey = expMsgKey
SetFocusToGMailXMLDomElement(target)
if status
	StopSpeech()
	Say(status, ot_screen_message)
endIf
ScheduleFunction("GfjRvReopenAfterDraftTimer", 2)
return true
EndFunction
