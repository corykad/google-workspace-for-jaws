; Google Workspace for JAWS - Cooperative Results Viewer Shared Module
; Included via `include "GfjRvShared.jss"` in myExtensions.jss (compiled into myExtensions.jsb).
; Preserves existing user ResultsViewer.jsb and DEFAULT.jss (e.g. Leasey) without overwriting them.

include "HJConst.jsh"
include "HJGlobal.jsh"
include "common.jsm"

prototype object function GetFSXMLDomDoc()

const
	gfjRvIntentTtlMs = 2500

globals
	int giGfjRvSessionGen,
	string gsGfjRvSessionMarker,
	handle ghGfjRvOriginDoc,
	handle ghGfjRvOriginBrowser,
	string gsGfjRvOriginTitle,
	string gsGfjRvOriginAccount,
	string gsGfjRvOriginPath,
	int giGfjRvOriginMsgID,
	string gsGfjRvOriginMsgKey,
	string gsGfjRvHdrFrom,
	string gsGfjRvHdrDate,
	string gsGfjRvHdrTo,
	string gsGfjRvHdrCc,
	string gsGfjRvHdrSubject,
	string gsGfjRvCachedHtml,
	string gsGfjRvCachedTitle,
	int giGfjRvIntentGen,
	int giGfjRvPendingGen,
	string gsGfjRvPendingAction,
	handle ghGfjRvPendingSourceHwnd,
	handle ghGfjRvPendingOriginDoc,
	handle ghGfjRvPendingOriginBrowser,
	string gsGfjRvPendingOriginTitle,
	string gsGfjRvPendingOriginAccount,
	string gsGfjRvPendingOriginPath,
	int giGfjRvPendingOriginMsgID,
	string gsGfjRvPendingOriginMsgKey,
	int giGfjRvPendingRequestedAt,
	int gbGfjRvReopenAfterCompose,
	int giGfjRvRestoreGen,
	string gsGfjRvLastTrace

void function GfjRvTrace(string ev)
if !ev return endIf
if gsGfjRvLastTrace
	let gsGfjRvLastTrace = gsGfjRvLastTrace + " | " + ev
else
	let gsGfjRvLastTrace = ev
endIf
EndFunction

void function GfjRvClearTrace()
let gsGfjRvLastTrace = cscNull
EndFunction

string function GfjRvGetTrace()
return gsGfjRvLastTrace
EndFunction

void function GfjRvClearSessionHeaders()
let gsGfjRvHdrFrom = cscNull
let gsGfjRvHdrDate = cscNull
let gsGfjRvHdrTo = cscNull
let gsGfjRvHdrCc = cscNull
let gsGfjRvHdrSubject = cscNull
EndFunction

void function GfjRvClearPendingIntent()
let giGfjRvPendingGen = 0
let gsGfjRvPendingAction = cscNull
let ghGfjRvPendingSourceHwnd = ghNull
let ghGfjRvPendingOriginDoc = ghNull
let ghGfjRvPendingOriginBrowser = ghNull
let gsGfjRvPendingOriginTitle = cscNull
let gsGfjRvPendingOriginAccount = cscNull
let gsGfjRvPendingOriginPath = cscNull
let giGfjRvPendingOriginMsgID = 0
let gsGfjRvPendingOriginMsgKey = cscNull
let giGfjRvPendingRequestedAt = 0
EndFunction

void function GfjRvInvalidateSession()
let gsGfjRvSessionMarker = cscNull
GfjRvClearSessionHeaders()
GfjRvClearPendingIntent()
EndFunction

int function GfjRvIsAllowedAction(string actionName)
return actionName == "HeaderFrom" ||
	actionName == "HeaderDate" ||
	actionName == "HeaderTo" ||
	actionName == "HeaderCc" ||
	actionName == "HeaderSubject" ||
	actionName == "Reply" ||
	actionName == "ReplyAll" ||
	actionName == "Forward" ||
	actionName == "Back" ||
	actionName == "Delete" ||
	actionName == "Archive" ||
	actionName == "MarkUnread" ||
	actionName == "ReportSpam" ||
	actionName == "MoveTo" ||
	actionName == "LabelsMenu" ||
	actionName == "Attachments" ||
	actionName == "ThreadChooser" ||
	actionName == "PriorMessage" ||
	actionName == "NextMessage" ||
	actionName == "NextConversation" ||
	actionName == "PriorConversation" ||
	actionName == "Print"
EndFunction

string function GfjRvBeginSession(
	handle originDoc,
	handle originBrowser,
	string originTitle,
	string originAccount,
	string originPath,
	int originMsgID,
	string originMsgKey)
; Opening a new session always invalidates any earlier session, headers, restore, and pending intent.
GfjRvClearPendingIntent()
GfjRvClearSessionHeaders()
let gbGfjRvReopenAfterCompose = 0
let giGfjRvRestoreGen = giGfjRvRestoreGen + 1
let ghGfjRvOriginDoc = originDoc
let ghGfjRvOriginBrowser = originBrowser
let gsGfjRvOriginTitle = originTitle
let gsGfjRvOriginAccount = originAccount
let gsGfjRvOriginPath = originPath
let giGfjRvOriginMsgID = originMsgID
let gsGfjRvOriginMsgKey = originMsgKey
let giGfjRvSessionGen = giGfjRvSessionGen + 1
let gsGfjRvSessionMarker = "gfj-session-" + IntToString(giGfjRvSessionGen) + "-" + IntToString(GetTickCount())
GfjRvTrace("opened-" + IntToString(giGfjRvSessionGen))
return gsGfjRvSessionMarker
EndFunction

void function GfjRvSetSessionHeaders(string hdrFrom, string hdrDate, string hdrTo, string hdrCc, string hdrSubject)
let gsGfjRvHdrFrom = hdrFrom
let gsGfjRvHdrDate = hdrDate
let gsGfjRvHdrTo = hdrTo
let gsGfjRvHdrCc = hdrCc
let gsGfjRvHdrSubject = hdrSubject
EndFunction

void function GfjRvCacheReaderDocument(string title, string html)
let gsGfjRvCachedTitle = title
let gsGfjRvCachedHtml = html
EndFunction

string function GfjRvGetCachedTitle()
return gsGfjRvCachedTitle
EndFunction

string function GfjRvGetCachedHtml()
return gsGfjRvCachedHtml
EndFunction

void function GfjRvSetReopenAfterCompose(int flag)
let gbGfjRvReopenAfterCompose = flag
if flag
	let giGfjRvRestoreGen = giGfjRvRestoreGen + 1
endIf
EndFunction

int function GfjRvShouldReopenAfterCompose()
return gbGfjRvReopenAfterCompose
EndFunction

int function GfjRvGetRestoreGen()
return giGfjRvRestoreGen
EndFunction

int function GfjRvGetOriginMsgID()
return giGfjRvOriginMsgID
EndFunction

string function GfjRvGetOriginMsgKey()
return gsGfjRvOriginMsgKey
EndFunction

string function GfjRvGetOriginAccount()
return gsGfjRvOriginAccount
EndFunction

string function GfjRvGetOriginPath()
return gsGfjRvOriginPath
EndFunction

handle function GfjRvGetOriginDoc()
return ghGfjRvOriginDoc
EndFunction

handle function GfjRvGetOriginBrowser()
return ghGfjRvOriginBrowser
EndFunction

int function GfjRvVerifyLiveOwnership(string ByRef outReason)
var string scr = StringLower(GetScriptFileName(1))
if scr != "resultsviewer.jsb" || !UserBufferIsActiveResultsViewer()
	let outReason = "rv-rejected-ctx-" + scr
	return false
endIf
if !ghWndResultsViewer || GetTopLevelWindow(GetFocus()) != ghWndResultsViewer
	let outReason = "rv-rejected-hwnd"
	return false
endIf
if !gsGfjRvSessionMarker
	let outReason = "rv-rejected-no-marker"
	return false
endIf
var object rvDoc = GetFSXMLDomDoc()
if !rvDoc || !rvDoc.selectSingleNode("/Document/Div[@id='" + gsGfjRvSessionMarker + "']")
	let outReason = "rv-rejected-dom-mismatch"
	return false
endIf
if !ghGfjRvOriginBrowser || !IsWindowVisible(ghGfjRvOriginBrowser)
	let outReason = "rv-rejected-origin-gone"
	return false
endIf
let outReason = "ok"
return true
EndFunction

int function GfjRvSpeakHeaderInViewer(int fieldNum, string label)
var string reason
if !GfjRvVerifyLiveOwnership(reason)
	GfjRvTrace(reason)
	return false
endIf
var string val = cscNull
if fieldNum == 1
	let val = gsGfjRvHdrFrom
elif fieldNum == 2
	let val = gsGfjRvHdrDate
elif fieldNum == 3
	let val = gsGfjRvHdrTo
elif fieldNum == 4
	let val = gsGfjRvHdrCc
elif fieldNum == 5
	let val = gsGfjRvHdrSubject
endIf
GfjRvTrace("rv-header-" + IntToString(fieldNum))
if StringIsBlank(val)
	StopSpeech()
	Say(label + ": not shown.", ot_screen_message)
	return true
endIf
StopSpeech()
if IsSameScript()
	CopyToClipboard(val)
	Say("Copied " + label + ": " + val, ot_screen_message)
else
	Say(label + ": " + val, ot_screen_message)
endIf
return true
EndFunction

int function GfjRvRequestGmailAction(string actionName)
if !GfjRvIsAllowedAction(actionName)
	GfjRvTrace("rv-rejected-action")
	return false
endIf
var string reason
if !GfjRvVerifyLiveOwnership(reason)
	GfjRvTrace(reason)
	return false
endIf
if giGfjRvPendingGen
	; Refuse overlapping pending actions.
	GfjRvTrace("rv-rejected-overlap")
	return false
endIf
if StringIsBlank(gsGfjRvOriginAccount) || StringIsBlank(gsGfjRvOriginPath) ||
	!giGfjRvOriginMsgID || StringIsBlank(gsGfjRvOriginMsgKey)
	GfjRvTrace("rv-rejected-incomplete-origin")
	return false
endIf
let giGfjRvIntentGen = giGfjRvIntentGen + 1
let giGfjRvPendingGen = giGfjRvIntentGen
let gsGfjRvPendingAction = actionName
let ghGfjRvPendingSourceHwnd = ghWndResultsViewer
let ghGfjRvPendingOriginDoc = ghGfjRvOriginDoc
let ghGfjRvPendingOriginBrowser = ghGfjRvOriginBrowser
let gsGfjRvPendingOriginTitle = gsGfjRvOriginTitle
let gsGfjRvPendingOriginAccount = gsGfjRvOriginAccount
let gsGfjRvPendingOriginPath = gsGfjRvOriginPath
let giGfjRvPendingOriginMsgID = giGfjRvOriginMsgID
let gsGfjRvPendingOriginMsgKey = gsGfjRvOriginMsgKey
let giGfjRvPendingRequestedAt = GetTickCount()
; Invalidate active session marker immediately so rapid keypresses or replay cannot authorize again.
let gsGfjRvSessionMarker = cscNull
GfjRvTrace("rv-authorized-" + actionName + "-" + IntToString(giGfjRvPendingGen))
if !UserBufferDeactivateResultsViewer()
	GfjRvTrace("rv-deactivate-failed")
	GfjRvClearPendingIntent()
	return false
endIf
return true
EndFunction

int function GfjRvHasPendingIntent()
return giGfjRvPendingGen != 0 && !StringIsBlank(gsGfjRvPendingAction)
EndFunction

; Atomically consumes the pending intent and validates all origin identity fields strictly (fail-closed).
; Returns the allowlisted action name on success, or cscNull on rejection.
string function GfjRvConsumeVerifiedIntent(
	handle currentDoc,
	handle currentBrowser,
	string currentTitle,
	string currentAccount,
	string currentPath,
	int currentMsgID,
	string currentMsgKey)
if !giGfjRvPendingGen || StringIsBlank(gsGfjRvPendingAction)
	return cscNull
endIf
var int gen = giGfjRvPendingGen
var string action = gsGfjRvPendingAction
var handle expDoc = ghGfjRvPendingOriginDoc
var handle expBrowser = ghGfjRvPendingOriginBrowser
var string expTitle = gsGfjRvPendingOriginTitle
var string expAccount = gsGfjRvPendingOriginAccount
var string expPath = gsGfjRvPendingOriginPath
var int expMsgID = giGfjRvPendingOriginMsgID
var string expMsgKey = gsGfjRvPendingOriginMsgKey
var int requestedAt = giGfjRvPendingRequestedAt
; Always consume atomically BEFORE validating or executing.
GfjRvClearPendingIntent()
if GetTickCount() - requestedAt > gfjRvIntentTtlMs
	GfjRvTrace("deliver-rejected-expired-" + IntToString(gen))
	return cscNull
endIf
if !currentDoc || currentDoc != expDoc || !currentBrowser || currentBrowser != expBrowser
	GfjRvTrace("deliver-rejected-window-" + IntToString(gen))
	return cscNull
endIf
if StringIsBlank(expAccount) || currentAccount != expAccount
	GfjRvTrace("deliver-rejected-account-" + IntToString(gen))
	return cscNull
endIf
if StringIsBlank(expPath) || currentPath != expPath
	GfjRvTrace("deliver-rejected-path-" + IntToString(gen))
	return cscNull
endIf
if action != "Back"
	if StringIsBlank(expMsgKey) || currentMsgKey != expMsgKey
		GfjRvTrace("deliver-rejected-msgkey-" + IntToString(gen))
		return cscNull
	endIf
endIf
if !GfjRvIsAllowedAction(action)
	GfjRvTrace("deliver-rejected-action-" + IntToString(gen))
	return cscNull
endIf
GfjRvTrace("deliver-verified-" + action + "-" + IntToString(gen))
return action
EndFunction

void function GfjRvRunBoundCommand(string actionName)
if GfjRvRequestGmailAction(actionName)
	return
endIf
; Not our owned Gmail Results Viewer: preserve normal JAWS / Leasey keyboard behavior.
if GetCurrentScriptKeyName()
	TypeCurrentScriptKey()
endIf
EndFunction

void function GfjRvRunBoundHeader(int fieldNum, string label)
if GfjRvSpeakHeaderInViewer(fieldNum, label)
	return
endIf
if GetCurrentScriptKeyName()
	TypeCurrentScriptKey()
endIf
EndFunction

Script GfjRvHeaderFrom ()
GfjRvRunBoundHeader(1, "From")
EndScript

Script GfjRvHeaderDate ()
GfjRvRunBoundHeader(2, "Date")
EndScript

Script GfjRvHeaderTo ()
GfjRvRunBoundHeader(3, "To")
EndScript

Script GfjRvHeaderCc ()
GfjRvRunBoundHeader(4, "CC")
EndScript

Script GfjRvHeaderSubject ()
GfjRvRunBoundHeader(5, "Subject")
EndScript

Script GfjRvReply ()
GfjRvRunBoundCommand("Reply")
EndScript

Script GfjRvReplyAll ()
GfjRvRunBoundCommand("ReplyAll")
EndScript

Script GfjRvForward ()
GfjRvRunBoundCommand("Forward")
EndScript

Script GfjRvBack ()
if UserBufferIsActiveResultsViewer() && !StringIsBlank(gsGfjRvSessionMarker) && !StringIsBlank(gsGfjRvCachedHtml) && ghGfjRvOriginBrowser && IsWindowVisible(ghGfjRvOriginBrowser)
	var object helpDoc = GetFSXMLDomDoc()
	if helpDoc && helpDoc.selectSingleNode("/Document/Div[@id='gfj-help-doc']")
		UserBufferClearResultsViewer()
		UpdateResultsViewerTitle(gsGfjRvCachedTitle)
		UserBufferAddTextResultsViewer(gsGfjRvCachedHtml)
		UserBufferActivate()
		return
	endIf
endIf
if !GfjRvRequestGmailAction("Back")
	PerformScript UpALevel()
endIf
EndScript

Script GfjRvDelete ()
GfjRvRunBoundCommand("Delete")
EndScript

Script GfjRvArchive ()
GfjRvRunBoundCommand("Archive")
EndScript

Script GfjRvMarkUnread ()
GfjRvRunBoundCommand("MarkUnread")
EndScript

Script GfjRvReportSpam ()
GfjRvRunBoundCommand("ReportSpam")
EndScript

Script GfjRvMoveTo ()
GfjRvRunBoundCommand("MoveTo")
EndScript

Script GfjRvLabelsMenu ()
GfjRvRunBoundCommand("LabelsMenu")
EndScript

Script GfjRvAttachments ()
GfjRvRunBoundCommand("Attachments")
EndScript

Script GfjRvThreadChooser ()
GfjRvRunBoundCommand("ThreadChooser")
EndScript

Script GfjRvPriorMessage ()
GfjRvRunBoundCommand("PriorMessage")
EndScript

Script GfjRvNextMessage ()
GfjRvRunBoundCommand("NextMessage")
EndScript

Script GfjRvNextConversation ()
GfjRvRunBoundCommand("NextConversation")
EndScript

Script GfjRvPriorConversation ()
GfjRvRunBoundCommand("PriorConversation")
EndScript

Script GfjRvPrint ()
GfjRvRunBoundCommand("Print")
EndScript

Script GfjRvHelp ()
var string reason
if !GfjRvVerifyLiveOwnership(reason)
	TypeCurrentScriptKey()
	return
endIf
var string doc =
	"<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
	"<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'none'; script-src 'none';\">" +
	"<title>Optional Results Viewer Reader Help - Google Workspace for JAWS</title></head><body><div id=\"gfj-help-doc\">" +
	"<h1>Optional Results Viewer Message Reader Help</h1>" +
	"<h2>About This Reader</h2><p>You are reading a Gmail message in the optional JAWS Results Viewer reader. Press Escape to close this help and return directly to your email.</p>" +
	"<h2>Available Commands</h2><ul>" +
	"<li><strong>Alt+1 / Alt+2 / Alt+3 / Alt+4 / Alt+5</strong>: Read From, Date, To, CC, or Subject (double-tap to copy).</li>" +
	"<li><strong>Ctrl+R / Ctrl+Shift+R / Ctrl+Shift+F</strong>: Reply, Reply All, or Forward (keeps Ctrl+F for Find).</li>" +
	"<li><strong>Alt+Up / Alt+Down</strong>: Previous or next message in this thread.</li>" +
	"<li><strong>Ctrl+Comma / Ctrl+Period</strong>: Previous or next conversation.</li>" +
	"<li><strong>Alt+Shift+T / Alt+Shift+H</strong>: Thread Chooser or Attachments.</li>" +
	"<li><strong>Delete / Ctrl+Shift+A / Ctrl+U / Ctrl+Shift+V / Ctrl+Shift+L</strong>: Delete, Archive, Mark Unread, Move To, or Labels.</li>" +
	"<li><strong>Escape</strong>: Close this help and return directly to your open email (press Escape again to return to Gmail).</li>" +
	"</ul></div></body></html>"
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Optional Results Viewer Reader Help - Google Workspace for JAWS")
UserBufferAddTextResultsViewer(doc)
UserBufferActivate()
EndScript

; Diagnostic helpers for automated test verification.
Script GfjRvDiagTrace ()
SayString("RvTrace: " + gsGfjRvLastTrace)
EndScript

void function GfjRvDiagForceExpirePending()
if giGfjRvPendingGen
	let giGfjRvPendingRequestedAt = GetTickCount() - (gfjRvIntentTtlMs + 500)
endIf
EndFunction

void function GfjRvDiagStagePendingForTest(
	string actionName,
	handle docH,
	handle browserH,
	string title,
	string account,
	string path,
	int msgID,
	string msgKey,
	int forceExpired)
GfjRvClearPendingIntent()
let giGfjRvIntentGen = giGfjRvIntentGen + 1
let giGfjRvPendingGen = giGfjRvIntentGen
let gsGfjRvPendingAction = actionName
let ghGfjRvPendingOriginDoc = docH
let ghGfjRvPendingOriginBrowser = browserH
let gsGfjRvPendingOriginTitle = title
let gsGfjRvPendingOriginAccount = account
let gsGfjRvPendingOriginPath = path
let giGfjRvPendingOriginMsgID = msgID
let gsGfjRvPendingOriginMsgKey = msgKey
if forceExpired
	let giGfjRvPendingRequestedAt = GetTickCount() - (gfjRvIntentTtlMs + 500)
else
	let giGfjRvPendingRequestedAt = GetTickCount()
endIf
EndFunction

Script GfjRvDiagRunNegativeSuite ()
var handle hDoc = GetFocus()
var handle hBr = GetAppMainWindow(hDoc)
var string t = "Test Title"
var string acc = "user@example.com"
var string pth = "https://mail.google.com/mail/u/0/#inbox/abc"
var int mid = 12345
var string mkey = "hdr:Sender|Date|Body"
var int passed = 0
var string res

; 1. Expired TTL
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, pth, mid, mkey, 1)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, pth, mid, mkey)
if StringIsBlank(res) let passed = passed + 1 endIf

; 2. Account mismatch
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, pth, mid, mkey, 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, "other@example.com", pth, mid, mkey)
if StringIsBlank(res) let passed = passed + 1 endIf

; 3. Conversation path mismatch
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, pth, mid, mkey, 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, "https://mail.google.com/mail/u/0/#inbox/xyz", mid, mkey)
if StringIsBlank(res) let passed = passed + 1 endIf

; 4. Message key mismatch
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, pth, mid, mkey, 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, pth, mid, "hdr:Other|Date|Other")
if StringIsBlank(res) let passed = passed + 1 endIf

; 5. Empty expected account (fail-closed)
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, "", pth, mid, mkey, 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, "", pth, mid, mkey)
if StringIsBlank(res) let passed = passed + 1 endIf

; 6. Empty expected path (fail-closed)
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, "", mid, mkey, 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, "", mid, mkey)
if StringIsBlank(res) let passed = passed + 1 endIf

; 7. Empty expected message key (fail-closed)
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, pth, mid, "", 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, pth, mid, "")
if StringIsBlank(res) let passed = passed + 1 endIf

; 8. Second consume after single-use consumption (replay)
GfjRvDiagStagePendingForTest("Reply", hDoc, hBr, t, acc, pth, mid, mkey, 0)
let res = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, pth, mid, mkey)
var string res2 = GfjRvConsumeVerifiedIntent(hDoc, hBr, t, acc, pth, mid, mkey)
if res == "Reply" && StringIsBlank(res2) let passed = passed + 1 endIf

GfjRvClearPendingIntent()
SayString("RvNegSuite: " + IntToString(passed) + "/8 passed.")
EndScript

; ============================================================================
; Global Pure-JAWS Google Workspace Launcher (Ctrl+Alt+Shift+G anywhere in Windows)
; 100% native JAWS JSL + built-in Windows COM. Zero PowerShell, zero external EXEs.
; ============================================================================

const
	gfjGlobalVersion = "1.5.0-dev.4",
	gfjDefaultBugReportUrl = "https://gfj-bugs.tail863c50.ts.net/submit",
	gfjDefaultBugReportToken = "gfj-ff841fa1f39840f19481"

string function GfjBugJsonEscape(string s)
var string r = StringReplaceSubStrings(s, "\\", "\\\\")
r = StringReplaceSubStrings(r, "\"", "\\\"")
r = StringReplaceSubStrings(r, "\013", "")
r = StringReplaceSubStrings(r, "\010", "\\n")
r = StringReplaceSubStrings(r, "\009", " ")
return r
EndFunction

string function GfjBugExtractLang(string settingsDir)
var int segs = StringSegmentCount(settingsDir, "\\")
if segs > 0
	return StringSegment(settingsDir, "\\", segs)
endIf
return "unknown"
EndFunction

string function GfjBugCollectJsbMeta()
var object fso = CreateObject("Scripting.FileSystemObject")
if !fso return "unavailable" endIf
var string dir = GetJAWSSettingsDirectory()
var string names = "Gmail.jsb|calendar.google.com.jsb|contacts.google.com.jsb|chat.google.com.jsb|myExtensions.jsb"
var string out = cscNull
var int count = StringSegmentCount(names, "|")
var int i = 1
while i <= count
	var string fn = StringSegment(names, "|", i)
	var string full = dir + "\\" + fn
	if fso.FileExists(full)
		var object f = fso.GetFile(full)
		if f
			if out out = out + "\010" endIf
			out = out + fn + ": " + IntToString(f.Size) + "B"
		endIf
	else
		if out out = out + "\010" endIf
		out = out + fn + ": missing"
	endIf
	i = i + 1
endWhile
return out
EndFunction

string function GfjBugCollectDomSkeleton()
return "L0: sub=" + IntToString(GetObjectSubtypeCode()) + " cls=" + GetWindowClass(GetFocus())
EndFunction

string function GfjBugReadLogTail(int maxChars)
var object fso = CreateObject("Scripting.FileSystemObject")
if !fso return "fso-unavailable" endIf
var string logPath = GetEnvironmentVariable("LOCALAPPDATA") + "\\GmailForJAWS\\flight-recorder.log"
if !fso.FileExists(logPath) return "(no flight-recorder.log yet)" endIf
var object f = fso.GetFile(logPath)
if !f || f.Size <= 0 return "(empty flight-recorder.log)" endIf
var object ts = fso.OpenTextFile(logPath, 1, false)
if !ts return "(could not open flight-recorder.log)" endIf
if f.Size > maxChars
	ts.Skip(f.Size - maxChars)
endIf
var string all = ts.ReadAll()
ts.Close()
var int totalLen = StringLength(all)
if totalLen > maxChars
	all = StringRight(all, maxChars)
endIf
if f.Size > maxChars
	var int nl = StringContains(all, "\010")
	if nl > 0 && nl < 400
		all = StringRight(all, StringLength(all) - nl)
	endIf
endIf
return all
EndFunction

string function GfjBugParseCode(string json)
var int pos = StringContains(json, "\"code\"")
if pos <= 0 return cscNull endIf
var string tail = StringRight(json, StringLength(json) - pos - 5)
var int colon = StringContains(tail, ":")
if colon <= 0 return cscNull endIf
tail = StringRight(tail, StringLength(tail) - colon)
var int q1 = StringContains(tail, "\"")
if q1 <= 0 return cscNull endIf
tail = StringRight(tail, StringLength(tail) - q1)
var int q2 = StringContains(tail, "\"")
if q2 <= 1 return cscNull endIf
return StringLeft(tail, q2 - 1)
EndFunction

void function GfjSendBugReportDialog(string appName, string appVer, string routeName, string settingsSummary, string cursorState)
; Freeze live metadata BEFORE opening any JAWS dialog so focus/DOM reflect the real browser state.
var string browserName = GetAppFileName()
var string winClass = GetWindowClass(GetFocus())
var string jawsVer = IntToString(GetJFWVersion())
var string jawsLang = GfjBugExtractLang(GetJAWSSettingsDirectory())
var string domSkel = GfjBugCollectDomSkeleton()
var string jsbMeta = GfjBugCollectJsbMeta()
var string logTail = GfjBugReadLogTail(24000)

var string userNote = cscNull
if !InputBox("Briefly describe what you pressed and what happened (optional; no private email or chat text is collected):", "Send Bug Report to Developer", userNote)
	Say("Bug report canceled.", ot_screen_message)
	return
endIf
userNote = StringTrimLeadingAndTrailingBlanks(userNote)
if StringIsBlank(userNote) userNote = "(no note)" endIf

var string preview =
	"Google Workspace for JAWS - Sanitized Bug Report Preview\013\010" +
	"App: " + appName + " " + appVer + "\013\010" +
	"JAWS: " + jawsVer + " (" + jawsLang + ")\013\010" +
	"Browser: " + browserName + " | Class: " + winClass + "\013\010" +
	"Route: " + routeName + " | Cursor: " + cursorState + "\013\010" +
	"Settings: " + settingsSummary + "\013\010" +
	"User Note: " + userNote + "\013\010\013\010" +
	"--- Installed JSB Metadata ---\013\010" + jsbMeta + "\013\010\013\010" +
	"--- Sanitized DOM Skeleton (No Names/Prose) ---\013\010" + domSkel + "\013\010\013\010" +
	"--- Flight Recorder Log Tail ---\013\010" + logTail

var int done = false
while !done
	var string menu =
		"1. Send privacy-safe bug report now" + LIST_ITEM_SEPARATOR +
		"2. Preview full sanitized report before sending" + LIST_ITEM_SEPARATOR +
		"3. Copy sanitized report to clipboard" + LIST_ITEM_SEPARATOR +
		"4. Cancel"
	var int pick = DlgSelectItemInList(menu, "Send Bug Report (" + appName + " " + appVer + ")", false, 1)
	if pick == 2
		UserBufferClear()
		UserBufferAddText(preview)
		UserBufferActivate()
		Say("Showing sanitized bug report preview. Press Escape when done reading, then press Control+Alt+Shift+D to send.", ot_screen_message)
		return
	elif pick == 3
		CopyToClipboard(preview)
		Say("Sanitized bug report copied to clipboard.", ot_screen_message)
		return
	elif pick == 1
		done = true
	else
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
endWhile

var string url = IniReadString("BugReport", "Url", gfjDefaultBugReportUrl, "GmailForJAWS.ini")
var string token = IniReadString("BugReport", "Token", gfjDefaultBugReportToken, "GmailForJAWS.ini")
if StringIsBlank(url)
	CopyToClipboard(preview)
	Say("No bug report server URL is configured. The sanitized report was copied to your clipboard.", ot_screen_message)
	return
endIf

var string payload =
	"{\"app\":\"" + GfjBugJsonEscape(appName) + "\"" +
	",\"version\":\"" + GfjBugJsonEscape(appVer) + "\"" +
	",\"jaws_version\":\"" + GfjBugJsonEscape(jawsVer) + "\"" +
	",\"jaws_lang\":\"" + GfjBugJsonEscape(jawsLang) + "\"" +
	",\"keyboard_layout\":\"unknown\"" +
	",\"browser\":\"" + GfjBugJsonEscape(browserName) + "\"" +
	",\"window_class\":\"" + GfjBugJsonEscape(winClass) + "\"" +
	",\"route\":\"" + GfjBugJsonEscape(routeName) + "\"" +
	",\"cursor_state\":\"" + GfjBugJsonEscape(cursorState) + "\"" +
	",\"settings\":\"" + GfjBugJsonEscape(settingsSummary) + "\"" +
	",\"jsb_meta\":\"" + GfjBugJsonEscape(jsbMeta) + "\"" +
	",\"dom_skeleton\":\"" + GfjBugJsonEscape(domSkel) + "\"" +
	",\"user_note\":\"" + GfjBugJsonEscape(userNote) + "\"" +
	",\"log_tail\":\"" + GfjBugJsonEscape(logTail) + "\"}"

Say("Sending privacy-safe bug report...", ot_screen_message)
var object http = CreateObject("WinHttp.WinHttpRequest.5.1")
if !http
	CopyToClipboard(preview)
	Say("Could not send bug report on this computer. The sanitized report was copied to your clipboard.", ot_screen_message)
	return
endIf
http.Open("POST", url, false)
http.SetRequestHeader("Content-Type", "application/json; charset=utf-8")
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS/" + appVer)
if !StringIsBlank(token)
	http.SetRequestHeader("X-GFJ-Token", token)
endIf
http.Send(payload)
if http.Status == 200
	var string code = GfjBugParseCode(http.ResponseText)
	if !StringIsBlank(code)
		CopyToClipboard(code)
		Say("Bug report sent. Your report code is " + code + ". It has been copied to your clipboard.", ot_screen_message)
	else
		Say("Bug report sent.", ot_screen_message)
	endIf
else
	CopyToClipboard(preview)
	Say("Bug report upload returned status " + IntToString(http.Status) + ". The sanitized report was copied to your clipboard instead.", ot_screen_message)
endIf
EndFunction

Script GfjSendBugReport ()
var string appName = IniReadString("BugReport", "PendingApp", "Workspace", "GmailForJAWS.ini")
var string appVer = IniReadString("BugReport", "PendingVer", gfjGlobalVersion, "GmailForJAWS.ini")
var string routeName = IniReadString("BugReport", "PendingRoute", "unknown", "GmailForJAWS.ini")
var string settingsSummary = IniReadString("BugReport", "PendingSettings", "none", "GmailForJAWS.ini")
var string cursorState = IniReadString("BugReport", "PendingState", "vpc=" + IntToString(IsVirtualPCCursor()), "GmailForJAWS.ini")
GfjSendBugReportDialog(appName, appVer, routeName, settingsSummary, cursorState)
EndScript

void function GfjGlobalOpenTarget(string target)
var object sh = CreateObject("Shell.Application")
if sh
	sh.ShellExecute(target, "", "", "open", 1)
endIf
EndFunction

string function GfjGlobalParseReleaseTag(string json)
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

int function GfjGlobalIsVersionNewer(string remoteVer, string localVer)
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

int function GfjGlobalDownloadAndInstall(string remoteVer, int silent)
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
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
http.Open("GET", url, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.Send()
if http.Status != 200
	Say("Download failed with status " + IntToString(http.Status) + ". Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var object stream = CreateObject("ADODB.Stream")
if !stream
	Say("Could not save the downloaded installer. Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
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
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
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

prototype int function GfjRestorePortableDriveMapping()

int function GfjGlobalPortableUpdate(string remoteVer)
Say("Downloading portable script-only update " + remoteVer + ". No installer executable will be run. Please wait.", ot_screen_message)
Delay(2)
var string url = "https://github.com/corykad/google-workspace-for-jaws/releases/download/v" +
	remoteVer + "/GoogleWorkspaceForJAWS-" + remoteVer + "-Portable.zip"
var object http = CreateObject("WinHttp.WinHttpRequest.5.1")
if !http
	http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
endIf
if !http
	Say("Could not download the portable update on this computer. Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
http.Open("GET", url, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.Send()
if http.Status != 200
	Say("Portable download failed with status " + IntToString(http.Status) + ". Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var object fso = CreateObject("Scripting.FileSystemObject")
var object stream = CreateObject("ADODB.Stream")
var object sh = CreateObject("Shell.Application")
if !fso || !stream || !sh
	Say("Could not unpack the portable update on this computer. Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
var string tempDir = GetEnvironmentVariable("TEMP")
if !tempDir tempDir = GetEnvironmentVariable("LOCALAPPDATA") endIf
var string zipPath = tempDir + "\\GoogleWorkspaceForJAWS-" + remoteVer + "-Portable.zip"
var string extractDir = tempDir + "\\gfj-portable-upd-" + remoteVer
if fso.FileExists(zipPath) fso.DeleteFile(zipPath, true) endIf
if fso.FolderExists(extractDir) fso.DeleteFolder(extractDir, true) endIf
fso.CreateFolder(extractDir)
stream.Type = 1
stream.Open()
stream.Write(http.ResponseBody)
stream.SaveToFile(zipPath, 2)
stream.Close()
if !fso.FileExists(zipPath)
	Say("Could not verify the downloaded portable archive. Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
Say("Download complete. Extracting scripts...", ot_screen_message)
var object zipNs = sh.NameSpace(zipPath)
var object dstNs = sh.NameSpace(extractDir)
if !zipNs || !dstNs
	Say("Could not open the downloaded ZIP archive. Opening GitHub releases page.", ot_screen_message)
	GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
	return false
endIf
dstNs.CopyHere(zipNs.Items(), 20)
var string jawsDir = GetJAWSSettingsDirectory()
var string prebuiltSub = "JAWS-2026"
if StringContains(jawsDir, "\\2027\\")
	prebuiltSub = "JAWS-2027"
endIf
var string srcDir = extractDir + "\\Prebuilt\\" + prebuiltSub
var string marker = srcDir + "\\Gmail.jsb"
var int tries = 0
while tries < 45 && !fso.FileExists(marker)
	Delay(2)
	tries = tries + 1
endWhile
if !fso.FileExists(marker)
	; Check if archive extracted into a nested root folder
	var string nestedSrc = extractDir + "\\GoogleWorkspaceForJAWS-" + remoteVer + "-Portable\\Prebuilt\\" + prebuiltSub
	if fso.FileExists(nestedSrc + "\\Gmail.jsb")
		srcDir = nestedSrc
	else
		Say("Extraction did not finish in time. Opening GitHub releases page.", ot_screen_message)
		GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
		return false
	endIf
endIf
; Copy updated script and keymap files into the user's JAWS settings folder.
; Never overwrite myExtensions.jss or default.jkm so Leasey and personal scripts stay untouched.
var string fileList =
	"GfjRvShared.jss|Gmail.jsb|Gmail.jkm|Gmail.jss|" +
	"calendar.google.com.jsb|calendar.google.com.jkm|calendar.google.com.jss|" +
	"contacts.google.com.jsb|contacts.google.com.jkm|contacts.google.com.jss|" +
	"chat.google.com.jsb|chat.google.com.jkm|chat.google.com.jss|" +
	"drive.google.com.jsb|drive.google.com.jkm|drive.google.com.jss"
var int count = StringSegmentCount(fileList, "|")
var int copied = 0
var int i = 1
while i <= count
	var string fn = StringSegment(fileList, "|", i)
	var string sf = srcDir + "\\" + fn
	if fso.FileExists(sf)
		fso.CopyFile(sf, jawsDir + "\\" + fn, true)
		copied = copied + 1
	endIf
	i = i + 1
endWhile
if fso.FileExists(jawsDir + "\\drive.google.com.jsb")
	var string curDriveMap = StringTrimLeadingAndTrailingBlanks(IniReadString("Domains", "drive.google.com", cscNull, "ConfigNames.ini"))
	if IniReadInteger("DrivePortableRollback", "Recorded", 0, "GmailForJAWS.ini") == 0
		IniWriteInteger("DrivePortableRollback", "Recorded", 1, "GmailForJAWS.ini", false)
		IniWriteInteger("DrivePortableRollback", "Existed", fso.FileExists(jawsDir + "\\ConfigNames.ini"), "GmailForJAWS.ini", false)
		IniWriteString("DrivePortableRollback", "PriorValue", curDriveMap, "GmailForJAWS.ini", true)
	endIf
	if StringIsBlank(curDriveMap) || StringCompare(curDriveMap, "Google Docs", false) == 0
		IniWriteString("Domains", "drive.google.com", "drive.google.com", "ConfigNames.ini", true)
	endIf
endIf
if fso.FileExists(zipPath) fso.DeleteFile(zipPath, true) endIf
if fso.FolderExists(extractDir) fso.DeleteFolder(extractDir, true) endIf
if copied > 0
	Say("Portable script-only update to " + remoteVer + " complete (" + IntToString(copied) + " files updated). Restarting JAWS now.", ot_screen_message)
	Delay(20)
	PerformScriptByName("RestartWithoutDump")
	return true
endIf
GfjRestorePortableDriveMapping()
Say("No script files were copied. Opening GitHub releases page.", ot_screen_message)
GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases/latest")
return false
EndFunction

Script GfjPortableUpdateFromIni ()
var string ver = IniReadString("Updater", "PendingPortableVer", cscNull, "GmailForJAWS.ini")
if !StringIsBlank(ver)
	GfjGlobalPortableUpdate(ver)
endIf
EndScript

int function GfjRestorePortableDriveMapping()
if IniReadInteger("DrivePortableRollback", "Recorded", 0, "GmailForJAWS.ini") == 0
	return false
endIf
var string curMap = StringTrimLeadingAndTrailingBlanks(IniReadString("Domains", "drive.google.com", cscNull, "ConfigNames.ini"))
if StringCompare(curMap, "drive.google.com", false) != 0
	; User customized drive.google.com after update; preserve user override and clear rollback record.
	IniRemoveSection("DrivePortableRollback", "GmailForJAWS.ini", true)
	return false
endIf
var string priorVal = StringTrimLeadingAndTrailingBlanks(IniReadString("DrivePortableRollback", "PriorValue", cscNull, "GmailForJAWS.ini"))
if !StringIsBlank(priorVal)
	IniWriteString("Domains", "drive.google.com", priorVal, "ConfigNames.ini", true)
else
	IniRemoveKey("Domains", "drive.google.com", "ConfigNames.ini", true)
endIf
IniRemoveSection("DrivePortableRollback", "GmailForJAWS.ini", true)
return true
EndFunction

Script GfjPortableRollbackDriveMapping ()
if GfjRestorePortableDriveMapping()
	Say("Restored previous Google Drive ConfigNames.ini mapping. Restart JAWS to apply.", ot_screen_message)
else
	Say("No owned Portable Google Drive mapping needed restoration.", ot_screen_message)
endIf
EndScript

void function GfjGlobalCheckForUpdates()
var string chan = StringLower(IniReadString("Updater", "Channel", "stable", "GmailForJAWS.ini"))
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
var string remoteVer = GfjGlobalParseReleaseTag(http.ResponseText)
if !remoteVer
	Say("Could not read the latest release version from GitHub.", ot_screen_message)
	return
endIf
var int newer = GfjGlobalIsVersionNewer(remoteVer, gfjGlobalVersion)
var int canSwitchInstall = (!newer && remoteVer != gfjGlobalVersion)
if newer || canSwitchInstall
	var string installLabel = "Install update automatically (Setup.exe)"
	var string portLabel = "Portable script-only update (No .exe - best for locked-down work PCs)"
	var string titleStr = "Google Workspace for JAWS " + remoteVer + " is available on " + chanLabel + " (installed: " + gfjGlobalVersion + ")"
	if !newer
		installLabel = "Switch to " + chanLabel + " " + remoteVer + " automatically (Setup.exe)"
		portLabel = "Switch to " + chanLabel + " " + remoteVer + " via Portable script-only update (No .exe)"
		titleStr = "Switch to " + chanLabel + " " + remoteVer + "? (installed: " + gfjGlobalVersion + ")"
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
		GfjGlobalDownloadAndInstall(remoteVer, true)
	elif pick == 2
		GfjGlobalPortableUpdate(remoteVer)
	elif pick == 3
		GfjGlobalDownloadAndInstall(remoteVer, false)
	elif pick == 4
		if isDev
			IniWriteString("Updater", "Channel", "stable", "GmailForJAWS.ini", true)
			Say("Update channel switched to Stable (main branch). Checking now...", ot_screen_message)
		else
			IniWriteString("Updater", "Channel", "dev", "GmailForJAWS.ini", true)
			Say("Update channel switched to Dev Snapshots (dev branch). Checking now...", ot_screen_message)
		endIf
		GfjGlobalCheckForUpdates()
	elif pick == 5
		GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases")
	endIf
else
	var string upOpts =
		"OK - stay on " + chanLabel + " (" + gfjGlobalVersion + ")" + LIST_ITEM_SEPARATOR +
		switchLabel + LIST_ITEM_SEPARATOR +
		"Open GitHub Releases page in browser"
	var int upPick = DlgSelectItemInList(upOpts,
		"Google Workspace for JAWS " + gfjGlobalVersion + " is up to date on " + chanLabel, false, 1)
	if upPick == 2
		if isDev
			IniWriteString("Updater", "Channel", "stable", "GmailForJAWS.ini", true)
			Say("Update channel switched to Stable (main branch). Checking now...", ot_screen_message)
		else
			IniWriteString("Updater", "Channel", "dev", "GmailForJAWS.ini", true)
			Say("Update channel switched to Dev Snapshots (dev branch). Checking now...", ot_screen_message)
		endIf
		GfjGlobalCheckForUpdates()
	elif upPick == 3
		GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws/releases")
	endIf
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
	"Chat (Google Chat and Spaces)" + LIST_ITEM_SEPARATOR +
	"Updates - Check for Updates (GitHub)" + LIST_ITEM_SEPARATOR +
	"Help - Open Full User Guide" + LIST_ITEM_SEPARATOR +
	frLabel + LIST_ITEM_SEPARATOR +
	"Diagnostics - Send Bug Report to Developer"
var int hasPortableDriveRb = (IniReadInteger("DrivePortableRollback", "Recorded", 0, "GmailForJAWS.ini") != 0)
if hasPortableDriveRb
	items = items + LIST_ITEM_SEPARATOR + "Rollback - Restore Previous Google Drive Mapping"
endIf
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS " + gfjGlobalVersion + " - Launcher", false, 1)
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
	GfjGlobalOpenTarget("https://mail.google.com")
elif choice == 2
	GfjGlobalOpenTarget("https://calendar.google.com")
elif choice == 3
	GfjGlobalOpenTarget("https://contacts.google.com")
elif choice == 4
	GfjGlobalOpenTarget("https://drive.google.com")
elif choice == 5
	GfjGlobalOpenTarget("https://chat.google.com")
elif choice == 6
	GfjGlobalCheckForUpdates()
elif choice == 7
	var string guide = GetEnvironmentVariable("LOCALAPPDATA") + "\\GoogleWorkspaceForJAWS\\App\\docs\\USER_GUIDE.html"
	if FileExists(guide)
		GfjGlobalOpenTarget(guide)
	else
		GfjGlobalOpenTarget("https://github.com/corykad/google-workspace-for-jaws")
	endIf
elif choice == 8
	if frOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, "GmailForJAWS.ini", true)
		Say("Flight recorder disabled. Restart JAWS or switch tabs to apply.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, "GmailForJAWS.ini", true)
		Say("Flight recorder enabled. Logs save to LocalAppData GmailForJAWS flight-recorder.log. Press Control+Alt+Shift+D anytime to mark a bug snapshot.", ot_screen_message)
	endIf
elif choice == 9
	GfjSendBugReportDialog("WorkspaceLauncher", gfjGlobalVersion, "launcher", "fr=" + IntToString(frOn), "vpc=" + IntToString(IsVirtualPCCursor()))
elif choice == 10 && hasPortableDriveRb
	if GfjRestorePortableDriveMapping()
		Say("Restored previous Google Drive ConfigNames.ini mapping. Restart JAWS to apply.", ot_screen_message)
	else
		Say("Google Drive ConfigNames.ini mapping was customized or already restored.", ot_screen_message)
	endIf
endIf
EndScript
