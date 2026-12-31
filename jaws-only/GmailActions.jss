; Commands that act on native Gmail controls.

prototype int function GfjFocusListRow(object ByRef row, optional string prefix)

const
	gfjPreviewControls = ".//*[(self::Link and contains(concat(' ',@class,' '),' aQy ')) or starts-with(@aria-label,'Preview attachment ') or starts-with(@fsPrompt,'Preview attachment ')][not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]",
	gfjSendControl = ".//*[(self::Button or @role='button') and (@aria-label='Send' or (starts-with(@aria-label,'Send ') and contains(@aria-label,'Ctrl') and contains(@aria-label,'Enter')) or @fsPrompt='Send' or (starts-with(@fsPrompt,'Send ') and contains(@fsPrompt,'Ctrl') and contains(@fsPrompt,'Enter')) or @fsText='Send' or (starts-with(@fsText,'Send ') and contains(@fsText,'Ctrl') and contains(@fsText,'Enter')) or (starts-with(@data-tooltip,'Send ') and contains(@data-tooltip,'Ctrl') and contains(@data-tooltip,'Enter')) or (starts-with(@title,'Send ') and contains(@title,'Ctrl') and contains(@title,'Enter')))]",
	gfjDiscardControl = ".//*[(self::Button or @role='button') and (contains(@aria-label,'Discard draft') or contains(@fsPrompt,'Discard draft') or contains(@fsText,'Discard draft') or contains(@data-tooltip,'Discard draft') or contains(@title,'Discard draft'))]",
	gfjSaveDraftControl = ".//*[(self::Button or @role='button') and (contains(@aria-label,'Save & close') or contains(@aria-label,'Save and close') or contains(@fsPrompt,'Save & close') or contains(@fsPrompt,'Save and close') or contains(@fsText,'Save & close') or contains(@fsText,'Save and close') or contains(@title,'Save & close') or contains(@data-tooltip,'Save & close'))]"

globals
	string gsGfjDraftEditorID,
	int giGfjDraftFocusID,
	int giGfjDraftMessageID,
	int giGfjDraftChoice,
	int giGfjDraftPromptMode,
	string gsGfjDraftControlID,
	string gsGfjDraftButtonID,
	int giGfjDraftActivateStage,
	int giGfjDraftActivatePolls,
	int gbGfjSendStatusObserved,
	string gsGfjDraftDiag,
	int giGfjSearchTimer,
	int giGfjSearchAttempts,
	string gsGfjSearchDiagnostic,
	handle ghGfjSearchSortWindow,
	string gsGfjSearchSortAccount,
	int gbGfjChoosingSearchSort,
	int gbGfjPreviousSearchSortRecent,
	string gsGfjSearchEntryAccount,
	string gsGfjSearchEntryPath,
	handle ghGfjSearchOriginWindow,
	string gsGfjSearchOriginPath,
	string gsGfjSearchOriginKey,
	string gsGfjSearchOriginRow,
	string gsGfjSearchResultsPath

int function GfjSendOnControl(object ByRef control)
if !control return false endIf
var string id = GetGMailNodeAttribute(control, "fsID")
if id && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(id)) return true endIf
if !SetFocusToGMailXMLDomElement(control) return false endIf
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
TypeKey("Enter")
return true
EndFunction

void function GfjShowAttachments(object ByRef thread)
var object controls = thread.selectNodes(gfjPreviewControls)
if !controls.length
	Say("No attachments were exposed in this conversation.", ot_screen_message)
	if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
	return
endIf
var string labels, int count, intArray ids = new intArray[controls.length]
var object preview
ForEach preview in controls
	var string id = GetGMailNodeAttribute(preview, "fsID")
	if id
		var string caption = GfjNodeName(preview)
		var object nameNode = preview.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' aV3 ')])[1]")
		if nameNode caption = GfjNodeName(nameNode) endIf
		count = count + 1
		ids[count] = hexToDec(id)
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		if !caption caption = "Attachment " + IntToString(count) endIf
		labels = labels + StringReplaceSubStrings(caption, LIST_ITEM_SEPARATOR, " ")
	endIf
EndForEach
if !count
	Say("Gmail did not expose an attachment preview action.", ot_screen_message)
	if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
	return
endIf
gsGfjAttachmentAnchor = gsGfjCurrentMessage
var int choice = DlgSelectItemInList(labels, "Gmail attachments", false, 1)
giGfjAttachmentID = 0
if choice > 0 && choice <= count giGfjAttachmentID = ids[choice] endIf
giGfjJob = gfjAttachmentResult
giGfjAttempts = 15
giGfjTimer = ScheduleFunction("GfjRunJob", 2)
EndFunction

void function GfjOpenAttachment()
if !giGfjAttachmentID
	if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object thread = GfjThreadList(doc)
if thread
	var object shells = thread.selectNodes(gfjShells)
	if !gsGfjAttachmentAnchor || GfjMessageByKey(shells, gsGfjAttachmentAnchor)
		var object previews = thread.selectNodes(gfjPreviewControls)
		var object preview
		ForEach preview in previews
			if hexToDec(GetGMailNodeAttribute(preview, "fsID")) == giGfjAttachmentID
				if PerformActionOnElementWithID(Action_doDefaultAction, giGfjAttachmentID) || GfjSendOnControl(preview)
					gbGfjAttachmentPreviewOpen = true
					return
				endIf
			endIf
		EndForEach
	endIf
endIf
Say("Gmail no longer exposes that attachment preview.", ot_error)
EndFunction

Script GfjAttachments ()
if GfjLearnIsActive()
	GfjLearnHandleAction("attachments")
	return
endIf
if GfjCanNavigate() && (GetFocusedGMailThreadMessageID() || GfjThreadList(GetFSXMLDomDocUnrestricted()))
	GfjStartJob(gfjAttachments)
else
	Say("Open a Gmail conversation to list its attachments.", ot_screen_message)
endIf
EndScript

object function GfjDraftRoot(optional object existingDoc)
var object doc = existingDoc
if !doc doc = GetFSXMLDomDocUnrestricted() endIf
if !doc doc = GetFSXMLDomDoc() endIf
if !doc
	gsGfjDraftDiag = "no-doc"
	return Null()
endIf
if !doc.selectSingleNode(gfjDiscardControl)
	gsGfjDraftDiag = "no-discard"
	return Null()
endIf
var object node, int level = 0, string foundId
while !node && level <= 5
	var object focus = GetFSXMLElementNode(level)
	var string id = GetGMailNodeAttribute(focus, "fsID")
	if id
		foundId = id
		node = doc.selectSingleNode("//*[@fsID='" + id + "']")
	endIf
	level = level + 1
endWhile
if !node
	if !foundId
		gsGfjDraftDiag = "no-focus-id"
	else
		gsGfjDraftDiag = "no-focus-node"
	endIf
	return Null()
endIf
var object root = node.selectSingleNode("ancestor-or-self::*[self::Dialog or @role='dialog'][not(self::Document) and not(self::MainRegion) and not(.//MainRegion) and not(.//Grid//Row[.//CheckBox]) and count(" + gfjSendControl + ")=1 and count(" + gfjDiscardControl + ")=1][1]")
if !root
	root = node.selectSingleNode("ancestor-or-self::*[not(self::Document) and not(self::MainRegion) and not(.//MainRegion) and not(.//Grid//Row[.//CheckBox]) and count(" + gfjSendControl + ")=1 and count(" + gfjDiscardControl + ")=1][1]")
endIf
if !root && GfjInEditor()
	var object containers = doc.selectNodes("//*[self::Dialog or @role='dialog' or @role='region' or self::Form or @role='form'][not(.//MainRegion) and not(.//Grid//Row[.//CheckBox]) and count(" + gfjSendControl + ")=1 and count(" + gfjDiscardControl + ")=1]")
	if containers && containers.length == 1
		root = containers.item(0)
	endIf
endIf
if !root
	gsGfjDraftDiag = "no-root send=" + IntToString(doc.selectNodes(gfjSendControl).length) +
		" disc=" + IntToString(doc.selectNodes(gfjDiscardControl).length)
endIf
return root
EndFunction

int function GfjHasOpenDraft(object ByRef doc)
if !doc return false endIf
return doc.selectSingleNode(gfjDiscardControl) != Null()
EndFunction

int function GfjFocusOpenDraftBody(object ByRef doc)
if !doc return false endIf
var object draftBody = doc.selectSingleNode("(//*[self::Edit or @role='textbox'][(@aria-label='Message Body' or @fsPrompt='Message Body' or starts-with(@aria-label,'Message Body') or starts-with(@fsPrompt,'Message Body')) and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])])[last()]")
if !draftBody return false endIf
var string bodyFsId = GetGMailNodeAttribute(draftBody, "fsID")
if !bodyFsId return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
return PerformActionOnElementWithID(Action_setFocus, hexToDec(bodyFsId))
EndFunction

string function GfjDraftKey(object ByRef root)
if !root return cscNull endIf
return GetGMailNodeAttribute(root.selectSingleNode(gfjDiscardControl), "fsID")
EndFunction

int function GfjIsSendConfirmSkipped()
return IniReadInteger("Confirmations", "SkipConfirmSend", 0, gfjConfirmIni) != 0
EndFunction

void function GfjSetSendConfirmSkipped(int skip)
IniWriteInteger("Confirmations", "SkipConfirmSend", skip, gfjConfirmIni, true)
EndFunction

int function GfjIsDiscardConfirmSkipped()
return IniReadInteger("Confirmations", "SkipDiscardDraftConfirm", 0, gfjConfirmIni) != 0
EndFunction

void function GfjSetDiscardConfirmSkipped(int skip)
IniWriteInteger("Confirmations", "SkipDiscardDraftConfirm", skip, gfjConfirmIni, true)
EndFunction

int function GfjIsPermanentDeleteConfirmSkipped()
return IniReadInteger("Confirmations", "SkipPermanentDeleteConfirm", 0, gfjConfirmIni) != 0
EndFunction

void function GfjSetPermanentDeleteConfirmSkipped(int skip)
IniWriteInteger("Confirmations", "SkipPermanentDeleteConfirm", skip, gfjConfirmIni, true)
EndFunction

int function GfjShowConfirmWithCheckbox(string title, string cancelLabel, string confirmLabel, string checkboxLabel, int ByRef rememberChecked)
var int curFocus = 1
while true
	var string cbState = "Not checked"
	if rememberChecked cbState = "Checked" endIf
	var string items =
		cancelLabel + LIST_ITEM_SEPARATOR +
		confirmLabel + LIST_ITEM_SEPARATOR +
		checkboxLabel + " checkbox: " + cbState
	var int pick = DlgSelectItemInList(items, title, false, curFocus)
	if pick == 3
		if rememberChecked
			rememberChecked = 0
			Say("Not checked.", ot_screen_message)
		else
			rememberChecked = 1
			Say("Checked.", ot_screen_message)
		endIf
		curFocus = 3
	elif pick == 2
		return true
	else
		return false
	endIf
endWhile
return false
EndFunction

void function GfjShowConfirmationPreferences()
var int curFocus = 1
while true
	var string sSend = "Checked"
	if GfjIsSendConfirmSkipped() sSend = "Not checked" endIf
	var string sDiscard = "Checked"
	if GfjIsDiscardConfirmSkipped() sDiscard = "Not checked" endIf
	var string sPerm = "Checked"
	if GfjIsPermanentDeleteConfirmSkipped() sPerm = "Not checked" endIf
	var string items =
		"1. Confirm before sending emails checkbox: " + sSend + LIST_ITEM_SEPARATOR +
		"2. Confirm before discarding drafts checkbox: " + sDiscard + LIST_ITEM_SEPARATOR +
		"3. Confirm before permanently deleting from Spam or Trash checkbox: " + sPerm + LIST_ITEM_SEPARATOR +
		"4. Done"
	var int pick = DlgSelectItemInList(items, "Gmail Confirmation Dialog Preferences", false, curFocus)
	if pick == 1
		if GfjIsSendConfirmSkipped()
			GfjSetSendConfirmSkipped(0)
			Say("Confirm before sending: Checked.", ot_screen_message)
		else
			GfjSetSendConfirmSkipped(1)
			Say("Confirm before sending: Not checked.", ot_screen_message)
		endIf
		curFocus = 1
	elif pick == 2
		if GfjIsDiscardConfirmSkipped()
			GfjSetDiscardConfirmSkipped(0)
			Say("Confirm before discarding drafts: Checked.", ot_screen_message)
		else
			GfjSetDiscardConfirmSkipped(1)
			Say("Confirm before discarding drafts: Not checked.", ot_screen_message)
		endIf
		curFocus = 2
	elif pick == 3
		if GfjIsPermanentDeleteConfirmSkipped()
			GfjSetPermanentDeleteConfirmSkipped(0)
			Say("Confirm before permanently deleting from Spam or Trash: Checked.", ot_screen_message)
		else
			GfjSetPermanentDeleteConfirmSkipped(1)
			Say("Confirm before permanently deleting from Spam or Trash: Not checked.", ot_screen_message)
		endIf
		curFocus = 3
	else
		return
	endIf
endWhile
EndFunction

string function GfjConfirmSendScriptPath()
var string found = FindJAWSSettingsFile("GmailConfirmSend.ps1")
if found && FileExists(found) return found endIf
var string localApp = GetEnvironmentVariable("LOCALAPPDATA")
if localApp
	var string appPath = localApp + "\\GoogleWorkspaceForJAWS\\App\\GmailConfirmSend.ps1"
	if FileExists(appPath) return appPath endIf
endIf
return cscNull
EndFunction

string function GfjConfirmSendResultPath()
var string tmpDir = GetEnvironmentVariable("TEMP")
if !tmpDir return cscNull endIf
return tmpDir + "\\gfj-send-confirm.ini"
EndFunction

int function GfjSendStatusPending()
return giGfjJob == gfjSendConfirmed
EndFunction

int function GfjObserveSendStatus(string text, string source)
if !gbGfjSendTraceEnabled && !ghGfjCompletedSendDoc && !GfjSendStatusPending() return false endIf
text = StringLower(StringTrimLeadingAndTrailingBlanks(StringReplaceSubStrings(smmStripMarkup(text), MakeCharacterFromValue(160), " ")))
if text != "message sent" && text != "message sent." &&
	!StringStartsWith(text, "message sent ") && !StringStartsWith(text, "message sent.")
	return false
endIf
if giGfjJob != gfjSendConfirmed || !gbGfjConfirmedSendInvoked || GetAppMainWindow(GetFocus()) != ghGfjBrowser || !GfjInGmail()
	GfjSendTrace("native-" + source + "-outside-gate")
	; An older queued feedback timer may finish after this send is announced.
	var int receiptAge = GetTickCount() - giGfjCompletedSendAt
	if !GfjSendStatusPending() && ghGfjCompletedSendDoc && ghGfjCompletedSendDoc == GetFocus() &&
		receiptAge >= 0 && receiptAge < gfjSendFeedbackMs && !gbGfjSuspended && GfjInGmail()
		GfjSendTrace("late-status-suppressed")
		return true
	endIf
	; If Gmail sent a draft outside gfjSendConfirmed (e.g. manual Send button click) and dropped focus
	; onto an unnamed Inbox group, schedule gfjResumeList so focus lands cleanly on an Inbox row.
	if !gbGfjSuspended && !giGfjJob && GfjInGmail() && !GfjInEditor() &&
		!GetFocusedGMailThreadMessageID() && GetObjectSubtypeCode() != wt_row
		ghGfjOriginDocument = GetFocus()
		gsGfjReturnPrefix = cscNull
		GfjStartJob(gfjResumeList)
		giGfjAttempts = 12
	endIf
	return false
endIf
GfjSendTrace("native-" + source + "-accepted")
gbGfjSendStatusObserved = true
return true
EndFunction

void function GfjStartConfirmedSend()
GfjCancelJob()
GfjFrExpect("CtrlEnterSend", "invoke-send-and-restore-focus")
gbGfjConfirmedSendInvoked = false
gbGfjSendStatusObserved = false
ghGfjCompletedSendDoc = Null()
GfjStartJob(gfjSendConfirmed)
GfjSendTrace("confirm-accepted")
GfjArmSendFeedback()
; GfjStartJob already owns the scheduled callback.
giGfjAttempts = 40
EndFunction

int function GfjRunConfirmedSend()
if !gbGfjConfirmedSendInvoked
	; Give Chrome up to 500ms zero-XML to restore draft focus after closing the JAWS confirm dialog.
	if !GfjInEditor() && !GfjInInlineDraft() && giGfjAttempts > 35
		return false
	endIf
	if giGfjAttempts <= 28
		GfjCancelJob()
		GfjConfirmedSendTimedOut()
		return true
	endIf
	; Limit expensive ancestor and descendant UIA searches to spaced attempts.
	if (giGfjAttempts % 5) != 0 return false endIf
	; An accessibility event can arrive synchronously during Invoke.
	gbGfjConfirmedSendInvoked = true
	GfjSendTrace("invoke")
	if GfjInvokeUiaDraftButton("Send")
		return false
	endIf
	; Never call GetFSXMLDomDocUnrestricted() on every 100ms tick (80x full-DOM dumps freeze JAWS for ~30s).
	; Try the XML fallback at most twice, spaced apart, and abort cleanly if Send still cannot be invoked.
	if giGfjAttempts == 35 || giGfjAttempts == 30
		var object doc = GetFSXMLDomDocUnrestricted()
		var object root = GfjDraftRoot(doc)
		if root
			var object sendBtn = root.selectSingleNode(gfjSendControl)
			if sendBtn && GfjSendOnControl(sendBtn)
				gbGfjConfirmedSendInvoked = true
				return false
			endIf
		endIf
	endIf
	gbGfjConfirmedSendInvoked = false
	gbGfjSendStatusObserved = false
	return false
endIf
if gbGfjSendStatusObserved
	if GetObjectSubtypeCode() == wt_row || (!GfjInEditor() && (giGfjAttempts % 5) == 0 && !GfjUiaDraftContainer())
		GfjCancelJob()
		GfjFinishDraftAction(gfjPromptSend, 2)
		return true
	endIf
; A closed editor is not a send receipt. Wait for Gmail's actual Message sent
; status, then report an unverified outcome on timeout without invoking Send again.
endIf
return false
EndFunction

void function GfjConfirmedSendTimedOut()
GfjEndDeleteFeedback()
if !gbGfjConfirmedSendInvoked
	GfjFrActual("CtrlEnterSend", "send-button-not-invoked", true)
	Say("JAWS could not activate the Send button. The draft is still open.", ot_error)
else
	GfjFrActual("CtrlEnterSend", "send-status-unverified", true)
	Say("JAWS could not verify that Gmail sent the message. Check the conversation or Sent before retrying.", ot_error)
endIf
EndFunction

int function GfjConsumePendingSendConfirm()
var string resultPath = gsGfjConfirmResultFile
if !resultPath resultPath = GfjConfirmSendResultPath() endIf
if !resultPath || !FileExists(resultPath) return false endIf
var int doSend = IniReadInteger("Result", "Send", 0, resultPath)
var int dontShow = IniReadInteger("Result", "DontShowAgain", 0, resultPath)
DeleteFile(resultPath)
gsGfjConfirmResultFile = cscNull
if doSend == 1
	if dontShow == 1
		GfjSetSendConfirmSkipped(1)
	endIf
	GfjStartConfirmedSend()
	return true
endIf
if giGfjJob == gfjSendConfirmWait
	GfjCancelJob()
endIf
return false
EndFunction

int function GfjShowBuiltinSendPrompt()
var int choice = DlgSelectItemInList("Cancel" + LIST_ITEM_SEPARATOR + "Send message" + LIST_ITEM_SEPARATOR +
	"Send and do not ask again", "Send this Gmail draft?", false, 1)
if choice == 3
	GfjSetSendConfirmSkipped(1)
	GfjStartConfirmedSend()
	return true
elif choice == 2
	GfjStartConfirmedSend()
	return true
endIf
return true
EndFunction

int function GfjLaunchSendConfirmDialog(handle browser, string ownerID)
; Pure native JAWS dialog only (zero PowerShell dependency on restricted workplace computers).
return false
EndFunction

void function GfjCheckSendConfirmResult()
if GfjConsumePendingSendConfirm() return endIf
if giGfjJob != gfjSendConfirmWait return endIf
if GetAppMainWindow(GetFocus()) == ghGfjBrowser
	giGfjConfirmWaitSameWin = giGfjConfirmWaitSameWin + 1
	if giGfjConfirmWaitSameWin >= 12
		; PowerShell did not open the dialog (for example, blocked by policy); fall back to the built-in JAWS prompt.
		gbGfjConfirmPsBlocked = true
		gsGfjConfirmResultFile = cscNull
		GfjCancelJob()
		GfjShowBuiltinSendPrompt()
		return
	endIf
else
	giGfjConfirmWaitSameWin = 0
endIf
if giGfjAttempts > 1
	giGfjAttempts = giGfjAttempts - 1
	giGfjTimer = ScheduleFunction("GfjRunJob", 2)
else
	gsGfjConfirmResultFile = cscNull
	GfjCancelJob()
endIf
EndFunction

int function GfjDraftIsEmpty(object ByRef root)
if !root return false endIf
; Only auto-close untouched standalone Compose dialogs (never replies inside a conversation thread).
if GetFocusedGMailThreadMessageID() return false endIf
var object toField = root.selectSingleNode(".//*[(self::Edit or self::ComboBox or @role='combobox') and (contains(@aria-label,'To') or contains(@name,'to'))]")
if toField && !StringIsBlank(GfjXmlText(toField)) return false endIf
var object chips = root.selectNodes(".//*[@data-hovercard-id or @email or contains(concat(' ',@class,' '),' vN ')]")
if chips && chips.length > 0 return false endIf
var object subjField = root.selectSingleNode(".//*[(self::Edit or @role='textbox') and (@name='subjectbox' or @aria-label='Subject' or @placeholder='Subject')]")
if subjField
	var string subjVal = GetGMailNodeAttribute(subjField, "fsValue")
	if StringIsBlank(subjVal) subjVal = GfjXmlText(subjField) endIf
	if !StringIsBlank(subjVal) return false endIf
endIf
var object bodyField = root.selectSingleNode(".//*[@role='textbox' and contains(@aria-label,'Message Body')]")
if bodyField
	var string bodyVal = StringTrimLeadingAndTrailingBlanks(GfjXmlText(bodyField))
	if !StringIsBlank(bodyVal) return false endIf
endIf
return true
EndFunction

int function GfjDraftPrompt(int mode, optional object existingDoc)
if IsFocusOnMenu() || GetObjectSubtypeCode() == wt_row return false endIf
var object focused = FSUIAGetFocusedElement()
if focused
	var object expansion = focused.GetExpandCollapsePattern()
	if expansion && expansion.ExpandCollapseState == ExpandCollapseState_Expanded return false endIf
endIf
var object root = Null()
var string ownerID = cscNull
; Fast zero-XML path for Ctrl+Enter send: avoid dumping a 1,000-node unrestricted DOM when UIA already
; identifies the unique focused Compose/Reply draft (To, Cc, Bcc, Subject, or Message Body).
if mode == gfjPromptSend && !existingDoc && GfjUiaDraftContainer()
	ownerID = "uia-draft"
else
	root = GfjDraftRoot(existingDoc)
	ownerID = GfjDraftKey(root)
	if !root || !ownerID
		if mode != gfjPromptSend || !GfjUiaDraftContainer()
			return false
		endIf
		ownerID = "uia-draft"
	endIf
endIf
gsGfjDraftEditorID = cscNull
giGfjDraftFocusID = GetObjectIA2UniqueID(0)
giGfjDraftMessageID = GetFocusedGMailThreadMessageID()
if focused && GfjInEditor() gsGfjDraftEditorID = focused.automationId endIf
var int choice
var handle browser = GetAppMainWindow(GetFocus())
if mode == gfjPromptSend
	if GfjIsSendConfirmSkipped()
		GfjStartConfirmedSend()
		return true
	elif GfjLaunchSendConfirmDialog(browser, ownerID)
		return true
	else
		return GfjShowBuiltinSendPrompt()
	endIf
elif mode == gfjPromptDiscard
	if GfjIsDiscardConfirmSkipped()
		choice = 2
	else
		var int rememberDiscard = 0
		if GfjShowConfirmWithCheckbox("Discard this Gmail draft?", "Keep draft", "Permanently discard draft", "Don't ask before discarding drafts", rememberDiscard)
			if rememberDiscard
				GfjSetDiscardConfirmSkipped(1)
				Say("Discard draft confirmation turned off. Re-enable anytime in Help Center (Alt+Shift+F1).", ot_screen_message)
			endIf
			choice = 2
		else
			choice = 1
		endIf
	endIf
elif root && GfjDraftIsEmpty(root)
	; Untouched accidental Compose window: discard cleanly without nagging.
	choice = 3
else
	choice = DlgSelectItemInList("Keep editing" + LIST_ITEM_SEPARATOR + "Save draft" + LIST_ITEM_SEPARATOR +
		"Discard draft", "Close this Gmail draft?", false, 1)
endIf
gsGfjDraftDiag = "ch=" + IntToString(choice) + ",m=" + IntToString(mode)
if choice < 2
	if mode != gfjPromptDiscard return true endIf
	mode = gfjPromptClose
	choice = 2
endIf
GfjCancelJob()
ghGfjBrowser = browser
gsGfjDraftControlID = ownerID
giGfjDraftChoice = choice
giGfjDraftPromptMode = mode
giGfjJob = gfjDraftResult
giGfjAttempts = 15
giGfjTimer = ScheduleFunction("GfjRunJob", 2)
return true
EndFunction

int function GfjInvokeUiaDraftButton(string namePrefix)
if !namePrefix return false endIf
var object focused = FSUIAGetFocusedElement()
if !focused return false endIf
var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
if !btnCond return false endIf
var object gridCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataGridControlTypeId)
var object container = focused
var int depth = 0
; Match GfjUiaDraftContainer depth bound (18) so Send/Discard works from deeply nested Body or Subject fields.
while container && depth < 18
	if container.controlType == UIA_DocumentControlTypeId || container.controlType == UIA_WindowControlTypeId
		return false
	endIf
	if gridCond && container.FindFirst(TreeScope_Descendants, gridCond)
		return false
	endIf
	var object buttons = container.FindAll(TreeScope_Descendants, btnCond)
	if buttons && buttons.count > 0
		var int i, int matches = 0, object matchedBtn
		for i = 0 to buttons.count - 1
			var object btn = buttons(i)
			if btn && StringStartsWith(StringLower(StringTrimLeadingAndTrailingBlanks(btn.name)), StringLower(namePrefix))
				matches = matches + 1
				matchedBtn = btn
			endIf
		endFor
		if matches == 1 && matchedBtn
			var object inv = matchedBtn.GetInvokePattern()
			if inv
				inv.Invoke()
				return true
			endIf
		elif matches > 1
			return false
		endIf
	endIf
	if container.ariaRole == "dialog" || container.controlType == UIA_WindowControlTypeId ||
		container.controlType == UIA_DocumentControlTypeId
		return false
	endIf
	container = FSUIAGetParentOfElement(container)
	depth = depth + 1
endWhile
return false
EndFunction

prototype object function GfjFindUiaDraftFieldByType(object ByRef container, int controlType, int fieldNum)

object function GfjUiaDraftContainer()
var object focused = FSUIAGetFocusedElement()
if !focused return Null() endIf
var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
if !btnCond return Null() endIf
var object gridCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataGridControlTypeId)
var object container = focused
var object fallbackBodyContainer = Null()
var int depth = 0
; Compose body may be nested 14 ancestors below its Subject field.
while container && depth < 18
	if container.controlType == UIA_DocumentControlTypeId || container.controlType == UIA_WindowControlTypeId
		return fallbackBodyContainer
	endIf
	if gridCond && container.FindFirst(TreeScope_Descendants, gridCond)
		return fallbackBodyContainer
	endIf
	var object buttons = container.FindAll(TreeScope_Descendants, btnCond)
	if buttons && buttons.count > 0
		var int i, int hasSend = 0, int hasDiscard = 0
		for i = 0 to buttons.count - 1
			var object btn = buttons(i)
			if btn
				var string bName = StringLower(StringTrimLeadingAndTrailingBlanks(btn.name))
				if StringStartsWith(bName, "send")
					hasSend = hasSend + 1
				elif StringStartsWith(bName, "discard draft")
					hasDiscard = hasDiscard + 1
				endIf
			endIf
		endFor
		if hasSend == 1 && hasDiscard == 1
			var object bodyEl = GfjFindUiaDraftFieldByType(container, UIA_EditControlTypeId, 5)
			var object subjEl = GfjFindUiaDraftFieldByType(container, UIA_EditControlTypeId, 4)
			; Prefer the ancestor containing Subject. A nested compose region can contain
			; the body and buttons while Subject belongs to the outer dialog.
			if subjEl return container endIf
			if bodyEl && !fallbackBodyContainer
				fallbackBodyContainer = container
			endIf
		elif hasSend > 1 || hasDiscard > 1
			return fallbackBodyContainer
		endIf
	endIf
	if container.ariaRole == "dialog"
		return fallbackBodyContainer
	endIf
	container = FSUIAGetParentOfElement(container)
	depth = depth + 1
endWhile
return fallbackBodyContainer
EndFunction

int function GfjDraftFieldNameMatches(string lowerName, int fieldNum)
if !lowerName return false endIf
if fieldNum == 1
	return lowerName == "to" || StringStartsWith(lowerName, "to recipients") || StringStartsWith(lowerName, "to ")
elif fieldNum == 2
	return lowerName == "cc" || StringStartsWith(lowerName, "cc recipients") || StringStartsWith(lowerName, "cc ")
elif fieldNum == 3
	return lowerName == "bcc" || StringStartsWith(lowerName, "bcc recipients") || StringStartsWith(lowerName, "bcc ")
elif fieldNum == 4
	return lowerName == "subject" || StringStartsWith(lowerName, "subject ")
elif fieldNum == 5
	return lowerName == "message body" || StringStartsWith(lowerName, "message body")
endIf
return false
EndFunction

string function GfjCleanRecipientChipName(string raw)
var string s = StringTrimLeadingAndTrailingBlanks(raw)
if !s return cscNull endIf
var string low = StringLower(s)
var int pressPos = StringContains(low, ", press ")
if pressPos > 1
	s = StringTrimLeadingAndTrailingBlanks(StringLeft(s, pressPos - 1))
	low = StringLower(s)
endIf
pressPos = StringContains(low, " press delete")
if pressPos > 1
	s = StringTrimLeadingAndTrailingBlanks(StringLeft(s, pressPos - 1))
	low = StringLower(s)
endIf
pressPos = StringContains(low, " press enter")
if pressPos > 1
	s = StringTrimLeadingAndTrailingBlanks(StringLeft(s, pressPos - 1))
endIf
return s
EndFunction

int function GfjCountRecipientInputsInContainer(object ByRef container)
if !container return 0 endIf
var int count = 0
var int pass
for pass = 1 to 2
	var int ct = UIA_ComboBoxControlTypeId
	if pass == 2 ct = UIA_EditControlTypeId endIf
	var object cond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, ct)
	if cond
		var object items = container.FindAll(TreeScope_Descendants, cond)
		if items && items.count > 0
			var int i
			for i = 0 to items.count - 1
				var object el = items(i)
				if el && !el.isOffscreen
					var string nm = StringLower(StringTrimLeadingAndTrailingBlanks(el.name))
					if GfjDraftFieldNameMatches(nm, 1) || GfjDraftFieldNameMatches(nm, 2) || GfjDraftFieldNameMatches(nm, 3)
						count = count + 1
						if count > 1 return count endIf
					endIf
				endIf
			endFor
		endIf
	endIf
endFor
return count
EndFunction

string function GfjGetFocusedRecipientChips()
var object focused = FSUIAGetFocusedElement()
if !focused return cscNull endIf
var object listItemCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ListItemControlTypeId)
var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
var object container = FSUIAGetParentOfElement(focused)
var int depth = 0
while container && depth < 6
	if container.controlType == UIA_DocumentControlTypeId || container.controlType == UIA_WindowControlTypeId ||
		container.ariaRole == "dialog" || container.ariaRole == "form" || container.ariaRole == "region"
		return cscNull
	endIf
	if GfjCountRecipientInputsInContainer(container) > 1
		return cscNull
	endIf
	var string joined = cscNull
	var int chipCount = 0
	if listItemCond
		var object chips = container.FindAll(TreeScope_Descendants, listItemCond)
		if chips && chips.count > 0
			var int i
			for i = 0 to chips.count - 1
				var object chip = chips(i)
				if chip && !chip.isOffscreen
					var string label = GfjCleanRecipientChipName(chip.name)
					if label && !StringContainsCaseInsensitive("; " + joined + "; ", "; " + label + "; ")
						chipCount = chipCount + 1
						if joined joined = joined + "; " endIf
						joined = joined + label
					endIf
				endIf
			endFor
		endIf
	endIf
	if !chipCount && btnCond
		var object btns = container.FindAll(TreeScope_Descendants, btnCond)
		if btns && btns.count > 0
			var int j
			for j = 0 to btns.count - 1
				var object btn = btns(j)
				if btn && !btn.isOffscreen
					var string bName = StringTrimLeadingAndTrailingBlanks(btn.name)
					var string bLow = StringLower(bName)
					if StringStartsWith(bLow, "remove ") && !StringStartsWith(bLow, "remove formatting")
						var string remLabel = GfjCleanRecipientChipName(StringRight(bName, StringLength(bName) - 7))
						if remLabel && !StringContainsCaseInsensitive("; " + joined + "; ", "; " + remLabel + "; ")
							chipCount = chipCount + 1
							if joined joined = joined + "; " endIf
							joined = joined + remLabel
						endIf
					endIf
				endIf
			endFor
		endIf
	endIf
	if chipCount > 0
		if chipCount > 1
			return IntToString(chipCount) + " recipients: " + joined
		endIf
		return joined
	endIf
	container = FSUIAGetParentOfElement(container)
	depth = depth + 1
endWhile
return cscNull
EndFunction

void function GfjSpeakDraftRecipientsContext()
var int sub = GetObjectSubtypeCode()
if sub != wt_editCombo && sub != wt_edit return endIf
if gbGfjSuspended || IsVirtualPCCursor() || !GfjInGmail() return endIf
var string fieldName = StringLower(StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA)))
if !GfjDraftFieldNameMatches(fieldName, 1) && !GfjDraftFieldNameMatches(fieldName, 2) && !GfjDraftFieldNameMatches(fieldName, 3)
	return
endIf
var string recipients = GfjGetFocusedRecipientChips()
if recipients
	Say(recipients, ot_screen_message)
endIf
EndFunction

object function GfjFindUiaDraftFieldByType(object ByRef container, int controlType, int fieldNum)
if !container return Null() endIf
var object cond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, controlType)
if !cond return Null() endIf
var object items = container.FindAll(TreeScope_Descendants, cond)
if !items || items.count <= 0 return Null() endIf
var int i
var object offscreenMatch = Null()
for i = 0 to items.count - 1
	var object el = items(i)
	if el && el.isEnabled && el.isKeyboardFocusable &&
		GfjDraftFieldNameMatches(StringLower(StringTrimLeadingAndTrailingBlanks(el.name)), fieldNum)
		if !el.isOffscreen
			return el
		elif !offscreenMatch
			offscreenMatch = el
		endIf
	endIf
endFor
return offscreenMatch
EndFunction

object function GfjFindUiaDraftField(object ByRef container, int fieldNum)
if !container return Null() endIf
if fieldNum <= 3
	var object combo = GfjFindUiaDraftFieldByType(container, UIA_ComboBoxControlTypeId, fieldNum)
	if combo return combo endIf
endIf
return GfjFindUiaDraftFieldByType(container, UIA_EditControlTypeId, fieldNum)
EndFunction

object function GfjFindUiaDraftLinkByType(object ByRef container, int controlType, string prefix)
if !container || !prefix return Null() endIf
var object cond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, controlType)
if !cond return Null() endIf
var object items = container.FindAll(TreeScope_Descendants, cond)
if !items || items.count <= 0 return Null() endIf
var int i
for i = 0 to items.count - 1
	var object el = items(i)
	if el && el.isEnabled && !el.isOffscreen &&
		StringStartsWith(StringLower(StringTrimLeadingAndTrailingBlanks(el.name)), prefix)
		return el
	endIf
endFor
return Null()
EndFunction

object function GfjFindUiaDraftLink(object ByRef container, string prefix)
var object lnk = GfjFindUiaDraftLinkByType(container, UIA_HyperlinkControlTypeId, prefix)
if lnk return lnk endIf
return GfjFindUiaDraftLinkByType(container, UIA_ButtonControlTypeId, prefix)
EndFunction

int function GfjActivateUiaElem(object ByRef el)
if !el return false endIf
var object inv = el.GetInvokePattern()
if inv
	inv.Invoke()
	return true
endIf
el.SetFocus()
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
TypeKey("Enter")
return true
EndFunction

int function GfjFocusUiaFieldNow(object ByRef target, int announceIfFocused, optional int fieldNum)
if !target return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
var object cur = FSUIAGetFocusedElement()
if cur && cur.controlType == target.controlType && cur.name == target.name &&
	(!target.automationId || cur.automationId == target.automationId)
	if announceIfFocused SayObjectTypeAndText() endIf
	return true
endIf
target.SetFocus()
return true
EndFunction

int function GfjTryDraftFieldJump(int fieldNum)
if gbGfjSuspended || !GfjInGmail() || IsFocusOnMenu() return false endIf
; Fast zero-UIA short-circuit when reading inside the restricted native message body (not in an editor or inline draft):
; avoids scanning all buttons across a 1,000-node HTML message on Alt+1..Alt+5 header reads.
if gbConversationMessageIsVirtualized && IsVirtualDocumentViewRestricted() && !GfjInEditor() && !GfjInInlineDraft()
	return false
endIf
var object container = GfjUiaDraftContainer()
if !container return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
var object target = GfjFindUiaDraftField(container, fieldNum)
if target
	GfjFocusUiaFieldNow(target, true, fieldNum)
	return true
endIf
if fieldNum == 4
	Say("No subject field in inline reply. Open Type of response to edit subject.", ot_screen_message)
	return true
endIf
if fieldNum == 2 || fieldNum == 3
	var string addPrefix = "add cc"
	if fieldNum == 3 addPrefix = "add bcc" endIf
	var object addLink = GfjFindUiaDraftLink(container, addPrefix)
	if addLink
		giGfjDraftFieldTarget = fieldNum
		gbGfjDraftFieldExpanded = true
		gbGfjDraftSubjectStepped = true
		GfjStartJob(gfjDraftField)
		giGfjAttempts = 16
		GfjActivateUiaElem(addLink)
		return true
	endIf
endIf
if fieldNum <= 3
	var object cur = FSUIAGetFocusedElement()
	var int onSubject = (cur && cur.controlType == UIA_EditControlTypeId &&
		GfjDraftFieldNameMatches(StringLower(StringTrimLeadingAndTrailingBlanks(cur.name)), 4))
	var int onBody = (cur && cur.controlType == UIA_EditControlTypeId &&
		GfjDraftFieldNameMatches(StringLower(StringTrimLeadingAndTrailingBlanks(cur.name)), 5))
	if !onSubject && !onBody
		var object body = GfjFindUiaDraftField(container, 5)
		if body body.SetFocus() endIf
	endIf
	giGfjDraftFieldTarget = fieldNum
	gbGfjDraftFieldExpanded = false
	gbGfjDraftSubjectStepped = onSubject
	GfjStartJob(gfjDraftField)
	giGfjAttempts = 20
	TypeKey("Shift+Tab")
	return true
endIf
Say("That draft field is not currently available.", ot_screen_message)
return true
EndFunction

int function GfjRunDraftFieldJump()
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
var object container = GfjUiaDraftContainer()
if !container return false endIf
var object target = GfjFindUiaDraftField(container, giGfjDraftFieldTarget)
if target
	GfjFocusUiaFieldNow(target, false, giGfjDraftFieldTarget)
	GfjCancelJob()
	return true
endIf
if !gbGfjDraftSubjectStepped
	var object cur = FSUIAGetFocusedElement()
	if cur && cur.controlType == UIA_EditControlTypeId &&
		GfjDraftFieldNameMatches(StringLower(StringTrimLeadingAndTrailingBlanks(cur.name)), 4)
		gbGfjDraftSubjectStepped = true
		TypeKey("Shift+Tab")
		return false
	endIf
endIf
if (giGfjDraftFieldTarget == 2 || giGfjDraftFieldTarget == 3) && !gbGfjDraftFieldExpanded
	var string addPrefix = "add cc"
	if giGfjDraftFieldTarget == 3 addPrefix = "add bcc" endIf
	var object addLink = GfjFindUiaDraftLink(container, addPrefix)
	if addLink
		gbGfjDraftFieldExpanded = true
		GfjActivateUiaElem(addLink)
	endIf
endIf
return false
EndFunction

void function GfjDraftFieldTimedOut()
Say("Could not open that recipient field. Press Shift+Tab from Message Body to reach recipients.", ot_error)
EndFunction

void function GfjFinishDraftAction(int mode, int choice)
var string status
if mode == gfjPromptSend
	status = "Message sent."
	GfjSendTrace("finish-send")
	GfjFrActual("CtrlEnterSend", "message-sent-confirmed", false)
	; Bind late status suppression to the document whose scripted send completed.
	if gbGfjConfirmedSendInvoked && gbGfjSendStatusObserved
		ghGfjCompletedSendDoc = GetFocus()
		giGfjCompletedSendAt = GetTickCount()
	endIf
	GfjArmSendFeedback()
	if GfjRvTryRestoreAfterDraft(status)
		GfjArmQuietList(6)
		GfjSendTrace("rv-reader-restored-send")
		return
	endIf
	GfjArmQuietList(6)
	if GfjRestoreComposeOrigin()
		GfjSendTrace("custom-reader-speech")
		Say(status, ot_screen_message)
		return
	endIf
elif mode == gfjPromptClose && choice == 2
	status = "Draft saved."
	if GfjRestoreComposeOrigin()
		Say(status, ot_screen_message)
		return
	endIf
elif mode == gfjPromptDiscard || (mode == gfjPromptClose && choice == 3)
	status = "Draft discarded."
	if GfjRvTryRestoreAfterDraft(status)
		return
	endIf
	if GfjRestoreComposeOrigin()
		Say(status, ot_screen_message)
		return
	endIf
endIf
if !GetFocusedGMailThreadMessageID() && !IsVirtualPCCursor() && !GfjInEditor()
	var object liveFocus = FSUIAGetFocusedElement()
	var int onRow = (liveFocus && (liveFocus.ariaRole == "row" || liveFocus.controlType == UIA_DataItemControlTypeId))
	if !onRow
		var object docRoot = GetFSXMLDomDocUnrestricted()
		if !docRoot || !GfjThreadList(docRoot)
			; Defer Inbox focus recovery onto gfjResumeList so Chrome finishes tearing down Compose.
			GfjForgetConversation()
			gsGfjReturnPrefix = status
			ghGfjOriginDocument = GetFocus()
			GfjFrPush("FALLBACK", "PostDraftFocus", "focused-inbox-row", "unnamed-group-recovering-via-resume-list", 0, false)
			GfjStartJob(gfjResumeList)
			GfjSendTrace("list-recovery")
			giGfjAttempts = 16
			return
		endIf
	endIf
endIf
if status
	if mode == gfjPromptSend GfjSendTrace("custom-direct-speech") endIf
	StopSpeech()
	Say(status, ot_screen_message)
endIf
EndFunction

void function GfjApplyDraftChoice()
gsGfjDraftDiag = gsGfjDraftDiag + ";apply"
var object root = GfjDraftRoot(GetFSXMLDomDocUnrestricted())
if !root && gsGfjDraftDiag == "no-doc" && giGfjDraftPromptMode == gfjPromptClose &&
	giGfjDraftChoice == 3 && giGfjAttempts <= 12 && giGfjDraftFocusID &&
	GetObjectIA2UniqueID(0) == giGfjDraftFocusID
	; The inline editor may be available through UIA before the virtual buffer returns.
	var object editor = FSUIAGetFocusedElement()
	; Forward opens on the recipient list, which has no automation ID.
	if editor && ((gsGfjDraftEditorID && editor.automationId == gsGfjDraftEditorID && GfjInEditor()) ||
		(giGfjDraftMessageID && GetFocusedGMailThreadMessageID() == giGfjDraftMessageID &&
		editor.controlType == UIA_ListControlTypeId))
		if GfjInvokeUiaDraftButton("Discard draft")
			GfjCancelJob()
			gsGfjDraftDiag = "editor discard invoked"
			GfjFinishDraftAction(giGfjDraftPromptMode, giGfjDraftChoice)
			return
		endIf
	endIf
endIf
if !root && giGfjAttempts > 1
	; Chrome focus can return before the accessibility document does.
	giGfjAttempts = giGfjAttempts - 1
	giGfjTimer = ScheduleFunction("GfjRunJob", 4)
	return
endIf
GfjCancelJob()
if !root || GfjDraftKey(root) != gsGfjDraftControlID
	gsGfjDraftDiag = gsGfjDraftDiag + ";changed"
	Say("The focused draft changed. Open its prompt again.", ot_error)
	return
endIf
var object control
var string buttonName
if giGfjDraftPromptMode == gfjPromptSend
	control = root.selectSingleNode(gfjSendControl)
	buttonName = "Send"
elif giGfjDraftPromptMode == gfjPromptDiscard
	control = root.selectSingleNode(gfjDiscardControl)
	buttonName = "Discard draft"
elif giGfjDraftChoice == 2
	control = root.selectSingleNode(gfjSaveDraftControl)
	if !control
		var object dialogRoot = root.selectSingleNode("ancestor::*[self::Dialog or @role='dialog'][not(.//MainRegion) and not(.//Grid//Row[.//CheckBox])][1]")
		if dialogRoot control = dialogRoot.selectSingleNode(gfjSaveDraftControl) endIf
	endIf
	buttonName = "Save & close"
	if !control && (GetFocusedGMailThreadMessageID() || GfjThreadList(GetFSXMLDomDocUnrestricted()))
		; Leaving an inline reply preserves Gmail's automatically saved draft.
		GfjGoBackToList()
		return
	endIf
elif giGfjDraftChoice == 3
	control = root.selectSingleNode(gfjDiscardControl)
	buttonName = "Discard draft"
endIf
var string id = GetGMailNodeAttribute(control, "fsID")
if !id
	gsGfjDraftDiag = gsGfjDraftDiag + ";noctl"
	Say("Gmail did not expose the requested draft control. The draft is still open.", ot_error)
	return
endIf
var int decID = hexToDec(id)
gsGfjDraftButtonID = id
giGfjDraftActivatePolls = 0
if GfjInvokeUiaDraftButton(buttonName)
	gsGfjDraftDiag = gsGfjDraftDiag + ";uia1"
	giGfjDraftActivateStage = 1
	GfjStartJob(gfjDraftActivate)
	giGfjAttempts = 10
else
	gsGfjDraftDiag = gsGfjDraftDiag + ";uia0"
	giGfjDraftActivateStage = 0
	GfjStartJob(gfjDraftActivate)
	giGfjAttempts = 10
	PerformActionOnElementWithID(Action_makeVisible, decID)
	PerformActionOnElementWithID(Action_setFocus, decID)
endIf
EndFunction

int function GfjRunDraftActivate()
if GetFocus() != ghGfjDocument return false endIf
var int decID = hexToDec(gsGfjDraftButtonID)
var object root = GfjDraftRoot(GetFSXMLDomDocUnrestricted())
if !root || GfjDraftKey(root) != gsGfjDraftControlID
	gsGfjDraftDiag = gsGfjDraftDiag + ";stopped"
	GfjCancelJob()
	GfjFinishDraftAction(giGfjDraftPromptMode, giGfjDraftChoice)
	return true
endIf
if giGfjDraftActivateStage == 0
	var object focusNode = GetFSXMLElementNode()
	var int onButton = focusNode && GetGMailNodeAttribute(focusNode, "fsID") == gsGfjDraftButtonID
	if onButton
		if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
		TypeKey("Enter")
		gsGfjDraftDiag = gsGfjDraftDiag + ";enter"
		giGfjDraftActivateStage = 2
		giGfjDraftActivatePolls = 0
		return false
	endIf
	giGfjDraftActivatePolls = giGfjDraftActivatePolls + 1
	if giGfjDraftActivatePolls >= 3
		PerformActionOnElementWithID(Action_makeVisible, decID)
		PerformActionOnElementWithID(Action_leftMouseClick, decID)
		gsGfjDraftDiag = gsGfjDraftDiag + ";click0"
		giGfjDraftActivateStage = 2
		giGfjDraftActivatePolls = 0
	endIf
	return false
elif giGfjDraftActivateStage == 1
	giGfjDraftActivatePolls = giGfjDraftActivatePolls + 1
	if giGfjDraftActivatePolls >= 4
		; UIA Invoke did not close the draft; focus the button and press Enter.
		PerformActionOnElementWithID(Action_makeVisible, decID)
		PerformActionOnElementWithID(Action_setFocus, decID)
		gsGfjDraftDiag = gsGfjDraftDiag + ";focus1"
		giGfjDraftActivateStage = 0
		giGfjDraftActivatePolls = 0
	endIf
	return false
elif giGfjDraftActivateStage == 2
	giGfjDraftActivatePolls = giGfjDraftActivatePolls + 1
	if giGfjDraftActivatePolls >= 4
		PerformActionOnElementWithID(Action_makeVisible, decID)
		PerformActionOnElementWithID(Action_doDefaultAction, decID)
		gsGfjDraftDiag = gsGfjDraftDiag + ";def"
		giGfjDraftActivateStage = 3
		giGfjDraftActivatePolls = 0
	endIf
	return false
endIf
return false
EndFunction

void function GfjDraftActivateTimedOut()
var object root = GfjDraftRoot(GetFSXMLDomDocUnrestricted())
if root && GfjDraftKey(root) == gsGfjDraftControlID
	Say("Gmail did not confirm the draft action. The draft is still open.", ot_error)
endIf
EndFunction

Script GfjSend ()
if GfjLearnIsActive()
	GfjLearnHandleAction("send")
	return
endIf
if !gbGfjSuspended && GfjInGmail()
	if !GfjDraftPrompt(gfjPromptSend)
		GfjFrPush("MISMATCH", "CtrlEnterSend", "identify-draft-send-control", "no-send-control:" + gsGfjDraftDiag, 0, true)
		Say("JAWS could not identify the focused draft's Send control. " + gsGfjDraftDiag, ot_error)
	endIf
else
	GfjFrPush("FALLBACK", "CtrlEnterSend", "in-gmail-draft-send", "passthrough-ctrl-enter", 0, true)
	TypeKey("Control+Enter")
endIf
EndScript

Script ControlEnter ()
if !gbGfjSuspended && GfjInGmail()
	PerformScript GfjSend()
	return
endIf
PerformScript ControlEnter()
EndScript

Script GfjDiagnosticBuiltin ()
gbGfjConfirmPsBlocked = true
EndScript

Script GfjToggleConfirmSend ()
if gbGfjSuspended || !GfjInGmail()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
if GfjIsSendConfirmSkipped()
	GfjSetSendConfirmSkipped(0)
	Say("Confirm before sending: on.", ot_screen_message)
else
	GfjSetSendConfirmSkipped(1)
	Say("Confirm before sending: off.", ot_screen_message)
endIf
EndScript

Script GfjInbox ()
if !GfjInGmail() || gbGfjSuspended
	if !gbGfjSuspended && GetObjectSubtypeCode() != wt_edit &&
		(StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), " - Gmail") ||
		StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), " Mail - "))
		Say("Gmail tab is settling. Try again in a moment.", ot_screen_message)
		return
	endIf
	TypeKey("Control+Shift+I")
	return
endIf
if GfjCanNavigate()
	GfjResetSearchOrigin()
	GfjCancelJob()
	GfjForgetConversation()
	GfjResetRange()
	GfjArmDeleteFeedback()
	if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
		DevirtualizeConversationMessage()
	endIf
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	TypeKey("g")
	TypeKey("i")
	return
endIf
if GfjInEditor() || GfjInInlineDraft() || GfjHasDialogAncestorFast()
	Say("Close compose or dialog first.", ot_screen_message)
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object inboxLink
if doc
	inboxLink = doc.selectSingleNode("//Link[contains(@href,'#inbox') and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])]")
endIf
GfjCancelJob()
GfjForgetConversation()
GfjResetRange()
GfjArmDeleteFeedback()
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
if inboxLink && GfjSendOnControl(inboxLink)
	return
endIf
Say("Return to the message list first.", ot_screen_message)
EndScript

int function GfjSearchEditFocused()
if !GfjInEditor() return false endIf
var object field = FSUIAGetFocusedElement()
return field && field.controlType == UIA_EditControlTypeId && (field.name == "Search mail" || field.name == "Ask Gmail")
EndFunction

object function GfjSearchControl(string name, int controlType)
var object page = FSUIAGetFocusedElement()
while page && page.controlType != UIA_DocumentControlTypeId
	if page.controlType == UIA_WindowControlTypeId return Null() endIf
	page = FSUIAGetParentOfElement(page)
endWhile
if !page return Null() endIf
var object nameCondition = FSUIACreateStringPropertyCondition(UIA_NamePropertyId, name)
var object typeCondition = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, controlType)
var object condition = FSUIACreateAndCondition(nameCondition, typeCondition)
if !condition return Null() endIf
var object controls = page.FindAll(TreeScope_Descendants, condition)
var int index, object match
if controls
	for index = 0 to controls.count - 1
		var object control = controls(index)
		if control && control.isEnabled && !control.isOffscreen
			if match return Null() endIf
			match = control
		endIf
	endFor
endIf
return match
EndFunction

int function GfjSearchResultsTitle()
return GfjTitleMatchesFolder(StringLower(GetWindowName(GetAppMainWindow(GetFocus()))), "search results")
EndFunction

void function GfjResetSearchOrigin()
ghGfjSearchOriginWindow = Null()
gsGfjSearchOriginPath = cscNull
gsGfjSearchOriginKey = cscNull
gsGfjSearchOriginRow = cscNull
gsGfjSearchResultsPath = cscNull
EndFunction

void function GfjCaptureSearchOrigin(object ByRef row)
if GfjSearchResultsTitle() return endIf
GfjResetSearchOrigin()
var string path = GetDocumentPath()
if !row || !StringContains(path, "#") return endIf
ghGfjSearchOriginWindow = GetFocus()
gsGfjSearchOriginPath = path
gsGfjSearchOriginKey = GfjRowKey(row)
gsGfjSearchOriginRow = GfjListRowIdentity(row)
EndFunction

int function GfjExitSearchResults(object ByRef doc)
if !doc || GetFocus() != ghGfjSearchOriginWindow || !GfjSearchResultsTitle() ||
	GfjThreadList(doc) || GfjHasOpenDraft(doc) return false endIf
var int emptySearch = (!gsGfjSearchResultsPath && GfjOnSearchRoute() && GetObjectSubtypeCode() != wt_row)
if !emptySearch && (!gsGfjSearchResultsPath || GetDocumentPath() != gsGfjSearchResultsPath) return false endIf
var int separator = StringContains(gsGfjSearchOriginPath, "#")
if separator <= 0 || StringLeft(GetDocumentPath(), separator) != StringLeft(gsGfjSearchOriginPath, separator) return false endIf
var string fragment = StringRight(gsGfjSearchOriginPath, StringLength(gsGfjSearchOriginPath) - separator + 1)
var object folders = doc.selectNodes(gfjFolderLinks)
var object folder
ForEach folder in folders
	var string href = GetGMailNodeAttribute(folder, "href")
	if href == gsGfjSearchOriginPath || href == fragment
		gsGfjOriginKey = gsGfjSearchOriginKey
		gsGfjOriginRow = gsGfjSearchOriginRow
		gsGfjOriginSubject = cscNull
		ghGfjOriginDocument = ghGfjSearchOriginWindow
		giGfjReturnListPolls = 0
		if GfjSendOnControl(folder)
			GfjStartJob(gfjResumeList)
			gsGfjSearchReturningPath = gsGfjSearchOriginPath
			GfjResetSearchOrigin()
			return true
		endIf
		return false
	endIf
EndForEach
Say("Use Folders to return to your mail folder.", ot_screen_message)
return true
EndFunction

object function GfjSearchSortButton(int ByRef recent)
var object button = GfjSearchControl("Showing most recent", UIA_ButtonControlTypeId)
if button
	recent = true
	return button
endIf
recent = false
return GfjSearchControl("Showing most relevant", UIA_ButtonControlTypeId)
EndFunction

int function GfjActivateSearchControl(object ByRef control)
if !control return false endIf
if control.controlType == UIA_ButtonControlTypeId
	var object invoke = control.GetInvokePattern()
	if invoke
		invoke.Invoke()
		return true
	endIf
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !doc return false endIf
var string domID = control.automationId
var object node
if domID && !StringContains(domID, "'")
	node = doc.selectSingleNode("//*[@id='" + domID + "' and @fsID and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
elif control.name == "Advanced search options"
	node = doc.selectSingleNode("(//Button[@fsID and (@aria-label='Advanced search options' or @fsPrompt='Advanced search options') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
endIf
var string id = GetGMailNodeAttribute(node, "fsID")
if !id return false endIf
return PerformActionOnElementWithID(Action_leftMouseClick, hexToDec(id))
EndFunction

void function GfjClearSearchEntry()
ghGfjSearchEntryWindow = Null()
gsGfjSearchEntryPath = cscNull
gsGfjSearchEntryAccount = cscNull
gbGfjChoosingSearchSort = false
EndFunction

void function GfjArmSearchEntry()
ghGfjSearchEntryWindow = GetFocus()
gsGfjSearchEntryPath = GetDocumentPath()
gsGfjSearchEntryAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
EndFunction

void function GfjCancelSearchSort()
if giGfjSearchTimer UnScheduleFunction(giGfjSearchTimer) endIf
giGfjSearchTimer = 0
giGfjSearchAttempts = 0
ghGfjSearchSortWindow = Null()
gsGfjSearchSortAccount = cscNull
EndFunction

void function GfjUpdateSearchSort()
giGfjSearchTimer = 0
if !ghGfjSearchSortWindow return endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
if gbGfjSuspended || !GfjInGmail() || GetFocus() != ghGfjSearchSortWindow ||
	GfjRvExtractAccountFromTitle(title) != gsGfjSearchSortAccount
	gsGfjSearchDiagnostic = "context changed"
	GfjCancelSearchSort()
	return
endIf
if GfjSearchResultsTitle() && !GfjInEditor() && !IsFocusOnMenu() &&
	GetObjectSubtypeCode() == wt_row
	if GetFocus() == ghGfjSearchOriginWindow gsGfjSearchResultsPath = GetDocumentPath() endIf
	var int recent, object button = GfjSearchSortButton(recent)
	gsGfjSearchDiagnostic = "results focused"
	if button
		var string status = "Showing most relevant."
		if recent
			status = "Showing most recent."
		endIf
		var int preferredRecent = IniReadInteger("Search", "MostRecent", 1, "GmailForJAWS.ini") != 0
		if preferredRecent != recent
			status = status + " Alt Shift E opens sort options."
		endIf
		Say(status, ot_screen_message)
	endIf
	GfjCancelSearchSort()
	return
endIf
if GfjSearchResultsTitle() && !GfjInEditor() && !IsFocusOnMenu() && GetObjectSubtypeCode() != wt_row && GfjOnSearchRoute()
	var object emptyDoc = GetFSXMLDomDocUnrestricted()
	if emptyDoc && (emptyDoc.selectSingleNode(gfjEmptyList) || (giGfjSearchAttempts <= 12 && !emptyDoc.selectSingleNode("//MainRegion//Row[@role='row']")))
		if GetFocus() == ghGfjSearchOriginWindow gsGfjSearchResultsPath = GetDocumentPath() endIf
		gsGfjSearchDiagnostic = "no matching results"
		Say("No messages matched your search. Press Escape to return.", ot_screen_message)
		GfjCancelSearchSort()
		return
	endIf
endIf
giGfjSearchAttempts = giGfjSearchAttempts - 1
if giGfjSearchAttempts > 0
	giGfjSearchTimer = ScheduleFunction("GfjUpdateSearchSort", 2)
else
	gsGfjSearchDiagnostic = "waiting for native result focus"
	GfjCancelSearchSort()
endIf
EndFunction

void function GfjStartSearchSort()
GfjCancelSearchSort()
gsGfjSearchDiagnostic = "search submitted"
ghGfjSearchSortWindow = GetFocus()
gsGfjSearchSortAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
giGfjSearchAttempts = 15
giGfjSearchTimer = ScheduleFunction("GfjUpdateSearchSort", 2)
EndFunction

void function GfjObserveSearchSubmit()
if gbGfjSuspended || !IsOnWebPage() || !GfjInGmail() return endIf
if GfjSearchEditFocused()
	if StringIsBlank(GetObjectValue()) return endIf
else
	var object focused = FSUIAGetFocusedElement()
	if !focused || focused.controlType != UIA_ButtonControlTypeId || focused.name != "Search" return endIf
	if !GfjSearchControl("Has the words", UIA_EditControlTypeId) return endIf
endIf
GfjStartSearchSort()
EndFunction

void function GfjCheckSearchResultFocus()
if !ghGfjSearchEntryWindow || gbGfjSuspended return endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
if GetFocus() != ghGfjSearchEntryWindow || GfjRvExtractAccountFromTitle(title) != gsGfjSearchEntryAccount
	GfjClearSearchEntry()
	return
endIf
if gbGfjChoosingSearchSort
	if GfjSearchResultsTitle() && GetDocumentPath() == gsGfjSearchEntryPath
		var int recent, object button = GfjSearchSortButton(recent)
		if button && recent != gbGfjPreviousSearchSortRecent
			gsGfjSearchDiagnostic = "native order confirmed"
			IniWriteInteger("Search", "MostRecent", recent, "GmailForJAWS.ini")
			if recent
				Say("Showing most recent.", ot_screen_message)
			else
				Say("Showing most relevant.", ot_screen_message)
			endIf
		endIf
	endIf
	GfjClearSearchEntry()
	return
endIf
if !GfjSearchResultsTitle() || GetDocumentPath() == gsGfjSearchEntryPath return endIf
GfjClearSearchEntry()
if !ghGfjSearchSortWindow GfjStartSearchSort() endIf
EndFunction

Script GfjSearchSortOptions ()
if GfjLearnIsActive()
	GfjLearnHandleAction("search_sort")
	return
endIf
if gbGfjSuspended || !GfjInGmail()
	TypeCurrentScriptKey()
	return
endIf
if !GfjCanNavigate() || !GfjSearchResultsTitle() || GetFocusedGMailThreadMessageID()
	Say("Focus a Gmail search result to change its sort order.", ot_screen_message)
	return
endIf
GfjCancelSearchSort()
var int recent, object button = GfjSearchSortButton(recent)
if !button
	Say("Gmail's search sort control is unavailable here.", ot_screen_message)
	return
endIf
GfjArmSearchEntry()
gbGfjChoosingSearchSort = true
gbGfjPreviousSearchSortRecent = recent
gsGfjSearchDiagnostic = "opening sort menu"
if !GfjActivateSearchControl(button)
	gsGfjSearchDiagnostic = "could not open sort menu"
	GfjClearSearchEntry()
	Say("Gmail's search sort control did not open.", ot_screen_message)
endIf
EndScript

Script GfjAdvancedSearch ()
if GfjLearnIsActive()
	GfjLearnHandleAction("adv_search")
	return
endIf
if gbGfjSuspended || !GfjInGmail()
	TypeCurrentScriptKey()
	return
endIf
if !GfjSearchEditFocused() && (!GfjCanNavigate() || GfjInConversationReader())
	Say("Focus the Gmail message list or Search mail first.", ot_screen_message)
	return
endIf
GfjCancelSearchSort()
var object button = GfjSearchControl("Advanced search options", UIA_ButtonControlTypeId)
if button && GetObjectSubtypeCode() == wt_row
	var object origin = GfjRememberRow()
	GfjCaptureSearchOrigin(origin)
endIf
GfjArmSearchEntry()
if !GfjActivateSearchControl(button)
	GfjClearSearchEntry()
	Say("Gmail's advanced search control is unavailable here.", ot_screen_message)
endIf
EndScript

Script GfjSearch ()
if GfjLearnIsActive()
	GfjLearnHandleAction("search")
	return
endIf
if GfjSearchEditFocused() && GfjInGmail() && !gbGfjSuspended
	GfjArmSearchEntry()
	TypeKey("Control+A")
elif GfjCanNavigate()
	GfjCancelSearchSort()
	var object origin = GfjRememberRow()
	GfjCaptureSearchOrigin(origin)
	GfjArmSearchEntry()
	ghGfjSearchDocument = Null()
	if origin ghGfjSearchDocument = GetFocus() endIf
	if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
		DevirtualizeConversationMessage()
	endIf
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	var object search = GfjSearchControl("Search mail", UIA_EditControlTypeId)
	if search
		search.SetFocus()
		TypeKey("Control+A")
		return
	endIf
	TypeKey("/")
elif !gbGfjSuspended && GfjInGmail()
	; Preserve Ctrl+E rich-text center alignment inside Message Body, but block Chrome address-bar jump in To/Subject/dialogs.
	if GfjInEditor() && StringStartsWith(StringLower(StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))), "message body")
		TypeKey("Control+E")
	else
		Say("Close compose or dialog before searching mail.", ot_screen_message)
	endIf
else
	TypeKey("Control+E")
endIf
EndScript

Script GfjUndo ()
if GfjLearnIsActive()
	GfjLearnHandleAction("undo")
	return
endIf
if !GfjCanNavigate() return endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc
	var object undoLink = doc.selectSingleNode("//*[@id='link_undo' and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])]")
	if undoLink
		var string lid = GetGMailNodeAttribute(undoLink, "fsID")
		if lid && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(lid))
			GfjScheduleFocusVerify(5, 4)
			return
		endIf
	endIf
	var object undo = doc.selectNodes("//*[(self::Button or self::Link or @role='button' or @role='link') and (@fsText='Undo' or @aria-label='Undo' or @fsPrompt='Undo') and ancestor::*[self::Alert or @role='alert' or @role='status' or @aria-live] and not(ancestor::Row or ancestor::ListItem or ancestor-or-self::*[@aria-hidden='true'])]")
	if undo.length == 1
		var string id = GetGMailNodeAttribute(undo.item(0), "fsID")
		if id && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(id))
			GfjScheduleFocusVerify(5, 4)
			return
		endIf
	endIf
endIf
SilentlyToggleVPC(0)
TypeKey("z")
GfjScheduleFocusVerify(5, 4)
EndScript

Script GfjAttachFiles ()
if GfjLearnIsActive()
	GfjLearnHandleAction("attach")
	return
endIf
if gbGfjSuspended || !GfjInGmail()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
if !IsSameScript()
	var object uiaDraft = GfjUiaDraftContainer()
	if uiaDraft
		var object uiaAttach = GfjFindUiaDraftLinkByType(uiaDraft, UIA_ButtonControlTypeId, "attach files")
		if uiaAttach
			if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
				SilentlyToggleVPC(0)
			endIf
			uiaAttach.SetFocus()
			Delay(2)
			TypeKey("Space")
			Say("Attach files.", ot_screen_message)
			return
		endIf
	endIf
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object root = GfjDraftRoot(doc)
if !root
	if GfjInConversationReader() || GetFocusedGMailThreadMessageID() || (doc && GfjThreadList(doc))
		PerformScript GfjAttachments()
		return
	endIf
	Say("Open a draft or reply to attach files.", ot_screen_message)
	return
endIf
if IsSameScript()
	var object attached = root.selectNodes(".//*[contains(concat(' ',@class,' '),' vI ') or contains(concat(' ',@class,' '),' dO ')]")
	if attached && attached.length
		var string names = cscNull, object an
		ForEach an in attached
			var string nm = GfjNodeName(an)
			if nm
				if names names = names + ", " endIf
				names = names + nm
			endIf
		EndForEach
		if names
			Say("Attached files: " + names, ot_screen_message)
			return
		endIf
	endIf
	Say("No files attached to this draft.", ot_screen_message)
	return
endIf
var object attachBtn = root.selectSingleNode("(.//*[(self::Button or @role='button') and (contains(@aria-label,'Attach files') or contains(@fsPrompt,'Attach files') or contains(@data-tooltip,'Attach files') or contains(@title,'Attach files'))])[1]")
if attachBtn
	var string attachId = GetGMailNodeAttribute(attachBtn, "fsID")
	if attachId && PerformActionOnElementWithID(Action_setFocus, hexToDec(attachId))
		; Chrome requires a keyboard/user gesture (not IA2 DoDefaultAction) to open <input type="file">.
		Delay(2)
		TypeKey("Space")
		Say("Attach files.", ot_screen_message)
		return
	endIf
	if GfjSendOnControl(attachBtn)
		Say("Attach files.", ot_screen_message)
		return
	endIf
endIf
Say("Gmail did not expose the Attach files button.", ot_error)
EndScript

Script GfjPrint ()
if !gbGfjSuspended && GfjInGmail() && GfjCanNavigate()
	var object doc = GetFSXMLDomDocUnrestricted()
	if doc && (GfjThreadList(doc) || GetFocusedGMailThreadMessageID())
		var object printBtn = doc.selectSingleNode("(//MainRegion//*[(self::Button or @role='button') and (contains(@aria-label,'Print all') or contains(@fsPrompt,'Print all') or contains(@data-tooltip,'Print all') or contains(@title,'Print all') or @aria-label='Print')])[1]")
		if printBtn && GfjSendOnControl(printBtn)
			Say("Print conversation.", ot_screen_message)
			return
		endIf
	endIf
endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() else TypeKey("Control+P") endIf
EndScript

Script GfjProfileCheck ()
Say("Gmail standalone 1.4.11-dev.9 diagnostic. Class " + GetWindowClass(GetFocus()) +
	", domain " + GetDomainName() + ", subtype " + IntToString(GetObjectSubtypeCode()) +
	", virtual " + IntToString(IsVirtualPCCursor()) +
	", forms " + IntToString(IsFormsModeActive()) + ", vpcOpt " + IntToString(GetJcfOption(OPT_VIRTUAL_PC_CURSOR)) +
	", restricted " + IntToString(IsVirtualDocumentViewRestricted()) +
	", reader " + gsGfjReaderDiag + ", job " + IntToString(giGfjJob) + ", message " + IntToString(GetFocusedGMailThreadMessageID()) +
	", attempts " + IntToString(giGfjAttempts) + ", draftDiag " + gsGfjDraftDiag +
	", search " + gsGfjSearchDiagnostic + ", standard " + IntToString(gbGfjSuspended) + ".", ot_screen_message)
EndScript

Script GfjToggleStandalone ()
if GfjLearnIsActive()
	GfjLearnHandleAction("toggle_standalone")
	return
endIf
if !IsOnWebPage()
	Say("Gmail scripts loaded. Focus is outside the web page.", ot_screen_message)
	return
endIf
if !GfjInGmail()
	Say("Gmail scripts loaded. JAWS did not recognize the Gmail domain.", ot_screen_message)
	return
endIf
GfjCancelSearchSort()
GfjClearSearchEntry()
GfjResetSearchOrigin()
GfjCancelJob()
GfjForgetConversation()
GfjResetRange()
gbGfjSuspended = !gbGfjSuspended
if gbGfjSuspended
	if gbConversationMessageIsVirtualized
		; The vendor reader restores this saved setting when the message closes.
		; Replace the standalone list's VPC-off override with the configured setting.
		giSavedVPCMode = GetJCFOptionFromFile(SECTION_OSM, hKey_UseVirtualPCCursor)
		SetQuickNavKeyModeForConversationMessage(1)
	elif !GfjInEditor() && !GfjInInlineDraft() && !IsFocusOnMenu()
		; Let Standard Gmail inherit the configured browser cursor instead of the standalone list override.
		SilentlyToggleVPC(GetJCFOptionFromFile(SECTION_OSM, hKey_UseVirtualPCCursor))
	endIf
	Say("Standard Gmail navigation.", ot_screen_message)
else
	if gbGfjVendorQuickNavSuppressed
		gbGfjVendorQuickNavSuppressed = false
		SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, giSavedQuickNavKeyMode)
	endIf
	GfjScheduleVpcOff()
	Say("Standalone Gmail for JAWS enabled.", ot_screen_message)
endIf
EndScript
