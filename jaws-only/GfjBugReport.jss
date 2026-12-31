; ============================================================================
; Shared Privacy-Safe Bug Report Collector & Zero-EXE Portable Updater
; Inlined directly into Gmail, Calendar, Contacts, and Chat so every app works
; 100% self-contained with zero dependency on myExtensions.jsb or PowerShell.
; ============================================================================

const
	gfjBugDefaultUrl = "https://gfj-bugs.tail863c50.ts.net/submit",
	gfjBugDefaultToken = "gfj-ff841fa1f39840f19481"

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
var string names = "Gmail.jsb|calendar.google.com.jsb|contacts.google.com.jsb|chat.google.com.jsb|drive.google.com.jsb|myExtensions.jsb"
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
var object el = FSUIAGetFocusedElement()
if !el return "no-focused-element" endIf
var string out = cscNull
var int depth = 0
while el && depth < 8
	var string cls = el.className
	var string aid = el.automationId
	var int ct = el.controlType
	var int en = el.isEnabled
	var string line = "L" + IntToString(depth) + ": ct=" + IntToString(ct) + " cls=" + cls + " aid=" + aid + " en=" + IntToString(en)
	if out
		out = out + "\010" + line
	else
		out = line
	endIf
	el = FSUIAGetParentOfElement(el)
	depth = depth + 1
endWhile
return out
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

void function GfjSendBugReportWithNote(string appName, string appVer, string routeName, string settingsSummary, string cursorState, string prefilledNote)
; Freeze live metadata BEFORE opening any JAWS dialog so focus/DOM reflect the real browser state.
var string browserName = GetAppFileName()
var string winClass = GetWindowClass(GetFocus())
var string jawsVer = IntToString(GetJFWVersion())
var string jawsLang = GfjBugExtractLang(GetJAWSSettingsDirectory())
var string domSkel = GfjBugCollectDomSkeleton()
var string jsbMeta = GfjBugCollectJsbMeta()
var string logTail = GfjBugReadLogTail(24000)

var string userNote = StringTrimLeadingAndTrailingBlanks(prefilledNote)
if StringIsBlank(userNote)
	if !InputBox("Briefly describe what you pressed and what happened (optional; no private email or chat text is collected):", "Send Bug Report to Developer", userNote)
		Say("Bug report canceled.", ot_screen_message)
		return
	endIf
	userNote = StringTrimLeadingAndTrailingBlanks(userNote)
	if StringIsBlank(userNote) userNote = "(no note)" endIf
endIf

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
elif pick != 1
	Say("Bug report canceled.", ot_screen_message)
	return
endIf

var string url = IniReadString("BugReport", "Url", gfjBugDefaultUrl, "GmailForJAWS.ini")
var string token = IniReadString("BugReport", "Token", gfjBugDefaultToken, "GmailForJAWS.ini")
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

void function GfjSendBugReportDialog(string appName, string appVer, string routeName, string settingsSummary, string cursorState)
GfjSendBugReportWithNote(appName, appVer, routeName, settingsSummary, cursorState, cscNull)
EndFunction

int function GfjPortableScriptUpdate(string remoteVer)
Say("Downloading portable script-only update " + remoteVer + ". No installer executable will be run. Please wait.", ot_screen_message)
Delay(2)
var string url = "https://github.com/corykad/google-workspace-for-jaws/releases/download/v" +
	remoteVer + "/GoogleWorkspaceForJAWS-" + remoteVer + "-Portable.zip"
var object http = CreateObject("WinHttp.WinHttpRequest.5.1")
if !http
	http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
endIf
if !http
	Say("Could not download the portable update on this computer.", ot_screen_message)
	return false
endIf
http.Open("GET", url, false)
http.SetRequestHeader("User-Agent", "GoogleWorkspaceForJAWS")
http.Send()
if http.Status != 200
	Say("Portable download failed with status " + IntToString(http.Status) + ".", ot_screen_message)
	return false
endIf
var object fso = CreateObject("Scripting.FileSystemObject")
var object stream = CreateObject("ADODB.Stream")
var object sh = CreateObject("Shell.Application")
if !fso || !stream || !sh
	Say("Could not unpack the portable update on this computer.", ot_screen_message)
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
	Say("Could not verify the downloaded portable archive.", ot_screen_message)
	return false
endIf
Say("Download complete. Extracting scripts...", ot_screen_message)
var object zipNs = sh.NameSpace(zipPath)
var object dstNs = sh.NameSpace(extractDir)
if !zipNs || !dstNs
	Say("Could not open the downloaded ZIP archive.", ot_screen_message)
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
	var string nestedSrc = extractDir + "\\GoogleWorkspaceForJAWS-" + remoteVer + "-Portable\\Prebuilt\\" + prebuiltSub
	if fso.FileExists(nestedSrc + "\\Gmail.jsb")
		srcDir = nestedSrc
	else
		Say("Extraction did not finish in time.", ot_screen_message)
		return false
	endIf
endIf
var string fileList =
	"GfjRvShared.jss|Gmail.jsb|Gmail.jkm|Gmail.jss|" +
	"calendar.google.com.jsb|calendar.google.com.jkm|calendar.google.com.jss|" +
	"contacts.google.com.jsb|contacts.google.com.jkm|contacts.google.com.jss|" +
	"chat.google.com.jsb|chat.google.com.jkm|chat.google.com.jss"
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
if fso.FileExists(zipPath) fso.DeleteFile(zipPath, true) endIf
if fso.FolderExists(extractDir) fso.DeleteFolder(extractDir, true) endIf
if copied > 0
	Say("Portable script-only update to " + remoteVer + " complete (" + IntToString(copied) + " files updated). Restarting JAWS now.", ot_screen_message)
	Delay(20)
	PerformScriptByName("RestartWithoutDump")
	return true
endIf
Say("No script files were copied.", ot_screen_message)
return false
EndFunction
