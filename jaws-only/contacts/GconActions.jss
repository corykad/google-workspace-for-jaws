; Google Contacts for JAWS 1.3.0 - Contact details reader, streamlined Outlook editor,
; direct field shortcuts, search, labels/views, duplicates, import/export, and Gmail/Calendar integration.

string function GconEditorFieldValue(object ByRef node)
if !node return cscNull endIf
var string v = GconAttr(node, "value")
if !v v = GconAttr(node, "fsText") endIf
if !v v = GetXMLDomNodeText(node) endIf
return GconCleanText(v)
EndFunction

int function GconIsNodeDisabled(object ByRef node)
if !node return true endIf
if GconAttr(node, "disabled") == "true" || GconAttr(node, "aria-disabled") == "true"
	return true
endIf
return false
EndFunction

string function GconGetDetailsHeading(object ByRef doc)
if !doc return cscNull endIf
var object h = doc.selectSingleNode(gconDetailsNameHeading)
if !h h = doc.selectSingleNode("(//MainRegion//Heading[@fsText!=''] | //MainRegion//H1[@fsText!=''] | //Heading[@fsText!=''] | //H1[@fsText!=''])[1]") endIf
return GconCleanText(GconNodeText(h))
EndFunction

string function GconStripPrefix(string text, string prefix)
if StringStartsWith(text, prefix)
	return GconCleanText(StringChopLeft(text, StringLength(prefix)))
endIf
return GconCleanText(text)
EndFunction

; Only numeric Google account indexes are safe to place in a draft URL.
int function GconValidAccountIndex(string idx)
if !idx || StringLength(idx) > 2 return false endIf
while idx
	var string digit = StringLeft(idx, 1)
	if !StringContains("0123456789", digit) return false endIf
	idx = StringChopLeft(idx, 1)
endWhile
return true
EndFunction

; Extract active Google account index ("0", "1", ...) from URL path or native Contacts links.
string function GconDetectAccountIndex(object ByRef doc)
var string p = GetDocumentPath()
if StringStartsWith(p, "/u/")
	var string rest = StringChopLeft(p, 3)
	var int slashPos = StringContains(rest, "/")
	var string idx = rest
	if slashPos > 1 idx = StringLeft(rest, slashPos - 1) endIf
	if GconValidAccountIndex(idx) return idx endIf
endIf
if doc
	var object calLink = doc.selectSingleNode("(//Link[contains(@href,'authuser=')])[1]")
	if calLink
		var string href = GconAttr(calLink, "href")
		var int pos = StringContains(href, "authuser=")
		if pos > 0
			var string tail = StringChopLeft(href, pos + 8)
			var int amp = StringContains(tail, "&")
			if amp > 1 tail = StringLeft(tail, amp - 1) endIf
			if GconValidAccountIndex(tail) return tail endIf
		endIf
	endIf
	var object uLink = doc.selectSingleNode("(//Link[contains(@href,'/u/')])[1]")
	if uLink
		var string uh = GconAttr(uLink, "href")
		var int upos = StringContains(uh, "/u/")
		if upos > 0
			var string ut = StringChopLeft(uh, upos + 2)
			var int us = StringContains(ut, "/")
			if us > 1 ut = StringLeft(ut, us - 1) endIf
			if GconValidAccountIndex(ut) return ut endIf
		endIf
	endIf
endIf
return cscNull
EndFunction

string function GconUrlEncodeParam(string raw)
var string s = GconCleanText(raw)
s = StringReplaceSubStrings(s, "%", "%25")
s = StringReplaceSubStrings(s, "+", "%2B")
s = StringReplaceSubStrings(s, " ", "%20")
s = StringReplaceSubStrings(s, "&", "%26")
s = StringReplaceSubStrings(s, "#", "%23")
return s
EndFunction

; Extract sibling label (e.g. Work, Home, Mobile, Other) inside an urwqv Contact Details row.
string function GconDetailRowLabel(object ByRef urwqvNode, string valueText)
if !urwqvNode return cscNull endIf
var object txts = urwqvNode.selectNodes(".//*[contains(concat(' ',@class,' '),' TU41jc ')]//*[(self::Static or self::Text) and @fsText!='']")
if !txts || !txts.length
	txts = urwqvNode.selectNodes(".//*[(self::Static or self::Text) and @fsText!='']")
endIf
var object t
if txts
	ForEach t in txts
		var string tv = GconCleanText(GconAttr(t, "fsText"))
		if tv && tv != valueText && !StringContainsCaseInsensitive(tv, valueText) && !StringStartsWith(tv, "Copy ") && !StringStartsWith(tv, "Email:") && !StringStartsWith(tv, "Phone:")
			return tv
		endIf
	EndForEach
endIf
return cscNull
EndFunction

; Collect labeled emails or raw pipe-delimited emails from the Contact Details card (or focused list row).
; When pipeMode=1 returns raw emails separated by "|"; when pipeMode=0 returns human-readable "Home a@b.com; Work c@d.com".
string function GconCollectEmails(object ByRef doc, int pipeMode)
if !doc return cscNull endIf
var object scope = doc.selectSingleNode(gconDetailsCard)
if !scope
	if GconIsDetailsPage(doc)
		scope = doc.selectSingleNode("(//MainRegion | //*[@role='main'])[1]")
	else
		var object rows = doc.selectNodes(gconRowContainers)
		var int cur = GconFocusedRowIndex(rows)
		if cur > 0 scope = rows.item(cur - 1) endIf
	endIf
endIf
if !scope return cscNull endIf
var string out = cscNull
var string seen = "|"
; Modern Google Contacts renders emails as Button class='W7Nbnf' Name='Email: addr' (or plain addr in list rows).
var object btns = scope.selectNodes(".//*[(self::Button or self::Link or @role='button' or @role='link') and (contains(concat(' ',@class,' '),' W7Nbnf ') or starts-with(@href,'mailto:')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
var object b
if btns
	ForEach b in btns
		var string raw = GconNodeText(b)
		var string href = GconAttr(b, "href")
		var int isEmail = false
		if StringStartsWith(href, "mailto:") || StringStartsWith(raw, "Email:") || StringContains(raw, "@")
			isEmail = true
		endIf
		if isEmail
			var string addr = GconStripPrefix(raw, "Email:")
			if !addr && StringStartsWith(href, "mailto:")
				addr = GconStripPrefix(href, "mailto:")
			endIf
			if addr && StringContains(addr, "@") && !StringContainsCaseInsensitive(seen, "|" + addr + "|")
				seen = seen + addr + "|"
				if pipeMode
					if out out = out + LIST_ITEM_SEPARATOR endIf
					out = out + addr
				else
					var object urw = b.selectSingleNode("ancestor::*[contains(concat(' ',@class,' '),' urwqv ')][1]")
					var string lbl = GconDetailRowLabel(urw, addr)
					var string entry = addr
					if lbl entry = lbl + ": " + addr endIf
					if out out = out + "; " endIf
					out = out + entry
				endIf
			endIf
		endIf
	EndForEach
endIf
return out
EndFunction

; Collect labeled phone numbers or raw pipe-delimited phones.
string function GconCollectPhones(object ByRef doc, int pipeMode)
if !doc return cscNull endIf
var object scope = doc.selectSingleNode(gconDetailsCard)
if !scope
	if GconIsDetailsPage(doc)
		scope = doc.selectSingleNode("(//MainRegion | //*[@role='main'])[1]")
	else
		var object rows = doc.selectNodes(gconRowContainers)
		var int cur = GconFocusedRowIndex(rows)
		if cur > 0 scope = rows.item(cur - 1) endIf
	endIf
endIf
if !scope return cscNull endIf
var string out = cscNull
var string seen = "|"
var object nodes = scope.selectNodes(".//*[(self::Link or self::Button or @role='link' or @role='button') and (starts-with(@href,'tel:') or starts-with(@aria-label,'Phone:') or starts-with(@fsPrompt,'Phone:')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
var object n
if nodes
	ForEach n in nodes
		var string raw = GconNodeText(n)
		var string href = GconAttr(n, "href")
		var string num = GconStripPrefix(raw, "Phone:")
		if !num && StringStartsWith(href, "tel:")
			num = GconStripPrefix(href, "tel:")
		endIf
		if num && !StringContainsCaseInsensitive(seen, "|" + num + "|")
			seen = seen + num + "|"
			if pipeMode
				if out out = out + LIST_ITEM_SEPARATOR endIf
				out = out + num
			else
				var object urw = n.selectSingleNode("ancestor::*[contains(concat(' ',@class,' '),' urwqv ')][1]")
				var string lbl = GconDetailRowLabel(urw, num)
				var string entry = num
				if lbl entry = lbl + ": " + num endIf
				if out out = out + "; " endIf
				out = out + entry
			endIf
		endIf
	EndForEach
endIf
return out
EndFunction

string function GconCollectAddresses(object ByRef doc)
if !doc return cscNull endIf
var object card = doc.selectSingleNode(gconDetailsCard)
if !card return cscNull endIf
var string out = cscNull
var object rows = card.selectNodes(".//*[contains(concat(' ',@class,' '),' urwqv ') and (.//*[(self::Button or @role='button') and (contains(@aria-label,'Copy address') or contains(@fsText,'Copy address') or contains(@fsPrompt,'Copy address'))] or .//Link[contains(@href,'google.com/maps') or contains(@href,'maps.google.com')])]")
var object r
if rows
	ForEach r in rows
		var object box = r.selectSingleNode(".//*[contains(concat(' ',@class,' '),' TU41jc ')]")
		var string addr = cscNull
		if box
			var object parts = box.selectNodes(".//*[(self::Static or self::Text) and @fsText!='']")
			var object p
			if parts && parts.length
				ForEach p in parts
					var string pv = GconCleanText(GconAttr(p, "fsText"))
					if pv && !StringContainsCaseInsensitive(addr, pv)
						if addr && StringContainsCaseInsensitive(pv, addr)
							addr = pv
						else
							if addr addr = addr + ", " endIf
							addr = addr + pv
						endIf
					endIf
				EndForEach
			endIf
			if !addr addr = GconCleanText(GetXMLDomNodeText(box)) endIf
		else
			var object mLink = r.selectSingleNode(".//Link[contains(@href,'maps')]")
			addr = GconNodeText(mLink)
		endIf
		if addr && !StringContainsCaseInsensitive(out, addr)
			if out out = out + "; " endIf
			out = out + addr
		endIf
	EndForEach
endIf
return out
EndFunction

string function GconCollectBirthday(object ByRef doc)
if !doc return cscNull endIf
var object card = doc.selectSingleNode(gconDetailsCard)
if !card return cscNull endIf
var object rows = card.selectNodes(".//*[contains(concat(' ',@class,' '),' urwqv ') and not(.//*[(self::Button or @role='button') and (@aria-label='Add birthday' or @fsText='Add birthday' or @fsPrompt='Add birthday')])]")
var object r
if rows
	ForEach r in rows
		var string txt = GconCleanText(GetXMLDomNodeText(r))
		if txt && StringContainsCaseInsensitive(txt, "birthday")
			return txt
		endIf
	EndForEach
endIf
return cscNull
EndFunction

string function GconCollectNotes(object ByRef doc)
if !doc return cscNull endIf
var object card = doc.selectSingleNode(gconDetailsCard)
if !card return cscNull endIf
var object rows = card.selectNodes(".//*[contains(concat(' ',@class,' '),' urwqv ') and not(.//*[contains(concat(' ',@class,' '),' W7Nbnf ')]) and not(.//*[(self::Button or @role='button') and (contains(@aria-label,'Copy ') or contains(@fsText,'Copy ') or contains(@fsPrompt,'Copy '))]) and not(.//Link[starts-with(@href,'http') or starts-with(@href,'tel:') or starts-with(@href,'mailto:')])]")
var object r
var string out = cscNull
if rows
	ForEach r in rows
		var string txt = GconCleanText(GetXMLDomNodeText(r))
		if txt && !StringContainsCaseInsensitive(txt, "birthday") && !StringStartsWith(txt, "Add ") && !StringStartsWith(txt, "Last edited") && !StringStartsWith(txt, "Added to contacts")
			if out out = out + "; " endIf
			out = out + txt
		endIf
	EndForEach
endIf
return out
EndFunction

string function GconCollectLabels(object ByRef doc)
if !doc return cscNull endIf
var object bar = doc.selectSingleNode("(//*[contains(concat(' ',@class,' '),' UAXfHc ') or contains(concat(' ',@class,' '),' QQpbQ ')])[1]")
if !bar return cscNull endIf
var object chips = bar.selectNodes(".//*[(self::Link or self::Button or @role='link' or @role='button') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
var object c
var string out = cscNull
if chips
	ForEach c in chips
		var string nm = GconNodeText(c)
		if nm && nm != "Manage labels" && !StringContainsCaseInsensitive(nm, "Manage labels") && !StringStartsWith(nm, "Remove label") && !StringContainsCaseInsensitive(out, nm)
			if out out = out + ", " endIf
			out = out + nm
		endIf
	EndForEach
endIf
return out
EndFunction

string function GconCollectWebsites(object ByRef doc)
if !doc return cscNull endIf
var object card = doc.selectSingleNode(gconDetailsCard)
if !card return cscNull endIf
var object links = card.selectNodes(".//Link[starts-with(@href,'http') and not(contains(@href,'google.com/maps')) and not(contains(@href,'maps.google.com')) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
var object l
var string out = cscNull
if links
	ForEach l in links
		var string v = GconNodeText(l)
		if !v v = GconAttr(l, "href") endIf
		if v && !StringContainsCaseInsensitive(out, v)
			if out out = out + "; " endIf
			out = out + v
		endIf
	EndForEach
endIf
return out
EndFunction

void function GconCaptureEditorSnapshot(object ByRef doc)
gbGconEditorSnapshotValid = false
if !doc return endIf
gsGconInitFirst = GconEditorFieldValue(doc.selectSingleNode(gconEdFirstName))
gsGconInitLast = GconEditorFieldValue(doc.selectSingleNode(gconEdLastName))
gsGconInitCompany = GconEditorFieldValue(doc.selectSingleNode(gconEdCompany))
gsGconInitTitle = GconEditorFieldValue(doc.selectSingleNode(gconEdJobTitle))
gsGconInitEmail = GconEditorFieldValue(doc.selectSingleNode(gconEdEmail))
gsGconInitPhone = GconEditorFieldValue(doc.selectSingleNode(gconEdPhone))
gsGconInitStreet = GconEditorFieldValue(doc.selectSingleNode(gconEdStreet))
gsGconInitBdayMonth = GconEditorFieldValue(doc.selectSingleNode(gconEdBirthdayMonth))
gsGconInitBdayDay = GconEditorFieldValue(doc.selectSingleNode(gconEdBirthdayDay))
gsGconInitBdayYear = GconEditorFieldValue(doc.selectSingleNode(gconEdBirthdayYear))
gsGconInitWebsite = GconEditorFieldValue(doc.selectSingleNode(gconEdWebsite))
gsGconInitNotes = GconEditorFieldValue(doc.selectSingleNode(gconEdNotes))
gbGconEditorSnapshotValid = true
EndFunction

int function GconEditorHasUnsavedChanges(object ByRef doc)
if !doc || !gbGconEditorSnapshotValid return false endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdFirstName)) != gsGconInitFirst return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdLastName)) != gsGconInitLast return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdCompany)) != gsGconInitCompany return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdJobTitle)) != gsGconInitTitle return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdEmail)) != gsGconInitEmail return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdPhone)) != gsGconInitPhone return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdStreet)) != gsGconInitStreet return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdBirthdayMonth)) != gsGconInitBdayMonth return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdBirthdayDay)) != gsGconInitBdayDay return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdBirthdayYear)) != gsGconInitBdayYear return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdWebsite)) != gsGconInitWebsite return true endIf
if GconEditorFieldValue(doc.selectSingleNode(gconEdNotes)) != gsGconInitNotes return true endIf
return false
EndFunction

void function GconClearCardCache()
gsGconCardName = cscNull
gsGconCardEmployment = cscNull
gsGconCardEmails = cscNull
gsGconCardEmailsPipe = cscNull
gsGconCardPhones = cscNull
gsGconCardPhonesPipe = cscNull
gsGconCardAddress = cscNull
gsGconCardBirthday = cscNull
gsGconCardNotes = cscNull
gsGconCardLabels = cscNull
gsGconCardWebsite = cscNull
gsGconCardAccount = cscNull
gsGconCardBodyText = cscNull
gsGconActivePersonPath = cscNull
giGconReaderTabID = 0
ghGconReaderBrowser = Null()
EndFunction

int function GconIsCardSectionLine(string lineText)
var string s = GconCleanText(lineText)
if s == "Name and Employment" || s == "Email Addresses" || s == "Phone Numbers" || s == "Mailing Addresses" || s == "Birthday" || s == "Websites" || s == "Notes" || s == "Labels" || StringContains(s, " - Contact Details")
	return true
endIf
return false
EndFunction

string function GconFormatSemicolonLines(string semiList)
if !semiList return cscNull endIf
var string nl = "\r\n"
return StringReplaceSubStrings(semiList, "; ", nl)
EndFunction

void function GconReopenDetailsCardFromMemory()
if !gsGconCardBodyText return endIf
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
gbGconHelpViewerActive = false
gbGconInDetailsReader = true
if !IsVirtualPCCursor() GconSilentlyToggleVPC(1) endIf
UserBufferClear()
UserBufferAddText(gsGconCardBodyText)
UserBufferActivate()
JAWSTopOfFile()
; Both Help dismissal paths check document ownership before rebuilding this card.
if giGconDetailsHelpRow > 1
	GotoLineNumber(giGconDetailsHelpRow)
endIf
giGconDetailsHelpRow = 0
EndFunction

; Dedicated Structured Contact Details Reader (pure native JAWS Virtual Viewer inside contacts.google.com.jsb).
; Zero webpage clutter, zero ResultsViewer/myExtensions dependency, full Contacts keyboard shortcuts active.
void function GconHandleDetailsOpen(object ByRef doc)
if !doc return endIf
GconClearCardCache()
gbGconHelpViewerActive = false
giGconDetailsHelpRow = 0
gbGconRestoreDetailsAfterHelp = false
gbGconInDetailsReader = true
ghGconReaderBrowser = GetAppMainWindow(GetFocus())
giGconReaderTabID = GconCurrentTabIdentity()
gsGconActivePersonPath = GetDocumentPath()
if !GconReaderOwnsCurrentDocument()
	gbGconInDetailsReader = false
	GconClearCardCache()
	GconFrActual("EnterOpenDetails", "ownership-rejected-page-fallback", true)
	Say("Contact details opened on the page.", ot_screen_message)
	return
endIf
GconFrActual("EnterOpenDetails", "virtual-reader-open", false)
gsGconCardAccount = GconDetectAccountIndex(doc)
var object empNode = doc.selectSingleNode(gconDetailsEmployment)
gsGconCardName = GconGetDetailsHeading(doc)
if !gsGconCardName gsGconCardName = gsGconOriginName endIf
gsGconCardEmployment = GconCleanText(GconNodeText(empNode))
gsGconCardEmails = GconCollectEmails(doc, false)
gsGconCardEmailsPipe = GconCollectEmails(doc, true)
gsGconCardPhones = GconCollectPhones(doc, false)
gsGconCardPhonesPipe = GconCollectPhones(doc, true)
gsGconCardAddress = GconCollectAddresses(doc)
gsGconCardBirthday = GconCollectBirthday(doc)
gsGconCardNotes = GconCollectNotes(doc)
gsGconCardLabels = GconCollectLabels(doc)
gsGconCardWebsite = GconCollectWebsites(doc)

var string nl = "\r\n"
var string body = cscNull
if gsGconCardName
	body = gsGconCardName + " - Contact Details" + nl
else
	body = "Contact Details" + nl
endIf
body = body + "Name and Employment" + nl
if gsGconCardName body = body + "Full name: " + gsGconCardName + nl endIf
if gsGconCardEmployment body = body + "Employment: " + gsGconCardEmployment + nl endIf
if gsGconCardEmails
	body = body + "Email Addresses" + nl + GconFormatSemicolonLines(gsGconCardEmails) + nl
endIf
if gsGconCardPhones
	body = body + "Phone Numbers" + nl + GconFormatSemicolonLines(gsGconCardPhones) + nl
endIf
if gsGconCardAddress
	body = body + "Mailing Addresses" + nl + GconFormatSemicolonLines(gsGconCardAddress) + nl
endIf
if gsGconCardBirthday
	body = body + "Birthday" + nl + gsGconCardBirthday + nl
endIf
if gsGconCardWebsite
	body = body + "Websites" + nl + GconFormatSemicolonLines(gsGconCardWebsite) + nl
endIf
if gsGconCardNotes
	body = body + "Notes" + nl + GconFormatSemicolonLines(gsGconCardNotes) + nl
endIf
if gsGconCardLabels
	body = body + "Labels" + nl + gsGconCardLabels + nl
endIf
body = body + "Shortcuts: Up/Down to read, H for sections, Alt+1 to Alt+9 for direct fields (double-tap copies), Ctrl+Shift+E to edit, Alt+Shift+W to email, Alt+Shift+K to schedule, Escape to return."
gsGconCardBodyText = body

GconArmQuiet(10)
GconArmLiveMute(12)
if UserBufferIsActiveResultsViewer()
	UserBufferDeactivateResultsViewer()
elif UserBufferIsActive()
	UserBufferDeactivate()
endIf
UserBufferClear()
UserBufferAddText(gsGconCardBodyText)
UserBufferActivate()
JAWSTopOfFile()

var string out = "Contact details. "
if gsGconCardName out = out + gsGconCardName endIf
if gsGconCardEmployment out = out + ", " + gsGconCardEmployment endIf
if gsGconCardEmails out = out + ", " + gsGconCardEmails endIf
if gsGconCardPhones out = out + ", " + gsGconCardPhones endIf
GconClearQuiet()
StopSpeech()
Say(out, ot_screen_message)
EndFunction

Script MoveToNextHeading ()
if gbGconHelpViewerActive && UserBufferIsActive()
	var int hSteps = 0
	while hSteps < 250
		var int hPrevRow = GetCursorRow()
		if !NextLine() || GetCursorRow() == hPrevRow
			Say("No more help sections.", ot_screen_message)
			return
		endIf
		hSteps = hSteps + 1
		if StringStartsWith(StringTrimLeadingAndTrailingBlanks(GetLine()), "Section: ")
			StopSpeech()
			SayLine()
			return
		endIf
	endWhile
	Say("No more help sections.", ot_screen_message)
	return
endIf
if GconInDetailsVirtualReader()
	var int steps = 0
	var string prevLine = GetLine()
	while steps < 80
		NextLine()
		steps = steps + 1
		var string curLine = GetLine()
		if curLine == prevLine && steps > 1
			Say("No more contact sections.", ot_screen_message)
			return
		endIf
		if GconIsCardSectionLine(curLine)
			StopSpeech()
			Say(GconCleanText(curLine), ot_screen_message)
			return
		endIf
		prevLine = curLine
	endWhile
	Say("No more contact sections.", ot_screen_message)
	return
endIf
PerformScript MoveToNextHeading()
EndScript

Script MoveToPriorHeading ()
if gbGconHelpViewerActive && UserBufferIsActive()
	var int pSteps = 0
	while pSteps < 250
		var int pPrevRow = GetCursorRow()
		if !PriorLine() || GetCursorRow() == pPrevRow
			JAWSTopOfFile()
			StopSpeech()
			SayLine()
			return
		endIf
		pSteps = pSteps + 1
		if StringStartsWith(StringTrimLeadingAndTrailingBlanks(GetLine()), "Section: ")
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
if GconInDetailsVirtualReader()
	var int steps = 0
	var string prevLine = GetLine()
	while steps < 80
		PriorLine()
		steps = steps + 1
		var string curLine = GetLine()
		if curLine == prevLine && steps > 1
			Say("No previous contact sections.", ot_screen_message)
			return
		endIf
		if GconIsCardSectionLine(curLine)
			StopSpeech()
			Say(GconCleanText(curLine), ot_screen_message)
			return
		endIf
		prevLine = curLine
	endWhile
	Say("No previous contact sections.", ot_screen_message)
	return
endIf
PerformScript MoveToPriorHeading()
EndScript

void function GconHandleEditorOpen(object ByRef doc)
if !doc return endIf
gbGconInDetailsReader = false
gbGconHelpViewerActive = false
gbGconRestoreDetailsAfterHelp = false
GconClearCardCache()
if IsVirtualDocumentViewRestricted() Refresh() endIf
if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
GconCaptureEditorSnapshot(doc)
GconArmQuiet(8)
var object first = doc.selectSingleNode(gconEdFirstName)
if first
	GconFocusNodeByID(GconAttr(first, "fsID"))
endIf
var string initVal = GconEditorFieldValue(first)
StopSpeech()
if initVal
	Say("Contact editor. First name edit: " + initVal, ot_screen_message)
else
	Say("Contact editor. First name edit.", ot_screen_message)
endIf
EndFunction

; After saving, wait for the values that were present in the editor before caching
; the reader. The Details heading can appear before the contact fields arrive.
int function GconSavedDetailsReady(object ByRef doc)
if !doc return false endIf
if gsGconPendingSaveEmail
	var string emails = GconCollectEmails(doc, true)
	if !StringContainsCaseInsensitive(emails, gsGconPendingSaveEmail) return false endIf
endIf
if gsGconPendingSaveCompany
	var object emp = doc.selectSingleNode(gconDetailsEmployment)
	var string employment = GconCleanText(GconNodeText(emp))
	if !StringContainsCaseInsensitive(employment, gsGconPendingSaveCompany) return false endIf
endIf
return true
EndFunction

void function GconHandleSaveConfirm(object ByRef doc)
gbGconEditorSnapshotValid = false
gsGconPendingSaveName = cscNull
GconClearQuiet()
GconArmLiveMute(14)
StopSpeech()
Say("Contact saved.", ot_screen_message)
gbGconAwaitSavedDetails = true
GconStartJob(gconJobOpenDetails, 45, 2)
EndFunction

void function GconHandleSearchSubmit(object ByRef doc)
var object sb = doc.selectSingleNode(gconSearchCombo)
if !sb return endIf
GconArmQuiet(8)
GconFocusNodeByID(GconAttr(sb, "fsID"))
TypeKey("Control+A")
StopSpeech()
Say("Search contacts edit.", ot_screen_message)
EndFunction

; Streamlined Outlook-style Tab order in Contact Editor:
; 1: First name, 2: Last name, 3: Company, 4: Job title, 5: Email, 6: Phone,
; 7: Street / Add address, 8: Birthday month, 9: Birthday day, 10: Birthday year,
; 11: Notes, 12: Save (when enabled).
object function GconEditorSlotNode(object ByRef doc, int slot)
if !doc return Null() endIf
if slot == 1 return doc.selectSingleNode(gconEdFirstName) endIf
if slot == 2 return doc.selectSingleNode(gconEdLastName) endIf
if slot == 3 return doc.selectSingleNode(gconEdCompany) endIf
if slot == 4 return doc.selectSingleNode(gconEdJobTitle) endIf
if slot == 5 return doc.selectSingleNode(gconEdEmail) endIf
if slot == 6 return doc.selectSingleNode(gconEdPhone) endIf
if slot == 7
	var object st = doc.selectSingleNode(gconEdStreet)
	if st return st endIf
	return doc.selectSingleNode(gconEdAddAddress)
endIf
if slot == 8 return doc.selectSingleNode(gconEdBirthdayMonth) endIf
if slot == 9 return doc.selectSingleNode(gconEdBirthdayDay) endIf
if slot == 10 return doc.selectSingleNode(gconEdBirthdayYear) endIf
if slot == 11 return doc.selectSingleNode(gconEdNotes) endIf
if slot == 12
	var object sv = doc.selectSingleNode(gconSaveBtn)
	if sv && !GconIsNodeDisabled(sv) return sv endIf
	return Null()
endIf
return Null()
EndFunction

string function GconEditorSlotLabel(int slot)
if slot == 1 return "First name" endIf
if slot == 2 return "Last name" endIf
if slot == 3 return "Company" endIf
if slot == 4 return "Job title" endIf
if slot == 5 return "Email" endIf
if slot == 6 return "Phone" endIf
if slot == 7 return "Address" endIf
if slot == 8 return "Birthday month" endIf
if slot == 9 return "Birthday day" endIf
if slot == 10 return "Birthday year" endIf
if slot == 11 return "Notes" endIf
if slot == 12 return "Save button" endIf
return "Field"
EndFunction

int function GconEditorTabStep(int dir)
if gbGconSuspended || gbGconNativeTabBypass || !GconInContacts() || InHJDialog() || UserBufferIsActive() || GconIsFocusOnMenu() || GconHasModalDialog()
	return false
endIf
var object doc = GconDoc()
if !doc || !GconIsEditorPage(doc) return false endIf
var int liveID = GetObjectIA2UniqueID(0)
var int curSlot = 0
var int i = 1
while i <= 12
	var object n = GconEditorSlotNode(doc, i)
	if n
		var string nid = GconAttr(n, "fsID")
		if nid && liveID && hexToDec(nid) == liveID
			curSlot = i
		endIf
	endIf
	i = i + 1
endWhile
if curSlot == 0 return false endIf
var int stepCount = 0
var int idx = curSlot
while stepCount < 12
	idx = idx + dir
	if idx > 12 idx = 1 endIf
	if idx < 1 idx = 12 endIf
	stepCount = stepCount + 1
	var object target = GconEditorSlotNode(doc, idx)
	if target
		var string tid = GconAttr(target, "fsID")
		if tid
			GconArmQuiet(6)
			if GconFocusNodeByID(tid)
				var string val = GconEditorFieldValue(target)
				StopSpeech()
				if val && idx != 12
					Say(GconEditorSlotLabel(idx) + ": " + val, ot_screen_message)
				else
					Say(GconEditorSlotLabel(idx), ot_screen_message)
				endIf
				return true
			endIf
			GconClearQuiet()
		endIf
	endIf
endWhile
return false
EndFunction

int function GconJumpEditorField(int fieldNum)
if gbGconSuspended || !GconInContacts() return false endIf
var object doc = GconDoc()
if !doc || !GconIsEditorPage(doc) return false endIf
var object target = Null()
var string label = cscNull
if fieldNum == 1
	target = doc.selectSingleNode(gconEdFirstName)
	label = "First name"
elif fieldNum == 2
	target = doc.selectSingleNode(gconEdEmail)
	label = "Email"
elif fieldNum == 3
	target = doc.selectSingleNode(gconEdPhone)
	label = "Phone"
elif fieldNum == 4
	target = doc.selectSingleNode(gconEdCompany)
	label = "Company"
elif fieldNum == 5
	target = doc.selectSingleNode(gconEdStreet)
	if !target target = doc.selectSingleNode(gconEdAddAddress) endIf
	label = "Address"
elif fieldNum == 6
	target = doc.selectSingleNode(gconEdBirthdayMonth)
	label = "Birthday month"
elif fieldNum == 7
	target = doc.selectSingleNode(gconEdNotes)
	label = "Notes"
elif fieldNum == 8
	target = doc.selectSingleNode(gconEdManageLabels)
	label = "Manage labels"
elif fieldNum == 9
	target = doc.selectSingleNode(gconEdJobTitle)
	label = "Job title"
endIf
if target
	var string tid = GconAttr(target, "fsID")
	if tid
		GconArmQuiet(6)
		if GconFocusNodeByID(tid)
			var string val = GconEditorFieldValue(target)
			StopSpeech()
			if val && fieldNum != 8
				Say(label + ": " + val, ot_screen_message)
			else
				Say(label, ot_screen_message)
			endIf
			return true
		endIf
		GconClearQuiet()
	endIf
endIf
Say(label + " field not available in this contact editor.", ot_screen_message)
return true
EndFunction

; Copy a verified value to clipboard (with chooser when multiple values exist in pipeList).
; Canceling the chooser never modifies the clipboard.
void function GconCopyFieldValue(string label, string singleVal, string pipeList)
var int fromReader = GconInDetailsVirtualReader()
var string toCopy = singleVal
if pipeList && StringContains(pipeList, LIST_ITEM_SEPARATOR)
	var int pick = DlgSelectItemInList(pipeList, "Copy " + label + " to clipboard", false)
	if pick <= 0
		StopSpeech()
		Say("Copy canceled.", ot_screen_message)
		return
	endIf
	toCopy = StringSegment(pipeList, LIST_ITEM_SEPARATOR, pick)
elif pipeList
	toCopy = pipeList
endIf
if !toCopy
	Say(label + " not available to copy.", ot_screen_message)
	return
endIf
if fromReader && !GconReaderOwnsCurrentDocument()
	Say("Contact changed. Copy canceled.", ot_screen_message)
	return
endIf
CopyToClipboard(toCopy)
var string verified = GetClipboardText()
StopSpeech()
if verified == toCopy
	Say("Copied " + label + ": " + toCopy, ot_screen_message)
else
	Say("Could not verify clipboard copy for " + label + ".", ot_error)
endIf
EndFunction

int function GconReadDetailField(int fieldNum)
if gbGconSuspended || !GconInContacts() return false endIf
var string label = cscNull
var string val = cscNull
var string pipeVals = cscNull
if GconInDetailsVirtualReader()
	if fieldNum == 1
		label = "Name"
		val = gsGconCardName
	elif fieldNum == 2
		label = "Email"
		val = gsGconCardEmails
		pipeVals = gsGconCardEmailsPipe
	elif fieldNum == 3
		label = "Phone"
		val = gsGconCardPhones
		pipeVals = gsGconCardPhonesPipe
	elif fieldNum == 4
		label = "Company and title"
		val = gsGconCardEmployment
	elif fieldNum == 5
		label = "Address"
		val = gsGconCardAddress
	elif fieldNum == 6
		label = "Birthday"
		val = gsGconCardBirthday
	elif fieldNum == 7
		label = "Notes"
		val = gsGconCardNotes
	elif fieldNum == 8
		label = "Labels"
		val = gsGconCardLabels
	elif fieldNum == 9
		label = "Website"
		val = gsGconCardWebsite
	endIf
	var int nowR = GetTickCount()
	if val && giGconLastHeaderField == fieldNum && (nowR - giGconLastHeaderTime) <= 900 && val == gsGconLastHeaderVal
		giGconLastHeaderField = 0
		GconCopyFieldValue(label, val, pipeVals)
		return true
	endIf
	giGconLastHeaderField = fieldNum
	giGconLastHeaderTime = nowR
	gsGconLastHeaderVal = val
	StopSpeech()
	if val
		Say(label + ": " + val, ot_screen_message)
	else
		Say(label + " not available.", ot_screen_message)
	endIf
	return true
endIf
var object doc = GconDoc()
if !doc return false endIf
if GconIsEditorPage(doc)
	return GconJumpEditorField(fieldNum)
endIf
var int inDetails = GconIsDetailsPage(doc)
if fieldNum == 1
	label = "Name"
	if inDetails
		val = GconGetDetailsHeading(doc)
	else
		var object rows1 = doc.selectNodes(gconRowContainers)
		var int cur1 = GconFocusedRowIndex(rows1)
		if cur1 > 0
			var object cb1 = rows1.item(cur1 - 1).selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
			val = GconNodeText(cb1)
		endIf
	endIf
elif fieldNum == 2
	label = "Email"
	val = GconCollectEmails(doc, false)
	pipeVals = GconCollectEmails(doc, true)
elif fieldNum == 3
	label = "Phone"
	val = GconCollectPhones(doc, false)
	pipeVals = GconCollectPhones(doc, true)
elif fieldNum == 4
	label = "Company and title"
	if inDetails
		val = GconCleanText(GconNodeText(doc.selectSingleNode(gconDetailsEmployment)))
	endIf
elif fieldNum == 5
	label = "Address"
	if inDetails
		val = GconCollectAddresses(doc)
	endIf
elif fieldNum == 6
	label = "Birthday"
	if inDetails
		val = GconCollectBirthday(doc)
	endIf
elif fieldNum == 7
	label = "Notes"
	if inDetails
		val = GconCollectNotes(doc)
	endIf
elif fieldNum == 8
	label = "Labels"
	if inDetails
		val = GconCollectLabels(doc)
	endIf
elif fieldNum == 9
	label = "Website"
	if inDetails
		val = GconCollectWebsites(doc)
	endIf
endIf
var int now = GetTickCount()
if val && giGconLastHeaderField == fieldNum && (now - giGconLastHeaderTime) <= 900 && val == gsGconLastHeaderVal
	giGconLastHeaderField = 0
	GconCopyFieldValue(label, val, pipeVals)
	return true
endIf
giGconLastHeaderField = fieldNum
giGconLastHeaderTime = now
gsGconLastHeaderVal = val
StopSpeech()
if val
	Say(label + ": " + val, ot_screen_message)
elif !inDetails && fieldNum >= 4
	Say(label + " not shown in list. Press Enter to open contact details.", ot_screen_message)
else
	Say(label + " not available.", ot_screen_message)
endIf
return true
EndFunction

Script GconField1 ()
if GconLearnIsActive() GconLearnHandleAction("field_1") return endIf
if GconReadDetailField(1) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField2 ()
if GconLearnIsActive() GconLearnHandleAction("field_2") return endIf
if GconReadDetailField(2) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField3 ()
if GconLearnIsActive() GconLearnHandleAction("field_3") return endIf
if GconReadDetailField(3) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField4 ()
if GconLearnIsActive() GconLearnHandleAction("field_4") return endIf
if GconReadDetailField(4) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField5 ()
if GconLearnIsActive() GconLearnHandleAction("field_5") return endIf
if GconReadDetailField(5) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField6 ()
if GconLearnIsActive() GconLearnHandleAction("field_6") return endIf
if GconReadDetailField(6) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField7 ()
if GconLearnIsActive() GconLearnHandleAction("field_7") return endIf
if GconReadDetailField(7) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField8 ()
if GconLearnIsActive() GconLearnHandleAction("field_8") return endIf
if GconReadDetailField(8) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GconField9 ()
if GconLearnIsActive() GconLearnHandleAction("field_9") return endIf
if GconReadDetailField(9) return endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script Enter ()
if GconLearnIsActive()
	GconLearnHandleAction("enter")
	return
endIf
if GconCanNavigateList()
	var object doc = GconDoc()
	if doc && !GconIsEditorPage(doc) && !GconIsDetailsPage(doc)
		var object rows = doc.selectNodes(gconRowContainers)
		var int cur = GconFocusedRowIndex(rows)
		if cur > 0
			var object row = rows.item(cur - 1)
			giGconOriginIndex = cur
			gsGconOriginFingerprint = GconRowFingerprint(row)
			gsGconOriginPath = GetDocumentPath()
			var object cb = row.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
			gsGconOriginName = GconNodeText(cb)
			giGconReaderOriginIndex = giGconOriginIndex
			gsGconReaderOriginFingerprint = gsGconOriginFingerprint
			gsGconReaderOriginPath = gsGconOriginPath
			gsGconReaderOriginName = gsGconOriginName
			; Activate the real focusable contact button (dgqZp / d5NbRd-EScbFb-JIbuQc).
			var object clickTarget = row.selectSingleNode(gconRowOpenBtn)
			if !clickTarget clickTarget = row endIf
			GconArmQuiet(16)
			GconArmLiveMute(14)
			GconFrExpect("EnterOpenDetails", "open-details-virtual-reader")
			if GconActivateNodeByID(GconAttr(clickTarget, "fsID"))
				GconStartJob(gconJobOpenDetails, 35, 2)
				return
			endIf
			GconFrActual("EnterOpenDetails", "activate-row-failed", true)
			GconClearQuiet()
		endIf
	endIf
endIf
; Returning to a native person page allows reopening the reader explicitly.
if !InHJDialog() && !UserBufferIsActive() && GconInContacts() && !gbGconSuspended
	if StringContains(GetDocumentPath(), "/person/") && GetObjectRole() == ROLE_SYSTEM_DOCUMENT
		var object personDoc = GconDoc()
		if personDoc && GconIsDetailsPage(personDoc)
			GconHandleDetailsOpen(personDoc)
			return
		endIf
	endIf
endIf
if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
	PerformScript Enter()
elif GetCurrentScriptKeyName()
	TypeCurrentScriptKey()
else
	TypeKey("Enter")
endIf
EndScript

Script UpALevel ()
if GconLearnIsActive()
	GconLearnHandleAction("escape")
	return
endIf
if UserBufferIsActive() && gbGconHelpViewerActive
	gbGconHelpViewerActive = false
	if UserBufferIsActiveResultsViewer()
		UserBufferDeactivateResultsViewer()
	else
		UserBufferDeactivate()
	endIf
	if gbGconRestoreDetailsAfterHelp && GconReaderOwnsCurrentDocument() && gsGconCardBodyText
		gbGconRestoreDetailsAfterHelp = false
		GconReopenDetailsCardFromMemory()
		StopSpeech()
		Say("Returned to Contact Details: " + gsGconCardName + ".", ot_screen_message)
		return
	endIf
	if gbGconRestoreDetailsAfterHelp GconInvalidateReader() endIf
	gbGconRestoreDetailsAfterHelp = false
	if !gbGconHelpPrevVpc && IsVirtualPCCursor()
		GconSilentlyToggleVPC(0)
	endIf
	SayObjectTypeAndText()
	return
endIf
if GconInDetailsVirtualReader()
	gbGconInDetailsReader = false
	UserBufferDeactivate()
	GconClearCardCache()
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	var object docRet = GconDoc()
	var object backFromCard = Null()
	if docRet backFromCard = docRet.selectSingleNode(gconBackBtn) endIf
	if backFromCard
		gbGconReturningFromReader = true
		GconArmQuiet(6)
		GconActivateNodeByID(GconAttr(backFromCard, "fsID"))
		GconStartJob(gconJobReturnList, 30, 1)
		return
	endIf
	StopSpeech()
	Say("Closed contact details.", ot_screen_message)
	return
endIf
if UserBufferIsActive() || InHJDialog()
	PerformScript UpALevel()
	return
endIf
if gbGconSuspended || !GconInContacts()
	PerformScript UpALevel()
	return
endIf
var object doc = GconDoc()
; Exiting Google Contacts Search returns focus cleanly to the contact list.
var string curObjName = StringLower(GconCleanText(GetObjectName(SOURCE_CACHED_DATA)))
if GconInEditor() && StringContains(curObjName, "search") && doc && !GconIsEditorPage(doc)
	var object clrBtn = doc.selectSingleNode(gconClearSearchBtn)
	if clrBtn
		GconArmQuiet(10)
		GconActivateNodeByID(GconAttr(clrBtn, "fsID"))
		GconStartJob(gconJobReturnList, 20, 2)
		StopSpeech()
		Say("Search cleared.", ot_screen_message)
		return
	endIf
	var object sRows = doc.selectNodes(gconRowContainers)
	if sRows && sRows.length
		GconFocusRowByIndex(sRows, 1)
		return
	endIf
endIf
if doc && GconIsEditorPage(doc)
	if GconEditorHasUnsavedChanges(doc)
		var int choice = DlgSelectItemInList("Keep editing|Save changes|Discard changes", "Unsaved changes to this contact", false)
		if choice == 2
			PerformScript GconSaveContact()
			return
		elif choice == 3
			gbGconEditorSnapshotValid = false
			var object bBtn = doc.selectSingleNode(gconBackBtn)
			if bBtn
				GconArmQuiet(14)
				GconActivateNodeByID(GconAttr(bBtn, "fsID"))
			endIf
			GconStartJob(gconJobConfirmDiscard, 35, 2)
			return
		else
			StopSpeech()
			Say("Continuing to edit contact.", ot_screen_message)
			return
		endIf
	endIf
	gbGconEditorSnapshotValid = false
	var object backEd = doc.selectSingleNode(gconBackBtn)
	if backEd
		GconArmQuiet(10)
		GconActivateNodeByID(GconAttr(backEd, "fsID"))
		GconStartJob(gconJobReturnList, 25, 2)
		return
	endIf
endIf
if gbGconInDetailsReader || (doc && GconIsDetailsPage(doc))
	gbGconInDetailsReader = false
	gsGconActivePersonPath = cscNull
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	var object backDet = doc.selectSingleNode(gconBackBtn)
	if backDet
		GconArmQuiet(10)
		GconActivateNodeByID(GconAttr(backDet, "fsID"))
		GconStartJob(gconJobReturnList, 25, 2)
		return
	endIf
endIf
TypeKey("Escape")
EndScript

Script Tab ()
if GconLearnIsActive()
	GconLearnHandleAction("tab")
	return
endIf
if GconEditorTabStep(1) return endIf
if IsVirtualPCCursor() || InHJDialog() || UserBufferIsActive()
	PerformScript Tab()
else
	TypeKey("Tab")
endIf
EndScript

Script ShiftTab ()
if GconLearnIsActive()
	GconLearnHandleAction("shift_tab")
	return
endIf
if GconEditorTabStep(-1) return endIf
if IsVirtualPCCursor() || InHJDialog() || UserBufferIsActive()
	PerformScript ShiftTab()
else
	TypeKey("Shift+Tab")
endIf
EndScript

Script GconToggleEditorTabMode ()
if GconLearnIsActive()
	GconLearnHandleAction("tab_mode")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
gbGconNativeTabBypass = !gbGconNativeTabBypass
StopSpeech()
if gbGconNativeTabBypass
	Say("Full Google Contacts Tab order enabled.", ot_screen_message)
else
	Say("Streamlined Outlook Tab order enabled.", ot_screen_message)
endIf
EndScript

Script GconAdvancedOptions ()
if GconLearnIsActive()
	GconLearnHandleAction("adv_options")
	return
endIf
if gbGconSuspended || !GconInContacts()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GconDoc()
if !doc || !GconIsEditorPage(doc)
	Say("Open the contact editor first to use Advanced Options.", ot_screen_message)
	return
endIf
var string items =
	"Manage labels|Add email|Add phone|Add address|Show more fields|Add to favorites|Set contact photo"
var int choice = DlgSelectItemInList(items, "Contact Editor - Advanced Options", false)
if choice <= 0 return endIf
var string targetName = cscNull
if choice == 1 targetName = "Manage labels"
elif choice == 2 targetName = "Add email"
elif choice == 3 targetName = "Add phone"
elif choice == 4 targetName = "Add address"
elif choice == 5 targetName = "Show more"
elif choice == 6 targetName = "Add to favorites"
elif choice == 7 targetName = "Set contact photo"
endIf
var object btn = doc.selectSingleNode("(//*[(self::Button or @role='button') and (@aria-label='" + targetName + "' or @fsText='" + targetName + "' or @fsPrompt='" + targetName + "') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
if btn
	GconActivateNodeByID(GconAttr(btn, "fsID"))
	StopSpeech()
	Say("Activated " + targetName + ".", ot_screen_message)
else
	Say(targetName + " is not available here.", ot_screen_message)
endIf
EndScript

Script GconNewContact ()
if GconLearnIsActive()
	GconLearnHandleAction("new_contact")
	return
endIf
if gbGconSuspended
	TypeKey("Control+N")
	return
endIf
if !GconInContacts()
	if GetObjectSubtypeCode() != wt_edit &&
		StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), "Google Contacts")
		Say("Google Contacts tab is settling. Press Control+N again in a moment, or Control+Alt+N for a new browser window.", ot_screen_message)
		return
	endIf
	TypeKey("Control+N")
	return
endIf
var object doc = GconDoc()
if !doc return endIf
if GconIsEditorPage(doc)
	GconJumpEditorField(1)
	return
endIf
var object btn = doc.selectSingleNode(gconCreateBtn)
if btn
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconArmQuiet(16)
	GconFocusNodeByID(GconAttr(btn, "fsID"))
	TypeKey("Enter")
	; Create contact opens a 2-item menu (Create a contact / Create multiple contacts); select Create a contact automatically.
	GconStartJob(gconJobCreateMenu, 30, 3)
else
	Say("Create contact control not found. Open the Main menu if the sidebar is hidden.", ot_error)
endIf
EndScript

Script GconEditContact ()
if GconLearnIsActive()
	GconLearnHandleAction("edit_contact")
	return
endIf
if gbGconSuspended || !GconInContacts()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
if GconInDetailsVirtualReader()
	gbGconInDetailsReader = false
	UserBufferDeactivate()
	GconClearCardCache()
endIf
var object doc = GconDoc()
if !doc return endIf
if GconIsEditorPage(doc)
	GconJumpEditorField(1)
	return
endIf
var object editBtn = Null()
if GconIsDetailsPage(doc)
	editBtn = doc.selectSingleNode(gconEditBtn)
else
	var object rows = doc.selectNodes(gconRowContainers)
	var int cur = GconFocusedRowIndex(rows)
	if cur > 0
		var object row = rows.item(cur - 1)
		giGconOriginIndex = cur
		gsGconOriginFingerprint = GconRowFingerprint(row)
		var object cb = row.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
		gsGconOriginName = GconNodeText(cb)
		giGconReaderOriginIndex = giGconOriginIndex
		gsGconReaderOriginFingerprint = gsGconOriginFingerprint
		gsGconReaderOriginName = gsGconOriginName
		editBtn = row.selectSingleNode(".//*[(self::Button or @role='button') and (@aria-label='Edit contact' or @fsText='Edit contact' or @fsPrompt='Edit contact')]")
	endIf
endIf
if editBtn
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconArmQuiet(14)
	var string editId = GconAttr(editBtn, "fsID")
	if GconIsDetailsPage(doc)
		GconActivateNodeByID(editId)
	else
		; On list rows, hover Edit contact button activates reliably via focus + Enter.
		GconFocusNodeByID(editId)
		TypeKey("Enter")
	endIf
	GconStartJob(gconJobOpenEditor, 35, 2)
else
	Say("Focus an editable contact first. Organization directory entries may be read-only.", ot_screen_message)
endIf
EndScript

Script GconSaveContact ()
if GconLearnIsActive()
	GconLearnHandleAction("save_contact")
	return
endIf
if gbGconSuspended
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
if !GconInContacts()
	if GetObjectSubtypeCode() != wt_edit &&
		StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), "Google Contacts")
		Say("Open or create a contact before saving.", ot_screen_message)
		return
	endIf
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GconDoc()
if !doc || !GconIsEditorPage(doc)
	Say("Open or create a contact before saving.", ot_screen_message)
	return
endIf
var object saveBtn = doc.selectSingleNode(gconSaveBtn)
if !saveBtn
	Say("Save button not available.", ot_error)
	return
endIf
if GconIsNodeDisabled(saveBtn)
	Say("Nothing to save yet. Enter contact information first.", ot_screen_message)
	return
endIf
var string fName = GconEditorFieldValue(doc.selectSingleNode(gconEdFirstName))
var string lName = GconEditorFieldValue(doc.selectSingleNode(gconEdLastName))
var string cName = GconEditorFieldValue(doc.selectSingleNode(gconEdCompany))
var string eName = GconEditorFieldValue(doc.selectSingleNode(gconEdEmail))
gsGconPendingSaveEmail = eName
gsGconPendingSaveCompany = cName
if fName && lName
	gsGconPendingSaveName = fName + " " + lName
elif fName
	gsGconPendingSaveName = fName
elif lName
	gsGconPendingSaveName = lName
elif cName
	gsGconPendingSaveName = cName
else
	gsGconPendingSaveName = eName
endIf
gbGconLiveSaveConfirmed = false
GconArmQuiet(16)
GconArmLiveMute(20)
if GconActivateNodeByID(GconAttr(saveBtn, "fsID"))
	GconStartJob(gconJobConfirmSave, 45, 2)
else
	GconClearQuiet()
	Say("Could not activate the Save button.", ot_error)
endIf
EndScript

Script GconSearch ()
if GconLearnIsActive()
	GconLearnHandleAction("search")
	return
endIf
if gbGconSuspended
	TypeKey("Control+E")
	return
endIf
if !GconInContacts()
	if GetObjectSubtypeCode() != wt_edit &&
		StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), "Google Contacts")
		Say("Google Contacts tab is settling. Try again in a moment.", ot_screen_message)
		return
	endIf
	TypeKey("Control+E")
	return
endIf
var object doc = GconDoc()
if !doc return endIf
var object sb = doc.selectSingleNode(gconSearchCombo)
if sb
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	gbGconInDetailsReader = false
	GconHandleSearchSubmit(doc)
else
	Say("Contacts search field not found.", ot_error)
endIf
EndScript

Script GconViewsAndLabels ()
if GconLearnIsActive()
	GconLearnHandleAction("views_labels")
	return
endIf
if gbGconSuspended || !GconInContacts()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GconDoc()
if !doc return endIf
var object links = doc.selectNodes(gconSidebarLinks)
if !links || !links.length
	Say("Contacts navigation sidebar not exposed. Open the Main menu to show views and labels.", ot_screen_message)
	return
endIf
var int count = 0
var string labels = cscNull
var stringArray ids = new stringArray[links.length + 1]
var stringArray names = new stringArray[links.length + 1]
var object l
ForEach l in links
	var string nm = GconNodeText(l)
	var string lid = GconAttr(l, "fsID")
	if nm && lid
		count = count + 1
		ids[count] = lid
		names[count] = nm
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		labels = labels + StringReplaceSubStrings(nm, LIST_ITEM_SEPARATOR, " ")
	endIf
EndForEach
var object createLblBtn = doc.selectSingleNode("(//*[(self::Button or @role='button') and (@aria-label='Create label' or @fsText='Create label' or @fsPrompt='Create label') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
if createLblBtn
	var string clid = GconAttr(createLblBtn, "fsID")
	if clid
		count = count + 1
		ids[count] = clid
		names[count] = "Create label"
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		labels = labels + "Create new label"
	endIf
endIf
if !count
	Say("No contact views or labels found.", ot_screen_message)
	return
endIf
var int choice = DlgSelectItemInList(labels, "Google Contacts - Views and Labels", false)
if choice >= 1 && choice <= count
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconActivateNodeByID(ids[choice])
	StopSpeech()
	Say("Opened " + names[choice] + ".", ot_screen_message)
	if names[choice] != "Create label"
		gsGconOriginFingerprint = cscNull
		gsGconOriginName = cscNull
		giGconOriginIndex = 1
		GconStartJob(gconJobReturnList, 30, 4)
	endIf
endIf
EndScript

Script GconMergeAndFix ()
if GconLearnIsActive()
	GconLearnHandleAction("merge_fix")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
var object doc = GconDoc()
if !doc return endIf
var object mLink = doc.selectSingleNode("(//Link[contains(concat(' ',@class,' '),' V0CX1c ') and contains(@fsText,'Merge')])[1]")
if !mLink mLink = doc.selectSingleNode("(//Link[contains(@aria-label,'Merge')])[1]") endIf
if mLink
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconActivateNodeByID(GconAttr(mLink, "fsID"))
	StopSpeech()
	Say("Opened Merge and fix for duplicate suggestions. Review each suggestion carefully before accepting.", ot_screen_message)
else
	Say("Merge and fix link not found in the sidebar.", ot_screen_message)
endIf
EndScript

Script GconToggleSelect ()
if GconLearnIsActive()
	GconLearnHandleAction("select")
	return
endIf
if !GconCanNavigateList()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GconDoc()
if !doc || GconIsEditorPage(doc) || GconIsDetailsPage(doc) return endIf
var object rows = doc.selectNodes(gconRowContainers)
var int cur = GconFocusedRowIndex(rows)
if cur > 0
	var object row = rows.item(cur - 1)
	var object cb = row.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
	if cb
		var int wasChecked = (GconAttr(cb, "checked") == "true" || GconAttr(cb, "aria-checked") == "true")
		GconInvalidateListCache()
		GconArmQuiet(5)
		GconArmLiveMute(8)
		GconActivateNodeByID(GconAttr(cb, "fsID"))
		StopSpeech()
		if wasChecked
			Say("Unselected " + GconNodeText(cb) + ".", ot_screen_message)
		else
			Say("Selected " + GconNodeText(cb) + ".", ot_screen_message)
		endIf
		return
	endIf
endIf
EndScript

void function GconDoDelete()
GconInvalidateListCache()
if gbGconSuspended || !GconInContacts() || GconInEditor() || GconIsFocusOnMenu() || GconHasModalDialog()
	PerformScript JAWSDelete()
	return
endIf
var int wasVirtualReader = GconInDetailsVirtualReader()
var int targetTab = GconCurrentTabIdentity()
var handle targetBrowser = GetAppMainWindow(GetFocus())
var string targetPath = GetDocumentPath()
var string rowIdentity = cscNull
if wasVirtualReader
	gbGconInDetailsReader = false
	UserBufferDeactivate()
endIf
var object doc = GconDoc()
if !doc return endIf
var int inDetails = GconIsDetailsPage(doc)
var int selCount = 0
if !inDetails selCount = GconSelectedCount(doc) endIf
var string targetName = cscNull
var object focusedRow = Null()
if inDetails
	targetName = GconGetDetailsHeading(doc)
elif selCount == 0
	var object rows = doc.selectNodes(gconRowContainers)
	var int cur = GconFocusedRowIndex(rows)
	if cur > 0
		focusedRow = rows.item(cur - 1)
		rowIdentity = GconRowFingerprint(focusedRow)
		var object cb = focusedRow.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
		targetName = GconNodeText(cb)
	endIf
endIf
if !inDetails && selCount == 0 && !focusedRow
	Say("Focus or select a specific contact before deleting.", ot_screen_message)
	return
endIf
var string promptText = cscNull
if selCount > 1
	promptText = "Delete " + IntToString(selCount) + " selected contacts? They will move to Trash."
elif selCount == 1
	promptText = "Delete 1 selected contact? It will move to Trash."
else
	if !targetName targetName = "this contact" endIf
	promptText = "Delete " + targetName + "? It will move to Trash."
endIf
var int confirm = DlgSelectItemInList("Cancel|Confirm delete", promptText, false)
if confirm != 2
	if wasVirtualReader && GconReaderOwnsCurrentDocument() && gsGconCardBodyText
		GconReopenDetailsCardFromMemory()
	endIf
	StopSpeech()
	Say("Delete canceled.", ot_screen_message)
	return
endIf
; Dialog dismissal can return to a different document or row.
if !targetTab || targetTab != GconCurrentTabIdentity() || targetBrowser != GetAppMainWindow(GetFocus()) || !targetPath || targetPath != GetDocumentPath() || !GconInContacts()
	GconInvalidateReader()
	Say("Contact context changed. Delete canceled.", ot_screen_message)
	return
endIf
doc = GconDoc()
if !doc || GconIsDetailsPage(doc) != inDetails || (!inDetails && GconSelectedCount(doc) != selCount)
	Say("Contact selection changed. Delete canceled.", ot_screen_message)
	return
endIf
if rowIdentity
	var object liveRows = doc.selectNodes(gconRowContainers)
	var int liveRow = GconFocusedRowIndex(liveRows)
	if liveRow <= 0
		Say("Contact focus changed. Delete canceled.", ot_screen_message)
		return
	endIf
	focusedRow = liveRows.item(liveRow - 1)
	if GconRowFingerprint(focusedRow) != rowIdentity
		Say("Contact focus changed. Delete canceled.", ot_screen_message)
		return
	endIf
endIf
GconClearCardCache()
gsGconPendingDeleteName = targetName
gbGconLiveDeleteConfirmed = false
var object delBtn = Null()
if inDetails || selCount
	delBtn = doc.selectSingleNode("(//*[(self::Button or @role='button') and (@aria-label='Delete' or @fsText='Delete' or @fsPrompt='Delete') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
endIf
if delBtn
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconArmQuiet(12)
	GconActivateNodeByID(GconAttr(delBtn, "fsID"))
	GconStartJob(gconJobConfirmDelete, 30, 2)
	return
endIf
if focusedRow
	var object moreBtn = focusedRow.selectSingleNode(".//*[(self::Button or @role='button') and (@aria-label='More actions' or @fsPrompt='More actions' or @fsText='More actions' or @label='More actions')]")
	if moreBtn && GconFocusNodeByID(GconAttr(moreBtn, "fsID"))
		TypeKey("Enter")
		StopSpeech()
		Say("Opened More actions menu for " + targetName + ". Choose Delete to move to Trash.", ot_screen_message)
		return
	endIf
endIf
Say("Could not locate Delete control for the focused contact.", ot_error)
EndFunction

Script JAWSDelete ()
if GconLearnIsActive()
	GconLearnHandleAction("delete")
	return
endIf
if GconInEditor() || !GconInContacts() || gbGconSuspended
	PerformScript JAWSDelete()
	return
endIf
GconDoDelete()
EndScript

Script GconDeleteContact ()
if GconLearnIsActive()
	GconLearnHandleAction("delete")
	return
endIf
GconDoDelete()
EndScript

Script GconUndo ()
if GconLearnIsActive()
	GconLearnHandleAction("undo")
	return
endIf
if gbGconSuspended || !GconInContacts() || GconInEditor()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GconDoc()
if doc
	var object uBtn = doc.selectSingleNode(gconUndoBtn)
	if uBtn && GconActivateNodeByID(GconAttr(uBtn, "fsID"))
		StopSpeech()
		Say("Undo activated.", ot_screen_message)
		return
	endIf
endIf
Say("No Undo action is currently available.", ot_screen_message)
EndScript

Script GconImportExport ()
if GconLearnIsActive()
	GconLearnHandleAction("import_export")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
var object doc = GconDoc()
if !doc return endIf
var int choice = DlgSelectItemInList("Import contacts (CSV or vCard)|Export contacts|Print contacts", "Google Contacts - Import, Export, and Print", false)
if choice <= 0 return endIf
var string lbl = "Import"
if choice == 2 lbl = "Export"
elif choice == 3 lbl = "Print"
endIf
var object btn = doc.selectSingleNode("(//*[(self::Button or @role='button') and (@aria-label='" + lbl + "' or @fsText='" + lbl + "' or @fsPrompt='" + lbl + "') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
if btn
	GconActivateNodeByID(GconAttr(btn, "fsID"))
	StopSpeech()
	Say("Opened " + lbl + " dialog.", ot_screen_message)
elif choice == 2 && GconSelectedCount(doc) > 0
	; Google places Export in the selection toolbar's More actions menu.
	var object more = doc.selectSingleNode("(//*[contains(concat(' ',@class,' '),' H1IxX ')]//*[(self::Button or @role='button') and (@aria-label='More actions' or @fsText='More actions' or @fsPrompt='More actions')])[1]")
	if more && GconFocusNodeByID(GconAttr(more, "fsID"))
		TypeKey("Enter")
		GconStartJob(gconJobExportMenu, 25, 2)
	else
		Say("Selected contacts Export control is not visible in this view.", ot_screen_message)
	endIf
else
	Say(lbl + " control is not visible in this view.", ot_screen_message)
endIf
EndScript

; Google Contacts can store incomplete values. Drafts require one address
; with both parts present. Leave any stored text readable in Contact Details.
int function GconUsableDraftAddress(string address)
if !address || StringContains(address, " ") return false endIf
var int atPos = StringContains(address, "@")
if atPos <= 1 || atPos >= StringLength(address) return false endIf
return !StringContains(StringChopLeft(address, atPos), "@")
EndFunction

string function GconPickVerifiedEmail(object ByRef doc)
var string pipeEmails = cscNull
if GconInDetailsVirtualReader()
	pipeEmails = gsGconCardEmailsPipe
elif doc
	pipeEmails = GconCollectEmails(doc, true)
endIf
if !pipeEmails return cscNull endIf
var string choices = cscNull
var int i
for i = 1 to StringSegmentCount(pipeEmails, LIST_ITEM_SEPARATOR)
	var string candidate = StringSegment(pipeEmails, LIST_ITEM_SEPARATOR, i)
	if GconUsableDraftAddress(candidate)
		if choices choices = choices + LIST_ITEM_SEPARATOR endIf
		choices = choices + candidate
	endIf
endFor
if !choices return cscNull endIf
if !StringContains(choices, LIST_ITEM_SEPARATOR) return choices endIf
var int pick = DlgSelectItemInList(choices, "Choose email address", false)
if pick <= 0 return cscNull endIf
return StringSegment(choices, LIST_ITEM_SEPARATOR, pick)
EndFunction

; Unknown account must never silently become account 0. Offer a deliberate
; index selection or copy-only fallback when the Contacts URL has no index.
string function GconChooseIntegrationAccount(string detected, string email, int fromReader)
if detected return detected endIf
var int pick = DlgSelectItemInList("Account 0|Account 1|Account 2|Account 3|Copy address and choose account manually|Cancel", "Google account not verified - choose an account index", false)
if pick >= 1 && pick <= 4 return IntToString(pick - 1) endIf
if pick == 5
	if fromReader && !GconReaderOwnsCurrentDocument() return cscNull endIf
	CopyToClipboard(email)
	if GetClipboardText() == email
		Say("Copied " + email + ". Open the intended account manually.", ot_screen_message)
	else
		Say("Could not verify clipboard copy for " + email + ".", ot_error)
	endIf
endIf
return cscNull
EndFunction

Script GconEmailContact ()
if GconLearnIsActive()
	GconLearnHandleAction("email_contact")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
var int fromReader = GconInDetailsVirtualReader()
var object doc = Null()
if !fromReader doc = GconDoc() endIf
var string email = GconPickVerifiedEmail(doc)
if !email
	Say("No usable email address selected for a Gmail draft.", ot_screen_message)
	return
endIf
var string acct = cscNull
if fromReader && !GconReaderOwnsCurrentDocument() return endIf
if fromReader
	acct = gsGconCardAccount
else
	acct = GconDetectAccountIndex(doc)
endIf
acct = GconChooseIntegrationAccount(acct, email, fromReader)
if !acct return endIf
var int confirm = DlgSelectItemInList("Open Gmail Compose draft (account " + acct + ", will NOT send automatically)|Copy email address only (" + email + ")|Cancel", "Email " + email, false)
if fromReader && !GconReaderOwnsCurrentDocument() return endIf
if confirm == 1
	if GconInDetailsVirtualReader() GconInvalidateReader() endIf
	StopSpeech()
	Say("Opening Gmail Compose draft for " + email + ". Nothing will be sent automatically.", ot_screen_message)
	Run("https://mail.google.com/mail/u/" + acct + "/?view=cm&fs=1&to=" + GconUrlEncodeParam(email))
elif confirm == 2
	CopyToClipboard(email)
	StopSpeech()
	if GetClipboardText() == email
		Say("Copied " + email + " to clipboard.", ot_screen_message)
	else
		Say("Could not verify clipboard copy for " + email + ".", ot_error)
	endIf
else
	StopSpeech()
	Say("Canceled.", ot_screen_message)
endIf
EndScript

Script GconScheduleWithContact ()
if GconLearnIsActive()
	GconLearnHandleAction("schedule_contact")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
var int fromReader = GconInDetailsVirtualReader()
var object doc = Null()
if !fromReader doc = GconDoc() endIf
var string email = GconPickVerifiedEmail(doc)
if !email
	Say("No usable email address selected for a Calendar draft.", ot_screen_message)
	return
endIf
var string acct = cscNull
if fromReader && !GconReaderOwnsCurrentDocument() return endIf
if fromReader
	acct = gsGconCardAccount
else
	acct = GconDetectAccountIndex(doc)
endIf
acct = GconChooseIntegrationAccount(acct, email, fromReader)
if !acct return endIf
var int confirm = DlgSelectItemInList("Open draft Calendar appointment (account " + acct + ", will NOT save or send invitations)|Copy email address only (" + email + ")|Cancel", "Schedule meeting with " + email, false)
if fromReader && !GconReaderOwnsCurrentDocument() return endIf
if confirm == 1
	if GconInDetailsVirtualReader() GconInvalidateReader() endIf
	StopSpeech()
	Say("Opening draft Google Calendar appointment with " + email + ". Nothing will be saved or sent automatically.", ot_screen_message)
	Run("https://calendar.google.com/calendar/u/" + acct + "/r/eventedit?add=" + GconUrlEncodeParam(email))
elif confirm == 2
	CopyToClipboard(email)
	StopSpeech()
	if GetClipboardText() == email
		Say("Copied " + email + " to clipboard.", ot_screen_message)
	else
		Say("Could not verify clipboard copy for " + email + ".", ot_error)
	endIf
else
	StopSpeech()
	Say("Canceled.", ot_screen_message)
endIf
EndScript

Script GconStatusSummary ()
if GconLearnIsActive()
	GconLearnHandleAction("status")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
var object doc = GconDoc()
if !doc return endIf
if GconIsEditorPage(doc)
	var string tabMode = "Streamlined Outlook Tab order"
	if gbGconNativeTabBypass tabMode = "Full Native Tab order" endIf
	StopSpeech()
	Say("Contact editor. " + tabMode + ".", ot_screen_message)
	return
endIf
if GconIsDetailsPage(doc)
	var string nm = GconGetDetailsHeading(doc)
	StopSpeech()
	Say("Contact details: " + nm + ".", ot_screen_message)
	return
endIf
var object rows = doc.selectNodes(gconRowContainers)
var int total = 0
if rows total = rows.length endIf
var int cur = GconFocusedRowIndex(rows)
var int sel = GconSelectedCount(doc)
StopSpeech()
Say("Google Contacts list, " + IntToString(total) + " visible contacts, position " + IntToString(cur) + ", " + IntToString(sel) + " selected.", ot_screen_message)
EndScript

Script GconNewBrowserWindow ()
if InHJDialog() || UserBufferIsActive() return endIf
TypeKey("Control+N")
EndScript

Script GconToggleStandalone ()
if GconLearnIsActive()
	GconLearnHandleAction("toggle_standalone")
	return
endIf
if !IsOnWebPage()
	Say("Google Contacts scripts loaded. Focus is outside the web page.", ot_screen_message)
	return
endIf
if !GconInContacts()
	Say("Google Contacts scripts loaded. Focus is outside contacts.google.com.", ot_screen_message)
	return
endIf
gbGconSuspended = !gbGconSuspended
StopSpeech()
if gbGconSuspended
	Say("Google Contacts for JAWS suspended. Press Alt+Shift+L to resume.", ot_screen_message)
else
	GconScheduleVpcOff()
	Say("Google Contacts for JAWS resumed.", ot_screen_message)
endIf
EndScript

Script GconProfileCheck ()
StopSpeech()
Say("Google Contacts standalone " + gconVersion + " diagnostic. Domain " + GetDomainName() + ", virtual " + IntToString(IsVirtualPCCursor()) + ", forms " + IntToString(IsFormsModeActive()) + ", details " + IntToString(gbGconInDetailsReader) + ", tab " + IntToString(GetTabID()) + ", observed tab " + IntToString(GconCurrentTabIdentity()) + ", reader tab " + IntToString(giGconReaderTabID) + ", tab events " + IntToString(giGconTabEventCount) + ", suspended " + IntToString(gbGconSuspended) + ".", ot_screen_message)
EndScript
