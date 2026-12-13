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
GcalArmQuiet(7)
StopSpeech()
if summary
	Say("Event details. " + summary, ot_screen_message)
else
	Say("Event details opened.", ot_screen_message)
endIf
GcalStartJob(gcalJobDetailsPosition, 1, 1)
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
GcalArmQuiet(12)
GcalArmLiveMute(12)
GcalStartJob(gcalJobNewEvent, 35, 1)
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
GcalStartJob(gcalJobConfirmDeleteDone, 25, 1)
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
	if saveBtn
		gsGcalSavedEventTitle = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorTitle))
		gbGcalLiveSaveConfirmed = false
		GcalArmQuiet(18)
		GcalArmLiveMute(25)
		if GcalActivateNodeByID(GcalAttr(saveBtn, "fsID"))
			GcalStartJob(gcalJobConfirmSaveDone, 45, 1)
			return
		endIf
		GcalClearQuiet()
	endIf
	Say("Google Calendar did not expose the Save button.", ot_error)
elif giGcalEditorCloseChoice == 3
	var object cancelBtn = doc.selectSingleNode(gcalEditorCancel)
	if cancelBtn
		GcalArmQuiet(16)
		GcalArmLiveMute(25)
		GcalActivateNodeByID(GcalAttr(cancelBtn, "fsID"))
		gsGcalPendingLabel = "Event discarded."
		GcalStartJob(gcalJobConfirmCancelDone, 25, 1)
		return
	endIf
	TypeKey("Escape")
	gsGcalPendingLabel = "Event discarded."
	GcalStartJob(gcalJobConfirmCancelDone, 20, 1)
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
GcalStartJob(job, 25, 1)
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
				GcalStartJob(gcalJobOpenDetails, 25, 1)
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
		GcalStartJob(gcalJobRestoreFocus, 20, 1)
		return
	endIf
	; 2. Full Event Editor (Create / Edit Event): close popups first; if untouched, close immediately; if modified, prompt.
	if doc.selectSingleNode(gcalEditorSave) && doc.selectSingleNode(gcalEditorCancel)
		if GcalIsPopupOrMenuActive()
			TypeKey("Escape")
			return
		endIf
		if !GcalEditorHasUnsavedChanges(doc)
			var object quickCancel = doc.selectSingleNode(gcalEditorCancel)
			if quickCancel
				GcalArmQuiet(14)
				GcalArmLiveMute(20)
				GcalActivateNodeByID(GcalAttr(quickCancel, "fsID"))
				gsGcalPendingLabel = "Event editor closed."
				GcalStartJob(gcalJobConfirmCancelDone, 25, 1)
				return
			endIf
		endIf
		var handle browser = GetAppMainWindow(GetFocus())
		var int choice = DlgSelectItemInList(
			"Keep editing" + LIST_ITEM_SEPARATOR + "Save event" + LIST_ITEM_SEPARATOR + "Discard event",
			"Close this Calendar event?", false, 1)
		if choice < 2 return endIf
		ghGcalBrowser = browser
		giGcalEditorCloseChoice = choice
		giGcalJob = gcalJobEditorCloseResult
		giGcalAttempts = 15
		giGcalTimer = ScheduleFunction("GcalRunJob", 1)
		return
	endIf
	; 3. Go to date dialog or Search edit: send Escape and restore calendar focus cleanly.
	if GcalInEditor() || GcalHasModalDialog()
		TypeKey("Escape")
		gsGcalPendingLabel = cscNull
		GcalStartJob(gcalJobRestoreFocus, 20, 1)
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
GcalArmQuiet(12)
GcalArmLiveMute(12)
TypeString("c")
GcalStartJob(gcalJobNewEvent, 35, 1)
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
gsGcalSavedEventTitle = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorTitle))
gbGcalLiveSaveConfirmed = false
GcalArmQuiet(18)
GcalArmLiveMute(25)
if GcalActivateNodeByID(GcalAttr(saveBtn, "fsID"))
	GcalStartJob(gcalJobConfirmSaveDone, 45, 1)
else
	GcalClearQuiet()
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

string function GcalEditorFieldValue(object ByRef node)
if !node return cscNull endIf
var string v = GcalAttr(node, "value")
if !v v = GcalAttr(node, "fsValue") endIf
if !v v = node.text endIf
return GcalCleanText(v)
EndFunction

int function GcalIsAllDayChecked(object ByRef doc)
if !doc return false endIf
var object cb = doc.selectSingleNode(gcalEditorAllDay)
if !cb return false endIf
return (GcalAttr(cb, "checked") == "true" || GcalAttr(cb, "aria-checked") == "true")
EndFunction

void function GcalCaptureEditorSnapshot(object ByRef doc)
if !doc
	gbGcalEditorSnapshotValid = false
	return
endIf
gsGcalInitTitle = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorTitle))
gsGcalInitStartDate = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorStartDate))
gsGcalInitStartTime = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorStartTime))
gsGcalInitEndDate = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorEndDate))
gsGcalInitEndTime = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorEndTime))
giGcalInitAllDay = GcalIsAllDayChecked(doc)
gsGcalInitLocation = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorLocation))
gsGcalInitDescription = GcalEditorFieldValue(doc.selectSingleNode(gcalEditorDesc))
gbGcalEditorSnapshotValid = true
EndFunction

int function GcalEditorHasUnsavedChanges(object ByRef doc)
if !doc || !gbGcalEditorSnapshotValid return true endIf
if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorTitle)) != gsGcalInitTitle return true endIf
if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorStartDate)) != gsGcalInitStartDate return true endIf
if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorEndDate)) != gsGcalInitEndDate return true endIf
if GcalIsAllDayChecked(doc) != giGcalInitAllDay return true endIf
if !giGcalInitAllDay
	if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorStartTime)) != gsGcalInitStartTime return true endIf
	if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorEndTime)) != gsGcalInitEndTime return true endIf
endIf
if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorLocation)) != gsGcalInitLocation return true endIf
if GcalEditorFieldValue(doc.selectSingleNode(gcalEditorDesc)) != gsGcalInitDescription return true endIf
; Check if any guest chips were added.
if doc.selectSingleNode("//*[(self::ListItem or @role='listitem') and @data-hovercard-id]") return true endIf
return false
EndFunction

int function GcalIsPopupOrMenuActive()
if GcalIsFocusOnMenu() || GcalHasModalDialog() return true endIf
var int kind = GetObjectSubtypeCode()
if kind == wt_listBox || kind == wt_listBoxItem || kind == wt_menu return true endIf
var object focused = FSUIAGetFocusedElement()
if focused
	var string ar = focused.ariaRole
	if ar == "listbox" || ar == "option" || ar == "menu" || ar == "menuitem" || ar == "gridcell"
		return true
	endIf
	var object expPat = focused.GetExpandCollapsePattern()
	if expPat && expPat.ExpandCollapseState == ExpandCollapseState_Expanded
		; Google Calendar auto-expands empty Guests autocomplete on focus; only treat as active popup if user typed or highlighted an option.
		var string curVal = cscNull
		var object valPat = focused.GetValuePattern()
		if valPat curVal = GcalCleanText(valPat.Value) endIf
		if curVal || GetObjectIA2Attribute("activedescendant")
			return true
		endIf
	endIf
endIf
return false
EndFunction

string function GcalPrimaryFieldXPath(int slot)
if slot == 1 return gcalEditorTitle endIf
if slot == 2 return gcalEditorStartDate endIf
if slot == 3 return gcalEditorStartTime endIf
if slot == 4 return gcalEditorEndDate endIf
if slot == 5 return gcalEditorEndTime endIf
if slot == 6 return gcalEditorAllDay endIf
if slot == 7 return gcalEditorLocation endIf
if slot == 8 return gcalEditorGuests endIf
if slot == 9 return gcalEditorDesc endIf
if slot == 10 return gcalEditorSave endIf
return cscNull
EndFunction

int function GcalIsEditorNodeAvailable(object ByRef node)
if !node return false endIf
if GcalAttr(node, "display") == "none" || GcalAttr(node, "aria-hidden") == "true" return false endIf
if GcalAttr(node, "disabled") == "true" || GcalAttr(node, "aria-disabled") == "true" return false endIf
if !GcalAttr(node, "fsID") return false endIf
return true
EndFunction

int function GcalFindFocusedPrimarySlot(object ByRef doc)
var int liveID = GetObjectIA2UniqueID(0)
var object focusNode = Null()
var string focusFsID = cscNull
var int slot
for slot = 1 to 10
	var object node = doc.selectSingleNode(GcalPrimaryFieldXPath(slot))
	if node
		var string nid = GcalAttr(node, "fsID")
		if nid && liveID && hexToDec(nid) == liveID
			return slot
		endIf
	endIf
endFor
; Fallback for rich-text description where inner child paragraph has focus.
focusNode = GetFSXMLElementNode()
focusFsID = GcalAttr(focusNode, "fsID")
var string fName = GetObjectName(SOURCE_CACHED_DATA)
if StringContainsCaseInsensitive(fName, "Description") || StringContainsCaseInsensitive(fName, "Add description")
	return 9
endIf
if focusFsID
	for slot = 1 to 10
		var object n2 = doc.selectSingleNode(GcalPrimaryFieldXPath(slot))
		if n2 && GcalAttr(n2, "fsID") == focusFsID
			return slot
		endIf
	endFor
endIf
return 0
EndFunction

void function GcalPopulateEditorSlotCache(object ByRef doc, handle docHwnd)
gsGcalEdIds = new stringArray[10]
var int slot
for slot = 1 to 10
	var object n = doc.selectSingleNode(GcalPrimaryFieldXPath(slot))
	if GcalIsEditorNodeAvailable(n)
		gsGcalEdIds[slot] = GcalAttr(n, "fsID")
	else
		gsGcalEdIds[slot] = cscNull
	endIf
endFor
giGcalEdAllDay = GcalIsAllDayChecked(doc)
ghGcalEdDoc = docHwnd
giGcalEdStamp = GetTickCount()
EndFunction

int function GcalEditorTabStep(int stepDir)
if gbGcalSuspended || !GcalInCalendar() || InHJDialog() || UserBufferIsActive() || gbGcalNativeTabBypass || IsVirtualPCCursor()
	return false
endIf
if GcalIsPopupOrMenuActive() return false endIf
var handle docHwnd = GetFocus()
var int liveID = GetObjectIA2UniqueID(0)
; Fast path: use verified live-ID-matched editor slot cache (skips full-DOM XML extraction).
if docHwnd == ghGcalEdDoc && (GetTickCount() - giGcalEdStamp) < 8000 && liveID
	var int cachedCur = 0, int ci
	for ci = 1 to 10
		if gsGcalEdIds[ci] && hexToDec(gsGcalEdIds[ci]) == liveID
			cachedCur = ci
			ci = 10
		endIf
	endFor
	; If focused on All day checkbox (slot 6), re-read DOM in case user toggled All day.
	if cachedCur > 0 && cachedCur != 6
		var int cNext = cachedCur, int cTries = 0
		while cTries < 10
			cTries = cTries + 1
			cNext = cNext + stepDir
			if cNext > 10 cNext = 1 endIf
			if cNext < 1 cNext = 10 endIf
			if giGcalEdAllDay && (cNext == 3 || cNext == 5)
				; Skip times for all-day events.
			elif gsGcalEdIds[cNext]
				if GcalFocusNodeByID(gsGcalEdIds[cNext])
					if cNext != 6 && cNext != 10 TurnOnFormsMode() endIf
					giGcalEdStamp = GetTickCount()
					return true
				else
					ghGcalEdDoc = Null()
					cTries = 10
				endIf
			endIf
		endWhile
	endIf
endIf
var object doc = GcalDoc()
if !doc || !doc.selectSingleNode(gcalEditorSave) return false endIf
GcalPopulateEditorSlotCache(doc, docHwnd)
var int curSlot = GcalFindFocusedPrimarySlot(doc)
if curSlot < 1
	; Focus is on an advanced option or toolbar control — let native Tab operate without trapping.
	return false
endIf
var int allDay = giGcalEdAllDay
var int nextSlot = curSlot
var int tries = 0
while tries < 10
	tries = tries + 1
	nextSlot = nextSlot + stepDir
	if nextSlot > 10 nextSlot = 1 endIf
	if nextSlot < 1 nextSlot = 10 endIf
	if allDay && (nextSlot == 3 || nextSlot == 5)
		; Skip Start time and End time for all-day events.
	else
		var string tid = gsGcalEdIds[nextSlot]
		if tid && GcalFocusNodeByID(tid)
			if nextSlot != 6 && nextSlot != 10
				TurnOnFormsMode()
			endIf
			return true
		endIf
	endIf
endWhile
return false
EndFunction

Script Tab ()
if GcalEditorTabStep(1) return endIf
if IsVirtualPCCursor() || InHJDialog() || UserBufferIsActive()
	PerformScript Tab()
else
	TypeKey("Tab")
endIf
EndScript

Script ShiftTab ()
if GcalEditorTabStep(-1) return endIf
if IsVirtualPCCursor() || InHJDialog() || UserBufferIsActive()
	PerformScript ShiftTab()
else
	TypeKey("Shift+Tab")
endIf
EndScript

Script GcalToggleEditorTabMode ()
if gbGcalSuspended || !GcalInCalendar() return endIf
gbGcalNativeTabBypass = !gbGcalNativeTabBypass
StopSpeech()
if gbGcalNativeTabBypass
	Say("Full Google Calendar Tab order enabled.", ot_screen_message)
else
	Say("Streamlined Outlook Tab order enabled.", ot_screen_message)
endIf
EndScript

void function GcalHandleAdvOptionResult(object ByRef doc)
if !gsGcalAdvOptionTargetID return endIf
var string id = gsGcalAdvOptionTargetID
var string name = gsGcalAdvOptionTargetName
gsGcalAdvOptionTargetID = cscNull
gsGcalAdvOptionTargetName = cscNull
if GcalFocusNodeByID(id)
	StopSpeech()
	Say(name, ot_screen_message)
else
	Say("Could not focus " + name + ".", ot_error)
endIf
EndFunction

Script GcalAdvancedOptions ()
if gbGcalSuspended || !GcalInCalendar()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GcalDoc()
if !doc || !doc.selectSingleNode(gcalEditorSave)
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var stringArray xps = new stringArray[12]
var stringArray disp = new stringArray[12]
xps[1] = "(//*[(self::ComboBox or self::Button or @role='combobox' or @role='button') and (contains(@label,'Recurrence') or contains(@aria-label,'Recurrence') or contains(@fsPrompt,'Recurrence'))])[1]"
disp[1] = "Recurrence"
xps[2] = "(//*[(self::Button or @role='button') and (@label='Time zone' or @aria-label='Time zone' or @fsPrompt='Time zone' or @fsText='Time zone')])[1]"
disp[2] = "Time zone"
xps[3] = "(//*[@id='xAddRtcSel' or ((self::Button or @role='button') and (contains(@label,'Google Meet') or contains(@aria-label,'Google Meet') or contains(@fsPrompt,'Google Meet')))])[1]"
disp[3] = "Google Meet video conferencing"
xps[4] = "(//*[(self::ComboBox or self::Button or @role='combobox') and (@label='Calendar' or @aria-label='Calendar' or @fsPrompt='Calendar')])[1]"
disp[4] = "Calendar"
xps[5] = "(//*[(self::Button or @role='button') and (contains(@label,'event color') or contains(@aria-label,'event color') or contains(@fsPrompt,'event color'))])[1]"
disp[5] = "Event color"
xps[6] = "(//*[(self::ComboBox or @role='combobox') and (contains(@label,'Notification') or contains(@aria-label,'Notification') or contains(@fsPrompt,'Notification'))])[1]"
disp[6] = "Notifications and reminders"
xps[7] = "(//*[(self::Button or @role='button') and (@label='Add notification' or @aria-label='Add notification' or @fsPrompt='Add notification' or @fsText='Add notification')])[1]"
disp[7] = "Add notification"
xps[8] = "(//*[(self::ComboBox or @role='combobox') and (@label='Show as' or @aria-label='Show as' or @fsPrompt='Show as')])[1]"
disp[8] = "Availability (Show as)"
xps[9] = "(//*[(self::ComboBox or @role='combobox') and (@label='Visibility' or @aria-label='Visibility' or @fsPrompt='Visibility')])[1]"
disp[9] = "Visibility"
xps[10] = "(//*[(self::Button or @role='button') and (contains(@label,'attachment') or contains(@aria-label,'attachment') or contains(@fsPrompt,'attachment'))])[1]"
disp[10] = "Attachments"
xps[11] = "(//CheckBox[contains(@label,'Let guests') or contains(@aria-label,'Let guests') or contains(@fsPrompt,'Let guests')])[1]"
disp[11] = "Guest permissions"
xps[12] = "(//*[@id='xFATTab'])[1]"
disp[12] = "Find a time"

var int i, int count = 0
var string labels = cscNull
var stringArray foundIDs = new stringArray[12]
var stringArray foundNames = new stringArray[12]
for i = 1 to 12
	var object n = doc.selectSingleNode(xps[i])
	if GcalIsEditorNodeAvailable(n)
		count = count + 1
		foundIDs[count] = GcalAttr(n, "fsID")
		foundNames[count] = disp[i]
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		labels = labels + disp[i]
	endIf
endFor
if !count
	Say("No advanced appointment options were found.", ot_screen_message)
	return
endIf
var handle browser = GetAppMainWindow(GetFocus())
var int choice = DlgSelectItemInList(labels, "Advanced appointment options", false, 1)
if choice < 1 || choice > count return endIf
ghGcalBrowser = browser
gsGcalAdvOptionTargetID = foundIDs[choice]
gsGcalAdvOptionTargetName = foundNames[choice]
giGcalJob = gcalJobAdvOptionResult
giGcalAttempts = 15
giGcalTimer = ScheduleFunction("GcalRunJob", 1)
EndScript

int function GcalJumpEditorField(int fieldNum)
if gbGcalSuspended || !GcalInCalendar() return false endIf
var object doc = GcalDoc()
if !doc || !doc.selectSingleNode(gcalEditorSave) return false endIf
var string xp = cscNull
var string label = cscNull
var int needsForms = true
if fieldNum == 1
	xp = gcalEditorTitle
	label = "Title"
elif fieldNum == 2
	xp = gcalEditorStartDate
	label = "Start date"
elif fieldNum == 3
	xp = gcalEditorStartTime
	label = "Start time"
elif fieldNum == 4
	xp = gcalEditorEndTime
	label = "End time"
elif fieldNum == 5
	xp = gcalEditorLocation
	label = "Location"
elif fieldNum == 6
	xp = gcalEditorGuests
	label = "Guests"
elif fieldNum == 7
	xp = gcalEditorDesc
	label = "Description"
elif fieldNum == 8
	xp = gcalEditorEndDate
	label = "End date"
elif fieldNum == 9
	xp = gcalEditorAllDay
	label = "All day"
	needsForms = false
else
	return false
endIf
var object fld = doc.selectSingleNode(xp)
if !fld || !GcalIsEditorNodeAvailable(fld)
	Say(label + " field not shown.", ot_screen_message)
	return true
endIf
var string fid = GcalAttr(fld, "fsID")
if fid && GcalFocusNodeByID(fid)
	if needsForms TurnOnFormsMode() endIf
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
UserBufferAddText("Google Calendar for JAWS 1.1.38 — Keyboard Shortcuts Help" + nl)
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
UserBufferAddText("  In Event Editor — Tab / Shift+Tab: Streamlined Outlook field navigation (Alt+Shift+T toggles full order)" + nl)
UserBufferAddText("                    Alt+1: Title | Alt+2: Start Date | Alt+3: Start Time | Alt+4: End Time" + nl)
UserBufferAddText("                    Alt+5: Location | Alt+6: Guests | Alt+7: Description | Alt+8: End Date | Alt+9: All Day" + nl)
UserBufferAddText("                    Alt+0 or Alt+Shift+O: Advanced options (Recurrence, Meet, Calendar, Notifications, Visibility)" + nl)
UserBufferAddText("  Escape (in event editor): Closes immediately if unchanged; prompts Keep / Save / Discard if modified" + nl)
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
var string modeMsg = "You are in Google Calendar for JAWS 1.1.38. "
if GcalInEditor()
	modeMsg = modeMsg + "You are in an event editor or input field. Use Tab and Shift+Tab for streamlined Outlook field order (Alt+Shift+T toggles full order), Alt+1 through Alt+9 for Title, Start Date, Start Time, End Time, Location, Guests, Description, End Date, or All Day, Alt+0 or Alt+Shift+O for Advanced Options, Ctrl+S or Ctrl+Enter to save, or Escape to close. "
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
