; Google Calendar for JAWS 1.0.0 — Event details, creation, editing, deletion, RSVP, meeting links, and calendars.

string function GcalBuildEventSummary(object ByRef dlg)
if !dlg return cscNull endIf
var string dot1 = MakeCharacterFromValue(8901)
var string dot2 = MakeCharacterFromValue(183)
var string dot3 = MakeCharacterFromValue(8226)
var object nodes = dlg.selectNodes(".//Static[@fsText!=''] | .//Heading[@fsText!='']")
var object n
var string out, string lastText
var int count = 0
ForEach n in nodes
	var string t = GcalCleanText(GcalAttr(n, "fsText"))
	if t && t != lastText && t != dot1 && t != dot2 && t != dot3 &&
		!StringStartsWith(t, "Show additional") && !StringStartsWith(t, "Copy guest")
		if count < 10
			if out out = out + ", " endIf
			out = out + t
			count = count + 1
		endIf
		lastText = t
	endIf
EndForEach
return out
EndFunction

void function GcalHandleEventDetailsOpen(object ByRef doc)
var object dlg = doc.selectSingleNode(gcalPopupDialog)
if !dlg
	GcalClearQuiet()
	return
endIf
var string summary = GcalBuildEventSummary(dlg)
var object firstStatic = dlg.selectSingleNode("(.//Static[@fsID and @fsText!=''])[1]")
var string contentID = GcalAttr(firstStatic, "fsID")
gbGcalInDetailsReader = true
GcalArmQuiet(10)
GcalSilentlyToggleVPC(1)
var string dlgID = GcalAttr(dlg, "fsID")
if dlgID
	var int decID = hexToDec(dlgID)
	var intArray ids = new intArray[1]
	ids[1] = decID
	RestrictToElementsWithUniqueIDs(ids, 1)
	if contentID
		gsGcalDetailsContentID = contentID
		MoveToElementWithUniqueID(hexToDec(contentID))
	else
		gsGcalDetailsContentID = dlgID
		MoveToElementWithUniqueID(decID)
	endIf
endIf
GcalClearQuiet()
StopSpeech()
if summary
	Say("Event details. " + summary, ot_screen_message)
else
	Say("Event details opened.", ot_screen_message)
endIf
GcalStartJob(gcalJobDetailsPosition, 1, 2)
EndFunction

void function GcalHandleEditOpen(object ByRef doc)
var object editBtn = doc.selectSingleNode(gcalPopupEditBtn)
if !editBtn
	if gbGcalOpenedPopupForAction
		gbGcalOpenedPopupForAction = false
		GcalArmQuiet(16)
		var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
		if closeBtn GcalActivateNodeByID(GcalAttr(closeBtn, "fsID")) endIf
	else
		GcalClearQuiet()
	endIf
	StopSpeech()
	Say("This event cannot be edited.", ot_screen_message)
	return
endIf
gbGcalOpenedPopupForAction = false
gbGcalInDetailsReader = false
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
GcalActivateNodeByID(GcalAttr(editBtn, "fsID"))
GcalStartJob(gcalJobNewEvent, 30, 2)
EndFunction

void function GcalHandleDeletePopup(object ByRef doc)
var object delBtn = doc.selectSingleNode(gcalPopupDeleteBtn)
if !delBtn
	if gbGcalOpenedPopupForAction
		gbGcalOpenedPopupForAction = false
		GcalArmQuiet(16)
		var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
		if closeBtn GcalActivateNodeByID(GcalAttr(closeBtn, "fsID")) endIf
	else
		GcalClearQuiet()
	endIf
	StopSpeech()
	Say("This event cannot be deleted.", ot_screen_message)
	return
endIf
gbGcalOpenedPopupForAction = false
gbGcalInDetailsReader = false
if IsVirtualPCCursor()
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	GcalSilentlyToggleVPC(0)
endIf
GcalArmQuiet(18)
GcalArmLiveMute(25)
GcalActivateNodeByID(GcalAttr(delBtn, "fsID"))
GcalStartJob(gcalJobConfirmDeleteDone, 25, 2)
EndFunction

void function GcalHandleRsvpPopup(object ByRef doc)
var object yesBtn = doc.selectSingleNode(gcalPopupRsvpYes)
var object noBtn = doc.selectSingleNode(gcalPopupRsvpNo)
var object maybeBtn = doc.selectSingleNode(gcalPopupRsvpMaybe)
if !yesBtn && !noBtn && !maybeBtn
	if gbGcalOpenedPopupForAction
		gbGcalOpenedPopupForAction = false
		GcalArmQuiet(16)
		var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
		if closeBtn GcalActivateNodeByID(GcalAttr(closeBtn, "fsID")) endIf
	else
		GcalClearQuiet()
	endIf
	StopSpeech()
	Say("This event has no R S V P options.", ot_screen_message)
	return
endIf
var string labels = "Yes"
if StringContainsCaseInsensitive(GcalNodeText(yesBtn), "selected") labels = "Yes (current)" endIf
labels = labels + LIST_ITEM_SEPARATOR + "No"
if StringContainsCaseInsensitive(GcalNodeText(noBtn), "selected") labels = labels + " (current)" endIf
labels = labels + LIST_ITEM_SEPARATOR + "Maybe"
if StringContainsCaseInsensitive(GcalNodeText(maybeBtn), "selected") labels = labels + " (current)" endIf
var handle browser = GetAppMainWindow(GetFocus())
GcalClearQuiet()
giGcalRsvpChoice = DlgSelectItemInList(labels, "Respond to this Calendar invitation", false, 1)
if giGcalRsvpChoice < 1 || giGcalRsvpChoice > 3
	if gbGcalOpenedPopupForAction
		gbGcalOpenedPopupForAction = false
		GcalArmQuiet(16)
		var object cancelClose = doc.selectSingleNode(gcalPopupCloseBtn)
		if cancelClose GcalActivateNodeByID(GcalAttr(cancelClose, "fsID")) endIf
	endIf
	return
endIf
ghGcalBrowser = browser
giGcalJob = gcalJobRsvpChoiceResult
giGcalAttempts = 15
giGcalTimer = ScheduleFunction("GcalRunJob", 2)
EndFunction

void function GcalHandleRsvpChoiceResult(object ByRef doc)
var object targetBtn
var string replyWord
if giGcalRsvpChoice == 1
	targetBtn = doc.selectSingleNode(gcalPopupRsvpYes)
	replyWord = "Yes"
elif giGcalRsvpChoice == 2
	targetBtn = doc.selectSingleNode(gcalPopupRsvpNo)
	replyWord = "No"
elif giGcalRsvpChoice == 3
	targetBtn = doc.selectSingleNode(gcalPopupRsvpMaybe)
	replyWord = "Maybe"
endIf
if targetBtn && GcalActivateNodeByID(GcalAttr(targetBtn, "fsID"))
	if gbGcalOpenedPopupForAction
		gbGcalOpenedPopupForAction = false
		GcalArmQuiet(10)
		var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
		if closeBtn GcalActivateNodeByID(GcalAttr(closeBtn, "fsID")) endIf
		gsGcalPendingLabel = "Responded " + replyWord + "."
		GcalStartJob(gcalJobRestoreFocus, 15, 2)
	else
		StopSpeech()
		Say("Responded " + replyWord + ".", ot_screen_message)
	endIf
else
	Say("Google Calendar did not expose that R S V P button.", ot_error)
endIf
EndFunction

void function GcalHandleJoinPopup(object ByRef doc)
var object dlg = doc.selectSingleNode(gcalPopupDialog)
if !dlg
	GcalClearQuiet()
	return
endIf
var object joinNode = dlg.selectSingleNode("(.//Button[contains(@fsPrompt,'Join with') or contains(@aria-label,'Join with') or contains(@fsText,'Join with')] | .//Link[contains(@href,'meet.google.com') or contains(@href,'zoom.us') or contains(@href,'teams.microsoft.com') or contains(@href,'webex.com')])[1]")
if !joinNode
	if gbGcalOpenedPopupForAction
		gbGcalOpenedPopupForAction = false
		GcalArmQuiet(16)
		var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
		if closeBtn GcalActivateNodeByID(GcalAttr(closeBtn, "fsID")) endIf
	else
		GcalClearQuiet()
	endIf
	StopSpeech()
	Say("No meeting link was found in this event.", ot_screen_message)
	return
endIf
gbGcalOpenedPopupForAction = false
GcalClearQuiet()
StopSpeech()
Say("Opening meeting link.", ot_screen_message)
GcalActivateNodeByID(GcalAttr(joinNode, "fsID"))
EndFunction

void function GcalHandleEditorAction(object ByRef doc)
if giGcalEditorCloseChoice == 2
	var object saveBtn = doc.selectSingleNode(gcalEditorSave)
	if saveBtn && GcalActivateNodeByID(GcalAttr(saveBtn, "fsID"))
		GcalArmQuiet(16)
		GcalArmLiveMute(25)
		gsGcalPendingLabel = "Event saved."
		GcalStartJob(gcalJobRestoreFocus, 25, 2)
		return
	endIf
	Say("Google Calendar did not expose the Save button.", ot_error)
elif giGcalEditorCloseChoice == 3
	var object cancelBtn = doc.selectSingleNode(gcalEditorCancel)
	if cancelBtn
		GcalArmQuiet(16)
		GcalArmLiveMute(25)
		GcalActivateNodeByID(GcalAttr(cancelBtn, "fsID"))
		; Check shortly if Google Calendar prompts to discard unsaved changes.
		var object discardDlg = GcalDoc().selectSingleNode(gcalDiscardConfirmBtn)
		if discardDlg
			GcalActivateNodeByID(GcalAttr(discardDlg, "fsID"))
		endIf
		gsGcalPendingLabel = "Event discarded."
		GcalStartJob(gcalJobRestoreFocus, 25, 2)
		return
	endIf
	TypeKey("Escape")
	gsGcalPendingLabel = "Event discarded."
	GcalStartJob(gcalJobRestoreFocus, 20, 2)
endIf
EndFunction

void function GcalHandleEventChooserResult(object ByRef doc)
if !gsGcalChooserTargetID return endIf
var object events = doc.selectNodes(gcalEventChips)
if !events || !events.length return endIf
var int idx = 0
var object ev
ForEach ev in events
	idx = idx + 1
	if GcalAttr(ev, "fsID") == gsGcalChooserTargetID
		gsGcalChooserTargetID = cscNull
		GcalFocusEventAt(events, idx)
		return
	endIf
EndForEach
gsGcalChooserTargetID = cscNull
Say("That event is no longer visible in this view.", ot_screen_message)
EndFunction

void function GcalHandleCalendarToggle(object ByRef doc)
if !gsGcalCalendarTargetID return endIf
var string id = gsGcalCalendarTargetID
var string name = gsGcalCalendarTargetName
var int wasChecked = gbGcalCalendarWasChecked
gsGcalCalendarTargetID = cscNull
gsGcalCalendarTargetName = cscNull
GcalArmQuiet(16)
GcalArmLiveMute(20)
if GcalActivateNodeByID(id)
	if wasChecked
		gsGcalPendingLabel = name + " hidden."
	else
		gsGcalPendingLabel = name + " shown."
	endIf
	GcalStartJob(gcalJobRestoreFocus, 15, 3)
else
	GcalClearQuiet()
	Say("Could not toggle " + name + ".", ot_error)
endIf
EndFunction

int function GcalBeginPopupAction(int job)
var object doc = GcalDoc()
if !doc return false endIf
if doc.selectSingleNode(gcalPopupDialog)
	gbGcalOpenedPopupForAction = false
	if job == gcalJobOpenEdit
		GcalHandleEditOpen(doc)
	elif job == gcalJobDeleteFromList
		GcalHandleDeletePopup(doc)
	elif job == gcalJobRsvpFromList
		GcalHandleRsvpPopup(doc)
	elif job == gcalJobJoinFromList
		GcalHandleJoinPopup(doc)
	endIf
	return true
endIf
var object events = doc.selectNodes(gcalEventChips)
var int cur = GcalFocusedEventIndex(events)
if cur < 1
	Say("Focus an event first. Use Up or Down Arrow, or Alt+Shift+E to choose an event.", ot_screen_message)
	return true
endIf
var object ev = events.item(cur - 1)
giGcalOriginIndex = cur
gsGcalOriginEventText = GcalNodeText(ev)
gbGcalOpenedPopupForAction = true
GcalArmQuiet(18)
GcalArmLiveMute(20)
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
GcalActivateNodeByID(GcalAttr(ev, "fsID"))
GcalStartJob(job, 25, 2)
return true
EndFunction

Script Enter ()
if !gbGcalSuspended && !InHJDialog() && !UserBufferIsActive() && GcalInCalendar() && !GcalInEditor() && !GcalIsFocusOnMenu() && !IsVirtualPCCursor()
	var object doc = GcalDoc()
	if doc && !doc.selectSingleNode(gcalPopupDialog) && !doc.selectSingleNode(gcalEditorSave)
		var object events = doc.selectNodes(gcalEventChips)
		var int cur = GcalFocusedEventIndex(events)
		if cur > 0
			var object ev = events.item(cur - 1)
			giGcalOriginIndex = cur
			gsGcalOriginEventText = GcalNodeText(ev)
			gbGcalOpenedPopupForAction = false
			GcalArmQuiet(18)
			GcalArmLiveMute(20)
			if GcalActivateNodeByID(GcalAttr(ev, "fsID"))
				GcalStartJob(gcalJobOpenDetails, 25, 2)
				return
			endIf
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
if UserBufferIsActive() || InHJDialog()
	PerformScript UpALevel()
	return
endIf
if gbGcalSuspended || !GcalInCalendar()
	PerformScript UpALevel()
	return
endIf
var object doc = GcalDoc()
if doc
	; 1. Event Details popup: Google Calendar ignores Escape on Close button; click xDetDlgCloseBu directly.
	var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
	if closeBtn
		gbGcalInDetailsReader = false
		if IsVirtualDocumentViewRestricted() Refresh() endIf
		if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
		GcalArmQuiet(14)
		GcalActivateNodeByID(GcalAttr(closeBtn, "fsID"))
		gsGcalPendingLabel = cscNull
		GcalStartJob(gcalJobRestoreFocus, 20, 2)
		return
	endIf
	; 2. Full Event Editor (Create / Edit Event): prompt Keep editing / Save event / Discard event.
	if doc.selectSingleNode(gcalEditorSave) && doc.selectSingleNode(gcalEditorCancel)
		var handle browser = GetAppMainWindow(GetFocus())
		var int choice = DlgSelectItemInList(
			"Keep editing" + LIST_ITEM_SEPARATOR + "Save event" + LIST_ITEM_SEPARATOR + "Discard event",
			"Close this Calendar event?", false, 1)
		if choice < 2 return endIf
		ghGcalBrowser = browser
		giGcalEditorCloseChoice = choice
		giGcalJob = gcalJobEditorCloseResult
		giGcalAttempts = 15
		giGcalTimer = ScheduleFunction("GcalRunJob", 2)
		return
	endIf
	; 3. Go to date dialog or Search edit: send Escape and restore calendar focus cleanly.
	if GcalInEditor() || GcalHasModalDialog()
		TypeKey("Escape")
		gsGcalPendingLabel = cscNull
		GcalStartJob(gcalJobRestoreFocus, 20, 2)
		return
	endIf
endIf
PerformScript UpALevel()
EndScript

Script GcalNewEvent ()
if gbGcalSuspended || !GcalInCalendar()
	TypeKey("Control+N")
	return
endIf
if GcalInEditor()
	TypeKey("Control+N")
	return
endIf
var object doc = GcalDoc()
if doc && doc.selectSingleNode(gcalPopupCloseBtn)
	GcalActivateNodeByID(GcalAttr(doc.selectSingleNode(gcalPopupCloseBtn), "fsID"))
endIf
gbGcalInDetailsReader = false
if IsVirtualDocumentViewRestricted() Refresh() endIf
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
GcalCancelJob()
TypeString("c")
GcalStartJob(gcalJobNewEvent, 30, 2)
EndScript

Script GcalEditEvent ()
if gbGcalSuspended || !GcalInCalendar()
	TypeKey("Control+Shift+E")
	return
endIf
if GcalInEditor()
	TypeKey("Control+Shift+E")
	return
endIf
GcalBeginPopupAction(gcalJobOpenEdit)
EndScript

Script GcalSaveEvent ()
if gbGcalSuspended || !GcalInCalendar()
	TypeCurrentScriptKey()
	return
endIf
var object doc = GcalDoc()
var object saveBtn = doc.selectSingleNode(gcalEditorSave)
if !saveBtn
	Say("Open or create an event before saving.", ot_screen_message)
	return
endIf
GcalArmQuiet(16)
GcalArmLiveMute(25)
if GcalActivateNodeByID(GcalAttr(saveBtn, "fsID"))
	gsGcalPendingLabel = "Event saved."
	GcalStartJob(gcalJobRestoreFocus, 25, 2)
else
	Say("Google Calendar did not confirm saving the event.", ot_error)
endIf
EndScript

Script JAWSDelete ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() || GcalIsFocusOnMenu()
	PerformScript JAWSDelete()
	return
endIf
GcalBeginPopupAction(gcalJobDeleteFromList)
EndScript

Script GcalDeleteEvent ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() || GcalIsFocusOnMenu()
	TypeCurrentScriptKey()
	return
endIf
GcalBeginPopupAction(gcalJobDeleteFromList)
EndScript

void function GcalRunEventChooser()
var object doc = GcalDoc()
if !doc return endIf
var object events = doc.selectNodes(gcalEventChips)
if !events || !events.length
	StopSpeech()
	Say("No events in this view.", ot_screen_message)
	return
endIf
var int count = 0, int initial = 1, int curIdx = GcalFocusedEventIndex(events)
var string labels
var stringArray ids = new stringArray[events.length]
var object ev
ForEach ev in events
	var string id = GcalAttr(ev, "fsID")
	var string text = GcalNodeText(ev)
	if id && text
		count = count + 1
		ids[count] = id
		if count == curIdx initial = count endIf
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		labels = labels + StringReplaceSubStrings(text, LIST_ITEM_SEPARATOR, " ")
	endIf
EndForEach
if !count
	Say("No events in this view.", ot_screen_message)
	return
endIf
var handle browser = GetAppMainWindow(GetFocus())
var int choice = DlgSelectItemInList(labels, "Events in this Google Calendar view", false, initial)
if choice < 1 || choice > count return endIf
ghGcalBrowser = browser
gsGcalChooserTargetID = ids[choice]
giGcalJob = gcalJobEventChooserResult
giGcalAttempts = 15
giGcalTimer = ScheduleFunction("GcalRunJob", 2)
EndFunction

Script SayNextCharacter ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() || GcalIsFocusOnMenu() || GcalHasModalDialog() || IsVirtualPCCursor()
	PerformScript SayNextCharacter()
	return
endIf
GcalRunEventChooser()
EndScript

Script GcalEventChooser ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() || GcalIsFocusOnMenu() || GcalHasModalDialog() || IsVirtualPCCursor()
	return
endIf
GcalRunEventChooser()
EndScript

void function GcalHandleCopyPopup(object ByRef doc)
var object dlg = doc.selectSingleNode(gcalPopupDialog)
if !dlg
	GcalClearQuiet()
	return
endIf
var object linkNode = dlg.selectSingleNode("(.//Link[contains(@href,'meet.google.com') or contains(@href,'zoom.us') or contains(@href,'teams.microsoft.com') or contains(@href,'webex.com')])[1]")
var string copiedVal = cscNull
var string copiedKind = "event details"
if linkNode
	copiedVal = GcalAttr(linkNode, "href")
	if copiedVal copiedKind = "meeting link" endIf
endIf
if !copiedVal
	var object titleNode = dlg.selectSingleNode("(.//*[self::Heading or @role='heading'])[1]")
	var string tTitle = GcalNodeText(titleNode)
	var string fullTxt = GcalCleanText(dlg.text)
	if tTitle && fullTxt && !StringContainsCaseInsensitive(fullTxt, tTitle)
		copiedVal = tTitle + " — " + fullTxt
	elif fullTxt
		copiedVal = fullTxt
	else
		copiedVal = tTitle
	endIf
endIf
if !copiedVal copiedVal = gsGcalOriginEventText endIf
if gbGcalOpenedPopupForAction
	gbGcalOpenedPopupForAction = false
	GcalArmQuiet(12)
	var object closeBtn = doc.selectSingleNode(gcalPopupCloseBtn)
	if closeBtn GcalActivateNodeByID(GcalAttr(closeBtn, "fsID")) endIf
	if copiedVal
		CopyToClipboard(copiedVal)
		gsGcalPendingLabel = "Copied " + copiedKind + "."
	else
		gsGcalPendingLabel = "No details found to copy."
	endIf
	GcalStartJob(gcalJobRestoreFocus, 15, 2)
	return
endIf
GcalClearQuiet()
StopSpeech()
if copiedVal
	CopyToClipboard(copiedVal)
	Say("Copied " + copiedKind + ".", ot_screen_message)
else
	Say("No details found to copy.", ot_screen_message)
endIf
EndFunction

int function GcalJumpEditorField(int fieldNum)
if gbGcalSuspended || !GcalInCalendar() return false endIf
var object doc = GcalDoc()
if !doc || !doc.selectSingleNode(gcalEditorSave) return false endIf
var string xp = cscNull
var string label = cscNull
if fieldNum == 1
	xp = gcalEditorTitle
	label = "Title"
elif fieldNum == 2
	xp = "(//*[@id='xStDaIn' or (self::Edit and (contains(@aria-label,'Start date') or contains(@fsPrompt,'Start date')))])[1]"
	label = "Start date"
elif fieldNum == 3
	xp = "(//*[@id='xStTiIn' or (self::Edit and (contains(@aria-label,'Start time') or contains(@fsPrompt,'Start time')))])[1]"
	label = "Start time"
elif fieldNum == 4
	xp = "(//*[@id='xEnTiIn' or (self::Edit and (contains(@aria-label,'End time') or contains(@fsPrompt,'End time')))])[1]"
	label = "End time"
elif fieldNum == 5
	xp = "(//*[(self::Edit or self::EditCombo) and (ancestor-or-self::*[@id='xLocIn'] or contains(@label,'Location') or contains(@label,'Add location') or contains(@aria-label,'Location') or contains(@aria-label,'Add location') or contains(@fsPrompt,'Location') or contains(@fsPrompt,'Add location'))])[1]"
	label = "Location"
elif fieldNum == 6
	xp = "(//*[(self::Edit or self::EditCombo) and (contains(@label,'Add guests') or contains(@label,'Guests') or contains(@aria-label,'Add guests') or contains(@aria-label,'Guests') or contains(@fsPrompt,'Add guests') or contains(@fsPrompt,'Guests'))])[1]"
	label = "Guests"
elif fieldNum == 7
	xp = "(//*[(self::Edit or @role='textbox' or @contenteditable='true') and (contains(@label,'Description') or contains(@label,'Add description') or contains(@aria-label,'Description') or contains(@aria-label,'Add description') or contains(@fsPrompt,'Description') or contains(@fsPrompt,'Add description'))])[1]"
	label = "Description"
else
	return false
endIf
var object fld = doc.selectSingleNode(xp)
if !fld
	Say(label + " field not shown.", ot_screen_message)
	return true
endIf
var string fid = GcalAttr(fld, "fsID")
if fid && GcalFocusNodeByID(fid)
	TurnOnFormsMode()
	Say(label, ot_screen_message)
	return true
endIf
Say("Could not focus " + label + " field.", ot_error)
return true
EndFunction

Script GcalRsvp ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() return endIf
GcalBeginPopupAction(gcalJobRsvpFromList)
EndScript

Script GcalJoinMeeting ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() return endIf
GcalBeginPopupAction(gcalJobJoinFromList)
EndScript

Script GcalCopyEventOrLink ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() return endIf
var object doc = GcalDoc()
if doc && doc.selectSingleNode(gcalPopupDialog)
	gbGcalOpenedPopupForAction = false
	GcalHandleCopyPopup(doc)
	return
endIf
GcalBeginPopupAction(gcalJobCopyFromList)
EndScript

Script GcalScheduleBriefing ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GcalDoc()
if !doc return endIf
var object events = doc.selectNodes(gcalEventChips)
var string todayShort = SysGetDate("MMMM d")
var string headerTitle = GcalCleanText(GetWindowName(GetAppMainWindow(GetFocus())))
var int dash = StringContains(headerTitle, " - ")
if dash > 1 headerTitle = StringTrimLeadingAndTrailingBlanks(StringLeft(headerTitle, dash - 1)) endIf
if !events || !events.length
	Say(headerTitle + ": no events in this view.", ot_screen_message)
	return
endIf
var int i = 0, int todayCount = 0, object ev
var string todayLines = cscNull
var string allLines = cscNull
var string nl = cscBufferNewLine
ForEach ev in events
	var string lbl = GcalNodeText(ev)
	if lbl
		i = i + 1
		allLines = allLines + IntToString(i) + ". " + lbl + nl
		if todayShort && StringContainsCaseInsensitive(lbl, todayShort)
			todayCount = todayCount + 1
			todayLines = todayLines + IntToString(todayCount) + ". " + lbl + nl
		endIf
	endIf
EndForEach
var int useToday = (todayCount > 0)
var int shownCount = i
var string heading = headerTitle + ": " + IntToString(i) + " events"
var string bodyLines = allLines
if useToday
	shownCount = todayCount
	heading = "Today (" + todayShort + "): " + IntToString(todayCount) + " events"
	if todayCount == 1 heading = "Today (" + todayShort + "): 1 event" endIf
	bodyLines = todayLines
elif i == 1
	heading = headerTitle + ": 1 event"
endIf
if IsSameScript() || shownCount > 5
	if UserBufferIsActive() UserBufferDeactivate() endIf
	UserBufferClear()
	UserBufferAddText(heading + nl + nl)
	UserBufferAddText(bodyLines + nl)
	UserBufferAddText("Press Escape to close.")
	UserBufferActivate()
	JAWSTopOfFile()
	SayLine()
else
	var string spoken = heading + ". " + StringReplaceSubStrings(bodyLines, nl, " ")
	StopSpeech()
	Say(spoken, ot_screen_message)
endIf
EndScript

Script GcalNextUpcomingEvent ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GcalDoc()
if !doc return endIf
var object events = doc.selectNodes(gcalEventChips)
if !events || !events.length
	Say("No events in this view.", ot_screen_message)
	return
endIf
var string todayShort = SysGetDate("MMMM d")
var int curIdx = GcalFocusedEventIndex(events)
var int bestIdx = 0
var int i = 0
var object ev
ForEach ev in events
	i = i + 1
	var string lbl = GcalNodeText(ev)
	if todayShort && StringContainsCaseInsensitive(lbl, todayShort)
		if !bestIdx || (curIdx > 0 && i > curIdx && bestIdx <= curIdx)
			bestIdx = i
		endIf
	endIf
EndForEach
if !bestIdx
	if curIdx > 0 && curIdx < events.length
		bestIdx = curIdx + 1
	else
		bestIdx = 1
	endIf
endIf
var object target = events.item(bestIdx - 1)
var string targetID = GcalAttr(target, "fsID")
var string targetLbl = GcalNodeText(target)
if targetID
	GcalArmQuiet(10)
	if GcalFocusNodeByID(targetID)
		StopSpeech()
		Say("Next event: " + targetLbl + ", " + IntToString(bestIdx) + " of " + IntToString(events.length) + ".", ot_screen_message)
		return
	endIf
endIf
Say("Could not focus next upcoming event.", ot_error)
EndScript

Script GcalCalendars ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() return endIf
var object doc = GcalDoc()
if !doc return endIf
var object cbs = doc.selectNodes(gcalCalendarCheckboxes)
if !cbs || !cbs.length
	Say("Google Calendar did not expose the calendars list. Make sure the left sidebar is open.", ot_screen_message)
	return
endIf
var int count = 0
var string labels
var stringArray ids = new stringArray[cbs.length]
var stringArray names = new stringArray[cbs.length]
var intArray states = new intArray[cbs.length]
var object cb
ForEach cb in cbs
	var string id = GcalAttr(cb, "fsID")
	var string name = GcalNodeText(cb)
	if id && name
		count = count + 1
		ids[count] = id
		names[count] = name
		var int isChecked = (GcalAttr(cb, "checked") == "true" || GcalAttr(cb, "aria-checked") == "true")
		states[count] = isChecked
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		var string stateWord = "Hidden"
		if isChecked stateWord = "Shown" endIf
		labels = labels + StringReplaceSubStrings(name, LIST_ITEM_SEPARATOR, " ") + " (" + stateWord + ")"
	endIf
EndForEach
if !count
	Say("No calendars were found.", ot_screen_message)
	return
endIf
var handle browser = GetAppMainWindow(GetFocus())
var int choice = DlgSelectItemInList(labels, "Google Calendars (Enter toggles visibility)", false, 1)
if choice < 1 || choice > count return endIf
ghGcalBrowser = browser
gsGcalCalendarTargetID = ids[choice]
gsGcalCalendarTargetName = names[choice]
gbGcalCalendarWasChecked = states[choice]
giGcalJob = gcalJobCalendarToggleResult
giGcalAttempts = 15
giGcalTimer = ScheduleFunction("GcalRunJob", 2)
EndScript

Script GcalUndo ()
if gbGcalSuspended || !GcalInCalendar() || GcalInEditor() return endIf
var object doc = GcalDoc()
if doc
	var object undo = doc.selectSingleNode("(" + gcalUndoBtn + ")[1]")
	if undo && GcalActivateNodeByID(GcalAttr(undo, "fsID"))
		return
	endIf
endIf
if IsVirtualPCCursor() GcalSilentlyToggleVPC(0) endIf
TypeString("z")
EndScript

Script GcalNewBrowserWindow ()
if InHJDialog() || UserBufferIsActive() return endIf
TypeKey("Control+N")
EndScript

Script GcalToggleStandalone ()
if !IsOnWebPage()
	Say("Google Calendar scripts loaded. Focus is outside the web page.", ot_screen_message)
	return
endIf
if !GcalInCalendar()
	Say("Google Calendar scripts loaded. Focus is outside calendar.google.com.", ot_screen_message)
	return
endIf
GcalCancelJob()
GcalClearQuiet()
gbGcalSuspended = !gbGcalSuspended
if gbGcalSuspended
	Say("Standard Google Calendar navigation.", ot_screen_message)
else
	Say("Google Calendar for JAWS enabled.", ot_screen_message)
endIf
EndScript

Script GcalProfileCheck ()
Say("Google Calendar standalone " + gcalVersion + " diagnostic. Class " + GetWindowClass(GetFocus()) +
	", domain " + GetDomainName() + ", subtype " + IntToString(GetObjectSubtypeCode()) +
	", virtual " + IntToString(IsVirtualPCCursor()) +
	", restricted " + IntToString(IsVirtualDocumentViewRestricted()) +
	", job " + IntToString(giGcalJob) + ".", ot_screen_message)
EndScript

Script HotKeyHelp ()
if gbGcalSuspended || !GcalInCalendar()
	PerformScript HotKeyHelp()
	return
endIf
if UserBufferIsActive()
	UserBufferDeactivate()
endIf
UserBufferClear()
var string nl = cscBufferNewLine
UserBufferAddText("Google Calendar for JAWS 1.1.37 — Keyboard Shortcuts Help" + nl)
UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
UserBufferAddText("CALENDAR VIEWS & BRIEFINGS (OUTLOOK STYLE)" + nl)
UserBufferAddText("  Alt+1: Day | Alt+2: Week | Alt+3: Month | Alt+4: 4-Day | Alt+5: Schedule" + nl)
UserBufferAddText("  Page Up / Ctrl+Left: Previous period | Page Down / Ctrl+Right: Next period" + nl)
UserBufferAddText("  Alt+Home or Ctrl+Shift+T: Today | Ctrl+G: Go to Date | Ctrl+E: Search events" + nl)
UserBufferAddText("  Alt+Shift+D: Schedule briefing (double-tap opens full list in Virtual Viewer)" + nl)
UserBufferAddText("  Alt+Shift+N: Jump to next upcoming event (pairs with Alt+Shift+J to join)" + nl + nl)
UserBufferAddText("EVENT NAVIGATION & READING" + nl)
UserBufferAddText("  Up / Down / Home / End: Navigate visible events (single-spoken with position)" + nl)
UserBufferAddText("  Right Arrow or Alt+Shift+E: Open Event Chooser dialog" + nl)
UserBufferAddText("  Enter: Open Event Details (Up/Down reads date, location, guests, description)" + nl)
UserBufferAddText("  Alt+Shift+Y: Copy meeting link or event details to clipboard" + nl)
UserBufferAddText("  Escape: Close Event Details, Search, or Go to Date and return to event" + nl + nl)
UserBufferAddText("CREATING, EDITING & DELETING EVENTS" + nl)
UserBufferAddText("  Ctrl+N: New event | Ctrl+Shift+E: Edit event | Ctrl+S / Ctrl+Enter: Save event" + nl)
UserBufferAddText("  In Event Editor — Alt+1: Title | Alt+2: Start Date | Alt+3: Start Time | Alt+4: End Time" + nl)
UserBufferAddText("                    Alt+5: Location | Alt+6: Guests | Alt+7: Description" + nl)
UserBufferAddText("  Escape (in event editor): Keep editing / Save event / Discard event" + nl)
UserBufferAddText("  Delete or Ctrl+D: Delete event (preserves recurring-event choice dialog)" + nl)
UserBufferAddText("  Alt+Shift+U: Undo last Calendar action" + nl + nl)
UserBufferAddText("INVITATIONS, MEETINGS & CALENDARS" + nl)
UserBufferAddText("  Alt+Shift+R: RSVP (Yes / No / Maybe) | Alt+Shift+J: Join meeting link" + nl)
UserBufferAddText("  Alt+Shift+C: Google Calendars visibility picker (Enter toggles Shown/Hidden)" + nl + nl)
UserBufferAddText("WORKSPACE LAUNCHER, HELP & TOGGLE" + nl)
UserBufferAddText("  Ctrl+Alt+N: Open new browser window | Ctrl+Alt+G: Google Workspace Launcher" + nl)
UserBufferAddText("  JAWSKey+H: Hot Key Help | JAWSKey+F1: Context help" + nl)
UserBufferAddText("  Alt+Shift+L: Toggle scripts | Ctrl+Shift+F12: Live diagnostic status" + nl + nl)
UserBufferAddText("Press Escape to close this help window.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndScript

Script ScreenSensitiveHelp ()
if gbGcalSuspended || !GcalInCalendar()
	PerformScript ScreenSensitiveHelp()
	return
endIf
if IsSameScript()
	PerformScript HotKeyHelp()
	return
endIf
var string modeMsg = "You are in Google Calendar for JAWS 1.1.37. "
if GcalInEditor()
	modeMsg = modeMsg + "You are in an event editor or input field. Use Alt+1 through Alt+7 to jump directly to Title, Start Date, Start Time, End Time, Location, Guests, or Description; press Ctrl+S or Ctrl+Enter to save, or Escape to keep editing, save, or discard. "
elif gbGcalInDetailsReader || IsVirtualDocumentViewRestricted()
	modeMsg = modeMsg + "You are reading Event Details with Virtual PC Cursor restricted to the popup. Use Up and Down Arrow to read details, Alt+Shift+Y to copy meeting link or details, Ctrl+Shift+E to edit, Delete to remove, Alt+Shift+R to RSVP, Alt+Shift+J to join a meeting, or Escape to return to the calendar. "
else
	modeMsg = modeMsg + "Virtual PC Cursor is off for Outlook-style calendar navigation. Use Alt+1 through Alt+5 for views, Alt+Shift+D for a schedule briefing, Alt+Shift+N for next upcoming event, Up and Down Arrow for events, Enter for details, Ctrl+N for a new event, Ctrl+G to go to a date, or Ctrl+E to search. "
endIf
modeMsg = modeMsg + "Press JAWSKey+H for the complete keyboard shortcuts guide, Alt+Shift+L to toggle scripts, or Ctrl+Alt+G for the Google Workspace Launcher."
if UserBufferIsActive()
	UserBufferDeactivate()
endIf
UserBufferClear()
SayFormattedMessage(OT_USER_BUFFER, modeMsg + cscBufferNewLine + cscBufferNewLine + "Press Escape to close.")
EndScript
