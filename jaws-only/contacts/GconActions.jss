; Google Contacts for JAWS 2.0.0 - Contact details reader, streamlined Outlook editor,
; direct field shortcuts, search, labels/views, duplicates, import/export, and Gmail/Calendar integration.

string function GconEditorFieldValue(object ByRef node)
if !node return cscNull endIf
var string v = GconAttr(node, "value")
if !v v = GconAttr(node, "fsText") endIf
if !v v = GetXMLDomNodeText(node) endIf
return GconCleanText(v)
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
if GconEditorFieldValue(doc.selectSingleNode(gconEdNotes)) != gsGconInitNotes return true endIf
return false
EndFunction

void function GconHandleDetailsOpen(object ByRef doc)
if !doc return endIf
gbGconInDetailsReader = true
GconArmQuiet(8)
GconSilentlyToggleVPC(1)
var object mainReg = doc.selectSingleNode("(//MainRegion | //*[@role='main'])[1]")
if mainReg
	var string mid = GconAttr(mainReg, "fsID")
	if mid
		var int decID = hexToDec(mid)
		var intArray ids = new intArray[1]
		ids[1] = decID
		RestrictToElementsWithUniqueIDs(ids, 1)
		MoveToElementWithUniqueID(decID)
	endIf
endIf
var string name = GconCleanText(GconNodeText(doc.selectSingleNode("(//Heading[@fsText!=''] | //H1[@fsText!=''])[1]")))
if !name name = gsGconOriginName endIf
var string email = GconCleanText(GconNodeText(doc.selectSingleNode("(//Link[starts-with(@href,'mailto:')])[1]")))
var string phone = GconCleanText(GconNodeText(doc.selectSingleNode("(//Link[starts-with(@href,'tel:')])[1]")))
var string out = "Contact details. "
if name out = out + name endIf
if email out = out + ", " + email endIf
if phone out = out + ", " + phone endIf
GconClearQuiet()
StopSpeech()
Say(out, ot_screen_message)
EndFunction

void function GconHandleEditorOpen(object ByRef doc)
if !doc return endIf
gbGconInDetailsReader = false
if IsVirtualDocumentViewRestricted() Refresh() endIf
if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
GconCaptureEditorSnapshot(doc)
var object first = doc.selectSingleNode(gconEdFirstName)
if first
	GconFocusNodeByID(GconAttr(first, "fsID"))
endIf
GconClearQuiet()
StopSpeech()
Say("Contact editor. First name edit.", ot_screen_message)
EndFunction

void function GconHandleSaveConfirm(object ByRef doc)
gbGconEditorSnapshotValid = false
GconClearQuiet()
StopSpeech()
Say("Contact saved.", ot_screen_message)
if doc && GconIsDetailsPage(doc)
	GconHandleDetailsOpen(doc)
endIf
EndFunction

void function GconHandleSearchSubmit(object ByRef doc)
var object sb = doc.selectSingleNode(gconSearchCombo)
if !sb return endIf
GconFocusNodeByID(GconAttr(sb, "fsID"))
TypeKey("Control+A")
StopSpeech()
Say("Search contacts edit.", ot_screen_message)
EndFunction

; Streamlined Outlook-style Tab order in Contact Editor:
; 1: First name, 2: Last name, 3: Company, 4: Job title, 5: Email, 6: Phone,
; 7: Street / Add address, 8: Birthday Month, 9: Notes, 10: Save.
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
if slot == 9 return doc.selectSingleNode(gconEdNotes) endIf
if slot == 10 return doc.selectSingleNode(gconSaveBtn) endIf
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
if slot == 9 return "Notes" endIf
if slot == 10 return "Save button" endIf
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
while i <= 10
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
while stepCount < 10
	idx = idx + dir
	if idx > 10 idx = 1 endIf
	if idx < 1 idx = 10 endIf
	stepCount = stepCount + 1
	var object target = GconEditorSlotNode(doc, idx)
	if target
		var string tid = GconAttr(target, "fsID")
		if tid && GconFocusNodeByID(tid)
			var string val = GconEditorFieldValue(target)
			StopSpeech()
			if val
				Say(GconEditorSlotLabel(idx) + ": " + val, ot_screen_message)
			else
				Say(GconEditorSlotLabel(idx), ot_screen_message)
			endIf
			return true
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
	if tid && GconFocusNodeByID(tid)
		var string val = GconEditorFieldValue(target)
		StopSpeech()
		if val
			Say(label + ": " + val, ot_screen_message)
		else
			Say(label, ot_screen_message)
		endIf
		return true
	endIf
endIf
Say(label + " field not available in this contact editor.", ot_screen_message)
return true
EndFunction

string function GconCollectLinkValues(object ByRef doc, string prefix)
if !doc return cscNull endIf
var object links = doc.selectNodes("//Link[starts-with(@href,'" + prefix + "') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
if !links || !links.length return cscNull endIf
var string out = cscNull
var object l
ForEach l in links
	var string v = GconNodeText(l)
	if v && !StringContainsCaseInsensitive(out, v)
		if out out = out + ", " endIf
		out = out + v
	endIf
EndForEach
return out
EndFunction

int function GconReadDetailField(int fieldNum)
if gbGconSuspended || !GconInContacts() return false endIf
var object doc = GconDoc()
if !doc return false endIf
if GconIsEditorPage(doc)
	return GconJumpEditorField(fieldNum)
endIf
var string label = cscNull
var string val = cscNull
if fieldNum == 1
	label = "Name"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//Heading[@fsText!=''] | //H1[@fsText!=''])[1]")))
	if !val val = gsGconOriginName endIf
elif fieldNum == 2
	label = "Email"
	val = GconCollectLinkValues(doc, "mailto:")
elif fieldNum == 3
	label = "Phone"
	val = GconCollectLinkValues(doc, "tel:")
elif fieldNum == 4
	label = "Company and title"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//*[contains(@aria-label,'Company') or contains(@aria-label,'Job title') or contains(@fsText,' at ')])[1]")))
elif fieldNum == 5
	label = "Address"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//Link[contains(@href,'maps.google.com') or contains(@href,'google.com/maps')])[1]")))
elif fieldNum == 6
	label = "Birthday"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//*[contains(@aria-label,'Birthday') or contains(@fsText,'Birthday')])[1]")))
elif fieldNum == 7
	label = "Notes"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//*[contains(@aria-label,'Notes') or contains(@fsText,'Notes')])[1]")))
elif fieldNum == 8
	label = "Labels"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//Button[contains(@aria-label,'Label') or contains(@aria-label,'Manage labels')])[1]")))
elif fieldNum == 9
	label = "Website"
	val = GconCleanText(GconNodeText(doc.selectSingleNode("(//MainRegion//Link[starts-with(@href,'http') and not(contains(@href,'google.com/maps'))])[1]")))
endIf
var int now = GetTickCount()
if val && giGconLastHeaderField == fieldNum && (now - giGconLastHeaderTime) <= 900 && val == gsGconLastHeaderVal
	CopyToClipboard(val)
	giGconLastHeaderField = 0
	StopSpeech()
	Say("Copied " + label + ": " + val, ot_screen_message)
	return true
endIf
giGconLastHeaderField = fieldNum
giGconLastHeaderTime = now
gsGconLastHeaderVal = val
StopSpeech()
if val
	Say(label + ": " + val, ot_screen_message)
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
			var object cb = row.selectSingleNode(".//CheckBox[contains(concat(' ',@class,' '),' KGC9Kd-muHVFf-bMcfAe ')]")
			gsGconOriginName = GconNodeText(cb)
			var object clickTarget = row.selectSingleNode(".//*[contains(concat(' ',@class,' '),' JcPRM ')]")
			if !clickTarget clickTarget = row endIf
			GconArmQuiet(14)
			if GconActivateNodeByID(GconAttr(clickTarget, "fsID"))
				GconStartJob(gconJobOpenDetails, 25, 2)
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
if GconLearnIsActive()
	GconLearnHandleAction("escape")
	return
endIf
if UserBufferIsActive() && gbGconHelpViewerActive
	gbGconHelpViewerActive = false
	UserBufferDeactivate()
	if !gbGconHelpPrevVpc && IsVirtualPCCursor()
		GconSilentlyToggleVPC(0)
	endIf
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
if doc && GconIsEditorPage(doc)
	if GconEditorHasUnsavedChanges(doc)
		var int choice = DlgSelectItemInList("Keep editing|Save changes|Discard changes", "Unsaved changes to this contact", false)
		if choice == 2
			PerformScript GconSaveContact()
			return
		elif choice == 3
			gbGconEditorSnapshotValid = false
			var object bBtn = doc.selectSingleNode(gconBackBtn)
			if bBtn GconActivateNodeByID(GconAttr(bBtn, "fsID")) endIf
			GconStartJob(gconJobReturnList, 25, 2)
			StopSpeech()
			Say("Changes discarded.", ot_screen_message)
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
var object btn = doc.selectSingleNode("(//*[(self::Button or @role='button') and (@aria-label='" + targetName + "' or @fsText='" + targetName + "' or @fsPrompt='" + targetName + "')])[1]")
if btn
	GconFocusNodeByID(GconAttr(btn, "fsID"))
	StopSpeech()
	Say(targetName + " button.", ot_screen_message)
else
	Say(targetName + " is not available here.", ot_screen_message)
endIf
EndScript

Script GconNewContact ()
if GconLearnIsActive()
	GconLearnHandleAction("new_contact")
	return
endIf
if gbGconSuspended || !GconInContacts()
	TypeKey("Control+N")
	return
endIf
var object doc = GconDoc()
if !doc return endIf
var object btn = doc.selectSingleNode(gconCreateBtn)
if btn
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconArmQuiet(12)
	GconActivateNodeByID(GconAttr(btn, "fsID"))
	GconStartJob(gconJobOpenEditor, 30, 2)
else
	Say("Create contact control not found.", ot_error)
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
		editBtn = row.selectSingleNode(".//*[(self::Button or @role='button') and (@aria-label='Edit contact' or @fsText='Edit contact' or @fsPrompt='Edit contact')]")
	endIf
endIf
if editBtn
	gbGconInDetailsReader = false
	if IsVirtualDocumentViewRestricted() Refresh() endIf
	if IsVirtualPCCursor() GconSilentlyToggleVPC(0) endIf
	GconArmQuiet(12)
	GconActivateNodeByID(GconAttr(editBtn, "fsID"))
	GconStartJob(gconJobOpenEditor, 30, 2)
else
	Say("Focus an editable contact first. Organization directory entries may be read-only.", ot_screen_message)
endIf
EndScript

Script GconSaveContact ()
if GconLearnIsActive()
	GconLearnHandleAction("save_contact")
	return
endIf
if gbGconSuspended || !GconInContacts()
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
gbGconLiveSaveConfirmed = false
GconArmQuiet(16)
GconArmLiveMute(20)
if GconActivateNodeByID(GconAttr(saveBtn, "fsID"))
	GconStartJob(gconJobConfirmSave, 40, 2)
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
if gbGconSuspended || !GconInContacts()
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
var stringArray ids = new stringArray[links.length]
var stringArray names = new stringArray[links.length]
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
if gbGconSuspended || !GconInContacts() || GconInEditor() || GconIsFocusOnMenu() || GconHasModalDialog()
	PerformScript JAWSDelete()
	return
endIf
var object doc = GconDoc()
if !doc return endIf
var int selCount = GconSelectedCount(doc)
var string promptText = cscNull
if selCount > 1
	promptText = "Delete " + IntToString(selCount) + " selected contacts? They will move to Trash."
elif selCount == 1
	promptText = "Delete 1 selected contact? It will move to Trash."
else
	var string targetName = gsGconOriginName
	if !targetName targetName = "this contact" endIf
	promptText = "Delete " + targetName + "? It will move to Trash."
endIf
var int confirm = DlgSelectItemInList("Cancel|Confirm delete", promptText, false)
if confirm != 2
	StopSpeech()
	Say("Delete canceled.", ot_screen_message)
	return
endIf
; Activate native More actions or toolbar Delete control safely.
var object delBtn = doc.selectSingleNode("(//*[(self::Button or @role='button') and (@aria-label='Delete' or @fsText='Delete' or @fsPrompt='Delete') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])])[1]")
if delBtn
	GconActivateNodeByID(GconAttr(delBtn, "fsID"))
	StopSpeech()
	Say("Delete requested. Confirm Google Contacts dialog if shown, or press Alt+Shift+U to undo.", ot_screen_message)
	return
endIf
var object rows = doc.selectNodes(gconRowContainers)
var int cur = GconFocusedRowIndex(rows)
if cur > 0
	var object row = rows.item(cur - 1)
	var object moreBtn = row.selectSingleNode(".//*[(self::Button or @role='button') and (@aria-label='More actions' or @fsPrompt='More actions')]")
	if moreBtn
		GconActivateNodeByID(GconAttr(moreBtn, "fsID"))
		StopSpeech()
		Say("Opened More actions menu. Choose Delete to move this contact to Trash.", ot_screen_message)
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
else
	Say(lbl + " control is not visible in this view.", ot_screen_message)
endIf
EndScript

; Pick a verified email address from the open contact (chooser if multiple). Never guesses or auto-sends.
string function GconPickVerifiedEmail(object ByRef doc)
if !doc return cscNull endIf
var object links = doc.selectNodes("//Link[starts-with(@href,'mailto:') and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]")
if !links || !links.length return cscNull endIf
var int count = 0
var string listItems = cscNull
var stringArray addrs = new stringArray[links.length]
var object l
ForEach l in links
	var string em = GconNodeText(l)
	if em && StringContains(em, "@")
		count = count + 1
		addrs[count] = em
		if count > 1 listItems = listItems + LIST_ITEM_SEPARATOR endIf
		listItems = listItems + em
	endIf
EndForEach
if count == 0 return cscNull endIf
if count == 1 return addrs[1] endIf
var int pick = DlgSelectItemInList(listItems, "Choose email address", false)
if pick >= 1 && pick <= count return addrs[pick] endIf
return cscNull
EndFunction

Script GconEmailContact ()
if GconLearnIsActive()
	GconLearnHandleAction("email_contact")
	return
endIf
if gbGconSuspended || !GconInContacts() return endIf
var object doc = GconDoc()
var string email = GconPickVerifiedEmail(doc)
if !email
	Say("Open a contact with an email address first to compose an email in Gmail.", ot_screen_message)
	return
endIf
CopyToClipboard(email)
var int confirm = DlgSelectItemInList("Open Gmail Compose draft (will NOT send automatically)|Copy email address only (" + email + ")|Cancel", "Email " + email, false)
if confirm == 1
	StopSpeech()
	Say("Opening Gmail Compose draft for " + email + ". Nothing will be sent automatically.", ot_screen_message)
	Run("https://mail.google.com/mail/?view=cm&fs=1&to=" + email)
elif confirm == 2
	StopSpeech()
	Say("Copied " + email + " to clipboard.", ot_screen_message)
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
var object doc = GconDoc()
var string email = GconPickVerifiedEmail(doc)
if !email
	Say("Open a contact with an email address first to schedule a Google Calendar appointment.", ot_screen_message)
	return
endIf
var int confirm = DlgSelectItemInList("Open draft Calendar appointment (will NOT save or send invitations)|Copy email address only (" + email + ")|Cancel", "Schedule meeting with " + email, false)
if confirm == 1
	StopSpeech()
	Say("Opening draft Google Calendar appointment with " + email + ". Nothing will be saved or sent automatically.", ot_screen_message)
	Run("https://calendar.google.com/calendar/render?action=TEMPLATE&add=" + email)
elif confirm == 2
	CopyToClipboard(email)
	StopSpeech()
	Say("Copied " + email + " to clipboard.", ot_screen_message)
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
	var string nm = GconCleanText(GconNodeText(doc.selectSingleNode("(//Heading[@fsText!=''] | //H1[@fsText!=''])[1]")))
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
Say("Google Contacts standalone " + gconVersion + " diagnostic. Domain " + GetDomainName() + ", virtual " + IntToString(IsVirtualPCCursor()) + ", forms " + IntToString(IsFormsModeActive()) + ", details " + IntToString(gbGconInDetailsReader) + ", suspended " + IntToString(gbGconSuspended) + ".", ot_screen_message)
EndScript
