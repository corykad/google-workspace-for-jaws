; Inbox and folder list controls use Gmail's selection and native actions.

prototype void function GfjBeginListFocus(object ByRef grid, object ByRef destination, string selection)
prototype void function GfjApplyRangeSelection(object ByRef grid, object ByRef rows, int target, string currentChecked)
prototype object function GfjToolbarActions(object ByRef doc)
prototype int function GfjDispatchManagement(object ByRef doc, object ByRef rows)
prototype int function GfjManagedListActionXml(int action, string fallback)
prototype void function GfjRestoreManagementFocus()
prototype void function GfjArmDeleteFeedback(optional int suppressTempSelection, optional int ticks)
prototype void function GfjFolderDialog()
prototype int function GfjInvokeUiaCheckbox(object ByRef cb)
prototype int function GfjIsUiaRowChecked(object ByRef cb, object ByRef row)

const
	gfjActionDelete = 1,
	gfjActionArchive = 2,
	gfjActionRead = 3,
	gfjActionUnread = 4,
	gfjActionMove = 5,
	gfjListPlain = 0,
	gfjListKeep = 1,
	gfjListExtend = 2,
	gfjJumpFirst = -32768,
	gfjJumpLast = 32767,
	gfjGridRows = ".//Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none')]",
	gfjChecked = "(.//CheckBox)[1][@checked='true' or @aria-checked='true' or (not(@checked or @aria-checked) and ancestor::Row[1][@selected='true' or @aria-selected='true'])]",
	gfjSelectionBox = "(.//CheckBox)[1]",
	gfjPermanentControl = "//*[(self::Button or @role='button') and (@aria-label='Delete forever' or @fsPrompt='Delete forever' or @data-tooltip='Delete forever' or @title='Delete forever' or normalize-space(@fsText)='Delete forever' or .//Static[normalize-space(@fsText)='Delete forever'] or @aria-label='Delete permanently' or @fsPrompt='Delete permanently') and not(@aria-disabled='true' or @disabled='true' or @disabled='disabled')]",
	gfjDiscardDraftsToolbar = "//*[(self::Button or @role='button') and (@aria-label='Discard drafts' or @aria-label='Discard draft' or @fsPrompt='Discard drafts' or @fsPrompt='Discard draft' or @data-tooltip='Discard drafts' or @data-tooltip='Discard draft' or @title='Discard drafts' or @title='Discard draft' or normalize-space(@fsText)='Discard drafts' or normalize-space(@fsText)='Discard draft' or .//Static[normalize-space(@fsText)='Discard drafts' or normalize-space(@fsText)='Discard draft']) and not(@aria-disabled='true' or @disabled='true' or @disabled='disabled')]",
	gfjToolbarOnly = "[not(ancestor::Grid or ancestor::Row or ancestor::ListItem or ancestor::*[@role='row' or @role='listitem'])][not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gfjMoreMailOptions = "//*[(self::Button or @role='button') and (@aria-label='More email options' or @fsPrompt='More email options' or @fsText='More email options' or @data-tooltip='More email options')]",
	gfjSelectToolbar = "//*[(self::Button or @role='button') and (@aria-label='Select' or @fsPrompt='Select' or @fsText='Select' or @data-tooltip='Select')]",
	gfjBulkSelection = "//*[not(ancestor::Grid) and (@aria-label='Clear selection' or @fsPrompt='Clear selection' or @fsText='Clear selection')]",
	gfjDeleteControl = "//*[(self::Button or @role='button') and (@aria-label='Delete' or @fsPrompt='Delete' or @title='Delete' or @data-tooltip='Delete' or @aria-label='Move to Trash' or @fsPrompt='Move to Trash')]",
	gfjArchiveControl = "//*[(self::Button or @role='button') and (@aria-label='Archive' or @fsPrompt='Archive' or @title='Archive' or @data-tooltip='Archive')]",
	gfjReadControl = "//*[(self::Button or @role='button') and (@aria-label='Mark as read' or @fsPrompt='Mark as read' or @title='Mark as read' or @data-tooltip='Mark as read')]",
	gfjUnreadControl = "//*[(self::Button or @role='button') and (@aria-label='Mark as unread' or @fsPrompt='Mark as unread' or @title='Mark as unread' or @data-tooltip='Mark as unread')]",
	gfjMoveControl = "//*[(self::Button or @role='button') and (@aria-label='Move to' or @fsPrompt='Move to' or @title='Move to' or @data-tooltip='Move to')]",
	gfjMoreLabelsButton = "(//*[(self::Button or @role='button') and not(ancestor::MainRegion or ancestor::Row or ancestor::ListItem or ancestor::*[@role='main' or @role='row' or @role='listitem']) and (@fsPrompt='More' or @aria-label='More' or @fsText='More' or @aria-label='More labels' or @fsPrompt='More labels' or @fsText='More labels' or @aria-label='Show more labels' or @fsPrompt='Show more labels') and not(@aria-expanded='true')])[1]"

globals
	int giGfjRangeStart,
	int giGfjRangeEnd,
	int giGfjRangeCount,
	int gbGfjFastRangeActive,
	int giGfjFastRangeDir,
	string gsGfjFastRangeAnchorId,
	int giGfjManualSelectedCount,
	intArray gaGfjPriorSelection,
	stringArray gaGfjRangeKeys,
	int giGfjListAction,
	int gbGfjManageCommitted,
	int gbGfjManageTemporarySelection,
	int gbGfjManageSelectionStarted,
	int gbGfjPermanent,
	int gbGfjDiscardDraft,
	int gbGfjPermanentApproved,
	int giGfjManageIndex,
	int giGfjManageEmptyPolls,
	int giGfjQueuedRange,
	int giGfjListPollsBeforeToggle,
	int gbGfjListPendingChecked,
	int giGfjQuietListTimer,
	int giGfjFocusVerifyTimer,
	int giGfjFocusVerifyPasses,
	int giGfjInstantOldRowID,
	int giGfjInstantNextRowID,
	int gbGfjVerifySetFocusTried,
	int giGfjFastRowID,
	int giGfjDeleteFeedbackTimer,
	int gbGfjDeleteTemporarySpeech,
	int gbGfjSendFeedbackQuiet,
	int gbGfjSpeechMutedForManage,
	int giGfjSpeechFailsafeTimer,
	int giGfjToggleSpeechTimer,
	string gsGfjToggleStatus,
	int gbGfjFastDispatched,
	int giGfjFastAction,
	int giGfjFastTogglePolls,
	int giGfjFastPhase,
	int giGfjFastPhasePolls,
	object goGfjFastRow,
	object goGfjFastCb,
	object goGfjFastNext,
	string gsGfjFastNextName,
	object goGfjInstantNextUia,
	object goGfjInstantLastUia,
	string gsGfjInstantNextUiaName,
	int gbGfjInstantHasRowAfter,
	int gbGfjInstantHasRowBefore,
	handle ghGfjQuietListWindow,
	handle ghGfjFocusVerifyWindow,
	handle ghGfjInstantBrowser,
	handle ghGfjDeleteFeedbackDocument,
	string gsGfjInstantResult,
	string gsGfjListDestination,
	string gsGfjListSelection,
	string gsGfjListPendingKey,
	string gsGfjManageGrid,
	string gsGfjListGrid,
	string gsGfjManageView,
	string gsGfjTargetRow,
	string gsGfjTargetSelection,
	string gsGfjManageNext,
	string gsGfjManageNextSummary,
	string gsGfjFolderHref

object function GfjListSubjectCell(object ByRef row)
var object subjectCell = row.selectSingleNode("TableCell[@role='gridcell' and .//Link][1]")
if !subjectCell subjectCell = row.selectSingleNode("TableCell[@role='gridcell' and .//*[contains(concat(' ',@class,' '),' bog ')]][1]") endIf
return subjectCell
EndFunction

string function GfjListSender(object ByRef row)
var object subjectCell = GfjListSubjectCell(row)
if !subjectCell return cscNull endIf
return GfjNodeName(subjectCell.selectSingleNode("preceding-sibling::TableCell[@role='gridcell'][1]"))
EndFunction

string function GfjListDate(object ByRef row)
var object subjectCell = GfjListSubjectCell(row)
if !subjectCell return cscNull endIf
var object dateCell = subjectCell.selectSingleNode("following-sibling::TableCell[@role='gridcell'][last()]")
if !dateCell return cscNull endIf
var string title = GetGMailNodeAttribute(dateCell.selectSingleNode("(self::*[@title] | .//*[@title])[1]"), "title")
if title return title endIf
return GfjNodeName(dateCell)
EndFunction

string function GfjListRowIdentity(object ByRef row)
if !row return cscNull endIf
var string key = GfjRowKey(row)
if StringIsBlank(key)
	var string subject = GfjRowSubject(row)
	if StringIsBlank(subject) return cscNull endIf
	key = GfjListSender(row) + ":" + subject + ":" + GfjListDate(row)
endIf
return StringReplaceSubStrings(key, LIST_ITEM_SEPARATOR, " ")
EndFunction

string function GfjListSummary(object ByRef row)
var string original = GfjNodeName(row)
var string header = GMailAppendContextPart(GfjListSender(row), GfjRowSubject(row))
header = GMailAppendContextPart(header, GfjListDate(row))
if !header
	if StringLower(StringLeft(original, 10)) == "selected, " return StringRight(original, StringLength(original) - 10) endIf
	return original
endIf
var string classes = " " + GetGMailNodeAttribute(row, "class") + " "
if StringContains(classes, " zE ") || StringLower(StringLeft(original, 7)) == "unread," ||
	StringLower(StringLeft(original, 17)) == "selected, unread,"
	header = GMailAppendContextPart("Unread", header)
endIf
if !gbGfjMoveTempSelected && row.selectSingleNode(gfjChecked)
	header = GMailAppendContextPart("Selected", header)
endIf
if StringContainsCaseInsensitive(original, "has attachment") ||
	row.selectSingleNode(".//*[starts-with(@aria-label,'Attachment:') or @alt='Has attachment']")
	header = GMailAppendContextPart(header, "Has attachment")
endIf
return header
EndFunction

void function GfjEndQuietList()
giGfjQuietListTimer = 0
ghGfjQuietListWindow = Null()
EndFunction

void function GfjClearFocusVerify()
if giGfjFocusVerifyTimer
	UnScheduleFunction(giGfjFocusVerifyTimer)
	giGfjFocusVerifyTimer = 0
endIf
giGfjFocusVerifyPasses = 0
ghGfjFocusVerifyWindow = Null()
EndFunction

void function GfjScheduleFocusVerify(optional int passes, optional int delayTicks)
if giGfjFocusVerifyTimer
	UnScheduleFunction(giGfjFocusVerifyTimer)
	giGfjFocusVerifyTimer = 0
endIf
ghGfjFocusVerifyWindow = GetAppMainWindow(GetFocus())
if passes > 0
	giGfjFocusVerifyPasses = passes
else
	giGfjFocusVerifyPasses = 1
endIf
var int d = delayTicks
if d <= 0 d = 4 endIf
giGfjFocusVerifyTimer = ScheduleFunction("GfjVerifyListFocus", d)
EndFunction

void function GfjClearInstantDelete()
if giGfjInstantTimer
	UnScheduleFunction(giGfjInstantTimer)
	giGfjInstantTimer = 0
endIf
giGfjInstantOldRowID = 0
ghGfjInstantBrowser = Null()
gsGfjInstantResult = cscNull
goGfjInstantNextUia = Null()
gsGfjInstantNextUiaName = cscNull
EndFunction

void function GfjRefocusBtbZeroShift()
GfjArmQuietList(4)
if gbGfjInstantHasRowAfter
	TypeString("jk")
elif gbGfjInstantHasRowBefore
	TypeString("kj")
else
	TypeString("k")
endIf
gbGfjGmailCursorSynced = true
EndFunction

object function GfjFindSurvivingUiaSibling(object ByRef startRow, int skipSelected)
gbGfjInstantHasRowAfter = false
gbGfjInstantHasRowBefore = false
if !startRow return Null() endIf
var object priorOfStart = FSUIAGetPriorSiblingOfElement(startRow)
var int hasPrior = false
var int pHops = 0
while priorOfStart && priorOfStart.ariaRole == "row" && pHops < 40
	if !skipSelected || !StringContains(" " + priorOfStart.className + " ", " x7 ")
		hasPrior = true
		pHops = 40
	else
		priorOfStart = FSUIAGetPriorSiblingOfElement(priorOfStart)
		pHops = pHops + 1
	endIf
endWhile
var object cand = FSUIAGetNextSiblingOfElement(startRow)
var int hops = 0
while cand && cand.ariaRole == "row" && hops < 40
	if !skipSelected || !StringContains(" " + cand.className + " ", " x7 ")
		var object afterCand = FSUIAGetNextSiblingOfElement(cand)
		var int aHops = 0
		while afterCand && afterCand.ariaRole == "row" && aHops < 40
			if !skipSelected || !StringContains(" " + afterCand.className + " ", " x7 ")
				gbGfjInstantHasRowAfter = true
				aHops = 40
			else
				afterCand = FSUIAGetNextSiblingOfElement(afterCand)
				aHops = aHops + 1
			endIf
		endWhile
		gbGfjInstantHasRowBefore = hasPrior
		return cand
	endIf
	cand = FSUIAGetNextSiblingOfElement(cand)
	hops = hops + 1
endWhile
cand = FSUIAGetPriorSiblingOfElement(startRow)
hops = 0
while cand && cand.ariaRole == "row" && hops < 40
	if !skipSelected || !StringContains(" " + cand.className + " ", " x7 ")
		var object beforeCand = FSUIAGetPriorSiblingOfElement(cand)
		var int bHops = 0
		while beforeCand && beforeCand.ariaRole == "row" && bHops < 40
			if !skipSelected || !StringContains(" " + beforeCand.className + " ", " x7 ")
				gbGfjInstantHasRowBefore = true
				bHops = 40
			else
				beforeCand = FSUIAGetPriorSiblingOfElement(beforeCand)
				bHops = bHops + 1
			endIf
		endWhile
		gbGfjInstantHasRowAfter = false
		return cand
	endIf
	cand = FSUIAGetPriorSiblingOfElement(cand)
	hops = hops + 1
endWhile
return Null()
EndFunction

void function GfjInstantDeleteFallback()
var string result = gsGfjInstantResult
var handle expectedWin = ghGfjInstantBrowser
giGfjInstantTimer = 0
giGfjInstantOldRowID = 0
ghGfjInstantBrowser = Null()
gsGfjInstantResult = cscNull
if !result || gbGfjSuspended || !GfjInGmail() return endIf
if expectedWin && GetAppMainWindow(GetFocus()) != expectedWin return endIf
	if GetObjectSubtypeCode() == wt_row
	gbGfjGmailCursorSynced = true
	giGfjInstantNextRowID = GetObjectIA2UniqueID(0)
	gbGfjVerifySetFocusTried = false
	var string rowName = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
	if StringLower(StringLeft(rowName, 10)) == "selected, "
		rowName = StringRight(rowName, StringLength(rowName) - 10)
	endIf
	StopSpeech()
	if rowName
		Say(result + " " + rowName, ot_screen_message)
	else
		Say(result, ot_screen_message)
	endIf
	GfjFrActual("DeleteOrArchive", "fallback-row-focused", false)
	GfjScheduleFocusVerify(3, 3)
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !GfjInGmail() || (expectedWin && GetAppMainWindow(GetFocus()) != expectedWin) return endIf
if doc && !GfjThreadList(doc)
	if !doc.selectSingleNode(gfjRows)
		GfjFrActual("DeleteOrArchive", "fallback-empty-list", false)
		StopSpeech()
		Say(result + " No messages left in this list.", ot_screen_message)
	else
		var object btbRow = doc.selectSingleNode("(//MainRegion//Grid//Row[contains(concat(' ',@class,' '),' btb ') and not(@display='none')])[1]")
		if !btbRow btbRow = doc.selectSingleNode("(" + gfjRows + ")[1]") endIf
		if btbRow
			GfjFrActual("DeleteOrArchive", "fallback-xml-focused", false)
			GfjFocusListRow(btbRow, result)
			return
		endIf
		GfjFrActual("DeleteOrArchive", "fallback-no-row", false)
		StopSpeech()
		Say(result, ot_screen_message)
		GfjScheduleFocusVerify(2, 2)
	endIf
endIf
EndFunction

int function GfjHandleInstantDeleteFocus()
var handle curWin = GetAppMainWindow(GetFocus())
var int fsub = GetObjectSubtypeCode()
if gsGfjInstantResult
	if curWin != ghGfjInstantBrowser
		GfjClearInstantDelete()
		return false
	endIf
	if fsub == wt_document || (fsub == wt_groupBox && StringIsBlank(GetObjectName()))
		; Chrome dropped focus onto RootWebArea as the deleted row left the DOM:
		; immediately speak the pre-captured surviving sibling and nudge Gmail's btb cursor (jk/kj)
		; so Gmail attaches tabindex and focuses the exact surviving row with zero XML and zero timer wait.
		if goGfjInstantNextUia
			var object nextElem = goGfjInstantNextUia
			var string preName = StringTrimLeadingAndTrailingBlanks(gsGfjInstantNextUiaName)
			var string preResult = gsGfjInstantResult
			if StringLower(StringLeft(preName, 10)) == "selected, "
				preName = StringRight(preName, StringLength(preName) - 10)
			endIf
			GfjClearInstantDelete()
			goGfjInstantLastUia = nextElem
			giGfjInstantNextRowID = 0
			gbGfjVerifySetFocusTried = 0
			GfjRefocusBtbZeroShift()
			StopSpeech()
			if preName
				Say(preResult + " " + preName, ot_screen_message)
			else
				Say(preResult, ot_screen_message)
			endIf
			GfjFrActual("DeleteOrArchive", "instant-uia-sibling", false)
			GfjScheduleFocusVerify(3, 3)
			return true
		endIf
		return true
	endIf
	if fsub != wt_row return false endIf
	var int curID = GetObjectIA2UniqueID(0)
	if curID && giGfjInstantOldRowID && curID == giGfjInstantOldRowID
		return true
	endIf
	var string result = gsGfjInstantResult
	var object arrivedElem = goGfjInstantNextUia
	GfjClearInstantDelete()
	goGfjInstantLastUia = arrivedElem
	giGfjInstantNextRowID = curID
	gbGfjVerifySetFocusTried = 0
	gbGfjGmailCursorSynced = true
	var string nextName = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
	if StringLower(StringLeft(nextName, 10)) == "selected, "
		nextName = StringRight(nextName, StringLength(nextName) - 10)
	endIf
	StopSpeech()
	if nextName
		Say(result + " " + nextName, ot_screen_message)
	else
		Say(result, ot_screen_message)
	endIf
	GfjFrActual("DeleteOrArchive", "instant-row-focused", false)
	; Guard against Gmail dropping focus onto RootWebArea later when updating the Inbox unread count.
	GfjScheduleFocusVerify(3, 4)
	return true
endIf
if !gbGfjSuspended && !IsVirtualPCCursor() &&
	(fsub == wt_document || (fsub == wt_groupBox && StringIsBlank(GetObjectName()))) &&
	((giGfjFocusVerifyTimer && curWin == ghGfjFocusVerifyWindow) || GfjInDeleteFeedback()) && GfjInGmail()
	; Chrome dropped focus onto RootWebArea while redrawing the Inbox count after Delete/Archive;
	; silence it and schedule zero-XML re-attach right after Chrome finishes the redraw (~200ms).
	GfjScheduleFocusVerify(3, 2)
	return true
endIf
return false
EndFunction

int function GfjInNavigationOrComplementaryAncestor()
var int i, int depth = GetAncestorCount()
for i = 0 to depth
	var int sub = GetObjectSubtypeCode(SOURCE_CACHED_DATA, i)
	if sub == wt_Main_Region || GetObjectRole(i) == ROLE_SYSTEM_TABLE
		return false
	endIf
	if sub == wt_Navigation_Region || sub == wt_TreeView || sub == wt_TreeViewItem || sub == wt_Complementary_Region
		return true
	endIf
	var string xmlRole = GetObjectIA2Attribute("xml-roles", i)
	if StringContains(xmlRole, "navigation") || StringContains(xmlRole, "tree") || StringContains(xmlRole, "complementary")
		return true
	endIf
endFor
var object navNode = GetFSXMLElementNode()
if navNode && navNode.selectSingleNode("ancestor-or-self::NavigationRegion | ancestor-or-self::Tree | ancestor-or-self::TreeItem | ancestor-or-self::ComplementaryRegion")
	return true
endIf
return false
EndFunction

int function GfjTryUiaFocusActiveBtbRow()
var object cur = FSUIAGetFocusedElement()
if !cur return false endIf
var object page = cur
var int depth = 0
while page && page.controlType != UIA_DocumentControlTypeId && depth < 16
	if page.controlType == UIA_WindowControlTypeId return false endIf
	page = FSUIAGetParentOfElement(page)
	depth = depth + 1
endWhile
if !page || page.controlType != UIA_DocumentControlTypeId return false endIf
; Do not rescue onto a list row if a compose draft or modal dialog is open on the page.
var object btnCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_ButtonControlTypeId)
if btnCond
	var object discardCond = FSUIACreateStringPropertyCondition(UIA_NamePropertyId, "Discard draft")
	if discardCond
		var object openDraftCond = FSUIACreateAndCondition(btnCond, discardCond)
		if openDraftCond && page.FindFirst(TreeScope_Descendants, openDraftCond)
			return false
		endIf
	endIf
endIf
var object gridCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataGridControlTypeId)
if !gridCond return false endIf
var object grid = page.FindFirst(TreeScope_Descendants, gridCond)
if !grid || grid.isOffscreen return false endIf
var object rowCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_DataItemControlTypeId)
if !rowCond return false endIf
var object rows = grid.FindAll(TreeScope_Descendants, rowCond)
if !rows || rows.count <= 0 return false endIf
var int i
var object firstVisible = Null()
for i = 0 to rows.count - 1
	var object r = rows(i)
	if r && !r.isOffscreen
		if !firstVisible firstVisible = r endIf
		if StringContains(" " + r.className + " ", " btb ")
			GfjArmQuietList(3)
			r.SetFocus()
			gbGfjGmailCursorSynced = true
			return true
		endIf
	endIf
endFor
if firstVisible
	GfjArmQuietList(3)
	firstVisible.SetFocus()
	gbGfjGmailCursorSynced = false
	return true
endIf
return false
EndFunction

void function GfjVerifyListFocus()
var handle expectedWin = ghGfjFocusVerifyWindow
var int remaining = giGfjFocusVerifyPasses - 1
giGfjFocusVerifyTimer = 0
if remaining <= 0
	giGfjFocusVerifyPasses = 0
	ghGfjFocusVerifyWindow = Null()
endIf
if gbGfjSuspended || giGfjJob || IsVirtualPCCursor() || !GfjInGmail() || IsFocusOnMenu()
	GfjClearFocusVerify()
	return
endIf
if expectedWin && GetAppMainWindow(GetFocus()) != expectedWin
	GfjClearFocusVerify()
	return
endIf
var int sub = GetObjectSubtypeCode()
if sub != wt_document && !(sub == wt_groupBox && StringIsBlank(GetObjectName()))
	gbGfjVerifySetFocusTried = 0
	if remaining > 0
		giGfjFocusVerifyPasses = remaining
		giGfjFocusVerifyTimer = ScheduleFunction("GfjVerifyListFocus", 3)
	endIf
	return
endIf
if sub == wt_groupBox && GfjInNavigationOrComplementaryAncestor()
	GfjClearFocusVerify()
	return
endIf
; Step 1: Fast zero-XML net-zero btb nudge (jk/kj) when recovering a post-delete RootWebArea drop.
GfjFrPush("FALLBACK", "VerifyListFocus", "row-focused", "rescuing-dropped-focus-sub-" + IntToString(sub), 0, false)
if (goGfjInstantLastUia || giGfjInstantNextRowID) && gbGfjVerifySetFocusTried < 1
	gbGfjVerifySetFocusTried = 1
	GfjRefocusBtbZeroShift()
	if remaining > 0
		giGfjFocusVerifyPasses = remaining
		giGfjFocusVerifyTimer = ScheduleFunction("GfjVerifyListFocus", 2)
	endIf
	return
endIf
; Step 1b: Fast zero-XML UIA row re-attach on pure list routes without dumping the 250-row FSXMLDOM.
if gbGfjVerifySetFocusTried < 2 && GfjIsPureListRoute() && !StringContains(StringLower(GetDocumentPath()), "compose=")
	if GfjTryUiaFocusActiveBtbRow()
		gbGfjVerifySetFocusTried = 2
		if remaining > 0
			giGfjFocusVerifyPasses = remaining
			giGfjFocusVerifyTimer = ScheduleFunction("GfjVerifyListFocus", 2)
		endIf
		return
	endIf
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !doc || GfjThreadList(doc) || GfjHasOpenDraft(doc)
	GfjClearFocusVerify()
	return
endIf
; Step 2: Re-attach to Gmail's fresh active btb row (or first visible row); give Chrome 2 ticks before trying 'k'.
var object targetRow = doc.selectSingleNode("(//MainRegion//Grid//Row[contains(concat(' ',@class,' '),' btb ') and not(@display='none')])[1]")
var int wasBtb = (targetRow != Null())
if !targetRow targetRow = doc.selectSingleNode("(" + gfjRows + ")[1]") endIf
GfjArmQuietList(3)
if targetRow && gbGfjVerifySetFocusTried < 2
	var string tid = GetGMailNodeAttribute(targetRow, "fsID")
	if tid && PerformActionOnElementWithID(Action_setFocus, hexToDec(tid))
		gbGfjVerifySetFocusTried = 2
		gbGfjGmailCursorSynced = wasBtb
		giGfjInstantNextRowID = hexToDec(tid)
		if remaining > 0
			giGfjFocusVerifyPasses = remaining
			giGfjFocusVerifyTimer = ScheduleFunction("GfjVerifyListFocus", 2)
		endIf
		return
	endIf
endIf
; Step 3: Gmail omitted tabindex on dynamically re-inserted rows (e.g. after Undo or new mail),
; causing Action_setFocus to stay on RootWebArea. Native Gmail 'k' attaches tabindex+btb cleanly.
gbGfjVerifySetFocusTried = 0
TypeKey("k")
gbGfjGmailCursorSynced = true
if remaining > 0
	giGfjFocusVerifyPasses = remaining
	giGfjFocusVerifyTimer = ScheduleFunction("GfjVerifyListFocus", 3)
endIf
EndFunction

void function GfjClearQuietList()
if giGfjQuietListTimer
	UnScheduleFunction(giGfjQuietListTimer)
endIf
GfjEndQuietList()
EndFunction

void function GfjArmQuietList(optional int ticks)
if giGfjQuietListTimer UnScheduleFunction(giGfjQuietListTimer) endIf
ghGfjQuietListWindow = GetAppMainWindow(GetFocus())
var int d = ticks
if d <= 0 d = 15 endIf
giGfjQuietListTimer = ScheduleFunction("GfjEndQuietList", d)
EndFunction

int function GfjQuietListSpeech(optional int nLevel)
var int lvlSub = GetObjectSubtypeCode(SOURCE_CACHED_DATA, nLevel)
if lvlSub == wt_document && !gbGfjSuspended && !IsVirtualPCCursor()
	if nLevel > 0 && GetObjectSubtypeCode() == wt_row && GfjInGmail()
		return true
	endIf
	var handle docBrowser = GetAppMainWindow(GetFocus())
	if ((giGfjFocusVerifyTimer && docBrowser == ghGfjFocusVerifyWindow) || GfjInDeleteFeedback()) && GfjInGmail()
		return true
	endIf
endIf
if gsGfjInstantResult && nLevel == 0 && GetObjectSubtypeCode() == wt_row
	return false
endIf
var int quietTransaction = (giGfjJob == gfjReturn || giGfjJob == gfjResumeList || giGfjJob == gfjListFocus || giGfjJob == gfjManage)
if !quietTransaction && !giGfjQuietListTimer return false endIf
var handle browser = GetAppMainWindow(GetFocus())
if quietTransaction && browser != ghGfjBrowser quietTransaction = false endIf
if !quietTransaction && (!giGfjQuietListTimer || browser != ghGfjQuietListWindow) return false endIf
var int subtype = GetObjectSubtypeCode()
return subtype == wt_row || subtype == wt_checkBox || subtype == wt_document ||
	subtype == wt_Main_Region || subtype == wt_grid || subtype == wt_table
EndFunction

void function GfjRestoreManageSpeech()
if giGfjToggleSpeechTimer
	UnScheduleFunction(giGfjToggleSpeechTimer)
	giGfjToggleSpeechTimer = 0
endIf
if giGfjSpeechFailsafeTimer
	UnScheduleFunction(giGfjSpeechFailsafeTimer)
	giGfjSpeechFailsafeTimer = 0
endIf
if gbGfjSpeechMutedForManage
	gbGfjSpeechMutedForManage = false
	SpeechOn()
endIf
EndFunction

void function GfjFinishToggleSpeech()
giGfjToggleSpeechTimer = 0
GfjRestoreManageSpeech()
if gsGfjToggleStatus
	StopSpeech()
	Say(gsGfjToggleStatus, ot_screen_message)
	gsGfjToggleStatus = cscNull
endIf
EndFunction

void function GfjMuteManageSpeech()
if gbGfjSpeechMutedForManage return endIf
if IsSpeechOff() return endIf
gbGfjSpeechMutedForManage = true
SpeechOff()
if giGfjSpeechFailsafeTimer UnScheduleFunction(giGfjSpeechFailsafeTimer) endIf
giGfjSpeechFailsafeTimer = ScheduleFunction("GfjRestoreManageSpeech", 25)
EndFunction

int function GfjFocusListRow(object ByRef row, optional string prefix)
if !row return false endIf
gbGfjGmailCursorSynced = StringContains(" " + GetGMailNodeAttribute(row, "class") + " ", " btb ")
GfjClearFocusVerify()
GfjArmQuietList()
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
var string rowID = GetGMailNodeAttribute(row, "fsID")
if !rowID return false endIf
var int rowDec = hexToDec(rowID)
var int alreadyFocused = (GetObjectSubtypeCode() == wt_row && GetObjectIA2UniqueID(0) == rowDec)
if !alreadyFocused && !PerformActionOnElementWithID(Action_setFocus, rowDec) return false endIf
; Refresh the quiet window after slow Action_setFocus so Chrome's trailing row focus event does not double-speak.
GfjArmQuietList()
if !alreadyFocused
	GfjScheduleFocusVerify(1, 5)
endIf
var int onlySingleMsg = (gbGfjSingleMessage && giGfjJob == gfjReturn)
if onlySingleMsg
	gbGfjSingleMessage = false
endIf
var string spoken
if onlySingleMsg
	spoken = "This conversation has only one message."
else
	var string header = GfjListSummary(row)
	spoken = header
	if prefix
		spoken = prefix
		if header spoken = prefix + " " + header endIf
	endIf
endIf
GfjRestoreManageSpeech()
if spoken
	StopSpeech()
	Say(spoken, ot_screen_message)
endIf
return true
EndFunction

string function GfjGridKey(object ByRef grid)
var string id = GetGMailNodeAttribute(grid, "id")
if id return id endIf
return GetGMailNodeAttribute(grid, "fsID")
EndFunction

object function GfjFindGridInDocument(object ByRef doc, string gridKey)
if !doc || !gridKey return Null() endIf
var object grid
ForEach grid in doc.selectNodes("//MainRegion//Grid")
	if GfjGridKey(grid) == gridKey return grid endIf
EndForEach
return Null()
EndFunction

object function GfjListRowsInDocument(object ByRef doc, string gridKey)
var object grid = GfjFindGridInDocument(doc, gridKey)
if !grid return Null() endIf
return grid.selectNodes(gfjGridRows)
EndFunction

string function GfjSelectedRowsInGrid(object ByRef grid)
if !grid return cscNull endIf
var object checkedNodes = grid.selectNodes(gfjGridRows + "[" + gfjChecked + "]")
var object row, string checkedKeys
ForEach row in checkedNodes
	var string key = GetGMailNodeAttribute(row, "fsID")
	if !key || GfjHasListKey(checkedKeys, key) return "?" endIf
	if checkedKeys checkedKeys = checkedKeys + LIST_ITEM_SEPARATOR endIf
	checkedKeys = checkedKeys + key
EndForEach
return checkedKeys
EndFunction

int function GfjRowPosition(object ByRef rows, object ByRef focused)
var string id = GetGMailNodeAttribute(focused, "fsID")
if !id return 0 endIf
var int position, object row
ForEach row in rows
	position = position + 1
	if GetGMailNodeAttribute(row, "fsID") == id return position endIf
EndForEach
return 0
EndFunction

int function GfjToggleRow(object ByRef row)
var object checkbox = row.selectSingleNode(gfjSelectionBox)
var string id = GetGMailNodeAttribute(checkbox, "fsID")
if !id return false endIf
return PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(id))
EndFunction

int function GfjHasListKey(string checkedKeys, string key)
var int index
for index = 1 to StringSegmentCount(checkedKeys, LIST_ITEM_SEPARATOR)
	if key == StringSegment(checkedKeys, LIST_ITEM_SEPARATOR, index) return true endIf
endFor
return false
EndFunction

string function GfjSelectedRows(object ByRef rows)
var object row, string checkedKeys
ForEach row in rows
	if row.selectSingleNode(gfjChecked)
		var string key = GetGMailNodeAttribute(row, "fsID")
		if !key || GfjHasListKey(checkedKeys, key) return "?" endIf
		if checkedKeys checkedKeys = checkedKeys + LIST_ITEM_SEPARATOR endIf
		checkedKeys = checkedKeys + key
	endIf
EndForEach
return checkedKeys
EndFunction

object function GfjFindListRow(object ByRef rows, string key)
if !key return Null() endIf
var object row, object match
ForEach row in rows
	if GetGMailNodeAttribute(row, "fsID") == key
		if match return Null() endIf
		match = row
	endIf
EndForEach
return match
EndFunction

void function GfjResetRange()
giGfjRangeStart = 0
giGfjRangeEnd = 0
giGfjRangeCount = 0
gbGfjFastRangeActive = false
giGfjFastRangeDir = 0
gsGfjFastRangeAnchorId = cscNull
EndFunction

int function GfjRangeMatches(object ByRef rows, int current)
if !giGfjRangeStart || current != giGfjRangeEnd || rows.length != giGfjRangeCount return false endIf
var int index, object row
ForEach row in rows
	index = index + 1
	if GetGMailNodeAttribute(row, "fsID") != gaGfjRangeKeys[index] return false endIf
EndForEach
return true
EndFunction

int function GfjRowInRange(int index, int first, int last)
return ((index >= first && index <= last) || (index <= first && index >= last))
EndFunction

int function GfjCachedRowIsSelected()
var string name = StringLower(StringTrimLeadingBlanks(GetObjectName(SOURCE_CACHED_DATA)))
return StringStartsWith(name, "selected") || StringContains(name, ", selected,")
EndFunction

int function GfjCanFastNativeArrow()
if gbGfjSuspended || giGfjJob || gbGfjListHasSelection || IsVirtualPCCursor() ||
	GetObjectSubtypeCode() != wt_row || !GfjInGmail() || GfjCachedRowIsSelected()
	return false
endIf
if gbGfjGmailCursorSynced return true endIf
return !IsFocusOnMenu() && !GfjHasDialogAncestorFast()
EndFunction

int function GfjFastUiaArrow(int step)
GfjClearFocusVerify()
GfjClearInstantDelete()
goGfjInstantLastUia = Null()
giGfjInstantNextRowID = 0
gbGfjVerifySetFocusTried = 0
; Fast zero-UIA path when Gmail's own row cursor (class "btb") is already synced or present in IA2 cache.
if gbGfjGmailCursorSynced || StringContains(" " + GetObjectIA2Attribute("class") + " ", " btb ")
	GfjClearQuietList()
	GfjRestoreManageSpeech()
	gbGfjGmailCursorSynced = true
	if step < 0
		PerformScript SayPriorLine()
	else
		PerformScript SayNextLine()
	endIf
	return true
endIf
var object uiaRow = FSUIAGetFocusedElement()
if !uiaRow || uiaRow.ariaRole != "row" return false endIf
; When Gmail's own row cursor (class "btb") is on this row, native SayPriorLine/SayNextLine is instant.
if StringContains(" " + uiaRow.className + " ", " btb ")
	GfjClearQuietList()
	GfjRestoreManageSpeech()
	gbGfjGmailCursorSynced = true
	if step < 0
		PerformScript SayPriorLine()
	else
		PerformScript SayNextLine()
	endIf
	return true
endIf
; After Action_setFocus (e.g. Home/End/PageUp/PageDown/selection clear), Gmail may omit "btb"
; and ignore native Up/Down. Move directly to the adjacent UIA row sibling instead.
var object neighbor
if step < 0
	neighbor = FSUIAGetPriorSiblingOfElement(uiaRow)
else
	neighbor = FSUIAGetNextSiblingOfElement(uiaRow)
endIf
if !neighbor || neighbor.ariaRole != "row"
	return true
endIf
var string neighborName = neighbor.name
gbGfjGmailCursorSynced = false
GfjArmQuietList()
GfjRestoreManageSpeech()
GfjResetRange()
neighbor.SetFocus()
if neighborName
	StopSpeech()
	Say(neighborName, ot_screen_message)
endIf
return true
EndFunction

int function GfjMoveByBtb(object ByRef grid, object ByRef rows, int target, object ByRef destination, optional string prefix)
if !grid || !rows || !destination || target < 1 || target > rows.length return false endIf
var object btbRow = grid.selectSingleNode(gfjGridRows + "[contains(concat(' ',@class,' '),' btb ')]")
if !btbRow return false endIf
var int btbPos = GfjRowPosition(rows, btbRow)
if !btbPos return false endIf
var int delta = target - btbPos
if delta == 0
	if GetObjectSubtypeCode() == wt_row && GetObjectIA2UniqueID(0) == hexToDec(GetGMailNodeAttribute(destination, "fsID"))
		gbGfjGmailCursorSynced = true
		GfjRestoreManageSpeech()
		var string sameSpoken = GfjListSummary(destination)
		if prefix
			if sameSpoken sameSpoken = prefix + " " + sameSpoken else sameSpoken = prefix endIf
		endIf
		if sameSpoken
			StopSpeech()
			Say(sameSpoken, ot_screen_message)
		endIf
		return true
	endIf
	return false
endIf
var string moveChar = "j"
var int count = delta
if delta < 0
	moveChar = "k"
	count = 0 - delta
endIf
if count > 60 return false endIf
var string keys = cscNull
var int i = 0
while i < count
	keys = keys + moveChar
	i = i + 1
endWhile
GfjClearFocusVerify()
GfjArmQuietList()
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
TypeString(keys)
gbGfjGmailCursorSynced = true
GfjArmQuietList()
GfjRestoreManageSpeech()
var string header = GfjListSummary(destination)
var string spoken = header
if prefix
	spoken = prefix
	if header spoken = prefix + " " + header endIf
endIf
if spoken
	StopSpeech()
	Say(spoken, ot_screen_message)
endIf
return true
EndFunction

int function GfjMoveList(int step, int mode)
if gbGfjSuspended || GfjInConversationReader() || !GfjCanNavigate() return false endIf
; Fast zero-XML passthrough when focus is on a non-row control (such as the left Labels/Navigation sidebar).
var int moveSub = GetObjectSubtypeCode()
if moveSub != wt_row && moveSub != wt_document &&
	!(moveSub == wt_groupBox && StringIsBlank(GetObjectName()))
	return false
endIf
if moveSub != wt_row
	if GfjInNavigationOrComplementaryAncestor()
		return false
	endIf
endIf
gbGfjGmailCursorSynced = false
if giGfjJob == gfjListFocus && mode == gfjListExtend
	GfjArmQuietList()
	giGfjQueuedRange = giGfjQueuedRange + step
	return true
endIf
var object doc
var object grid = GetGMailFocusedMessageGrid(doc)
if !grid
	if giGfjJob == gfjManage
		GfjRestoreManagementFocus()
		GfjCancelJob()
		grid = GetGMailFocusedMessageGrid(doc)
	endIf
	if !grid && mode == gfjListPlain && !IsVirtualPCCursor() &&
		(GetObjectSubtypeCode() == wt_document || (GetObjectSubtypeCode() == wt_groupBox && StringIsBlank(GetObjectName())))
		; Gmail can drop focus onto the document root or an empty wrapper group after new mail arrives or Compose closes.
		var object docRoot = GetFSXMLDomDocUnrestricted()
		if docRoot && !GfjThreadList(docRoot)
			var object listRows = docRoot.selectNodes(gfjRows)
			if listRows && listRows.length > 0
				var object recoverRow
				if step == gfjJumpLast
					recoverRow = listRows.item(listRows.length - 1)
				else
					recoverRow = listRows.item(0)
				endIf
				GfjResetRange()
				if GfjFocusListRow(recoverRow) return true endIf
			endIf
		endIf
	endIf
	if !grid return false endIf
endIf
if mode == gfjListExtend GfjArmQuietList() endIf
var object focused = GfjFocusedGridRow(doc)
; Resolve the adjacent sibling in the XML tree without walking every row through JAWS.
if focused && !giGfjJob && mode == gfjListPlain && (step == 1 || step == -1) &&
	!grid.selectSingleNode(gfjGridRows + "[" + gfjChecked + "]")
	var object neighbor
	if step == 1
		neighbor = focused.selectSingleNode("following-sibling::Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none')][1]")
	else
		neighbor = focused.selectSingleNode("preceding-sibling::Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none')][1]")
	endIf
	if neighbor
		GfjResetRange()
		if GfjFocusListRow(neighbor) return true endIf
	endIf
endIf
var object rows = grid.selectNodes(gfjGridRows)
var int current = GfjRowPosition(rows, focused)
if !current return false endIf
if giGfjJob == gfjManage || giGfjJob == gfjListFocus GfjCancelJob() endIf
giGfjQueuedRange = 0
var int target = current + step
if step == gfjJumpFirst target = 1 endIf
if step == gfjJumpLast target = rows.length endIf
if target < 1 target = 1 endIf
if target > rows.length target = rows.length endIf
var object destination = rows.item(target - 1)
if mode == gfjListKeep
	GfjResetRange()
	if target != current GfjFocusListRow(destination) endIf
	return true
endIf
var object row
if mode == gfjListPlain
	GfjResetRange()
	giGfjManualSelectedCount = 0
	var string currentChecked = GfjSelectedRowsInGrid(grid)
	if !currentChecked
		gbGfjListHasSelection = false
		if target != current || step > 1 || step < -1
			if !GfjMoveByBtb(grid, rows, target, destination)
				if !gbGfjShortcutHintShown && !grid.selectSingleNode(gfjGridRows + "[contains(concat(' ',@class,' '),' btb ')]")
					gbGfjShortcutHintShown = true
					GfjFocusListRow(destination, "Tip: turn on Gmail Keyboard Shortcuts in Settings for fastest navigation.")
				else
					GfjFocusListRow(destination)
				endIf
			endIf
		endIf
		return true
	endIf
	gbGfjListHasSelection = false
	GfjBeginListFocus(grid, destination, cscNull)
	if currentChecked != "?" && StringSegmentCount(currentChecked, LIST_ITEM_SEPARATOR) == 1
		var object singleChecked = GfjFindListRow(rows, currentChecked)
		if singleChecked && GfjToggleRow(singleChecked)
			gsGfjListPendingKey = currentChecked
			gbGfjListPendingChecked = false
			return true
		endIf
	endIf
	giGfjListPollsBeforeToggle = 3
	SilentlyToggleVPC(0)
	TypeKey("Shift+8")
	TypeKey("n")
	return true
endIf
var int index
var string initialChecked = GfjSelectedRowsInGrid(grid)
if !GfjRangeMatches(rows, current)
	giGfjRangeStart = current
	giGfjRangeCount = rows.length
	gaGfjRangeKeys = new stringArray[giGfjRangeCount]
	gaGfjPriorSelection = new intArray[giGfjRangeCount]
	ForEach row in rows
		index = index + 1
		gaGfjRangeKeys[index] = GetGMailNodeAttribute(row, "fsID")
		if !gaGfjRangeKeys[index]
			GfjResetRange()
			Say("Gmail did not expose a stable selection range.", ot_error)
			return true
		endIf
		if initialChecked && initialChecked != "?" && GfjHasListKey(initialChecked, gaGfjRangeKeys[index])
			gaGfjPriorSelection[index] = true
		endIf
	EndForEach
endIf
GfjApplyRangeSelection(grid, rows, target, initialChecked)
return true
EndFunction

void function GfjApplyRangeSelection(object ByRef grid, object ByRef rows, int target, string currentChecked)
gbGfjListHasSelection = true
var int index, string wanted
for index = 1 to giGfjRangeCount
	if gaGfjPriorSelection[index] || GfjRowInRange(index, giGfjRangeStart, target)
		if wanted wanted = wanted + LIST_ITEM_SEPARATOR endIf
		wanted = wanted + gaGfjRangeKeys[index]
	endIf
endFor
var object destination = rows.item(target - 1)
giGfjRangeEnd = target
if currentChecked != "?" && currentChecked == wanted
	GfjFocusListRow(destination)
	return
endIf
GfjBeginListFocus(grid, destination, wanted)
if currentChecked != "?"
	var object row, int toggled = 0
	ForEach row in rows
		var string key = GetGMailNodeAttribute(row, "fsID")
		var int want = GfjHasListKey(wanted, key)
		if key && want != GfjHasListKey(currentChecked, key) && GfjToggleRow(row)
			gsGfjListPendingKey = key
			gbGfjListPendingChecked = want
			toggled = toggled + 1
			if toggled >= 2 return endIf
		endIf
	EndForEach
endIf
EndFunction

void function GfjBeginListFocus(object ByRef grid, object ByRef destination, string selection)
gsGfjListGrid = GfjGridKey(grid)
gsGfjListDestination = GetGMailNodeAttribute(destination, "fsID")
gsGfjListSelection = selection
gsGfjListPendingKey = cscNull
giGfjListPollsBeforeToggle = 0
GfjStartJob(gfjListFocus)
GfjArmDeleteFeedback()
gbGfjDeleteTemporarySpeech = true
GfjMuteManageSpeech()
giGfjAttempts = 16
EndFunction

int function GfjCompleteListFocus(object ByRef doc)
if GetFocus() != ghGfjDocument || !GfjCanNavigate() return false endIf
var object activeGrid = GfjFindGridInDocument(doc, gsGfjListGrid)
if !activeGrid && gsGfjListDestination
	activeGrid = doc.selectSingleNode("//MainRegion//Grid[.//Row[@fsID='" + gsGfjListDestination + "']]")
endIf
if !activeGrid return false endIf
var object rows = activeGrid.selectNodes(gfjGridRows)
if !rows return false endIf
var object oDestination = GfjFindListRow(rows, gsGfjListDestination)
if !oDestination return false endIf
var string checkedKeys = GfjSelectedRowsInGrid(activeGrid)
if checkedKeys == "?" return false endIf
if checkedKeys != gsGfjListSelection
	if giGfjListPollsBeforeToggle
		giGfjListPollsBeforeToggle = giGfjListPollsBeforeToggle - 1
		return false
	endIf
	; Wait for each checkbox update so every action uses the current accessibility tree.
	if gsGfjListPendingKey
		if GfjHasListKey(checkedKeys, gsGfjListPendingKey) != gbGfjListPendingChecked return false endIf
		gsGfjListPendingKey = cscNull
		giGfjAttempts = 8
	endIf
	var object row
	ForEach row in rows
		var string key = GetGMailNodeAttribute(row, "fsID")
		var int want = GfjHasListKey(gsGfjListSelection, key)
		if key && want != GfjHasListKey(checkedKeys, key) && GfjToggleRow(row)
			gsGfjListPendingKey = key
			gbGfjListPendingChecked = want
			return false
		endIf
	EndForEach
	return false
endIf
var int queued = giGfjQueuedRange
giGfjQueuedRange = 0
if queued && giGfjRangeStart && rows.length == giGfjRangeCount
	GfjCancelJob()
	GfjArmQuietList()
	var int nextTarget = giGfjRangeEnd + queued
	if nextTarget < 1 nextTarget = 1 endIf
	if nextTarget > rows.length nextTarget = rows.length endIf
	GfjApplyRangeSelection(activeGrid, rows, nextTarget, checkedKeys)
else
	GfjFocusListRow(oDestination)
	GfjCancelJob()
endIf
return true
EndFunction

void function GfjListFocusTimedOut()
GfjResetRange()
giGfjQueuedRange = 0
var object doc = GetFSXMLDomDocUnrestricted()
var object rows = GfjListRowsInDocument(doc, gsGfjListGrid)
if rows
	var object oDestination = GfjFindListRow(rows, gsGfjListDestination)
	if oDestination GfjFocusListRow(oDestination) endIf
endIf
Say("Gmail did not confirm the selection change.", ot_error)
EndFunction

object function GfjUiaRowSelectBox(object ByRef row)
if !row return Null() endIf
var object cbCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_CheckBoxControlTypeId)
if !cbCond return Null() endIf
var object cb = row.FindFirst(TreeScope_Descendants, cbCond)
if cb && !StringContainsCaseInsensitive(cb.name, "star")
	return cb
endIf
return Null()
EndFunction

int function GfjIsSpecificUiaRowChecked(object ByRef cb, object ByRef row)
if cb
	var object tog = cb.GetTogglePattern()
	if tog return tog.ToggleState == ToggleState_On endIf
endIf
if row
	if StringContains(" " + row.className + " ", " x7 ") return true endIf
	var string rName = StringLower(StringTrimLeadingBlanks(row.name))
	if StringStartsWith(rName, "selected,") || StringStartsWith(rName, "selected ") || StringContains(rName, ", selected,")
		return true
	endIf
endIf
return false
EndFunction

int function GfjFastExtendArrow(int step)
if gbGfjSuspended || giGfjJob || IsVirtualPCCursor() || GetObjectSubtypeCode() != wt_row || !GfjInGmail() || IsFocusOnMenu() || GfjHasDialogAncestorFast()
	return false
endIf
var object uiaRow = FSUIAGetFocusedElement()
if !uiaRow || uiaRow.ariaRole != "row" return false endIf
var object neighbor
if step < 0
	neighbor = FSUIAGetPriorSiblingOfElement(uiaRow)
else
	neighbor = FSUIAGetNextSiblingOfElement(uiaRow)
endIf
var object curCb = GfjUiaRowSelectBox(uiaRow)
if !curCb return false endIf
var int curChecked = GfjIsSpecificUiaRowChecked(curCb, uiaRow)
if !neighbor || neighbor.ariaRole != "row"
	if !curChecked
		GfjArmQuietList()
		GfjArmDeleteFeedback(true)
		gbGfjDeleteTemporarySpeech = true
		GfjInvokeUiaCheckbox(curCb)
		gbGfjListHasSelection = true
		giGfjManualSelectedCount = giGfjManualSelectedCount + 1
		var string edgeName = uiaRow.name
		GfjRestoreManageSpeech()
		StopSpeech()
		Say("Selected, " + edgeName, ot_screen_message)
	endIf
	return true
endIf
var object nbCb = GfjUiaRowSelectBox(neighbor)
if !nbCb return false endIf
var int nbChecked = GfjIsSpecificUiaRowChecked(nbCb, neighbor)
var string curId = uiaRow.automationId
var string nbId = neighbor.automationId
var string nbName = neighbor.name
GfjClearFocusVerify()
GfjClearInstantDelete()
GfjArmQuietList()
GfjArmDeleteFeedback(true)
gbGfjDeleteTemporarySpeech = true
gbGfjGmailCursorSynced = false
if !gbGfjFastRangeActive || !giGfjFastRangeDir || (curId && curId == gsGfjFastRangeAnchorId)
	gbGfjFastRangeActive = true
	giGfjFastRangeDir = step
	gsGfjFastRangeAnchorId = curId
	if !curChecked
		GfjInvokeUiaCheckbox(curCb)
		giGfjManualSelectedCount = giGfjManualSelectedCount + 1
	endIf
	if !nbChecked
		GfjInvokeUiaCheckbox(nbCb)
		giGfjManualSelectedCount = giGfjManualSelectedCount + 1
		nbChecked = true
	endIf
elif step == giGfjFastRangeDir
	if !nbChecked
		GfjInvokeUiaCheckbox(nbCb)
		giGfjManualSelectedCount = giGfjManualSelectedCount + 1
		nbChecked = true
	endIf
else
	if curChecked
		GfjInvokeUiaCheckbox(curCb)
		if giGfjManualSelectedCount > 0 giGfjManualSelectedCount = giGfjManualSelectedCount - 1 endIf
	endIf
	if nbId && nbId == gsGfjFastRangeAnchorId
		giGfjFastRangeDir = 0
	endIf
endIf
gbGfjListHasSelection = true
neighbor.SetFocus()
if nbName
	var string lowNb = StringLower(StringTrimLeadingBlanks(nbName))
	if StringStartsWith(lowNb, "selected, ")
		nbName = StringTrimLeadingBlanks(StringRight(nbName, StringLength(nbName) - 10))
	elif StringStartsWith(lowNb, "selected ")
		nbName = StringTrimLeadingBlanks(StringRight(nbName, StringLength(nbName) - 9))
	endIf
	GfjRestoreManageSpeech()
	StopSpeech()
	if nbChecked
		Say("Selected, " + nbName, ot_screen_message)
	else
		Say(nbName, ot_screen_message)
	endIf
endIf
return true
EndFunction

int function GfjFastKeepArrow(int step)
if gbGfjSuspended || giGfjJob || IsVirtualPCCursor() || GetObjectSubtypeCode() != wt_row || !GfjInGmail() || IsFocusOnMenu() || GfjHasDialogAncestorFast()
	return false
endIf
var object uiaRow = FSUIAGetFocusedElement()
if !uiaRow || uiaRow.ariaRole != "row" return false endIf
var object neighbor
if step < 0
	neighbor = FSUIAGetPriorSiblingOfElement(uiaRow)
else
	neighbor = FSUIAGetNextSiblingOfElement(uiaRow)
endIf
if !neighbor || neighbor.ariaRole != "row" return true endIf
var object nbCb = GfjUiaRowSelectBox(neighbor)
var int nbChecked = false
if nbCb nbChecked = GfjIsSpecificUiaRowChecked(nbCb, neighbor) endIf
var string nbName = neighbor.name
GfjResetRange()
GfjClearFocusVerify()
GfjClearInstantDelete()
GfjArmQuietList()
gbGfjGmailCursorSynced = false
neighbor.SetFocus()
if nbName
	var string lowNb = StringLower(StringTrimLeadingBlanks(nbName))
	if StringStartsWith(lowNb, "selected, ")
		nbName = StringTrimLeadingBlanks(StringRight(nbName, StringLength(nbName) - 10))
	elif StringStartsWith(lowNb, "selected ")
		nbName = StringTrimLeadingBlanks(StringRight(nbName, StringLength(nbName) - 9))
	endIf
	GfjRestoreManageSpeech()
	StopSpeech()
	if nbChecked
		Say("Selected, " + nbName, ot_screen_message)
	else
		Say(nbName, ot_screen_message)
	endIf
endIf
return true
EndFunction

Script GfjExtendUp ()
if GfjFastExtendArrow(-1) return endIf
if !GfjMoveList(-1, gfjListExtend)
	GfjRecoverReaderRestriction()
	PerformScript SelectPriorLine()
endIf
EndScript

Script GfjExtendDown ()
if GfjFastExtendArrow(1) return endIf
if !GfjMoveList(1, gfjListExtend)
	GfjRecoverReaderRestriction()
	PerformScript SelectNextLine()
endIf
EndScript

Script GfjListUp ()
if GfjFastKeepArrow(-1) return endIf
if !GfjMoveList(-1, gfjListKeep)
	GfjRecoverReaderRestriction()
	PerformScript ControlUpArrow()
endIf
EndScript

Script GfjListDown ()
if GfjFastKeepArrow(1) return endIf
if !GfjMoveList(1, gfjListKeep)
	GfjRecoverReaderRestriction()
	PerformScript ControlDownArrow()
endIf
EndScript

Script GfjPlainUp ()
if GfjLearnIsActive()
	GfjLearnHandleAction("up")
	return
endIf
if GfjCanFastNativeArrow()
	GfjResetRange()
	if GfjFastUiaArrow(-1) return endIf
endIf
if !gbGfjSuspended && !giGfjJob && !IsVirtualPCCursor() && (giGfjInstantNextRowID || goGfjInstantLastUia) &&
	(giGfjFocusVerifyTimer || GfjInDeleteFeedback()) &&
	(GetObjectSubtypeCode() == wt_document || (GetObjectSubtypeCode() == wt_groupBox && StringIsBlank(GetObjectName()))) &&
	GfjInGmail()
	GfjClearFocusVerify()
	GfjClearQuietList()
	GfjRestoreManageSpeech()
	goGfjInstantLastUia = Null()
	giGfjInstantNextRowID = 0
	gbGfjVerifySetFocusTried = 0
	gbGfjGmailCursorSynced = true
	TypeString("k")
	return
endIf
GfjSendTrace("up")
if !GfjMoveList(-1, gfjListPlain)
	GfjRecoverReaderRestriction()
	if !GfjMovePastEmailPreviewPadding(-1)
		PerformScript SayPriorLine()
	endIf
	if GfjInConversationReader()
		GfjEnforceBodyLockAfterMove()
		GfjRememberReaderAnchor()
	endIf
endIf
EndScript

Script GfjPlainDown ()
if GfjLearnIsActive()
	GfjLearnHandleAction("down")
	return
endIf
if GfjCanFastNativeArrow()
	GfjResetRange()
	if GfjFastUiaArrow(1) return endIf
endIf
if !gbGfjSuspended && !giGfjJob && !IsVirtualPCCursor() && (giGfjInstantNextRowID || goGfjInstantLastUia) &&
	(giGfjFocusVerifyTimer || GfjInDeleteFeedback()) &&
	(GetObjectSubtypeCode() == wt_document || (GetObjectSubtypeCode() == wt_groupBox && StringIsBlank(GetObjectName()))) &&
	GfjInGmail()
	GfjClearFocusVerify()
	GfjClearQuietList()
	GfjRestoreManageSpeech()
	goGfjInstantLastUia = Null()
	giGfjInstantNextRowID = 0
	gbGfjVerifySetFocusTried = 0
	gbGfjGmailCursorSynced = true
	TypeString("j")
	return
endIf
GfjSendTrace("down")
if !GfjMoveList(1, gfjListPlain)
	GfjRecoverReaderRestriction()
	if !GfjMovePastEmailPreviewPadding(1)
		PerformScript SayNextLine()
	endIf
	if GfjInConversationReader()
		GfjEnforceBodyLockAfterMove()
		GfjRememberReaderAnchor()
	endIf
endIf
EndScript

Script GfjListHome ()
if !GfjMoveList(gfjJumpFirst, gfjListPlain)
	GfjRecoverReaderRestriction()
	PerformScript JAWSHome()
	if GfjInConversationReader()
		GfjEnforceBodyLockAfterMove()
		GfjRememberReaderAnchor()
	endIf
endIf
EndScript

Script GfjListEnd ()
if !GfjMoveList(gfjJumpLast, gfjListPlain)
	GfjRecoverReaderRestriction()
	PerformScript JAWSEnd()
	if GfjInConversationReader()
		GfjEnforceBodyLockAfterMove()
		GfjRememberReaderAnchor()
	endIf
endIf
EndScript

Script GfjListPageUp ()
if !GfjMoveList(-10, gfjListPlain)
	GfjRecoverReaderRestriction()
	PerformScript JAWSPageUp()
	if GfjInConversationReader()
		GfjEnforceBodyLockAfterMove()
		GfjRememberReaderAnchor()
	endIf
endIf
EndScript

Script GfjListPageDown ()
if !GfjMoveList(10, gfjListPlain)
	GfjRecoverReaderRestriction()
	PerformScript JAWSPageDown()
	if GfjInConversationReader()
		GfjEnforceBodyLockAfterMove()
		GfjRememberReaderAnchor()
	endIf
endIf
EndScript

Script GfjToggleSelection ()
if GfjLearnIsActive()
	GfjLearnHandleAction("select")
	return
endIf
if !gbGfjSuspended && !GfjInConversationReader() && GfjCanNavigate()
	if !IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row
		var object uiaRow = FSUIAGetFocusedElement()
		if uiaRow && uiaRow.ariaRole == "row"
			var object cbCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_CheckBoxControlTypeId)
			if cbCond
				var object cb = uiaRow.FindFirst(TreeScope_Descendants, cbCond)
				if cb && !StringContainsCaseInsensitive(cb.name, "star")
					GfjResetRange()
					GfjArmQuietList()
					GfjArmDeleteFeedback()
					gbGfjDeleteTemporarySpeech = true
					gbGfjGmailCursorSynced = false
					var int wasOn = GfjIsUiaRowChecked(cb, uiaRow)
					var string fastStatus = "Selected."
					if wasOn
						fastStatus = "Unselected."
						if giGfjManualSelectedCount > 0 giGfjManualSelectedCount = giGfjManualSelectedCount - 1 endIf
					else
						gbGfjListHasSelection = true
						giGfjManualSelectedCount = giGfjManualSelectedCount + 1
					endIf
					GfjMuteManageSpeech()
					if GfjInvokeUiaCheckbox(cb)
						gsGfjToggleStatus = fastStatus
						giGfjToggleSpeechTimer = ScheduleFunction("GfjFinishToggleSpeech", 4)
						return
					endIf
					GfjRestoreManageSpeech()
				endIf
			endIf
		endIf
	endIf
	var object doc
	var object grid = GetGMailFocusedMessageGrid(doc)
	if grid
		var object row = GetGMailFocusedGridRow(doc)
		GfjResetRange()
		if row
			GfjArmQuietList()
			GfjArmDeleteFeedback()
			gbGfjDeleteTemporarySpeech = true
			gbGfjGmailCursorSynced = false
			var string status = "Selected."
			if row.selectSingleNode(gfjChecked)
				status = "Unselected."
				var string checkedNow = GfjSelectedRowsInGrid(grid)
				if !checkedNow || checkedNow == GetGMailNodeAttribute(row, "fsID")
					gbGfjListHasSelection = false
				endIf
			else
				gbGfjListHasSelection = true
			endIf
			GfjMuteManageSpeech()
			if GfjToggleRow(row)
				gsGfjToggleStatus = status
				giGfjToggleSpeechTimer = ScheduleFunction("GfjFinishToggleSpeech", 4)
				return
			endIf
			GfjRestoreManageSpeech()
		endIf
	endIf
endIf
PerformScript SelectCurrentItem()
EndScript

void function GfjEndDeleteFeedback()
GfjSendTrace("feedback-end")
giGfjDeleteFeedbackTimer = 0
gbGfjDeleteTemporarySpeech = false
gbGfjSendFeedbackQuiet = false
ghGfjDeleteFeedbackDocument = Null()
EndFunction

void function GfjArmDeleteFeedback(optional int suppressTempSelection, optional int ticks)
if giGfjDeleteFeedbackTimer UnScheduleFunction(giGfjDeleteFeedbackTimer) endIf
ghGfjDeleteFeedbackDocument = GetFocus()
gbGfjDeleteTemporarySpeech = gbGfjManageTemporarySelection || suppressTempSelection
var int d = ticks
if d <= 0 d = 50 endIf
; Chrome can queue live announcements until the next row has finished speaking.
giGfjDeleteFeedbackTimer = ScheduleFunction("GfjEndDeleteFeedback", d)
EndFunction

void function GfjArmSendFeedback()
gbGfjSendFeedbackQuiet = true
GfjArmDeleteFeedback(true, gfjSendFeedbackTicks)
EndFunction

int function GfjInDeleteFeedback()
return giGfjDeleteFeedbackTimer && GetFocus() == ghGfjDeleteFeedbackDocument &&
	!gbGfjSuspended && GfjInGmail()
EndFunction

int function GfjInQuietManagement(handle hwnd)
var handle browser = GetAppMainWindow(hwnd)
if giGfjToggleSpeechTimer && browser == ghGfjQuietListWindow return true endIf
return (giGfjJob == gfjManage || giGfjJob == gfjFastDelete || giGfjJob == gfjListFocus ||
	giGfjJob == gfjThread || giGfjJob == gfjListCompose || giGfjJob == gfjSendConfirmed ||
	(giGfjJob == gfjDraftActivate && giGfjDraftPromptMode == gfjPromptSend) ||
	(giGfjJob == gfjReturn && gbGfjSingleMessage)) && browser == ghGfjBrowser &&
	!(giGfjListAction == gfjActionMove && gbGfjManageCommitted)
EndFunction

int function GfjMuteDeleteFeedback(string text)
if !GfjInDeleteFeedback() return false endIf
text = StringReplaceSubStrings(smmStripMarkup(text), MakeCharacterFromValue(160), " ")
text = StringLower(StringTrimLeadingAndTrailingBlanks(text))
if gbGfjSendFeedbackQuiet &&
	(text == "cancel" || text == "undo" || text == "view message" ||
	StringStartsWith(text, "sending") || StringStartsWith(text, "message sent") ||
	StringStartsWith(text, "undo ") || StringStartsWith(text, "cancel "))
	return true
endIf
if gbGfjDeleteTemporarySpeech && (StringStartsWith(text, "selected,") || StringStartsWith(text, "selected ") ||
	text == "selected" || StringContains(text, ", selected,") || StringContains(text, ", selected ") ||
	text == "1 selected" || text == "1 selected.")
	return true
endIf
if text == "none selected" || text == "none selected." return true endIf
var string firstWord = StringSegment(text, " ", 1)
var int count = StringToInt(firstWord)
if count > 0 && IntToString(count) == firstWord
	text = StringTrimLeadingBlanks(StringRight(text, StringLength(text) - StringLength(firstWord)))
endIf
if text == "selected" || text == "selected." return true endIf
if StringStartsWith(text, "conversation marked as read") || StringStartsWith(text, "conversations marked as read") ||
	StringStartsWith(text, "conversation marked as unread") || StringStartsWith(text, "conversations marked as unread") ||
	StringStartsWith(text, "conversation archived") || StringStartsWith(text, "conversations archived") ||
	StringStartsWith(text, "conversation starred") || StringStartsWith(text, "conversation unstarred") ||
	StringStartsWith(text, "conversation marked as spam") || StringStartsWith(text, "conversations marked as spam") ||
	StringStartsWith(text, "draft discarded") || StringStartsWith(text, "drafts discarded")
	return true
endIf
return StringStartsWith(text, "conversation moved to") ||
	StringStartsWith(text, "conversations moved to")
EndFunction

int function GfjQuietRowChange(handle hwnd, int nObjType)
if GfjInQuietManagement(hwnd) return true endIf
var handle browser = GetAppMainWindow(hwnd)
if giGfjInstantTimer && browser == ghGfjInstantBrowser return true endIf
if giGfjJob == gfjListFocus && browser == ghGfjBrowser return true endIf
if giGfjQuietListTimer && browser == ghGfjQuietListWindow return true endIf
return false
EndFunction

int function GfjSuppressNameChanged(handle hwnd, int nObjType, string sNewName)
if GfjQuietRowChange(hwnd, nObjType) return true endIf
if !gbGfjSuspended && !IsVirtualPCCursor()
	if (nObjType == wt_row || GetObjectSubtypeCode() == wt_row || GetObjectRole() == ROLE_SYSTEM_ROW) && GfjInGmail()
		return true
	endIf
	if nObjType == wt_document && (giGfjFocusVerifyTimer || giGfjDeleteFeedbackTimer) && GfjInGmail()
		return true
	endIf
endIf
if giGfjDeleteFeedbackTimer && GetAppMainWindow(hwnd) == GetAppMainWindow(GetFocus()) && GfjMuteDeleteFeedback(sNewName) return true endIf
return false
EndFunction

int function GfjSuppressDescriptionChanged(handle hwnd, int nObjType)
if GfjQuietRowChange(hwnd, nObjType) return true endIf
if !gbGfjSuspended && !IsVirtualPCCursor() &&
	(nObjType == wt_row || GetObjectSubtypeCode() == wt_row || GetObjectRole() == ROLE_SYSTEM_ROW) && GfjInGmail()
	return true
endIf
return false
EndFunction

int function ShouldProcessLiveRegion(string text, string attribs)
if GfjObserveSendStatus(text, "live-filter") return false endIf
if (!GfjSendStatusPending() && GfjInQuietManagement(GetFocus())) || GfjMuteDeleteFeedback(text) return false endIf
return ShouldProcessLiveRegion(text, attribs)
EndFunction

int function SpeakLiveRegionEvent(string text, int suggestedOutputType, int containsSpeechMarkup)
if GfjObserveSendStatus(text, "live-speech") return true endIf
if (!GfjSendStatusPending() && GfjInQuietManagement(GetFocus())) || GfjMuteDeleteFeedback(text) return true endIf
return SpeakLiveRegionEvent(text, suggestedOutputType, containsSpeechMarkup)
EndFunction

void function NameChangedEvent(handle hwnd, int objId, int childId, int nObjType, string sOldName, string sNewName)
if GfjSuppressNameChanged(hwnd, nObjType, sNewName) return endIf
NameChangedEvent(hwnd, objId, childId, nObjType, sOldName, sNewName)
EndFunction

void function DescriptionChangedEvent(handle hwnd, int objId, int childId, int nObjType, string sOldDescription, string sNewDescription, optional int bFromFocusObject)
if GfjSuppressDescriptionChanged(hwnd, nObjType) return endIf
DescriptionChangedEvent(hwnd, objId, childId, nObjType, sOldDescription, sNewDescription, bFromFocusObject)
EndFunction

void function ObjStateChangedEvent(handle hObj, optional int iObjType, int nChangedState, int nState, int nOldState)
if GfjQuietRowChange(hObj, iObjType) return endIf
ObjStateChangedEvent(hObj, iObjType, nChangedState, nState, nOldState)
EndFunction

void function ActiveItemChangedEvent(handle curHwnd, int curObjectId, int curChildId, handle prevHwnd, int prevObjectId, int prevChildId)
if GfjInQuietManagement(curHwnd) return endIf
ActiveItemChangedEvent(curHwnd, curObjectId, curChildId, prevHwnd, prevObjectId, prevChildId)
EndFunction

void function ValueChangedEvent(handle hwnd, int objId, int childId, int nObjType, string sObjName, string sObjValue, optional int bIsFocusObject)
if GfjInQuietManagement(hwnd) return endIf
ValueChangedEvent(hwnd, objId, childId, nObjType, sObjName, sObjValue, bIsFocusObject)
EndFunction

void function SelectionChangedEvent(string text, int wasTextSelected, optional int source)
if GfjInQuietManagement(GetFocus()) || GfjInDeleteFeedback() return endIf
SelectionChangedEvent(text, wasTextSelected, source)
EndFunction

void function TextSelectedEvent(string strText, int bUnSelecting, optional int bContainsSpeechMarkup)
if GfjInQuietManagement(GetFocus()) || GfjInDeleteFeedback() return endIf
TextSelectedEvent(strText, bUnSelecting, bContainsSpeechMarkup)
EndFunction

void function FocusChangedEvent(handle FocusWindow, handle PrevWindow)
if GfjInQuietManagement(FocusWindow) return endIf
FocusChangedEvent(FocusWindow, PrevWindow)
EndFunction

void function MSAAAlertEvent(handle hwnd, int nTime, string sText, int nAlertLevel, string appName)
if GetAppMainWindow(hwnd) == GetAppMainWindow(GetFocus()) && GfjObserveSendStatus(sText, "msaa") return endIf
if (!GfjSendStatusPending() && GfjInQuietManagement(hwnd)) || (GetAppMainWindow(hwnd) == GetAppMainWindow(GetFocus()) && GfjMuteDeleteFeedback(sText)) return endIf
MSAAAlertEvent(hwnd, nTime, sText, nAlertLevel, appName)
EndFunction

void function UIANotificationEvent(int notificationKind, int notificationProcessing, string displayString, string activityId, string appName)
if GfjObserveSendStatus(displayString, "uia") return endIf
if (!GfjSendStatusPending() && GfjInQuietManagement(GetFocus())) || GfjMuteDeleteFeedback(displayString) return endIf
UIANotificationEvent(notificationKind, notificationProcessing, displayString, activityId, appName)
EndFunction

object function GfjManagementGrid(object ByRef doc)
var object grid = GfjFindGridInDocument(doc, gsGfjManageGrid)
if grid return grid endIf
; The grid can be anonymous or rebuilt. Find it by the focused row or its neighbor.
var object row = doc.selectSingleNode("//MainRegion//Grid//Row[@fsID='" + gsGfjTargetRow + "']")
if !row && gsGfjManageNext
	row = doc.selectSingleNode("//MainRegion//Grid//Row[@fsID='" + gsGfjManageNext + "']")
endIf
if !row return Null() endIf
return row.selectSingleNode("ancestor::Grid[1]")
EndFunction

object function GfjManagementRows(object ByRef doc)
var object grid = GfjManagementGrid(doc)
if !grid return Null() endIf
return grid.selectNodes(gfjGridRows)
EndFunction

int function GfjTitleMatchesFolder(string title, string folder)
var int length = StringLength(folder)
if StringLeft(title, length) != folder return false endIf
if StringLength(title) == length return true endIf
var string nextChar = SubString(title, length + 1, 1)
return nextChar == " " || nextChar == "(" || nextChar == "-"
EndFunction

string function GfjSurvivingRow(object ByRef rows, int position, string removal)
var int index, object candidate, string previous
ForEach candidate in rows
	index = index + 1
	var string id = GetGMailNodeAttribute(candidate, "fsID")
	if id && !GfjHasListKey(removal, id)
		if index >= position return id endIf
		previous = id
	endIf
EndForEach
return previous
EndFunction

int function GfjConversationAction(int action, string fallback)
var int focusedMsgID = GetFocusedGMailThreadMessageID()
var object doc = Null()
if !focusedMsgID
	doc = GetFSXMLDomDocUnrestricted()
	if !doc || !GfjThreadList(doc)
		if fallback == "Delete"
			PerformScript JAWSDelete()
		elif !gbGfjSuspended && GfjInGmail() && !GfjInEditor() && !IsFocusOnMenu()
			Say("Focus a message first.", ot_screen_message)
		else
			TypeKey(fallback)
		endIf
		return false
	endIf
endIf
if action == gfjActionRead
	Say("Conversation is already open.", ot_screen_message)
	return true
endIf
var string title = StringLower(GetWindowName(GetAppMainWindow(GetFocus())))
if action == gfjActionDelete
	if GfjTitleMatchesFolder(title, "spam") || GfjTitleMatchesFolder(title, "trash") || GfjTitleMatchesFolder(title, "bin")
		Say("Open the message list in Spam or Trash to confirm permanent deletion.", ot_screen_message)
		return true
	endIf
	if !GfjTitleMatchesFolder(title, "inbox")
		if !doc doc = GetFSXMLDomDocUnrestricted() endIf
		if doc && doc.selectSingleNode(gfjPermanentControl + gfjToolbarOnly)
			Say("Open the message list in Spam or Trash to confirm permanent deletion.", ot_screen_message)
			return true
		endIf
	endIf
endIf
giGfjListAction = action
gbGfjPermanent = false
gbGfjDiscardDraft = false
gbGfjPermanentApproved = false
GfjArmDeleteFeedback()
var int dispatched
if action == gfjActionMove
	if !doc doc = GetFSXMLDomDocUnrestricted() endIf
	if doc
		var object controls = GfjToolbarActions(doc)
		if controls.length == 1
			var string id = GetGMailNodeAttribute(controls.item(0), "fsID")
			if id && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(id))
				dispatched = true
			endIf
		endIf
	endIf
endIf
if !dispatched
	if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
		DevirtualizeConversationMessage()
	endIf
	if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
	if action != gfjActionMove GfjArmQuietBack() endIf
	if action == gfjActionDelete
		TypeString("#")
		dispatched = true
	elif action == gfjActionArchive
		TypeString("e")
		dispatched = true
	elif action == gfjActionUnread
		TypeKey("Shift+U")
		dispatched = true
	elif action == gfjActionMove
		TypeKey("v")
		dispatched = true
	endIf
endIf
if !dispatched return false endIf
if action == gfjActionMove return true endIf
var string result = "Message deleted."
if action == gfjActionArchive result = "Message archived."
elif action == gfjActionUnread result = "Marked as unread." endIf
if action == gfjActionDelete || action == gfjActionArchive
	giGfjOriginRowID = 0
	gsGfjOriginKey = cscNull
	gsGfjOriginSubject = cscNull
	gsGfjOriginRow = cscNull
endIf
GfjGoBackToList(Null(), result)
gbGfjBackRequested = true
giGfjBackAttempts = 0
return true
EndFunction

int function GfjInvokeUiaCheckbox(object ByRef cb)
if !cb return false endIf
var object tog = cb.GetTogglePattern()
if tog
	tog.Toggle()
	return true
endIf
var object inv = cb.GetInvokePattern()
if inv
	inv.Invoke()
	return true
endIf
return false
EndFunction

int function GfjIsUiaRowChecked(object ByRef cb, object ByRef row)
if cb
	var object tog = cb.GetTogglePattern()
	if tog return tog.ToggleState == ToggleState_On endIf
endIf
if GfjCachedRowIsSelected() return true endIf
var object liveFocus = FSUIAGetFocusedElement()
if liveFocus
	if cb && FSUIACompareElements(liveFocus, cb)
		var object liveCbTog = liveFocus.GetTogglePattern()
		if liveCbTog return liveCbTog.ToggleState == ToggleState_On endIf
	endIf
	if row && FSUIACompareElements(liveFocus, row)
		var string name = StringLower(StringTrimLeadingBlanks(liveFocus.name))
		if StringStartsWith(name, "selected") || StringContains(name, ", selected,")
			return true
		endIf
	endIf
endIf
return false
EndFunction

int function GfjStartFastUiaDelete(int action)
var int curSub = GetObjectSubtypeCode()
if IsVirtualPCCursor() || !GfjInGmail()
	return false
endIf
if (action == gfjActionDelete || action == gfjActionArchive) &&
	(giGfjInstantTimer || (giGfjFocusVerifyTimer && curSub != wt_row) ||
	(curSub == wt_row && giGfjInstantOldRowID && GetObjectIA2UniqueID(0) == giGfjInstantOldRowID))
	; Previous delete/archive is still in flight, focus dropped off the row during verify,
	; or focus is still on the just-deleted row: ignore premature rapid keypress so we never
	; delete the wrong message, while allowing normal deletes as soon as the new row is focused.
	return true
endIf
var int rapidDocDelete = false
if curSub != wt_row
	return false
endIf
if !gbGfjGmailCursorSynced && !rapidDocDelete && GfjHasDialogAncestorFast()
	return false
endIf
var string title = StringLower(GetWindowName(GetAppMainWindow(GetFocus())))
if GfjTitleMatchesFolder(title, "drafts") return false endIf
if (action == gfjActionDelete || action == gfjActionArchive) &&
	(GfjTitleMatchesFolder(title, "spam") || GfjTitleMatchesFolder(title, "trash") ||
		GfjTitleMatchesFolder(title, "bin") || GfjTitleMatchesFolder(title, "search"))
	return false
endIf
; Avoid cross-process UIA calls completely when Gmail's btb cursor is already known-synced (e.g. after Up/Down or a prior delete).
var int hasBtb = gbGfjGmailCursorSynced || rapidDocDelete
var int rowSelected = false
if curSub == wt_row rowSelected = GfjCachedRowIsSelected() endIf
var string cls
var object uiaRow
if !hasBtb && !rowSelected && !gbGfjListHasSelection
	cls = " " + GetObjectIA2Attribute("class") + " "
	if StringIsBlank(cls)
		uiaRow = FSUIAGetFocusedElement()
		if !uiaRow || uiaRow.ariaRole != "row" return false endIf
		cls = " " + uiaRow.className + " "
	endIf
	hasBtb = StringContains(cls, " btb ")
	if StringContains(cls, " x7 ") rowSelected = true endIf
endIf
if action == gfjActionDelete || action == gfjActionArchive
	if rowSelected || gbGfjListHasSelection
		; Already selected (1 or more rows): stream native # or e directly (~130ms, zero UIA/XML walk).
		var string multiMsg = "Message deleted."
		if action == gfjActionArchive multiMsg = "Message archived." endIf
		if giGfjRangeStart && giGfjRangeEnd
			var int rangeCount = giGfjRangeEnd - giGfjRangeStart
			if rangeCount < 0 rangeCount = 0 - rangeCount endIf
			rangeCount = rangeCount + 1
			if rangeCount > 1
				if action == gfjActionArchive
					multiMsg = IntToString(rangeCount) + " messages archived."
				else
					multiMsg = IntToString(rangeCount) + " messages deleted."
				endIf
			endIf
		elif giGfjManualSelectedCount > 1
			if action == gfjActionArchive
				multiMsg = IntToString(giGfjManualSelectedCount) + " messages archived."
			else
				multiMsg = IntToString(giGfjManualSelectedCount) + " messages deleted."
			endIf
		elif gbGfjListHasSelection && !rowSelected
			if action == gfjActionArchive multiMsg = "Messages archived."
			else multiMsg = "Messages deleted." endIf
		endIf
		gbGfjListHasSelection = false
		giGfjManualSelectedCount = 0
		gbGfjGmailCursorSynced = false
		gbGfjManageTemporarySelection = false
		GfjResetRange()
		GfjClearQuietList()
		GfjClearFocusVerify()
		GfjRestoreManageSpeech()
		GfjClearInstantDelete()
		var object multiAnchor = uiaRow
		if !multiAnchor && curSub == wt_row multiAnchor = FSUIAGetFocusedElement() endIf
		if !multiAnchor && rapidDocDelete multiAnchor = goGfjInstantLastUia endIf
		if multiAnchor && multiAnchor.ariaRole == "row"
			goGfjInstantNextUia = GfjFindSurvivingUiaSibling(multiAnchor, true)
			if goGfjInstantNextUia gsGfjInstantNextUiaName = goGfjInstantNextUia.name endIf
		endIf
		if curSub == wt_row
			giGfjInstantOldRowID = GetObjectIA2UniqueID(0)
		else
			giGfjInstantOldRowID = giGfjInstantNextRowID
		endIf
		goGfjInstantLastUia = Null()
		giGfjInstantNextRowID = 0
		gbGfjVerifySetFocusTried = 0
		ghGfjInstantBrowser = GetAppMainWindow(GetFocus())
		gsGfjInstantResult = multiMsg
		GfjFrExpect("DeleteOrArchive", "instant-row-removed")
		giGfjInstantTimer = ScheduleFunction("GfjInstantDeleteFallback", 3)
		GfjArmDeleteFeedback(true)
		if action == gfjActionDelete
			TypeString("#")
		else
			TypeString("e")
		endIf
		return true
	elif hasBtb
		; Single unchecked btb row: pre-capture surviving UIA sibling (~10ms) and stream TypeString("x#")/"xe".
		gbGfjListHasSelection = false
		giGfjManualSelectedCount = 0
		gbGfjGmailCursorSynced = false
		gbGfjManageTemporarySelection = true
		GfjResetRange()
		GfjClearQuietList()
		GfjClearFocusVerify()
		GfjRestoreManageSpeech()
		GfjClearInstantDelete()
		var object singleAnchor = uiaRow
		if !singleAnchor && curSub == wt_row singleAnchor = FSUIAGetFocusedElement() endIf
		if !singleAnchor && rapidDocDelete singleAnchor = goGfjInstantLastUia endIf
		if singleAnchor && singleAnchor.ariaRole == "row"
			goGfjInstantNextUia = GfjFindSurvivingUiaSibling(singleAnchor, false)
			if goGfjInstantNextUia gsGfjInstantNextUiaName = goGfjInstantNextUia.name endIf
		endIf
		if curSub == wt_row
			giGfjInstantOldRowID = GetObjectIA2UniqueID(0)
		else
			giGfjInstantOldRowID = giGfjInstantNextRowID
		endIf
		goGfjInstantLastUia = Null()
		giGfjInstantNextRowID = 0
		gbGfjVerifySetFocusTried = 0
		ghGfjInstantBrowser = GetAppMainWindow(GetFocus())
		if action == gfjActionDelete
			gsGfjInstantResult = "Message deleted."
		else
			gsGfjInstantResult = "Message archived."
		endIf
		GfjFrExpect("DeleteOrArchive", "instant-row-removed")
		giGfjInstantTimer = ScheduleFunction("GfjInstantDeleteFallback", 3)
		GfjArmDeleteFeedback(true)
		if action == gfjActionDelete
			TypeString("x#")
		else
			TypeString("xe")
		endIf
		return true
	endIf
elif action == gfjActionMove && (rowSelected || gbGfjListHasSelection)
	GfjRememberRow()
	ghGfjMoveDocument = GetFocus()
	gbGfjMoveTempSelected = false
	gbGfjListHasSelection = true
	TypeKey("v")
	return true
endIf
if gbGfjListHasSelection || rowSelected return false endIf
if !uiaRow
	uiaRow = FSUIAGetFocusedElement()
	if !uiaRow || uiaRow.ariaRole != "row" return false endIf
	if StringIsBlank(cls) cls = " " + uiaRow.className + " " endIf
endIf
if action == gfjActionRead || action == gfjActionUnread
	if action == gfjActionRead && StringContains(cls, " yO ")
		Say("Already marked as read.", ot_screen_message)
		return true
	elif action == gfjActionUnread && StringContains(cls, " zE ")
		Say("Already marked as unread.", ot_screen_message)
		return true
	endIf
endIf
var object cbCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_CheckBoxControlTypeId)
if !cbCond return false endIf
var object cb = uiaRow.FindFirst(TreeScope_Descendants, cbCond)
if !cb || StringContainsCaseInsensitive(cb.name, "star") return false endIf
var object toggle = cb.GetTogglePattern()
if toggle && toggle.ToggleState != ToggleState_Off return false endIf
var object nextRow
goGfjFastRow = uiaRow
goGfjFastCb = cb
goGfjFastNext = nextRow
gsGfjFastNextName = cscNull
giGfjFastRowID = GetObjectIA2UniqueID(0)
giGfjFastAction = action
giGfjListAction = action
gbGfjFastDispatched = false
giGfjFastTogglePolls = 0
giGfjFastPhase = 0
giGfjFastPhasePolls = 0
gbGfjManageTemporarySelection = true
GfjResetRange()
GfjStartJob(gfjFastDelete)
giGfjAttempts = 24
GfjArmQuietList()
GfjArmDeleteFeedback()
GfjMuteManageSpeech()
if !GfjInvokeUiaCheckbox(cb)
	GfjCancelJob()
	goGfjFastRow = Null()
	goGfjFastCb = Null()
	goGfjFastNext = Null()
	return false
endIf
if GfjIsUiaRowChecked(cb, uiaRow)
	if action == gfjActionMove
		GfjRememberRow()
		ghGfjMoveDocument = GetFocus()
		gbGfjMoveTempSelected = true
		gbGfjListHasSelection = true
		goGfjFastRow = Null()
		goGfjFastCb = Null()
		goGfjFastNext = Null()
		GfjCancelJob()
		TypeKey("v")
		return true
	elif action == gfjActionDelete || action == gfjActionArchive
		var handle fastBrowserNow = ghGfjBrowser
		goGfjFastRow = Null()
		goGfjFastCb = Null()
		goGfjFastNext = Null()
		GfjCancelJob()
		GfjClearQuietList()
		GfjClearFocusVerify()
		gbGfjListHasSelection = false
		gbGfjManageTemporarySelection = true
		giGfjInstantOldRowID = giGfjFastRowID
		ghGfjInstantBrowser = fastBrowserNow
		if action == gfjActionDelete
			gsGfjInstantResult = "Message deleted."
		else
			gsGfjInstantResult = "Message archived."
		endIf
		GfjFrExpect("DeleteOrArchive", "instant-row-removed")
		giGfjInstantTimer = ScheduleFunction("GfjInstantDeleteFallback", 3)
		GfjArmDeleteFeedback(true)
		if action == gfjActionDelete
			TypeString("#")
		else
			TypeString("e")
		endIf
		return true
	elif action == gfjActionRead
		TypeKey("Shift+I")
		giGfjFastPhase = 1
	elif action == gfjActionUnread
		TypeKey("Shift+U")
		giGfjFastPhase = 1
	endIf
	gbGfjFastDispatched = true
endIf
return true
EndFunction

int function GfjRunFastDelete()
if GetFocus() != ghGfjDocument return false endIf
if !gbGfjFastDispatched
	if GfjIsUiaRowChecked(goGfjFastCb, goGfjFastRow)
		if giGfjFastAction == gfjActionMove
			GfjRememberRow()
			ghGfjMoveDocument = GetFocus()
			gbGfjMoveTempSelected = true
			gbGfjListHasSelection = true
			goGfjFastRow = Null()
			goGfjFastCb = Null()
			goGfjFastNext = Null()
			GfjCancelJob()
			TypeKey("v")
			return true
		elif giGfjFastAction == gfjActionDelete || giGfjFastAction == gfjActionArchive
			; Non-btb row checkbox is now checked: stream #/e and hand off immediately to focus-event speech.
			var int fastAct = giGfjFastAction
			var int oldRowID = giGfjFastRowID
			var handle fastBrowser = ghGfjBrowser
			goGfjFastRow = Null()
			goGfjFastCb = Null()
			goGfjFastNext = Null()
			GfjCancelJob()
			GfjClearQuietList()
			GfjClearFocusVerify()
			gbGfjListHasSelection = false
			gbGfjManageTemporarySelection = true
			giGfjInstantOldRowID = oldRowID
			ghGfjInstantBrowser = fastBrowser
			if fastAct == gfjActionDelete
				gsGfjInstantResult = "Message deleted."
			else
				gsGfjInstantResult = "Message archived."
			endIf
			GfjFrExpect("DeleteOrArchive", "instant-row-removed")
			giGfjInstantTimer = ScheduleFunction("GfjInstantDeleteFallback", 3)
			GfjArmDeleteFeedback(true)
			if fastAct == gfjActionDelete
				TypeString("#")
			else
				TypeString("e")
			endIf
			return true
		elif giGfjFastAction == gfjActionRead
			TypeKey("Shift+I")
			giGfjFastPhase = 1
			giGfjFastPhasePolls = 0
		elif giGfjFastAction == gfjActionUnread
			TypeKey("Shift+U")
			giGfjFastPhase = 1
			giGfjFastPhasePolls = 0
		endIf
		gbGfjFastDispatched = true
		return false
	endIf
	giGfjFastTogglePolls = giGfjFastTogglePolls + 1
	if giGfjFastTogglePolls >= 1
		; Fall back immediately to the XML path if Gmail ignored the UIA checkbox invoke.
		var int fallbackAction = giGfjFastAction
		var string fallbackKey = "Delete"
		if fallbackAction == gfjActionArchive fallbackKey = "Control+Shift+A"
		elif fallbackAction == gfjActionRead fallbackKey = "Control+Q"
		elif fallbackAction == gfjActionUnread fallbackKey = "Control+U"
		elif fallbackAction == gfjActionMove fallbackKey = "Control+Shift+V" endIf
		goGfjFastRow = Null()
		goGfjFastCb = Null()
		goGfjFastNext = Null()
		GfjCancelJob()
		GfjManagedListActionXml(fallbackAction, fallbackKey)
		return true
	endIf
	return false
endIf
if giGfjFastAction == gfjActionRead || giGfjFastAction == gfjActionUnread
	var object liveRow = FSUIAGetFocusedElement()
	if giGfjFastPhase == 1
		giGfjFastPhasePolls = giGfjFastPhasePolls + 1
		var int flipped = false
		if liveRow && liveRow.ariaRole == "row"
			var string liveCls = " " + liveRow.className + " "
			if giGfjFastAction == gfjActionRead && StringContains(liveCls, " yO ")
				flipped = true
			elif giGfjFastAction == gfjActionUnread && StringContains(liveCls, " zE ")
				flipped = true
			endIf
		endIf
		if !flipped && giGfjFastPhasePolls < 10
			return false
		endIf
		var object liveCb = goGfjFastCb
		if liveRow && liveRow.ariaRole == "row"
			var object cbCond = FSUIACreateIntPropertyCondition(UIA_ControlTypePropertyId, UIA_CheckBoxControlTypeId)
			if cbCond
				var object foundCb = liveRow.FindFirst(TreeScope_Descendants, cbCond)
				if foundCb && !StringContainsCaseInsensitive(foundCb.name, "star")
					liveCb = foundCb
				endIf
			endIf
		endIf
		if liveCb && GfjIsUiaRowChecked(liveCb, liveRow)
			GfjInvokeUiaCheckbox(liveCb)
		endIf
		giGfjFastPhase = 2
		giGfjFastPhasePolls = 0
		return false
	endIf
	giGfjFastPhasePolls = giGfjFastPhasePolls + 1
	if GfjIsUiaRowChecked(goGfjFastCb, liveRow) && giGfjFastPhasePolls < 5
		return false
	endIf
	var string statusMsg = "Marked as read."
	if giGfjFastAction == gfjActionUnread statusMsg = "Marked as unread." endIf
	gbGfjListHasSelection = false
	GfjArmQuietList()
	GfjArmDeleteFeedback()
	GfjRestoreManageSpeech()
	StopSpeech()
	Say(statusMsg, ot_screen_message)
	goGfjFastRow = Null()
	goGfjFastCb = Null()
	goGfjFastNext = Null()
	GfjCancelJob()
	return true
endIf
; Use live UIA tree/focus queries (element.ariaRole and .name are cached in FSUIA).
var object liveFocus = FSUIAGetFocusedElement()
var object liveParent = FSUIAGetParentOfElement(goGfjFastRow)
var int movedToOtherRow = (liveFocus && liveFocus.ariaRole == "row" && !FSUIACompareElements(liveFocus, goGfjFastRow))
if liveParent && !movedToOtherRow
	return false
endIf
var string result = "Message deleted."
if giGfjFastAction == gfjActionArchive result = "Message archived." endIf
var string header = cscNull
if goGfjFastNext && FSUIAGetParentOfElement(goGfjFastNext)
	GfjArmQuietList()
	if !liveFocus || !FSUIACompareElements(liveFocus, goGfjFastNext)
		goGfjFastNext.SetFocus()
	endIf
	header = gsGfjFastNextName
elif liveFocus && liveFocus.ariaRole == "row"
	header = liveFocus.name
endIf
if StringLower(StringLeft(header, 10)) == "selected, "
	header = StringRight(header, StringLength(header) - 10)
endIf
gbGfjListHasSelection = false
gbGfjGmailCursorSynced = false
GfjRestoreManageSpeech()
StopSpeech()
if header
	Say(result + " " + header, ot_screen_message)
else
	Say(result + " No messages left in this list.", ot_screen_message)
endIf
if giGfjFastAction == gfjActionDelete || giGfjFastAction == gfjActionArchive GfjArmDeleteFeedback() endIf
goGfjFastRow = Null()
goGfjFastCb = Null()
goGfjFastNext = Null()
GfjCancelJob()
return true
EndFunction

void function GfjFastDeleteTimedOut()
if goGfjFastCb && GfjIsUiaRowChecked(goGfjFastCb, goGfjFastRow) &&
	(!gbGfjFastDispatched || giGfjFastAction == gfjActionRead || giGfjFastAction == gfjActionUnread)
	GfjInvokeUiaCheckbox(goGfjFastCb)
endIf
GfjRestoreManageSpeech()
goGfjFastRow = Null()
goGfjFastCb = Null()
goGfjFastNext = Null()
if giGfjFastAction == gfjActionRead || giGfjFastAction == gfjActionUnread
	Say("Check the message status. Gmail did not confirm the change.", ot_error)
elif giGfjFastAction == gfjActionMove
	Say("Gmail did not open the Move to menu.", ot_error)
else
	Say("Gmail did not confirm that the conversation left this list.", ot_error)
endIf
EndFunction

int function GfjManagedListAction(int action, string fallback)
if giGfjJob == gfjManage || giGfjJob == gfjFastDelete return true endIf
if giGfjJob == gfjListFocus
	Say("Selection is still changing. Try again when the row is announced.", ot_screen_message)
	return true
endIf
if GfjStartFastUiaDelete(action) return true endIf
return GfjManagedListActionXml(action, fallback)
EndFunction

int function GfjManagedListActionXml(int action, string fallback)
if !GfjCanNavigate()
	if fallback == "Delete"
		PerformScript JAWSDelete()
	elif fallback == "Control+D" && !gbGfjSuspended && GfjInGmail() && (GfjInEditor() || GfjInInlineDraft() || GfjHasDialogAncestorFast())
		Say("Use Escape to close or discard this draft.", ot_screen_message)
	elif fallback == "Control+Shift+A" && !gbGfjSuspended && GfjInGmail() && (GfjInEditor() || GfjInInlineDraft() || GfjHasDialogAncestorFast())
		Say("Close compose or dialog before archiving.", ot_screen_message)
	else
		TypeKey(fallback)
	endIf
	return false
endIf
var object doc
var object grid
if !GfjInConversationReader()
	grid = GetGMailFocusedMessageGrid(doc)
endIf
if !grid
	return GfjConversationAction(action, fallback)
endIf
var string title = StringLower(GetWindowName(GetAppMainWindow(GetFocus())))
var object row = GetGMailFocusedGridRow(doc)
if !row return false endIf
var string current = GetGMailNodeAttribute(row, "fsID")
if !current return false endIf
; Fast single-row path when nothing is selected: avoids walking all 50-100 rows.
var string selected
var int fastSingle = (!gbGfjListHasSelection && !GfjCachedRowIsSelected() &&
	!grid.selectSingleNode(gfjGridRows + "[" + gfjChecked + "]"))
var object rows
var int position = 1
if !fastSingle
	rows = grid.selectNodes(gfjGridRows)
	position = GfjRowPosition(rows, row)
	if !position return false endIf
	selected = GfjSelectedRowsInGrid(grid)
	if selected == "?" || doc.selectSingleNode(gfjBulkSelection)
		Say("JAWS could not verify which Gmail conversations are selected.", ot_error)
		return false
	endIf
endIf
gbGfjPermanent = false
gbGfjDiscardDraft = false
gbGfjPermanentApproved = false
if action == gfjActionDelete
	if GfjTitleMatchesFolder(title, "drafts")
		gbGfjPermanent = true
		gbGfjDiscardDraft = true
	elif GfjTitleMatchesFolder(title, "spam") || GfjTitleMatchesFolder(title, "trash") || GfjTitleMatchesFolder(title, "bin") ||
		(selected && doc.selectSingleNode(gfjPermanentControl + gfjToolbarOnly))
		gbGfjPermanent = true
	endIf
endIf
giGfjListAction = action
gbGfjManageCommitted = false
gbGfjManageTemporarySelection = StringIsBlank(selected)
gbGfjManageSelectionStarted = false
giGfjManageIndex = position
giGfjManageEmptyPolls = 0
gsGfjManageView = title
gsGfjManageGrid = GfjGridKey(grid)
gsGfjTargetRow = current
gsGfjTargetSelection = selected
if !selected gsGfjTargetSelection = current endIf
gsGfjManageNext = cscNull
gsGfjManageNextSummary = cscNull
if fastSingle
	var object nextRow = row.selectSingleNode("following-sibling::Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none')][1]")
	if !nextRow nextRow = row.selectSingleNode("preceding-sibling::Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none')][1]") endIf
	if nextRow
		gsGfjManageNext = GetGMailNodeAttribute(nextRow, "fsID")
		gsGfjManageNextSummary = GfjListSummary(nextRow)
	endIf
elif !selected && rows.length > 1
	var int neighborIndex = position
	if position == rows.length neighborIndex = position - 2 endIf
	var object neighborRow = rows.item(neighborIndex)
	gsGfjManageNext = GetGMailNodeAttribute(neighborRow, "fsID")
	gsGfjManageNextSummary = GfjListSummary(neighborRow)
else
	gsGfjManageNext = GfjSurvivingRow(rows, position, gsGfjTargetSelection)
endIf
var handle originalDocument = GetFocus()
var handle originalBrowser = GetAppMainWindow(originalDocument)
if gbGfjPermanent
	if (!gbGfjDiscardDraft && GfjIsPermanentDeleteConfirmSkipped()) ||
		(gbGfjDiscardDraft && GfjIsDiscardConfirmSkipped())
		gbGfjPermanentApproved = true
	else
		var int total = StringSegmentCount(gsGfjTargetSelection, LIST_ITEM_SEPARATOR)
		var string prompt = "Permanently delete " + IntToString(total) + " selected conversations?"
		var string cancelLabel = "Cancel"
		var string confirmLabel = "Delete forever"
		var string checkboxLabel = "Don't ask before permanently deleting from Spam or Trash"
		if gbGfjDiscardDraft
			prompt = "Permanently discard " + IntToString(total) + " selected drafts?"
			cancelLabel = "Keep drafts"
			confirmLabel = "Permanently discard drafts"
			checkboxLabel = "Don't ask before discarding drafts"
		endIf
		if total == 1
			var object onlyRow = row
			if !onlyRow || GetGMailNodeAttribute(onlyRow, "fsID") != gsGfjTargetSelection
				if !rows rows = grid.selectNodes(gfjGridRows) endIf
				onlyRow = GfjFindListRow(rows, gsGfjTargetSelection)
			endIf
			if !onlyRow return false endIf
			if gbGfjDiscardDraft
				prompt = "Discard this Gmail draft? " + GfjListSummary(onlyRow)
				cancelLabel = "Keep draft"
				confirmLabel = "Permanently discard draft"
			else
				prompt = "Permanently delete this conversation? " + GfjListSummary(onlyRow)
			endIf
		endIf
		var int rememberChoice = 0
		if !GfjShowConfirmWithCheckbox(prompt, cancelLabel, confirmLabel, checkboxLabel, rememberChoice)
			return true
		endIf
		if rememberChoice
			if gbGfjDiscardDraft
				GfjSetDiscardConfirmSkipped(1)
				Say("Discard draft confirmation turned off. Re-enable anytime in Help Center (Alt+Shift+F1).", ot_screen_message)
			else
				GfjSetPermanentDeleteConfirmSkipped(1)
				Say("Permanent delete confirmation turned off. Re-enable anytime in Help Center (Alt+Shift+F1).", ot_screen_message)
			endIf
		endIf
		gbGfjPermanentApproved = true
	endIf
endIf
GfjResetRange()
GfjStartJob(gfjManage)
ghGfjDocument = originalDocument
ghGfjBrowser = originalBrowser
GfjArmDeleteFeedback()
if gbGfjPermanent
	gbGfjWaitForBrowser = true
	giGfjAttempts = 15
	return true
endIf
if !selected
	if action != gfjActionMove GfjMuteManageSpeech() endIf
	gbGfjManageSelectionStarted = GfjToggleRow(row)
else
	if action != gfjActionMove GfjMuteManageSpeech() endIf
	gbGfjManageCommitted = GfjDispatchManagement(doc, rows)
	if gbGfjManageCommitted && giGfjListAction == gfjActionMove
		GfjCancelJob()
	endIf
endIf
return true
EndFunction

int function GfjQuietManagementFocus()
return GfjInQuietManagement(GetFocus())
EndFunction

object function GfjToolbarActions(object ByRef doc)
if gbGfjDiscardDraft return doc.selectNodes(gfjDiscardDraftsToolbar + gfjToolbarOnly) endIf
if gbGfjPermanent return doc.selectNodes(gfjPermanentControl + gfjToolbarOnly) endIf
if giGfjListAction == gfjActionArchive return doc.selectNodes(gfjArchiveControl + gfjToolbarOnly) endIf
if giGfjListAction == gfjActionRead return doc.selectNodes(gfjReadControl + gfjToolbarOnly) endIf
if giGfjListAction == gfjActionUnread return doc.selectNodes(gfjUnreadControl + gfjToolbarOnly) endIf
if giGfjListAction == gfjActionMove return doc.selectNodes(gfjMoveControl + gfjToolbarOnly) endIf
return doc.selectNodes(gfjDeleteControl + gfjToolbarOnly)
EndFunction

int function GfjDispatchManagement(object ByRef doc, object ByRef rows)
var object controls = GfjToolbarActions(doc)
if gbGfjPermanent && !gbGfjPermanentApproved return false endIf
if controls.length == 1
	var string id = GetGMailNodeAttribute(controls.item(0), "fsID")
	if id
		var int decID = hexToDec(id)
		if gbGfjDiscardDraft || gbGfjPermanent
			PerformActionOnElementWithID(Action_makeVisible, decID)
			if PerformActionOnElementWithID(Action_leftMouseClick, decID) return true endIf
		endIf
		if PerformActionOnElementWithID(Action_doDefaultAction, decID) return true endIf
	endIf
endIf
if gbGfjPermanent || doc.selectSingleNode(gfjPermanentControl + gfjToolbarOnly) return false endIf
if giGfjListAction == gfjActionDelete
	; The caller has already verified the selection in this Gmail document.
	if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
	TypeKey("Shift+3")
	return true
endIf
; Gmail's selection shortcuts apply to the verified selection in the active grid.
var object activeDoc, object grid = GetGMailFocusedMessageGrid(activeDoc)
if !grid
	var object focusedRow = GfjFindListRow(rows, gsGfjTargetRow)
	SetFocusToGMailXMLDomElement(focusedRow)
	return false
endIf
var object activeRows = grid.selectNodes(gfjGridRows)
if !GfjFindListRow(activeRows, gsGfjTargetRow) ||
	GfjSelectedRowsInGrid(grid) != gsGfjTargetSelection
	return false
endIf
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
if giGfjListAction == gfjActionArchive
	TypeKey("e")
elif giGfjListAction == gfjActionRead
	TypeKey("Shift+I")
elif giGfjListAction == gfjActionUnread
	TypeKey("Shift+U")
elif giGfjListAction == gfjActionMove
	TypeKey("v")
endIf
return true
EndFunction

int function GfjRunManagement(object ByRef doc)
if GetFocus() != ghGfjDocument return false endIf
var int count = StringSegmentCount(gsGfjTargetSelection, LIST_ITEM_SEPARATOR)
if !gbGfjManageCommitted && gbGfjManageTemporarySelection && gbGfjManageSelectionStarted &&
	!gbGfjPermanent && (giGfjListAction == gfjActionDelete || giGfjListAction == gfjActionArchive)
	if StringLower(GetWindowName(ghGfjBrowser)) != gsGfjManageView return false endIf
	if !doc.selectSingleNode("//MainRegion//Grid//Row[@fsID='" + gsGfjTargetRow + "'][" + gfjChecked + "]")
		return false
	endIf
	if giGfjListAction == gfjActionDelete && GfjTitleMatchesFolder(gsGfjManageView, "search") &&
		doc.selectSingleNode(gfjPermanentControl + gfjToolbarOnly)
		GfjRestoreManagementFocus()
		GfjCancelJob()
		Say("Gmail offers permanent deletion here. Open Trash or Spam before deleting.", ot_error)
		return true
	endIf
	if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
	if giGfjListAction == gfjActionDelete
		TypeKey("Shift+3")
	else
		TypeKey("e")
	endIf
	gbGfjManageCommitted = true
	return false
endIf
if gbGfjManageCommitted && giGfjListAction != gfjActionRead && giGfjListAction != gfjActionUnread && count == 1
	; Avoid walking all rows while waiting for Gmail to remove the single deleted/archived row.
	if doc.selectSingleNode("//MainRegion//Grid//Row[@fsID='" + gsGfjTargetSelection + "' and not(@display='none')]")
		return false
	endIf
	if gsGfjManageNext && gsGfjManageNextSummary &&
		doc.selectSingleNode("//MainRegion//Grid//Row[@fsID='" + gsGfjManageNext + "' and not(@display='none')]")
		var string fastResult = "Message deleted."
		if gbGfjDiscardDraft fastResult = "Draft discarded."
		elif giGfjListAction == gfjActionArchive fastResult = "Message archived." endIf
		GfjArmQuietList()
		if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
		if PerformActionOnElementWithID(Action_setFocus, hexToDec(gsGfjManageNext))
			gbGfjGmailCursorSynced = false
			gbGfjListHasSelection = false
			GfjRestoreManageSpeech()
			StopSpeech()
			Say(fastResult + " " + gsGfjManageNextSummary, ot_screen_message)
			if giGfjListAction == gfjActionDelete GfjArmDeleteFeedback() endIf
			GfjCancelJob()
			return true
		endIf
	endIf
endIf
var object grid = GfjManagementGrid(doc)
var object rows
if grid rows = grid.selectNodes(gfjGridRows) endIf
if !gbGfjManageCommitted
	if !grid || !rows || GetFocus() != ghGfjDocument || !GfjCanNavigate() ||
		StringLower(GetWindowName(ghGfjBrowser)) != gsGfjManageView ||
		doc.selectSingleNode(gfjBulkSelection)
		return false
	endIf
	if giGfjListAction == gfjActionDelete && !gbGfjPermanent && doc.selectSingleNode(gfjPermanentControl + gfjToolbarOnly)
		GfjRestoreManagementFocus()
		GfjCancelJob()
		Say("Gmail offers permanent deletion here. Open Trash or Spam before deleting.", ot_error)
		return true
	endIf
	var string checkedIDs = GfjSelectedRowsInGrid(grid)
	if gbGfjManageTemporarySelection && !gbGfjManageSelectionStarted
		if checkedIDs return false endIf
		var object focusedRow = GfjFindListRow(rows, gsGfjTargetRow)
		if focusedRow
			if giGfjListAction != gfjActionMove GfjMuteManageSpeech() endIf
			gbGfjManageSelectionStarted = GfjToggleRow(focusedRow)
		endIf
		return false
	endIf
	if checkedIDs != gsGfjTargetSelection return false endIf
	gbGfjManageCommitted = GfjDispatchManagement(doc, rows)
	if !giGfjJob return true endIf
	if gbGfjManageCommitted && giGfjListAction == gfjActionMove
		GfjCancelJob()
		return true
	endIf
	return false
endIf
if giGfjListAction == gfjActionRead || giGfjListAction == gfjActionUnread
	if !grid || !rows return false endIf
	var object marked = GfjFindListRow(rows, gsGfjTargetRow)
	if !marked return false endIf
	var string state = " " + GetGMailNodeAttribute(marked, "class") + " "
	if giGfjListAction == gfjActionRead && StringContains(state, " zE ") return false endIf
	if giGfjListAction == gfjActionUnread && StringContains(state, " yO ") return false endIf
	if gbGfjManageTemporarySelection && GfjSelectedRowsInGrid(grid) == gsGfjTargetSelection
		if gbGfjManageSelectionStarted && GfjToggleRow(marked) gbGfjManageSelectionStarted = false endIf
		return false
	endIf
	var string markResult = "Marked as read."
	if giGfjListAction == gfjActionUnread markResult = "Marked as unread." endIf
	if !GfjFocusListRow(marked, markResult) return false endIf
	GfjCancelJob()
	return true
endIf
var string result = "Message deleted."
if gbGfjDiscardDraft result = "Draft discarded."
elif giGfjListAction == gfjActionArchive result = "Message archived." endIf
if count > 1
	if gbGfjDiscardDraft result = IntToString(count) + " drafts discarded."
	elif giGfjListAction == gfjActionArchive result = IntToString(count) + " messages archived."
	else result = IntToString(count) + " messages deleted." endIf
endIf
var int index, object row
if rows && count > 1
	ForEach row in rows
		if GfjHasListKey(gsGfjTargetSelection, GetGMailNodeAttribute(row, "fsID")) return false endIf
	EndForEach
endIf
; Gmail can briefly show a document with no rows while it is redrawing the view.
if !rows || !rows.length
	giGfjManageEmptyPolls = giGfjManageEmptyPolls + 1
	if !doc.selectSingleNode(gfjEmptyList) && giGfjManageEmptyPolls < 6
		return false
	endIf
	gbGfjListHasSelection = false
	if giGfjListAction == gfjActionDelete GfjArmDeleteFeedback() endIf
	GfjCancelJob()
	Say(result + " No messages left in this list.", ot_screen_message)
	return true
endIf
var object target
if gsGfjManageNext
	var object first = rows.item(0)
	target = first.selectSingleNode("ancestor::Grid[1]//Row[@fsID='" + gsGfjManageNext + "' and not(@display='none')]")
endIf
if !target
	index = giGfjManageIndex
	if index > rows.length index = rows.length endIf
	target = rows.item(index - 1)
endIf
if !GfjFocusListRow(target, result) return false endIf
gbGfjListHasSelection = false
if giGfjListAction == gfjActionDelete GfjArmDeleteFeedback() endIf
GfjCancelJob()
return true
EndFunction

void function GfjRestoreManagementFocus()
if !GfjCanNavigate() || GetFocus() != ghGfjDocument return endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !doc return endIf
var object grid = GfjManagementGrid(doc)
if !grid return endIf
var object rows = grid.selectNodes(gfjGridRows)
if !rows return endIf
var object row = GfjFindListRow(rows, gsGfjTargetRow)
if !row return endIf
if !gbGfjManageCommitted && gbGfjManageTemporarySelection && gbGfjManageSelectionStarted &&
	GfjSelectedRowsInGrid(grid) == gsGfjTargetSelection
	GfjToggleRow(row)
endIf
GfjArmQuietList()
SetFocusToGMailXMLDomElement(row)
EndFunction

void function GfjManagementTimedOut()
GfjRestoreManageSpeech()
GfjRestoreManagementFocus()
if gbGfjManageCommitted && (giGfjListAction == gfjActionRead || giGfjListAction == gfjActionUnread)
	Say("Check the message status. Gmail did not confirm the change.", ot_error)
elif gbGfjManageCommitted
	Say("Gmail did not confirm that the selected conversations left this list.", ot_error)
else
	Say("JAWS could not verify the selection and its Gmail toolbar action.", ot_error)
endIf
EndFunction

Script GfjDelete ()
if GfjLearnIsActive()
	GfjLearnHandleAction("delete")
	return
endIf
GfjManagedListAction(gfjActionDelete, "Delete")
EndScript

Script GfjDeleteOutlook ()
if GfjLearnIsActive()
	GfjLearnHandleAction("delete")
	return
endIf
GfjManagedListAction(gfjActionDelete, "Control+D")
EndScript

Script GfjArchive ()
if GfjLearnIsActive()
	GfjLearnHandleAction("archive")
	return
endIf
GfjManagedListAction(gfjActionArchive, "Control+Shift+A")
EndScript

Script GfjMarkRead ()
if GfjLearnIsActive()
	GfjLearnHandleAction("mark_read")
	return
endIf
GfjManagedListAction(gfjActionRead, "Control+Q")
EndScript

Script GfjMarkUnread ()
if GfjLearnIsActive()
	GfjLearnHandleAction("mark_unread")
	return
endIf
GfjManagedListAction(gfjActionUnread, "Control+U")
EndScript

Script GfjMoveTo ()
if GfjLearnIsActive()
	GfjLearnHandleAction("move_to")
	return
endIf
GfjManagedListAction(gfjActionMove, "Control+Shift+V")
EndScript

Script GfjNextUnread ()
if gbGfjSuspended || GfjInConversationReader() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc
var object grid = GetGMailFocusedMessageGrid(doc)
if !grid
	Say("Focus a Gmail message list to jump to unread messages.", ot_screen_message)
	return
endIf
var object rows = grid.selectNodes(gfjGridRows)
if !rows || !rows.length
	Say("No messages in this list.", ot_screen_message)
	return
endIf
var object focused = GfjFocusedGridRow(doc)
var int current = GfjRowPosition(rows, focused)
var int i = 0, int firstUnread = 0, int nextUnread = 0, object cand
ForEach cand in rows
	i = i + 1
	if StringContains(" " + GetGMailNodeAttribute(cand, "class") + " ", " zE ")
		if !firstUnread firstUnread = i endIf
		if i > current && !nextUnread nextUnread = i endIf
	endIf
EndForEach
var int targetIdx = nextUnread
var string prefix = cscNull
if !targetIdx && firstUnread && firstUnread != current
	targetIdx = firstUnread
	prefix = "Wrapped to top."
endIf
if !targetIdx
	if firstUnread == current
		Say("Only unread message in this view.", ot_screen_message)
	else
		Say("No unread messages in this view.", ot_screen_message)
	endIf
	return
endIf
var object dest = rows.item(targetIdx - 1)
GfjResetRange()
if !GfjMoveByBtb(grid, rows, targetIdx, dest, prefix)
	GfjFocusListRow(dest, prefix)
endIf
EndScript

Script GfjStatusSummary ()
if GfjLearnIsActive()
	GfjLearnHandleAction("status")
	return
endIf
if gbGfjSuspended || !GfjInGmail()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object thread = GfjThreadList(doc)
if thread
	var object shells = thread.selectNodes(gfjShells)
	var object activeMsg = GfjFocusedMessage(doc)
	var string activeKey = GfjMessageKey(activeMsg)
	if !activeKey activeKey = gsGfjCurrentMessage endIf
	var int pos = 0, int k = 0, object s
	ForEach s in shells
		k = k + 1
		if activeKey && GfjMessageKey(s) == activeKey pos = k endIf
	EndForEach
	var string subj = GfjConversationSubject(doc)
	var string msgInfo = "Conversation"
	if subj msgInfo = msgInfo + ": " + subj endIf
	if !pos && gbGfjReadingSearchResult
		Say(msgInfo + ", " + IntToString(shells.length) + " messages. Use Alt Shift T to choose a message.", ot_screen_message)
		return
	endIf
	if !pos pos = shells.length endIf
	msgInfo = msgInfo + ", message " + IntToString(pos) + " of " + IntToString(shells.length) + "."
	Say(msgInfo, ot_screen_message)
	return
endIf
var object grid = GetGMailFocusedMessageGrid(doc)
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
var int dashPos = StringContains(title, " - ")
var string folderLabel = title
if dashPos > 1 folderLabel = StringTrimLeadingAndTrailingBlanks(StringLeft(title, dashPos - 1)) endIf
var int searchResults = GfjSearchResultsTitle()
if !grid
	if searchResults && doc && doc.selectSingleNode(gfjEmptyList)
		Say("No messages matched your search.", ot_screen_message)
		return
	endIf
	Say(folderLabel, ot_screen_message)
	return
endIf
var object rows = grid.selectNodes(gfjGridRows)
var object focused = GfjFocusedGridRow(doc)
var int cur = GfjRowPosition(rows, focused)
var int unreadCount = 0, int selCount = 0, object r
ForEach r in rows
	if StringContains(" " + GetGMailNodeAttribute(r, "class") + " ", " zE ")
		unreadCount = unreadCount + 1
	endIf
	if r.selectSingleNode(gfjChecked)
		selCount = selCount + 1
	endIf
EndForEach
var string summary = folderLabel
if cur > 0 summary = summary + ", row " + IntToString(cur) + " of " + IntToString(rows.length)
else summary = summary + ", " + IntToString(rows.length) + " messages" endIf
if searchResults summary = summary + " on this page" endIf
summary = summary + ", " + IntToString(unreadCount) + " unread"
if selCount > 0 summary = summary + ", " + IntToString(selCount) + " selected" endIf
if searchResults
	var int recent, object sortButton = GfjSearchSortButton(recent)
	if sortButton
		if recent summary = summary + ", showing most recent"
		else summary = summary + ", showing most relevant" endIf
	endIf
endIf
summary = summary + "."
Say(summary, ot_screen_message)
EndScript

Script GfjToggleStar ()
if gbGfjSuspended || GfjInConversationReader() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc
var object grid = GetGMailFocusedMessageGrid(doc)
if !grid
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object row = GfjFocusedGridRow(doc)
if !row return endIf
var object star = row.selectSingleNode("(.//*[(self::Button or self::CheckBox or @role='button' or @role='checkbox') and (contains(translate(@aria-label,'STAR','star'),'star') or contains(translate(@fsPrompt,'STAR','star'),'star') or contains(translate(@title,'STAR','star'),'star'))])[1]")
if !star
	Say("Star control not found on this row.", ot_screen_message)
	return
endIf
var string starName = StringLower(GfjNodeName(star) + " " + GetGMailNodeAttribute(star, "aria-label") + " " + GetGMailNodeAttribute(star, "title"))
var int wasStarred = (StringContains(starName, "starred") && !StringContains(starName, "not starred"))
var string starID = GetGMailNodeAttribute(star, "fsID")
var int hasBtb = StringContains(" " + GetGMailNodeAttribute(row, "class") + " ", " btb ")
GfjArmQuietList()
GfjArmDeleteFeedback(true)
if hasBtb
	if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
	TypeKey("s")
	if wasStarred
		Say("Unstarred.", ot_screen_message)
	else
		Say("Starred.", ot_screen_message)
	endIf
	return
endIf
if starID && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(starID))
	GfjScheduleFocusVerify(3, 2)
	if wasStarred
		Say("Unstarred.", ot_screen_message)
	else
		Say("Starred.", ot_screen_message)
	endIf
	return
endIf
SilentlyToggleVPC(0)
TypeKey("s")
if wasStarred
	Say("Unstarred.", ot_screen_message)
else
	Say("Starred.", ot_screen_message)
endIf
EndScript

Script GfjReportSpam ()
if GfjLearnIsActive()
	GfjLearnHandleAction("spam")
	return
endIf
if gbGfjSuspended
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
if !GfjCanNavigate()
	if GfjInGmail() || (GetObjectSubtypeCode() != wt_edit &&
		(StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), " - Gmail") ||
		StringContainsCaseInsensitive(GetWindowName(GetAppMainWindow(GetFocus())), " Mail - ")))
		Say("Close compose or dialog before reporting spam.", ot_screen_message)
		return
	endIf
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if GfjThreadList(doc) || GetFocusedGMailThreadMessageID()
	GfjArmDeleteFeedback()
	if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
		DevirtualizeConversationMessage()
	endIf
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	TypeString("!")
	Say("Marked as spam.", ot_screen_message)
	return
endIf
var object grid = GetGMailFocusedMessageGrid(doc)
if !grid
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object row = GfjFocusedGridRow(doc)
if !row return endIf
var int hasSelection = (gbGfjListHasSelection || giGfjManualSelectedCount > 0 || (grid.selectSingleNode(gfjGridRows + "[" + gfjChecked + "]") != Null()))
var int spamCount = 1
if hasSelection
	var string selList = GfjSelectedRowsInGrid(grid)
	if selList && selList != "?"
		spamCount = StringSegmentCount(selList, LIST_ITEM_SEPARATOR)
	elif giGfjManualSelectedCount > 1
		spamCount = giGfjManualSelectedCount
	endIf
endIf
var string resText = "Marked as spam."
if spamCount > 1 resText = IntToString(spamCount) + " messages marked as spam." endIf
GfjClearInstantDelete()
GfjResetRange()
GfjArmQuietList()
GfjArmDeleteFeedback(true)
giGfjManualSelectedCount = 0
gbGfjListHasSelection = false
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
if hasSelection
	TypeString("!")
else
	TypeString("x!")
endIf
GfjScheduleFocusVerify(6, 3)
Say(resText, ot_screen_message)
EndScript

Script GfjLabelsMenu ()
if GfjLearnIsActive()
	GfjLearnHandleAction("labels")
	return
endIf
if gbGfjSuspended || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object origin = GfjRememberRow()
ghGfjMoveDocument = Null()
gbGfjMoveTempSelected = false
if origin
	ghGfjMoveDocument = GetFocus()
	var object doc = GetFSXMLDomDocUnrestricted()
	var object grid = GetGMailFocusedMessageGrid(doc)
	if grid && !grid.selectSingleNode(gfjGridRows + "[" + gfjChecked + "]")
		gbGfjMoveTempSelected = true
	endIf
endIf
GfjArmDeleteFeedback(true)
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
if gbGfjMoveTempSelected
	TypeString("xl")
else
	TypeKey("l")
endIf
EndScript

void function GfjRunFoldersFromList()
if !GfjCanNavigate() return endIf
var object origin = GfjRememberRow()
gbGfjFolderOpenedFromList = (origin != Null())
if origin ghGfjOriginDocument = GetFocus() endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc && !doc.selectSingleNode(gfjTrashLink)
	var object more = doc.selectSingleNode(gfjMoreLabelsButton)
	var string moreID = GetGMailNodeAttribute(more, "fsID")
	if moreID && (PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(moreID)) || GfjSendOnControl(more))
		GfjStartJob(gfjFolderExpand)
		giGfjAttempts = 12
		return
	endIf
endIf
GfjFolderDialog()
EndFunction

Script GfjFolders ()
GfjRunFoldersFromList()
EndScript

void function GfjFolderDialog()
var object doc = GetFSXMLDomDocUnrestricted()
if !doc return endIf
var object folders = doc.selectNodes(gfjFolderLinks)
if !folders.length
	Say("Gmail did not expose the folder links.", ot_error)
	return
endIf
var object folder, string labels, string seenHrefs, int count, stringArray hrefs = new stringArray[folders.length]
ForEach folder in folders
	var string caption = GfjNodeName(folder)
	caption = StringReplaceSubStrings(caption, " has menu", cscNull)
	caption = StringReplaceSubStrings(caption, " expanded", cscNull)
	caption = StringReplaceSubStrings(caption, " collapsed", cscNull)
	if caption && StringLower(caption) == "gmail" caption = cscNull endIf
	var string href = GetGMailNodeAttribute(folder, "href")
	if caption && href && !GfjHasListKey(seenHrefs, href)
		if seenHrefs seenHrefs = seenHrefs + LIST_ITEM_SEPARATOR endIf
		seenHrefs = seenHrefs + href
		count = count + 1
		if count > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
		labels = labels + StringReplaceSubStrings(caption, LIST_ITEM_SEPARATOR, " ")
		hrefs[count] = href
	endIf
EndForEach
if !count return endIf
var handle browser = GetAppMainWindow(GetFocus())
var int choice = DlgSelectItemInList(labels, "Gmail folders and labels", false, 1)
if choice < 1 || choice > count
	if gbGfjFolderOpenedFromList && ghGfjOriginDocument
		GfjCancelJob()
		ghGfjBrowser = browser
		ghGfjDocument = ghGfjOriginDocument
		gbGfjWaitForBrowser = true
		giGfjJob = gfjResumeList
		giGfjAttempts = 15
		giGfjTimer = ScheduleFunction("GfjRunJob", 2)
	endIf
	gbGfjFolderOpenedFromList = false
	return
endIf
gbGfjFolderOpenedFromList = false
GfjCancelJob()
ghGfjBrowser = browser
gsGfjFolderHref = hrefs[choice]
giGfjJob = gfjFolderResult
giGfjAttempts = 15
giGfjTimer = ScheduleFunction("GfjRunJob", 2)
EndFunction

void function GfjOpenFolder()
var object doc = GetFSXMLDomDocUnrestricted()
if !doc return endIf
var object folders = doc.selectNodes(gfjFolderLinks)
var object folder
ForEach folder in folders
	if GetGMailNodeAttribute(folder, "href") == gsGfjFolderHref
		GfjForgetConversation()
		GfjResetRange()
		if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
			DevirtualizeConversationMessage()
		endIf
		if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
			SilentlyToggleVPC(0)
		endIf
		GfjSendOnControl(folder)
		return
	endIf
EndForEach
Say("Gmail no longer exposes that folder.", ot_error)
EndFunction
