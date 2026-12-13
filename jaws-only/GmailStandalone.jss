; Appended to the installed Freedom Scientific Gmail source at build time.

prototype void function GfjRestoreManageSpeech()
prototype void function GfjClearFocusVerify()
prototype void function GfjVerifyListFocus()
prototype void function GfjScheduleFocusVerify(optional int passes, optional int delayTicks)
prototype void function GfjClearInstantDelete()
prototype int function GfjHandleInstantDeleteFocus()
prototype void function GfjArmDeleteFeedback(optional int suppressTempSelection, optional int ticks)
prototype void function GfjArmSendFeedback()
prototype void function GfjEndDeleteFeedback()
prototype void function GfjArmQuietList(optional int ticks)
prototype int function GfjRunFastDelete()
prototype void function GfjFastDeleteTimedOut()
prototype int function GfjRunDraftActivate()
prototype void function GfjDraftActivateTimedOut()
prototype int function GfjToggleRow(object ByRef row)
prototype int function GfjTitleMatchesFolder(string title, string folder)
prototype string function GfjListRowIdentity(object ByRef row)
prototype string function GfjListSummary(object ByRef row)
prototype int function GfjDraftPrompt(int mode, optional object existingDoc)
prototype void function GfjObserveSearchSubmit()
prototype void function GfjCancelSearchSort()
prototype void function GfjClearSearchEntry()
prototype void function GfjCheckSearchResultFocus()
prototype int function GfjSearchResultsTitle()
prototype int function GfjExitSearchResults(object ByRef doc)
prototype void function GfjRunFoldersFromList()
prototype int function GfjRvIsPrimaryReader()
prototype int function GfjRvOpenMessageShell(object ByRef doc, object ByRef shell, int msgID)
prototype int function GfjRvOpenFocusedMessage()
prototype string function GfjRvExtractAccountFromTitle(string title)
prototype string function GfjRvOpaqueHash(string raw)
prototype string function GfjRvBodySnippet(object ByRef shell)
prototype string function GfjRvMessageFingerprint(object ByRef doc, object ByRef shell)
prototype object function GfjRvResolveVerifiedShell(object ByRef doc, int expMsgID, string expMsgKey)
prototype int function GfjRvTryConsumeOnAutoStart()
prototype int function GfjRvTryRestoreAfterDraft(string status)
prototype int function GfjTryDraftFieldJump(int fieldNum)
prototype void function GfjCompleteProbeViewerRead(object ByRef doc, object ByRef shell)
prototype int function GfjRunDraftFieldJump()
prototype void function GfjDraftFieldTimedOut()
prototype void function GfjCheckSendConfirmResult()
prototype int function GfjConsumePendingSendConfirm()
prototype int function GfjRunConfirmedSend()
prototype object function GfjUiaDraftContainer()
prototype int function GfjDraftFieldNameMatches(string name, int fieldNum)
prototype void function GfjConfirmedSendTimedOut()
prototype int function GfjHasOpenDraft(object ByRef doc)
prototype int function GfjFocusOpenDraftBody(object ByRef doc)
prototype int function GfjGetVirtualLineNumber()
prototype int function GfjRestoreSavedVirtualLine(int targetLine, string targetText)
prototype void function GfjClearSavedReturnPosition(optional int clearIni)
prototype void function GfjLoadSavedSessionForReturn()
prototype void function GfjRunReturnRestore()
prototype void function GfjScheduleReturnRestore(optional int ticks)

const
	gfjFolderLinks = "//Link[@href and not(ancestor::MainRegion or ancestor::Row or ancestor::ListItem or ancestor::*[@role='main' or @role='row' or @role='listitem' or @role='dialog']) and (contains(@href,'#inbox') or contains(@href,'#sent') or contains(@href,'#drafts') or contains(@href,'#starred') or contains(@href,'#snoozed') or contains(@href,'#scheduled') or contains(@href,'#imp') or contains(@href,'#spam') or contains(@href,'#trash') or contains(@href,'#all') or contains(@href,'#category/') or contains(@href,'#label/'))]",
	gfjThread = 1,
	gfjReturn = 2,
	gfjComposeField = 3,
	gfjVerifyMessage = 4,
	gfjReadConversation = 5,
	gfjChooserResult = 6,
	gfjAttachments = 7,
	gfjAttachmentResult = 8,
	gfjManage = 9,
	gfjDraftResult = 10,
	gfjFolderResult = 11,
	gfjListFocus = 13,
	gfjFolderExpand = 14,
	gfjResumeList = 15,
	gfjFastDelete = 16,
	gfjDraftActivate = 17,
	gfjListCompose = 18,
	gfjDraftField = 19,
	gfjSendConfirmWait = 20,
	gfjSendConfirmed = 21,
	gfjSendFeedbackTicks = 80,
	gfjSendFeedbackMs = 8000,
	gfjConfirmIni = "GmailForJAWS.ini",
	gfjTrashLink = "//Link[contains(@href,'#trash') and not(ancestor::MainRegion or ancestor::Row or ancestor::ListItem or ancestor::*[@role='main' or @role='row' or @role='listitem'])]",
	gfjPromptClose = 0,
	gfjPromptSend = 1,
	gfjPromptDiscard = 2,
	gfjRows = "//MainRegion//Grid//Row[TableCell[@role='gridcell'] and .//CheckBox and not(@display='none') and not(ancestor::ListItem or ancestor::*[@role='listitem'])]",
	gfjShells = "./*[self::ListItem or @role='listitem']",
	gfjBodyMarker = ".//*[@data-message-id or @data-legacy-message-id or contains(concat(' ',@class,' '),' a3s ')]",
	gfjReadingBody = "(.//*[contains(concat(' ',normalize-space(@class),' '),' a3s ')])[1]",
	gfjSenderSpan = ".//*[contains(concat(' ',normalize-space(@class),' '),' gD ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]",
	gfjSenderHeading = ".//*[self::Heading or self::H3 or @role='heading' or @FSTag='H3' or @FSTag='h3' or contains(concat(' ',normalize-space(@class),' '),' gFxsud ')][not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')]) and not(ancestor-or-self::*[@display='none' or @aria-hidden='true'])]",
	gfjSenderCell = ".//*[(self::TableCell or @role='gridcell') and not(@title) and not(.//Button or .//CheckBox) and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]",
	gfjHeaderStatic = ".//*[self::Static or self::Text][not(ancestor::Button or ancestor::CheckBox or ancestor::*[@role='button' or contains(concat(' ',@class,' '),' a3s ')])]",
	gfjDate = "(.//*[contains(concat(' ',@class,' '),' g3 ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]",
	gfjExpandAll = "//MainRegion//*[(self::Button or @role='button') and (@aria-label='Expand all' or @fsPrompt='Expand all' or @fsText='Expand all' or @title='Expand all')]",
	gfjBackButton = "//*[(self::Button or @role='button') and not(ancestor::ListItem or ancestor::*[@role='listitem']) and (starts-with(@aria-label,'Back to ') or starts-with(@fsPrompt,'Back to ') or starts-with(@fsText,'Back to ') or starts-with(@title,'Back to ') or starts-with(@data-tooltip,'Back to ') or starts-with(@description,'Back to '))]"

globals
	int giGfjJob,
	handle ghGfjSearchDocument,
	handle ghGfjSearchEntryWindow,
	int gbGfjReadingSearchResult,
	int gbGfjSearchNeedsMessageChoice,
	string gsGfjSearchReturningPath,
	int gbGfjSingleMessage,
	int giGfjTimer,
	int giGfjAttempts,
	int giGfjMinimum,
	int gbGfjExpandRequested,
	int gbGfjThreadFromList,
	int gbGfjReadFromChooser,
	int gbGfjBackRequested,
	int giGfjBackAttempts,
	int giGfjQuietBackTimer,
	int gbGfjSuspended,
	int gbGfjVendorQuickNavSuppressed,
	int gbGfjWaitForBrowser,
	int giGfjReaderSettlingTimer,
	int giGfjPositionedMessageID,
	string gsGfjReaderDiag,
	int giGfjBodySettleWait,
	int gbGfjBodyShellFocused,
	int gbGfjBodyRestricted,
	int giGfjReturnListPolls,
	handle ghGfjMoveDocument,
	int gbGfjMoveTempSelected,
	int gbGfjComposeSavedVPC,
	string gsGfjComposeOriginMessage,
	string gsGfjComposeOriginFingerprint,
	string gsGfjComposeOriginAccount,
	string gsGfjComposeOriginPath,
	string gsGfjComposeOriginLineText,
	string gsGfjComposeOriginNode,
	string gsGfjSavedReturnNode,
	int giGfjComposeOriginLine,
	int gbGfjComposeOriginChooser,
	handle ghGfjComposeOriginDocument,
	string gsGfjNativeReaderFingerprint,
	string gsGfjNativeReaderBodySnippet,
	string gsGfjNativeReaderAccount,
	string gsGfjNativeReaderPath,
	int giGfjNativeVerifyGen,
	int giGfjNativeVerifyPass,
	int giGfjNativeVerifyTimer,
	int gbGfjFolderOpenedFromList,
	int gbGfjListHasSelection,
	int gbGfjGmailCursorSynced,
	int giGfjInstantTimer,
	int gbGfjAutoRead,
	handle ghGfjDocument,
	handle ghGfjBrowser,
	handle ghGfjOriginDocument,
	handle ghGfjQuietBackWindow,
	string gsGfjOriginKey,
	string gsGfjOriginSubject,
	string gsGfjOriginRow,
	string gsGfjReturnPrefix,
	string gsGfjCurrentMessage,
	string gsGfjRequestedMessage,
	string gsGfjChooserKey,
	string gsGfjRequestedHeading,
	string gsGfjThreadAnchorHeading,
	string gsGfjAttachmentAnchor,
	int giGfjAttachmentID,
	int giGfjVpcOffTimer,
	int giGfjVpcOffPasses,
	handle ghGfjLastAutoOffDoc,
	string gsGfjPendingComposeKey,
	int giGfjBrailleRowID,
	string gsGfjBrailleRowText,
	int gbGfjShortcutHintShown,
	int giGfjComposeConfirm,
	int giGfjDraftFieldTarget,
	int gbGfjDraftFieldExpanded,
	int gbGfjDraftSubjectStepped,
	int giGfjConfirmSeq,
	string gsGfjConfirmResultFile,
	int gbGfjConfirmedSendInvoked,
	int giGfjConfirmWaitSameWin,
	int gbGfjConfirmPsBlocked,
	string gsGfjSavedReturnMessage,
	int giGfjSavedReturnLineNum,
	string gsGfjSavedReturnLineText,
	int gbGfjReturnPending,
	int giGfjReturnTimer,
	int giGfjReturnTries,
	int gbGfjSendTraceEnabled,
	handle ghGfjCompletedSendDoc,
	int giGfjCompletedSendAt,
	int giGfjReaderBodyID,
	int giGfjReaderShellID,
	handle ghGfjReaderBodyDocument,
	string gsGfjReaderBodyTitle,
	stringArray gaGfjReaderLineTexts,
	stringArray gaGfjReaderLineIDs,
	int giGfjReaderLineCount,
	int gbGfjCanRecoverRestriction,
	int gbGfjReaderDocDirty,
	string gsGfjReaderAnchorMessage,
	string gsGfjReaderAnchorNode,
	string gsGfjReaderAnchorText,
	int giGfjReaderAnchorRow,
	int gbGfjProbeBypassRestrictionHandler,
	handle ghGfjProbeViewerDocument,
	handle ghGfjProbeViewerBrowser,
	int giGfjProbeViewerOriginID,
	int giGfjProbeViewerStarted,
	int gbGfjProbeViewerReadPending,
	int giGfjProbeViewerToken,
	int giGfjProbeViewerRequestedAt,
	string gsGfjProbeViewerSessionName,
	string gsGfjProbeFixtureHtml,
	string gsGfjProbeViewerOriginKey,
	string gsGfjProbeViewerOriginTitle,
	handle ghGfjHdrCacheDoc,
	int giGfjHdrCacheShellID,
	string gsGfjHdrCacheKey,
	string gsGfjHdrCacheFrom,
	string gsGfjHdrCacheDate,
	string gsGfjHdrCacheTo,
	string gsGfjHdrCacheCc,
	string gsGfjHdrCacheSubject,
	int giGfjSendTraceStart,
	string gsGfjSendTrace,
	int gbGfjHelpViewerActive,
	int gbGfjHelpPrevVpc,
	int gbGfjHelpFromList

void function GfjSendTrace(string eventName)
if !gbGfjSendTraceEnabled || StringLength(gsGfjSendTrace) > 10000 return endIf
gsGfjSendTrace = gsGfjSendTrace + " " + IntToString(GetTickCount() - giGfjSendTraceStart) + ":" + eventName + "/" + IntToString(giGfjJob)
EndFunction

Script GfjSendTraceStart ()
gsGfjSendTrace = cscNull
giGfjSendTraceStart = GetTickCount()
gbGfjSendTraceEnabled = true
gbGfjProbeBypassRestrictionHandler = false
GfjSendTrace("start")
EndScript

Script GfjSendTraceDump ()
gbGfjSendTraceEnabled = false
gbGfjProbeBypassRestrictionHandler = false
IniWriteString("Trace", "Events", gsGfjSendTrace, GetEnvironmentVariable("TEMP") + "\\gfj-send-events.ini", true)
EndScript

; Diagnostics issue one isolated request and leave the cursor where JAWS puts it.
Script GfjProbeRestrictBody ()
if gbGfjSendTraceEnabled && giGfjReaderBodyID && giGfjReaderShellID == GetFocusedGMailThreadMessageID()
	GfjSendTrace("explicit-body")
	RestrictToConversationMessage(giGfjReaderBodyID)
endIf
EndScript

Script GfjProbeRestrictShell ()
if gbGfjSendTraceEnabled && giGfjReaderShellID && giGfjReaderShellID == GetFocusedGMailThreadMessageID()
	GfjSendTrace("explicit-shell")
	RestrictToConversationMessage(giGfjReaderShellID)
endIf
EndScript

Script GfjProbeRestoreReader ()
if gbGfjSendTraceEnabled && giGfjReaderShellID && giGfjReaderShellID == GetFocusedGMailThreadMessageID()
	GfjSendTrace("explicit-restore")
	RestoreConversationMessageRestriction()
endIf
EndScript

Script GfjProbeRefreshReader ()
if gbGfjSendTraceEnabled && GfjInConversationReader()
	GfjSendTrace("explicit-refresh")
	Refresh()
endIf
EndScript

Script GfjProbeBypassRestrictionHandler ()
if gbGfjSendTraceEnabled gbGfjProbeBypassRestrictionHandler = true endIf
EndScript

; Diagnostic only. Compare the restricted XML snapshot with the actual reading bounds.
Script GfjProbeReaderSnapshot ()
if !gbGfjSendTraceEnabled return endIf
var int wasRestricted = IsVirtualDocumentViewRestricted()
var object doc = GetFSXMLDomDoc()
if !doc
	GfjSendTrace("snapshot-missing")
	return
endIf
var object bodies = doc.selectNodes("//*[contains(concat(' ',normalize-space(@class),' '),' a3s ')]")
var object mains = doc.selectNodes("//MainRegion")
GfjSendTrace("snapshot:" + IntToString(bodies.length) + ":" + IntToString(mains.length) + ":" +
	IntToString(wasRestricted) + ":" + IntToString(IsVirtualDocumentViewRestricted()))
EndScript

void function GfjProbeViewerReturn()
if UserBufferIsActiveResultsViewer() && GetAppTitle() == "Gmail Results Viewer pilot"
	UserBufferDeactivateResultsViewer()
endIf
EndFunction

Script GfjProbeRichResultsViewer ()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() return endIf
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail Results Viewer pilot")
UserBufferAddTextResultsViewer("<html><body><main><h1>ALPHA HEADING</h1><p>BRAVO PARAGRAPH with repeated text. Repeated text can make a text-only anchor ambiguous.</p><ol><li>First item<ul><li>Nested item</li></ul></li><li>Second item</li></ol><table><caption>SAMPLE TABLE</caption><thead><tr><th scope='col'>Region</th><th scope='col'>JANUARY</th><th scope='col'>FEBRUARY</th></tr></thead><tbody><tr><th scope='row'>NORTH</th><td>FIRST CELL</td><td>SECOND CELL</td></tr><tr><th scope='row'>SOUTH</th><td colspan='2'>MERGED CELL</td></tr></tbody></table><p><a href='#target'>LOCAL LINK</a></p><p><img alt='SAMPLE IMAGE' src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'></p><h2 id='target'>CHARLIE TARGET</h2><blockquote><p>Quoted reply.</p></blockquote><p><em>Signature</em></p></main></body></html>")
UserBufferActivate()
EndScript

Script GfjProbeViewerCallback ()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() return endIf
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail Results Viewer pilot")
UserBufferAddTextResultsViewer("Return to Gmail", "GfjProbeViewerReturn", "Return to Gmail")
UserBufferActivate()
EndScript

Script GfjProbeViewerReactivate ()
if GfjInGmail() && !UserBufferIsActiveResultsViewer()
	UserBufferActivate()
endIf
EndScript

void function GfjTraceDocumentUpdated(int line, int userInvoked)
if gbGfjSendTraceEnabled
	GfjSendTrace("document-updated:" + IntToString(line) + ":" + IntToString(userInvoked) + ":" +
		IntToString(IsVirtualDocumentViewRestricted()))
endIf
EndFunction

void function DocumentUpdated(int nLineNumberOfChange, int bUserInvoked)
GfjTraceDocumentUpdated(nLineNumberOfChange, bUserInvoked)
if gbConversationMessageIsVirtualized && !gbGfjSuspended && !giGfjJob && !GfjInEditor()
	gbGfjReaderDocDirty = true
endIf
DocumentUpdated(nLineNumberOfChange, bUserInvoked)
EndFunction

void function virtualCursorRestrictedEvent(handle window, int restrictionChange)
GfjSendTrace("restriction" + IntToString(restrictionChange))
if gbGfjSendTraceEnabled && gbGfjProbeBypassRestrictionHandler
	GfjSendTrace("inherited-restriction-bypassed")
	return
endIf
virtualCursorRestrictedEvent(window, restrictionChange)
if restrictionChange == 0 && !gbGfjSuspended && !giGfjJob && gbConversationMessageIsVirtualized &&
	gsGfjNativeReaderFingerprint && !GfjInEditor() && !IsFocusOnMenu() &&
	!UserBufferIsActive() && !UserBufferIsActiveResultsViewer() && !giGfjNativeVerifyTimer
	GfjScheduleNativeBoundaryVerify(1)
endIf
EndFunction

int function GfjInGmail()
if StringStartsWith(GetWindowClass(GetFocus()), "Chrome_WidgetWin") return false endIf
return IsOnWebPage() && StringLower(GetDomainName()) == "mail.google.com"
EndFunction

int function GfjHandleQuickNavKeyMode()
if !gbGfjSuspended
	if gbGfjVendorQuickNavSuppressed
		gbGfjVendorQuickNavSuppressed = false
		SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, giSavedQuickNavKeyMode)
	endIf
	return true
endIf
if GetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE) == 0
	gbGfjVendorQuickNavSuppressed = false
else
	gbGfjVendorQuickNavSuppressed = true
endIf
return false
EndFunction

int function GfjInConversationReader()
return IsVirtualPCCursor() && (GetFocusedGMailThreadMessageID() || gbConversationMessageIsVirtualized)
EndFunction

int function GfjInEditor()
var int kind = GetObjectSubtypeCode()
if kind == wt_edit || kind == wt_multiline_edit || kind == wt_editCombo return true endIf
if kind == wt_row || kind == wt_button || kind == wt_link || kind == wt_checkBox ||
	kind == wt_document || kind == wt_grid || kind == wt_table || kind == wt_Main_Region ||
	kind == wt_menu || kind == wt_listboxItem || kind == wt_tabControl || kind == wt_static
	return false
endIf
var object focused = FSUIAGetFocusedElement()
return focused && (focused.ariaRole == "textbox" || focused.ariaRole == "combobox")
EndFunction

int function GfjInInlineDraft(optional int msgLevel)
var int limit = msgLevel
if limit <= 0
	var int foundLevel
	if !GetFocusedGMailThreadMessageID(foundLevel) return false endIf
	limit = foundLevel
endIf
if limit <= 0 return false endIf
if GfjInEditor() return true endIf
var int i
for i = 0 to limit - 1
	var string cls = " " + GetObjectIA2Attribute("class", i) + " "
	if StringContains(cls, " aoI ") || StringContains(cls, " M9 ") || StringContains(cls, " aoP ")
		return true
	endIf
	var string xmlRole = GetObjectIA2Attribute("xml-roles", i)
	if StringContains(xmlRole, "form") || StringContains(xmlRole, "dialog")
		return true
	endIf
	if StringContains(xmlRole, "region")
		if !StringIsBlank(GetObjectName(SOURCE_CACHED_DATA, i)) return true endIf
	endIf
endFor
var object elem = FSUIAGetFocusedElement()
var int depth = 0
while elem && depth < 10
	if elem.controlType == UIA_ListItemControlTypeId || elem.controlType == UIA_DocumentControlTypeId || elem.controlType == UIA_WindowControlTypeId
		return false
	endIf
	var string uiaCls = " " + elem.className + " "
	if StringContains(uiaCls, " aoI ") || StringContains(uiaCls, " M9 ") || StringContains(uiaCls, " aoP ")
		return true
	endIf
	if elem.ariaRole == "form" || elem.ariaRole == "dialog"
		return true
	endIf
	if elem.ariaRole == "region" && !StringIsBlank(elem.name)
		return true
	endIf
	elem = FSUIAGetParentOfElement(elem)
	depth = depth + 1
endWhile
return false
EndFunction

int function GfjHandleInlineDraftFocus()
if !IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row return false endIf
if IsFocusOnMenu() || !GfjInInlineDraft() return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
return true
EndFunction

int function GfjHasDialogAncestorFast()
var int i, int depth = GetAncestorCount()
for i = 0 to depth
	var int role = GetObjectRole(i)
	if role == ROLE_SYSTEM_DIALOG || role == ROLE_SYSTEM_ALERT
		return true
	endIf
	if role == ROLE_SYSTEM_TABLE || GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region
		return false
	endIf
	var string xmlRole = GetObjectIA2Attribute("xml-roles", i)
	if StringContains(xmlRole, "dialog") return true endIf
endFor
return false
EndFunction

int function GfjCanNavigate()
if gbGfjSuspended || !GfjInGmail() || IsFocusOnMenu() return false endIf
var int kind = GetObjectSubtypeCode()
if kind == wt_edit || kind == wt_multiline_edit || kind == wt_editCombo return false endIf
if kind == wt_row
	return !GfjHasDialogAncestorFast()
endIf
if GfjInInlineDraft() return false endIf
var object focused = FSUIAGetFocusedElement()
if !focused return true endIf
if focused.ariaRole == "textbox" || focused.ariaRole == "combobox" ||
	focused.ariaRole == "dialog" || focused.ariaRole == "alertdialog"
	return false
endIf
return !FSUIAGetAncestorOfAriaRole(focused, "dialog") && !FSUIAGetAncestorOfAriaRole(focused, "alertdialog")
EndFunction

void function GfjCancelJob()
gsGfjSearchReturningPath = cscNull
if gbGfjProbeViewerReadPending
	gbGfjProbeViewerReadPending = false
	giGfjProbeViewerStarted = 0
	GfjSendTrace("viewer-route-canceled")
endIf
GfjRestoreManageSpeech()
GfjClearFocusVerify()
GfjClearInstantDelete()
if giGfjTimer
	UnScheduleFunction(giGfjTimer)
endIf
giGfjTimer = 0
giGfjJob = 0
gbGfjWaitForBrowser = false
EndFunction

void function GfjClearReaderSettling()
if giGfjReaderSettlingTimer
	UnScheduleFunction(giGfjReaderSettlingTimer)
	giGfjReaderSettlingTimer = 0
endIf
giGfjPositionedMessageID = 0
EndFunction

void function GfjArmReaderSettling(int messageID)
GfjClearReaderSettling()
giGfjPositionedMessageID = messageID
giGfjReaderSettlingTimer = ScheduleFunction("GfjClearReaderSettling", 8)
EndFunction

void function GfjClearHeaderCache()
ghGfjHdrCacheDoc = Null()
giGfjHdrCacheShellID = 0
gsGfjHdrCacheKey = cscNull
gsGfjHdrCacheFrom = cscNull
gsGfjHdrCacheDate = cscNull
gsGfjHdrCacheTo = cscNull
gsGfjHdrCacheCc = cscNull
gsGfjHdrCacheSubject = cscNull
EndFunction

void function GfjForgetConversation()
GfjClearReaderSettling()
GfjClearHeaderCache()
GfjClearPersistedComposeOrigin()
gbGfjReaderDocDirty = false
if giGfjNativeVerifyTimer
	UnScheduleFunction(giGfjNativeVerifyTimer)
	giGfjNativeVerifyTimer = 0
endIf
giGfjNativeVerifyGen = giGfjNativeVerifyGen + 1
giGfjNativeVerifyPass = 0
gsGfjNativeReaderFingerprint = cscNull
gsGfjNativeReaderBodySnippet = cscNull
gsGfjNativeReaderAccount = cscNull
gsGfjNativeReaderPath = cscNull
gbGfjSingleMessage = false
ghGfjSearchDocument = Null()
gbGfjReadingSearchResult = false
gbGfjSearchNeedsMessageChoice = false
gbGfjReadFromChooser = false
gbGfjFolderOpenedFromList = false
giGfjReturnListPolls = 0
gsGfjReturnPrefix = cscNull
gsGfjCurrentMessage = cscNull
gsGfjOriginKey = cscNull
gsGfjOriginSubject = cscNull
gsGfjOriginRow = cscNull
ghGfjOriginDocument = Null()
EndFunction

string function GfjXmlText(object ByRef node)
if !node return cscNull endIf
var string text = node.text
if !text text = GetGMailNodeAttribute(node, "fsText") endIf
return text
EndFunction

string function GfjNodeName(object ByRef node)
if !node return cscNull endIf
var string text = GetGMailNodeAttribute(node, "fsText")
if !text text = GetGMailNodeAttribute(node, "fsPrompt") endIf
if !text text = GfjXmlText(node) endIf
return text
EndFunction

string function GfjRowSubject(object ByRef row)
if !row return cscNull endIf
var object subject = row.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' bog ')])[1]")
if !subject subject = row.selectSingleNode("(TableCell[@role='gridcell']//Link)[1]") endIf
return GfjNodeName(subject)
EndFunction

string function GfjRowKey(object ByRef row)
if !row return cscNull endIf
var object marker = row.selectSingleNode("(.//*[@data-legacy-thread-id or @data-thread-id])[1]")
var string key = GetGMailNodeAttribute(marker, "data-legacy-thread-id")
if !key key = GetGMailNodeAttribute(marker, "data-thread-id") endIf
if key return key endIf
var object link = row.selectSingleNode("(TableCell[@role='gridcell']//Link)[1]")
key = GetGMailNodeAttribute(link, "href")
if key == "#" return cscNull endIf
return key
EndFunction

object function GfjFocusedGridRow(object ByRef doc)
if !doc doc = GetFSXMLDomDocUnrestricted() endIf
if !doc return Null() endIf
var int liveIa2 = 0
if GetObjectSubtypeCode() == wt_row
	liveIa2 = GetObjectIA2UniqueID(0)
endIf
var object uiaFocus = FSUIAGetFocusedElement()
var int uiaIsRow = (uiaFocus && (uiaFocus.ariaRole == "row" || uiaFocus.controlType == UIA_DataItemControlTypeId))
if uiaIsRow && uiaFocus.automationId
	var object uiaRow = doc.selectSingleNode("//MainRegion//Grid//Row[@id='" + uiaFocus.automationId + "' and TableCell[@role='gridcell']]")
	if uiaRow return uiaRow endIf
endIf
if liveIa2 || uiaIsRow
	var string uiaName = cscNull
	if uiaIsRow uiaName = uiaFocus.name endIf
	var object allRows = doc.selectNodes(gfjRows)
	var object candidate, object subjMatch, int subjMatches
	ForEach candidate in allRows
		if liveIa2 && hexToDec(GetGMailNodeAttribute(candidate, "fsID")) == liveIa2
			return candidate
		endIf
		if uiaName
			var string subj = GfjRowSubject(candidate)
			if subj && StringLength(subj) >= 3 && StringContainsCaseInsensitive(uiaName, subj)
				subjMatches = subjMatches + 1
				subjMatch = candidate
			endIf
		endIf
	EndForEach
	if subjMatches == 1 && subjMatch return subjMatch endIf
endIf
return GetGMailFocusedGridRow(doc)
EndFunction

object function GfjRememberRow()
var object doc
var object grid = GetGMailFocusedMessageGrid(doc)
if !grid return Null() endIf
var object row = GfjFocusedGridRow(doc)
if !row return Null() endIf
GfjForgetConversation()
gsGfjOriginKey = GfjRowKey(row)
gsGfjOriginSubject = GfjRowSubject(row)
gsGfjOriginRow = GfjListRowIdentity(row)
ghGfjOriginDocument = GetFocus()
return row
EndFunction

object function GfjThreadList(object ByRef doc)
if !doc return Null() endIf
return doc.selectSingleNode("(//MainRegion//*[self::ListItem or @role='listitem'][" +
	gfjBodyMarker + " and not(ancestor::ListItem or ancestor::*[@role='listitem'])])[1]/parent::*")
EndFunction

string function GfjMessageKey(object ByRef shell)
if !shell return cscNull endIf
var object marker = shell.selectSingleNode("(.//*[@data-legacy-message-id or @data-message-id])[1]")
var string key = GetGMailNodeAttribute(marker, "data-legacy-message-id")
if !key key = GetGMailNodeAttribute(marker, "data-message-id") endIf
if key return key endIf
; Some versions expose the expanded body and the shell's accessibility ID but omit Gmail's data attributes.
if !shell.selectSingleNode(gfjBodyMarker) return cscNull endIf
var string fsID = GetGMailNodeAttribute(shell, "fsID")
if !fsID return cscNull endIf
return "fsID:" + fsID
EndFunction

object function GfjMessageByIA2ID(object ByRef doc, int targetID)
if !doc || !targetID return Null() endIf
var object thread = GfjThreadList(doc)
var object shells
if thread
	shells = thread.selectNodes(gfjShells)
else
	shells = doc.selectNodes("//MainRegion//*[self::ListItem or @role='listitem'][@fsID]")
endIf
if !shells return Null() endIf
var object candidate
ForEach candidate in shells
	var string cid = GetGMailNodeAttribute(candidate, "fsID")
	if cid && hexToDec(cid) == targetID
		return candidate
	endIf
EndForEach
return Null()
EndFunction

object function GfjFocusedMessage(object ByRef doc)
if !doc return Null() endIf
var int level
var int focusedID = GetFocusedGMailThreadMessageID(level)
if focusedID
	var object byID = GfjMessageByIA2ID(doc, focusedID)
	if byID return byID endIf
	; Do not fall back to the virtual cursor or another message when a specific native message has focus.
	if !IsVirtualPCCursor() return Null() endIf
endIf
var object focusNode = GetFSXMLElementNode()
var string fsID = GetGMailNodeAttribute(focusNode, "fsID")
if !fsID return Null() endIf
return doc.selectSingleNode("//*[@fsID='" + fsID +
	"']/ancestor-or-self::*[self::ListItem or @role='listitem'][" + gfjBodyMarker + "][1]")
EndFunction

string function GfjFocusedMessageKey(object ByRef doc)
return GfjMessageKey(GfjFocusedMessage(doc))
EndFunction

string function GfjSenderText(object ByRef candidate)
if !candidate return cscNull endIf
var string who = GetGMailNodeAttribute(candidate, "name")
if StringIsBlank(who)
	who = GfjNodeName(candidate.selectSingleNode("(.//Static[@fsText!='' or @fsPrompt!=''])[1]"))
endIf
if StringIsBlank(who) who = GfjNodeName(candidate) endIf
if StringIsBlank(who) who = GetGMailNodeAttribute(candidate, "email") endIf
if StringIsBlank(who) return cscNull endIf
return who
EndFunction

string function GfjSenderFromNodes(object ByRef shell, string selector)
var object candidate
ForEach candidate in shell.selectNodes(selector)
	var string text = GfjSenderText(candidate)
	if text return text endIf
EndForEach
return cscNull
EndFunction

string function GfjMessageSender(object ByRef shell, object ByRef date)
; Chrome can flatten the inline sender span and layout table in the JAWS virtual document.
var string who = GfjSenderFromNodes(shell, gfjSenderSpan)
if who return who endIf
var string dateID = GetGMailNodeAttribute(date, "fsID")
var string beforeDate
if dateID beforeDate = "[following::*[@fsID='" + dateID + "']]" endIf
who = GfjSenderFromNodes(shell, gfjSenderHeading + beforeDate)
if who return who endIf
who = GfjSenderFromNodes(shell, gfjSenderCell + beforeDate)
if who return who endIf
if dateID return GfjSenderFromNodes(shell, gfjHeaderStatic + beforeDate) endIf
return cscNull
EndFunction

string function GfjMessageHeading(object ByRef shell)
var object date = shell.selectSingleNode(gfjDate)
if !date date = shell.selectSingleNode("(.//*[(self::TableCell or @role='gridcell') and @title and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]") endIf
var string who = GfjMessageSender(shell, date)
var string when = GetGMailNodeAttribute(date, "title")
if !when when = GfjNodeName(date) endIf
if who who = "From " + who endIf
return GMailAppendContextPart(who, when)
EndFunction

void function GfjClearQuietBack()
giGfjQuietBackTimer = 0
ghGfjQuietBackWindow = Null()
EndFunction

void function GfjArmQuietBack()
if giGfjQuietBackTimer UnScheduleFunction(giGfjQuietBackTimer) endIf
ghGfjQuietBackWindow = GetAppMainWindow(GetFocus())
giGfjQuietBackTimer = ScheduleFunction("GfjClearQuietBack", 20)
EndFunction

int function GfjQuietBackSpeech()
if !giGfjQuietBackTimer || GetAppMainWindow(GetFocus()) != ghGfjQuietBackWindow return false endIf
var int role = GetObjectSubtypeCode()
if role != wt_button && GetObjectRole() != ROLE_SYSTEM_PUSHBUTTON return false endIf
if StringLower(StringLeft(GetObjectName(SOURCE_CACHED_DATA), 8)) == "back to " ||
	StringLower(StringLeft(GetObjectDescription(SOURCE_CACHED_DATA), 8)) == "back to "
	return true
endIf
var object focused = FSUIAGetFocusedElement()
return focused && (StringLower(StringLeft(focused.name, 8)) == "back to " ||
	StringLower(StringLeft(focused.helpText, 8)) == "back to ")
EndFunction

string function GfjMessageLabel(object ByRef shell, int index)
var string label = GMailAppendContextPart(IntToString(index), GfjMessageHeading(shell))
return StringReplaceSubStrings(label, LIST_ITEM_SEPARATOR, " ")
EndFunction

object function GfjMessageByKey(object ByRef shells, string key)
var object shell
ForEach shell in shells
	if GfjMessageKey(shell) == key return shell endIf
EndForEach
return Null()
EndFunction

void function GfjReadMessage(string key, int fromThread)
if !GfjInGmail() || GetFocus() != ghGfjDocument || !key return endIf
GfjClearSavedReturnPosition(true)
var object doc = GetFSXMLDomDocUnrestricted()
var object list = GfjThreadList(doc)
if list
	var object shell = GfjMessageByKey(list.selectNodes(gfjShells), key)
	if shell
		gsGfjRequestedMessage = key
		gsGfjRequestedHeading = GfjMessageHeading(shell)
		gbGfjReadFromChooser = fromThread
		GfjStartJob(gfjVerifyMessage)
		if SetFocusToGMailXMLDomElement(shell) return endIf
		GfjCancelJob()
	endIf
endIf
Say("JAWS could not focus the selected Gmail message.", ot_error)
EndFunction

int function GfjOpeningReader()
return giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage || giGfjJob == gfjThread ||
	(giGfjReaderSettlingTimer && (!giGfjPositionedMessageID || GetFocusedGMailThreadMessageID() == giGfjPositionedMessageID))
EndFunction

int function GfjBeginAutoBodyRead()
if gbGfjSuspended || !GfjInGmail() || GfjInEditor() || IsFocusOnMenu() return false endIf
if gbGfjSearchNeedsMessageChoice && !gsGfjCurrentMessage return false endIf
if giGfjJob && giGfjJob != gfjReadConversation return false endIf
gbGfjAutoRead = true
gsGfjReaderDiag = "start"
GfjStartJob(gfjReadConversation)
giGfjAttempts = 60
return true
EndFunction

int function GfjCheckConversationHeading()
if GfjHandleInstantDeleteFocus() return true endIf
var int subtype = GetObjectSubtypeCode()
if giGfjJob == gfjSendConfirmWait || subtype != wt_row
	if GfjConsumePendingSendConfirm() return false endIf
endIf
var handle curVpcDoc = GetFocus()
if !gbGfjSuspended && curVpcDoc != ghGfjLastAutoOffDoc && GfjInGmail()
	ghGfjLastAutoOffDoc = curVpcDoc
	GfjScheduleVpcOff()
endIf
if subtype == wt_row && ghGfjSearchEntryWindow GfjCheckSearchResultFocus() endIf
if subtype == wt_row return false endIf
if !giGfjInstantTimer
	gbGfjGmailCursorSynced = false
endIf
if gbGfjSuspended || giGfjJob || IsVirtualPCCursor() || !GfjInGmail()
	return false
endIf
if (subtype < WT_HTML_HEADING1 || subtype > WT_HTML_HEADING6) &&
	!StringContains(GetObjectIA2Attribute("xml-roles"), "heading")
	return false
endIf
if IsFocusOnMenu() || GfjInEditor() || GfjHasDialogAncestorFast()
	return false
endIf
var int i, int depth = GetAncestorCount()
for i = 1 to depth
	if GetObjectSubtypeCode(SOURCE_CACHED_DATA, i) == wt_Main_Region ||
		StringContains(GetObjectIA2Attribute("xml-roles", i), "main")
		if !gsGfjOriginSubject
			gsGfjOriginSubject = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
			ghGfjOriginDocument = GetFocus()
		endIf
		return GfjBeginAutoBodyRead()
	endIf
endFor
return false
EndFunction

int function GfjEnsureVirtualCursor()
var int changed
if IsFormsModeActive()
	TurnOffFormsMode(FormsModeEventSpeechSilent)
	changed = true
endIf
if !IsVirtualPCCursor()
	SilentlyToggleVPC(1)
	changed = true
endIf
return changed
EndFunction

int function GfjHandleFormsMode(int bEntering)
if bEntering && !gbGfjSuspended && GfjInGmail() && !GfjInEditor() && !GfjInInlineDraft() && !IsFocusOnMenu() &&
	(GfjOpeningReader() || gbConversationMessageIsVirtualized || GetFocusedGMailThreadMessageID())
	TurnOffFormsMode(FormsModeEventSpeechSilent)
	return true
endIf
return false
EndFunction

void function FormsModeEvent(int bEntering, optional int lastMovementUnit)
if GfjHandleFormsMode(bEntering) return endIf
FormsModeEvent(bEntering, lastMovementUnit)
EndFunction

void function GfjMovePastMessageHeader(string bodyHint)
; Step forward only from the current cursor position (never jump to document top) so an
; unrestricted Gmail document can never jump to the top navigation sidebar.
var int step = 0
var int done = false
while step < 14 && !done
		var string line = StringLower(StringTrimLeadingAndTrailingBlanks(GetLine()))
		if bodyHint && StringContains(line, bodyHint)
			done = true
		elif StringContains(line, "more message options") || line == "more" || line == "reply" ||
			StringContains(line, "not starred") || line == "starred" ||
			StringContains(line, "show details") || StringContains(line, "hide details") ||
			line == "add reaction" || line == "react with an emoji" ||
			line == "unsubscribe" || StringContains(line, "ago)")
			NextLine()
		else
			done = true
		endIf
		step = step + 1
endWhile
var int blankTries = 0
while StringIsBlank(StringReplaceSubStrings(GetLine(), MakeCharacterFromValue(160), " ")) && blankTries < 5
	NextLine()
	blankTries = blankTries + 1
endWhile
EndFunction

int function GfjRestoreBodyAnchor(object ByRef body, string nodeID, string lineText)
if !nodeID || !lineText return false endIf
; Resolve in the new body only. Never reuse an XML object across composition.
var object anchor = body.selectSingleNode(".//*[@fsID='" + nodeID + "']")
if anchor
	MoveToElementWithUniqueID(hexToDec(nodeID))
	if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == lineText
		return true
	endIf
endIf
; A redraw may replace the text node. Accept only a unique exact match.
var object nodes = body.selectNodes(".//*[self::Static or self::Text][@fsID]")
var object item
var string matchID
ForEach item in nodes
	if StringTrimLeadingAndTrailingBlanks(GfjNodeName(item)) == lineText
		if matchID return false endIf
		matchID = GetGMailNodeAttribute(item, "fsID")
	endIf
EndForEach
if !matchID return false endIf
MoveToElementWithUniqueID(hexToDec(matchID))
return StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == lineText
EndFunction

void function GfjIndexReaderBody(object ByRef body)
giGfjReaderLineCount = 0
var object nodes = body.selectNodes(".//*[self::Static or self::Text][@fsID][not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])]")
if !nodes return endIf
var int capacity = nodes.length
if capacity < 1 || capacity > 512 return endIf
gaGfjReaderLineTexts = new stringArray[capacity]
gaGfjReaderLineIDs = new stringArray[capacity]
var object node
ForEach node in nodes
	var string text = StringTrimLeadingAndTrailingBlanks(GfjNodeName(node))
	if text && StringLength(text) <= 160
		giGfjReaderLineCount = giGfjReaderLineCount + 1
		gaGfjReaderLineTexts[giGfjReaderLineCount] = text
		gaGfjReaderLineIDs[giGfjReaderLineCount] = GetGMailNodeAttribute(node, "fsID")
	endIf
EndForEach
EndFunction

string function GfjReaderAnchorID(string line)
if !line return cscNull endIf
var int i
var string matchID
for i = 1 to giGfjReaderLineCount
	if gaGfjReaderLineTexts[i] == line
		if matchID return cscNull endIf
		matchID = gaGfjReaderLineIDs[i]
	endIf
endFor
return matchID
EndFunction


void function GfjRememberReaderAnchor()
if gbGfjSuspended || !GfjInGmail() || GetFocus() != ghGfjReaderBodyDocument ||
	!giGfjReaderShellID || GetFocusedGMailThreadMessageID() != giGfjReaderShellID || !gsGfjCurrentMessage
	return
endIf
var string line = StringTrimLeadingAndTrailingBlanks(GetLine())
var string nodeID = GfjReaderAnchorID(line)
if !nodeID || !line
	gsGfjReaderAnchorMessage = cscNull
	GfjSendTrace("app-anchor-unavailable")
	return
endIf
gsGfjReaderAnchorMessage = gsGfjCurrentMessage
gsGfjReaderAnchorNode = nodeID
gsGfjReaderAnchorText = line
giGfjReaderAnchorRow = GetCursorRow()
if giGfjReaderAnchorRow < 1 giGfjReaderAnchorRow = 1 endIf
GfjSendTrace("app-anchor-saved")
EndFunction

string function GfjNormalizeConversationPath(string rawPath)
var string p = StringTrimLeadingAndTrailingBlanks(rawPath)
var int qPos = StringContains(p, "?")
if qPos > 0
	p = StringLeft(p, qPos - 1)
endIf
return p
EndFunction

int function GfjOnSearchRoute()
var string path = GetDocumentPath()
var int fragment = StringContains(path, "#")
return fragment > 0 && SubString(path, fragment, 8) == "#search/"
EndFunction

int function GfjIsNativeRestrictionHolding()
if !IsVirtualDocumentViewRestricted() return false endIf
var object rDoc = GetFSXMLDomDoc()
if !rDoc return false endIf
if rDoc.selectSingleNode("//MainRegion") return false endIf
if rDoc.selectSingleNode("//Button[@aria-label='Compose' or @fsPrompt='Compose']") return false endIf
; Reject shell-level restriction (message header buttons) or right-rail sidebar tabs.
if rDoc.selectSingleNode("//Button[@aria-label='More message options' or @fsPrompt='More message options' or @aria-label='Add reaction' or @fsPrompt='Add reaction']") return false endIf
if rDoc.selectSingleNode("//Tab[@aria-label='Calendar' or @fsPrompt='Calendar']") return false endIf
var object rShells = rDoc.selectNodes("//ListItem[contains(concat(' ',@class,' '),' h7 ')]")
if rShells && rShells.length > 1 return false endIf
; Positively verify that the restricted virtual document matches the expected message body.
if gsGfjNativeReaderBodySnippet
	var object firstSt = rDoc.selectSingleNode("(.//Static[@fsText!=''])[1]")
	var string rSnip = StringTrimLeadingAndTrailingBlanks(GetGMailNodeAttribute(firstSt, "fsText"))
	if StringLength(rSnip) > 48
		rSnip = StringLeft(rSnip, 48)
	endIf
	if rSnip != gsGfjNativeReaderBodySnippet
		return false
	endIf
endIf
return true
EndFunction

int function GfjLooksLikeGmailChromeLine(string rawLine)
var string l = StringLower(StringTrimLeadingAndTrailingBlanks(rawLine))
if !l return false endIf
if StringContains(l, "more message options") || StringContains(l, "not starred") ||
	StringContains(l, "add reaction") || StringContains(l, "show details") ||
	StringContains(l, "hide details") || StringContains(l, "show trimmed content") ||
	StringContains(l, "react with an emoji") || StringContains(l, "main region end") ||
	StringContains(l, "list end") || StringContains(l, "ago)") ||
	l == "to me" || l == "calendar" || l == "keep" || l == "tasks" || l == "contacts"
	return true
endIf
return false
EndFunction

int function GfjRelockNativeReaderBody(int snapToAnchor)
if gbGfjSuspended || giGfjJob || !gbConversationMessageIsVirtualized ||
	!IsVirtualPCCursor() || IsFormsModeActive() || GetFocus() != ghGfjReaderBodyDocument
	return false
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string curPath = GfjNormalizeConversationPath(GetDocumentPath())
if StringIsBlank(gsGfjNativeReaderAccount) || curAccount != gsGfjNativeReaderAccount ||
	StringIsBlank(gsGfjNativeReaderPath) || curPath != gsGfjNativeReaderPath
	return false
endIf
var int targetBodyID = giGfjReaderBodyID
var object freshBody = Null()
if targetBodyID
	RestrictToConversationMessage(targetBodyID)
endIf
if !GfjIsNativeRestrictionHolding() && gsGfjNativeReaderFingerprint
	var object doc = GetFSXMLDomDocUnrestricted()
	var object freshShell = GfjRvResolveVerifiedShell(doc, 0, gsGfjNativeReaderFingerprint)
	if freshShell
		freshBody = freshShell.selectSingleNode(gfjReadingBody)
		var string fbID = GetGMailNodeAttribute(freshBody, "fsID")
		var string fsID = GetGMailNodeAttribute(freshShell, "fsID")
		if fbID
			targetBodyID = hexToDec(fbID)
			giGfjReaderBodyID = targetBodyID
			if fsID giGfjReaderShellID = hexToDec(fsID) endIf
			GfjIndexReaderBody(freshBody)
			RestrictToConversationMessage(targetBodyID)
		endIf
	endIf
endIf
if !targetBodyID || !GfjIsNativeRestrictionHolding()
	return false
endIf
gbGfjReaderDocDirty = false
if snapToAnchor
	if freshBody && gsGfjReaderAnchorText && GfjRestoreBodyAnchor(freshBody, gsGfjReaderAnchorNode, gsGfjReaderAnchorText)
		return true
	endIf
	if gsGfjReaderAnchorNode
		MoveToElementWithUniqueID(hexToDec(gsGfjReaderAnchorNode))
		if !gsGfjReaderAnchorText || StringTrimLeadingAndTrailingBlanks(GetLine()) == gsGfjReaderAnchorText
			return true
		endIf
	endIf
	MoveToElementWithUniqueID(targetBodyID)
endIf
return true
EndFunction

void function GfjRecoverReaderRestriction()
; Fast path: if restriction flag is on and we are not on Gmail chrome, zero overhead.
if gbGfjSuspended || giGfjJob || !gbConversationMessageIsVirtualized ||
	!IsVirtualPCCursor() || IsFormsModeActive()
	return
endIf
if GetFocus() != ghGfjReaderBodyDocument ||
	GetWindowName(GetAppMainWindow(GetFocus())) != gsGfjReaderBodyTitle
	return
endIf
var string line = StringTrimLeadingAndTrailingBlanks(GetLine())
var int focusedMsgID = GetFocusedGMailThreadMessageID()
var int msgShifted = (giGfjReaderShellID && focusedMsgID && focusedMsgID != giGfjReaderShellID)
if IsVirtualDocumentViewRestricted() && !gbGfjReaderDocDirty && !msgShifted && !GfjLooksLikeGmailChromeLine(line)
	return
endIf
gbGfjReaderDocDirty = false
if IsVirtualDocumentViewRestricted() && !msgShifted && GfjIsNativeRestrictionHolding()
	return
endIf
GfjSendTrace("arrow-recover-body")
if GfjRelockNativeReaderBody(true)
	gbGfjCanRecoverRestriction = true
endIf
EndFunction

void function GfjEnforceBodyLockAfterMove()
if gbGfjSuspended || giGfjJob || !gbConversationMessageIsVirtualized ||
	!IsVirtualPCCursor() || IsFormsModeActive() || GetFocus() != ghGfjReaderBodyDocument
	return
endIf
var string line = StringTrimLeadingAndTrailingBlanks(GetLine())
var int focusedMsgID = GetFocusedGMailThreadMessageID()
var int msgShifted = (giGfjReaderShellID && focusedMsgID && focusedMsgID != giGfjReaderShellID)
; Fast path: 0 ms when restricted, document clean, same message, and not on Gmail header/sidebar chrome.
if IsVirtualDocumentViewRestricted() && !gbGfjReaderDocDirty && !msgShifted && !GfjLooksLikeGmailChromeLine(line)
	return
endIf
gbGfjReaderDocDirty = false
if IsVirtualDocumentViewRestricted() && !msgShifted && GfjIsNativeRestrictionHolding()
	return
endIf
GfjSendTrace("post-move-relock")
if GfjRelockNativeReaderBody(true)
	StopSpeech()
	SayLine()
endIf
EndFunction

void function GfjScheduleNativeBoundaryVerify(int passCount)
if giGfjNativeVerifyTimer
	UnScheduleFunction(giGfjNativeVerifyTimer)
	giGfjNativeVerifyTimer = 0
endIf
giGfjNativeVerifyGen = giGfjNativeVerifyGen + 1
giGfjNativeVerifyPass = passCount
if passCount > 0 && gsGfjNativeReaderFingerprint
	giGfjNativeVerifyTimer = ScheduleFunction("GfjVerifyNativeReaderBoundary", 4)
endIf
EndFunction

void function GfjVerifyNativeReaderBoundary()
giGfjNativeVerifyTimer = 0
if !gbConversationMessageIsVirtualized || !GfjInGmail() || GfjInEditor() || IsFocusOnMenu() ||
	UserBufferIsActive() || UserBufferIsActiveResultsViewer()
	return
endIf
if !gsGfjNativeReaderFingerprint || GetFocus() != ghGfjReaderBodyDocument
	return
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string curPath = GfjNormalizeConversationPath(GetDocumentPath())
if StringIsBlank(gsGfjNativeReaderAccount) || curAccount != gsGfjNativeReaderAccount ||
	StringIsBlank(gsGfjNativeReaderPath) || curPath != gsGfjNativeReaderPath
	return
endIf
if !GfjIsNativeRestrictionHolding()
	var object doc = GetFSXMLDomDocUnrestricted()
	var object freshShell = GfjRvResolveVerifiedShell(doc, 0, gsGfjNativeReaderFingerprint)
	if freshShell
		var object freshBody = freshShell.selectSingleNode(gfjReadingBody)
		var string freshBodyID = GetGMailNodeAttribute(freshBody, "fsID")
		var string freshShellID = GetGMailNodeAttribute(freshShell, "fsID")
		if freshBodyID
			var string curLine = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
			if IsFormsModeActive() TurnOffFormsMode(FormsModeEventSpeechSilent) endIf
			if !IsVirtualPCCursor() SilentlyToggleVPC(1) endIf
			if freshShellID giGfjReaderShellID = hexToDec(freshShellID) endIf
			giGfjReaderBodyID = hexToDec(freshBodyID)
			GfjIndexReaderBody(freshBody)
			RestrictToConversationMessage(giGfjReaderBodyID)
			if !curLine || !GfjRestoreBodyAnchor(freshBody, cscNull, curLine)
				MoveToElementWithUniqueID(giGfjReaderBodyID)
			endIf
			GfjSendTrace("native-boundary-reapplied:" + IntToString(IsVirtualDocumentViewRestricted()))
		endIf
	endIf
endIf
giGfjNativeVerifyPass = giGfjNativeVerifyPass - 1
if giGfjNativeVerifyPass > 0
	giGfjNativeVerifyTimer = ScheduleFunction("GfjVerifyNativeReaderBoundary", 5)
endIf
EndFunction

int function GfjRestoreKnownReaderBody()
if GetFocus() != ghGfjReaderBodyDocument return false endIf
var int targetBodyID = giGfjReaderBodyID
var int targetShellID = giGfjReaderShellID
var object freshBody = Null()
if (!targetBodyID || !targetShellID || GetFocusedGMailThreadMessageID() != targetShellID) && gsGfjNativeReaderFingerprint
	var object doc = GetFSXMLDomDocUnrestricted()
	var object freshShell = GfjRvResolveVerifiedShell(doc, 0, gsGfjNativeReaderFingerprint)
	if freshShell
		freshBody = freshShell.selectSingleNode(gfjReadingBody)
		var string fbID = GetGMailNodeAttribute(freshBody, "fsID")
		var string fsID = GetGMailNodeAttribute(freshShell, "fsID")
		if fbID
			targetBodyID = hexToDec(fbID)
			giGfjReaderBodyID = targetBodyID
		endIf
		if fsID
			targetShellID = hexToDec(fsID)
			giGfjReaderShellID = targetShellID
		endIf
	endIf
endIf
if !targetBodyID return false endIf
var string text = StringTrimLeadingAndTrailingBlanks(GetLine())
var string nodeID = GfjReaderAnchorID(text)
RestrictToConversationMessage(targetBodyID)
if freshBody && text && GfjRestoreBodyAnchor(freshBody, cscNull, text)
	return true
endIf
if nodeID && text
	MoveToElementWithUniqueID(hexToDec(nodeID))
	if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == text
		return true
	endIf
endIf
; The prior line is unavailable. Keep the return inside the original body.
MoveToElementWithUniqueID(targetBodyID)
return true
EndFunction

int function GfjPositionAtBody(object ByRef shell, optional object doc)
gsGfjReaderDiag = "no body"
var object body = shell.selectSingleNode(gfjReadingBody)
if !body return false endIf
gsGfjReaderDiag = "no id"
var string nbsp = MakeCharacterFromValue(160)
var object firstText = body.selectSingleNode("(.//*[self::Static or self::Text or self::Paragraph or self::Heading or self::Link][@fsID and (normalize-space(translate(@fsText,'" + nbsp + "',' '))!='' or normalize-space(translate(@fsPrompt,'" + nbsp + "',' '))!='') and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])])[1]")
var string id = GetGMailNodeAttribute(firstText, "fsID")
if !id id = GetGMailNodeAttribute(body, "fsID") endIf
if !id return false endIf
var int messageID = GetFocusedGMailThreadMessageID()
var string shellID = GetGMailNodeAttribute(shell, "fsID")
if !messageID && shellID && !gbGfjBodyShellFocused
	gbGfjBodyShellFocused = true
	if PerformActionOnElementWithID(Action_setFocus, hexToDec(shellID))
		return false
	endIf
endIf
if !messageID && shellID
	messageID = hexToDec(shellID)
endIf
if GfjRvIsPrimaryReader() && giGfjBodySettleWait == 0 && !gbGfjProbeViewerReadPending && messageID && shellID && messageID == hexToDec(shellID)
	var int rvOpened
	if doc
		rvOpened = GfjRvOpenMessageShell(doc, shell, messageID)
	else
		rvOpened = GfjRvOpenFocusedMessage()
	endIf
	if rvOpened
		giGfjBodySettleWait = 0
		gsGfjReaderDiag = "results-viewer"
		return true
	endIf
endIf
gsGfjReaderDiag = "settling"
var string bodyID = GetGMailNodeAttribute(body, "fsID")
var int needSettle
if messageID && (!gbConversationMessageIsVirtualized || giVirtualizedConversationMessageID != messageID)
	if !gbConversationMessageIsVirtualized
		giSavedVPCMode = GetJcfOption(OPT_VIRTUAL_PC_CURSOR)
	endIf
	if IsFormsModeActive()
		TurnOffFormsMode(FormsModeEventSpeechSilent)
	endIf
	if GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 1 || !IsVirtualPCCursor()
		SilentlyToggleVPC(1)
	endIf
	var int initRestrictID = messageID
	if bodyID initRestrictID = hexToDec(bodyID) endIf
	if RestrictToConversationMessage(initRestrictID)
		gbConversationMessageIsVirtualized = true
		giVirtualizedConversationMessageID = messageID
		SetQuickNavKeyModeForConversationMessage(1)
	endIf
	needSettle = true
endIf
if GfjEnsureVirtualCursor()
	needSettle = true
endIf
if !gbGfjSuspended && gbGfjVendorQuickNavSuppressed
	gbGfjVendorQuickNavSuppressed = false
	SetJcfOption(OPT_QUICK_KEY_NAVIGATION_MODE, giSavedQuickNavKeyMode)
endIf
if (needSettle || !IsVirtualPCCursor() || IsFormsModeActive()) && giGfjBodySettleWait < 4
	giGfjBodySettleWait = giGfjBodySettleWait + 1
	return false
endIf
; Constrain the virtual buffer to the body. A shell-level restriction includes the header.
giGfjReaderShellID = messageID
ghGfjReaderBodyDocument = GetFocus()
gsGfjReaderBodyTitle = GetWindowName(GetAppMainWindow(ghGfjReaderBodyDocument))
gsGfjNativeReaderAccount = GfjRvExtractAccountFromTitle(gsGfjReaderBodyTitle)
gsGfjNativeReaderPath = GfjNormalizeConversationPath(GetDocumentPath())
var object fpDoc = doc
if !fpDoc fpDoc = GetFSXMLDomDocUnrestricted() endIf
gsGfjNativeReaderFingerprint = GfjRvMessageFingerprint(fpDoc, shell)
gsGfjNativeReaderBodySnippet = GfjRvBodySnippet(shell)
GfjCacheMessageHeaders(fpDoc, shell)
GfjIndexReaderBody(body)
gbGfjCanRecoverRestriction = true
gbGfjReaderDocDirty = false
giGfjReaderBodyID = 0
if bodyID giGfjReaderBodyID = hexToDec(bodyID) endIf
GfjSendTrace("targets:" + IntToString(giGfjReaderShellID) + ":" + IntToString(giGfjReaderBodyID))
giGfjBodySettleWait = 0
GfjArmReaderSettling(messageID)
if bodyID
	RestrictToConversationMessage(hexToDec(bodyID))
elif messageID && !IsVirtualDocumentViewRestricted()
	RestrictToConversationMessage(messageID)
endIf
var int wasRestoringReturn = (giGfjSavedReturnLineNum > 0)
if giGfjSavedReturnLineNum > 0 && (!gsGfjSavedReturnMessage || GfjMessageKey(shell) == gsGfjSavedReturnMessage)
	var int savedLine = giGfjSavedReturnLineNum
	var string savedLineText = gsGfjSavedReturnLineText
	var string savedNode = gsGfjSavedReturnNode
	if GfjRestoreBodyAnchor(body, savedNode, savedLineText) || GfjRestoreSavedVirtualLine(savedLine, savedLineText)
		GfjClearSavedReturnPosition()
		gsGfjReaderDiag = "restored-line"
		GfjSendTrace("restored-line:" + IntToString(IsVirtualDocumentViewRestricted()))
		GfjRememberReaderAnchor()
		GfjScheduleNativeBoundaryVerify(2)
		StopSpeech()
		SayLine()
		return true
	endIf
endIf
if bodyID
	MoveToElementWithUniqueID(hexToDec(bodyID))
endIf
if id && id != bodyID
	MoveToElementWithUniqueID(hexToDec(id))
endIf
var string hint = GfjNodeName(firstText)
if StringIsBlank(hint) hint = GfjXmlText(body) endIf
hint = StringLower(StringTrimLeadingAndTrailingBlanks(hint))
if StringLength(hint) > 24 hint = StringLeft(hint, 24) endIf
GfjMovePastMessageHeader(hint)
if giGfjSavedReturnLineNum GfjClearSavedReturnPosition() endIf
GfjRememberReaderAnchor()
GfjScheduleNativeBoundaryVerify(2)
gsGfjReaderDiag = "positioned"
GfjSendTrace("body-start:" + IntToString(IsVirtualDocumentViewRestricted()))
StopSpeech()
SayLine()
return true
EndFunction

Script GfjProbeSelectedBodySemantics ()
if !gbGfjSendTraceEnabled || !giGfjReaderShellID ||
	GetFocusedGMailThreadMessageID() != giGfjReaderShellID
	return
endIf
var object doc = GetFSXMLDomDoc()
var object shell = GfjFocusedMessage(doc)
if !shell return endIf
var object body = shell.selectSingleNode(gfjReadingBody)
if !body return endIf
GfjSendTrace("rich-body:" + IntToString(body.selectNodes(".//Heading").length) + ":" +
	IntToString(body.selectNodes(".//Table").length) + ":" +
	IntToString(body.selectNodes(".//List").length) + ":" +
	IntToString(body.selectNodes(".//Link").length) + ":" +
	IntToString(body.selectNodes(".//Link[@href]").length) + ":" +
	IntToString(body.selectNodes(".//*[self::Graphic or self::Image]").length))
GfjSendTrace("rich-body-markers:" + IntToString(body.selectNodes(".//*[@fsText='ALPHA HEADING' or @fsPrompt='ALPHA HEADING']").length) +
	":" + IntToString(body.selectNodes(".//*[@fsText='CHARLIE TARGET' or @fsPrompt='CHARLIE TARGET']").length))
EndScript

void function GfjGoBackToList(optional object doc, optional string prefix)
GfjClearReaderSettling()
if giGfjVpcOffTimer
	UnScheduleFunction(giGfjVpcOffTimer)
	giGfjVpcOffTimer = 0
	giGfjVpcOffPasses = 0
endIf
gbGfjReadFromChooser = false
gsGfjCurrentMessage = cscNull
GfjClearSavedReturnPosition(true)
gbGfjBackRequested = false
giGfjBackAttempts = 0
giGfjReturnListPolls = 0
gsGfjReturnPrefix = prefix
GfjStartJob(gfjReturn)
GfjArmDeleteFeedback()
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if doc
	GfjInvokeBack(doc)
endIf
EndFunction

void function GfjShowThread(object ByRef shells, string currentKey)
var int index, int initial = 1, int firstMatch = 0
var int inSearch = GfjOnSearchRoute()
var string labels, stringArray keys = new stringArray[shells.length]
var object shell
ForEach shell in shells
	index = index + 1
	keys[index] = GfjMessageKey(shell)
	if index > 1 labels = labels + LIST_ITEM_SEPARATOR endIf
	var string itemLabel = GfjMessageLabel(shell, index)
	if inSearch
		if shell.selectSingleNode(".//*[contains(concat(' ',@class,' '),' il ') or self::Mark or @role='mark']")
			itemLabel = itemLabel + ", search highlight"
			if !firstMatch firstMatch = index endIf
		endIf
		var string preview = GfjRvBodySnippet(shell)
		if preview
			if StringLength(preview) > 72 preview = StringLeft(preview, 72) + "..." endIf
			itemLabel = itemLabel + ", " + StringReplaceSubStrings(preview, LIST_ITEM_SEPARATOR, " ")
		endIf
	endIf
	labels = labels + itemLabel
	if keys[index] == currentKey initial = index endIf
EndForEach
if !currentKey && firstMatch initial = firstMatch endIf
var int chosen = DlgSelectItemInList(labels, "Messages in this Gmail conversation", false, initial)
; The dialog can finish before Chrome receives focus. Keep the original window and process the result after that handoff.
gsGfjChooserKey = cscNull
if chosen > 0 && chosen <= index gsGfjChooserKey = keys[chosen] endIf
giGfjJob = gfjChooserResult
giGfjAttempts = 15
giGfjTimer = ScheduleFunction("GfjRunJob", 2)
EndFunction

int function GfjDoThread(object ByRef doc)
var object list = GfjThreadList(doc)
if !list return false endIf
var object shells = list.selectNodes(gfjShells)
var object group = list.selectSingleNode(".//*[contains(concat(' ',@class,' '),' adv ') and contains(concat(' ',@class,' '),' kQ ')]")
var object expand = doc.selectSingleNode(gfjExpandAll)
var int count = shells.length
if !gbGfjExpandRequested
	giGfjMinimum = count
	if group
		var object groupButton = group.selectSingleNode("(.//*[self::Button or @role='button'])[1]")
		var string hiddenCount = GetGMailNodeAttribute(groupButton, "fsPrompt")
		if !hiddenCount hiddenCount = GfjXmlText(groupButton) endIf
		var int hiddenMessages = StringToInt(hiddenCount)
		if hiddenMessages > 0 && IntToString(hiddenMessages) == hiddenCount
			giGfjMinimum = giGfjMinimum + hiddenMessages
		endIf
	endIf
	if expand
		var string expandID = GetGMailNodeAttribute(expand, "fsID")
		if expandID && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(expandID))
			gbGfjExpandRequested = true
		elif SetFocusToGMailXMLDomElement(expand)
			gbGfjExpandRequested = true
			TypeKey("Enter")
		endIf
		return false
	endIf
endIf
if group || count < giGfjMinimum || !count return false endIf
if expand && list.selectNodes(gfjShells + "[" + gfjReadingBody + "]").length != count return false endIf
var object shell, int position, int current, int headingMatch, int headingMatches
ForEach shell in shells
	position = position + 1
	var string key = GfjMessageKey(shell)
	if !key return false endIf
	if key == gsGfjCurrentMessage current = position endIf
	if gsGfjThreadAnchorHeading && GfjMessageHeading(shell) == gsGfjThreadAnchorHeading
		headingMatch = position
		headingMatches = headingMatches + 1
	endIf
EndForEach
if !current && headingMatches == 1
	current = headingMatch
	gsGfjCurrentMessage = GfjMessageKey(shells.item(current - 1))
endIf
var int attachments = (giGfjJob == gfjAttachments)
GfjCancelJob()
if attachments
	GfjShowAttachments(list)
elif count == 1 && gbGfjThreadFromList && ghGfjOriginDocument == GetFocus()
	gbGfjThreadFromList = false
	gbGfjSingleMessage = true
	GfjGoBackToList(doc)
elif count == 1
	Say("This conversation has only one message.", ot_screen_message)
	if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
else
	gbGfjThreadFromList = false
	GfjShowThread(shells, gsGfjCurrentMessage)
endIf
return true
EndFunction

int function GfjRestoreRow(object ByRef doc)
if !doc || doc.selectSingleNode(gfjExpandAll) || GfjThreadList(doc) return false endIf
var object rows = doc.selectNodes(gfjRows)
if !rows.length return false endIf
GfjArmQuietList()
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() SilentlyToggleVPC(0) endIf
var string prefix = gsGfjReturnPrefix
var object focusedRow
if GetObjectSubtypeCode() == wt_row
	focusedRow = GfjFocusedGridRow(doc)
endIf
if (!gsGfjOriginKey && !gsGfjOriginSubject) || ghGfjOriginDocument != GetFocus()
	if focusedRow return GfjFocusListRow(focusedRow, prefix) endIf
	var object firstRow = rows.item(0)
	return GfjFocusListRow(firstRow, prefix)
endIf
var object row, object identityMatch, object subjectMatch, int identities, int matches
ForEach row in rows
	if gsGfjOriginKey && GfjRowKey(row) == gsGfjOriginKey
		return GfjFocusListRow(row, prefix)
	endIf
	if gsGfjOriginRow && GfjListRowIdentity(row) == gsGfjOriginRow
		identities = identities + 1
		identityMatch = row
	endIf
	if gsGfjOriginSubject && GfjRowSubject(row) == gsGfjOriginSubject
		matches = matches + 1
		subjectMatch = row
	endIf
EndForEach
if identities == 1 return GfjFocusListRow(identityMatch, prefix) endIf
if matches == 1 return GfjFocusListRow(subjectMatch, prefix) endIf
giGfjReturnListPolls = giGfjReturnListPolls + 1
if giGfjReturnListPolls >= 3
	if focusedRow return GfjFocusListRow(focusedRow, prefix) endIf
	var object fallbackRow = rows.item(0)
	return GfjFocusListRow(fallbackRow, prefix)
endIf
return false
EndFunction

void function GfjInvokeBack(object ByRef doc)
if gbGfjBackRequested
	giGfjBackAttempts = giGfjBackAttempts + 1
	if giGfjBackAttempts == 6 && GfjThreadList(doc)
		; Native Gmail shortcut is a fallback only while the conversation is still visible.
		GfjArmQuietBack()
		SilentlyToggleVPC(0)
		TypeKey("u")
	endIf
	return
endIf
var object buttons = doc.selectNodes(gfjBackButton)
if buttons.length == 1
	GfjArmQuietBack()
	var object back = buttons.item(0)
	var string id = GetGMailNodeAttribute(back, "fsID")
	if id && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(id))
		gbGfjBackRequested = true
	elif GfjSendOnControl(back)
		gbGfjBackRequested = true
	endIf
elif GfjThreadList(doc)
	GfjArmQuietBack()
	gbGfjBackRequested = true
	SilentlyToggleVPC(0)
	TypeKey("u")
endIf
EndFunction

void function GfjRunJob()
giGfjTimer = 0
if !giGfjJob return endIf
if giGfjJob == gfjSendConfirmWait
	GfjCheckSendConfirmResult()
	return
endIf
if giGfjJob == gfjChooserResult || giGfjJob == gfjAttachmentResult ||
	giGfjJob == gfjDraftResult || giGfjJob == gfjFolderResult
	if GfjInGmail() && GetAppMainWindow(GetFocus()) == ghGfjBrowser
		ghGfjDocument = GetFocus()
		var int resultJob = giGfjJob
		if resultJob != gfjDraftResult GfjCancelJob() endIf
		if resultJob == gfjAttachmentResult
			GfjOpenAttachment()
		elif resultJob == gfjDraftResult
			GfjApplyDraftChoice()
		elif resultJob == gfjFolderResult
			GfjOpenFolder()
		elif gsGfjChooserKey
			GfjReadMessage(gsGfjChooserKey, true)
		else
			GfjGoBackToList()
		endIf
	elif giGfjAttempts > 1
		giGfjAttempts = giGfjAttempts - 1
		giGfjTimer = ScheduleFunction("GfjRunJob", 2)
	else
		var int timedOutResult = giGfjJob
		GfjCancelJob()
		if timedOutResult == gfjDraftResult
			Say("Could not return to the Gmail draft.", ot_error)
		endIf
	endIf
	return
endIf
if !GfjInGmail() || GetAppMainWindow(GetFocus()) != ghGfjBrowser
	if gbGfjWaitForBrowser && giGfjAttempts > 1
		giGfjAttempts = giGfjAttempts - 1
		giGfjTimer = ScheduleFunction("GfjRunJob", 2)
		return
	endIf
	GfjCancelJob()
	return
endIf
if gbGfjWaitForBrowser
	gbGfjWaitForBrowser = false
	ghGfjDocument = GetFocus()
	giGfjAttempts = 50
endIf
if giGfjJob == gfjFastDelete
	if GfjRunFastDelete() return endIf
elif giGfjJob == gfjDraftActivate
	if GfjRunDraftActivate() return endIf
elif giGfjJob == gfjDraftField
	if GfjRunDraftFieldJump() return endIf
elif giGfjJob == gfjSendConfirmed
	if GfjRunConfirmedSend() return endIf
elif giGfjJob == gfjComposeField
	if GfjInEditor()
		gbGfjComposeSavedVPC = false
		if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
			DevirtualizeConversationMessage()
		endIf
		if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
			SilentlyToggleVPC(0)
		endIf
		giGfjComposeConfirm = giGfjComposeConfirm + 1
		if giGfjComposeConfirm >= 2
			giGfjComposeConfirm = 0
			GfjCancelJob()
			return
		endIf
	else
		giGfjComposeConfirm = 0
	endIf
else
	var object doc = GetFSXMLDomDocUnrestricted()
	if giGfjJob == gfjVerifyMessage && !doc
		; Returning from a modal can leave unrestricted XML unavailable while the focused shell is live.
		doc = GetFSXMLDomDoc()
		if !doc && giGfjAttempts == 45 && GetFocusedGMailThreadMessageID() && !GfjInEditor()
			GfjEnsureVirtualCursor()
			Refresh()
		endIf
	endIf
	if giGfjJob == gfjReadConversation
		if GfjInEditor()
			; Opening a draft row launches Compose instead of a conversation reader.
			gbGfjAutoRead = false
			GfjCancelJob()
			return
		endIf
		gsGfjReaderDiag = "no document"
		if !doc doc = GetFSXMLDomDoc() endIf
		if !doc && giGfjAttempts == 55 && GetFocusedGMailThreadMessageID() && !GfjInEditor()
			; Rebuild a stale virtual buffer once after Chrome enters the message.
			GfjEnsureVirtualCursor()
			Refresh()
		endIf
		if doc gsGfjReaderDiag = "no thread" endIf
	endIf
	if doc
		if giGfjJob == gfjThread || giGfjJob == gfjAttachments
			if !gbGfjExpandRequested
				var object activeMessage = GfjFocusedMessage(doc)
				var string activeKey = GfjMessageKey(activeMessage)
				if activeKey
					gsGfjCurrentMessage = activeKey
					gsGfjThreadAnchorHeading = GfjMessageHeading(activeMessage)
				endIf
			endIf
			if GfjDoThread(doc) return endIf
		elif giGfjJob == gfjVerifyMessage
			var object activeReader = GfjFocusedMessage(doc)
			; The XML cursor may still be on the closed editor. Check the live shell
			; against both the requested key and the native focused message ID.
			if GfjMessageKey(activeReader) != gsGfjRequestedMessage
				var int focusedID = GetFocusedGMailThreadMessageID()
				var object readerThread = GfjThreadList(doc)
				if focusedID && readerThread
					var object requested = GfjMessageByKey(readerThread.selectNodes(gfjShells), gsGfjRequestedMessage)
					var string requestedID = GetGMailNodeAttribute(requested, "fsID")
					if requestedID && hexToDec(requestedID) == focusedID
						activeReader = requested
					endIf
				endIf
			endIf
			if GfjMessageKey(activeReader) == gsGfjRequestedMessage
				gsGfjCurrentMessage = gsGfjRequestedMessage
				if GfjPositionAtBody(activeReader, doc)
					; Leave the first line audible after a chooser selection.
					var int finishViewerRead = gbGfjProbeViewerReadPending
					gbGfjProbeViewerReadPending = false
					GfjCancelJob()
					if finishViewerRead GfjCompleteProbeViewerRead(doc, activeReader) endIf
					return
				endIf
			endIf
		elif giGfjJob == gfjListCompose
			var object composeThread = GfjThreadList(doc)
			if composeThread && composeThread.selectSingleNode(gfjReadingBody)
				giGfjBodySettleWait = giGfjBodySettleWait + 1
				if GetFocusedGMailThreadMessageID() || giGfjBodySettleWait >= 4
					var string cKey = gsGfjPendingComposeKey
					gsGfjPendingComposeKey = cscNull
					gbGfjComposeSavedVPC = false
					if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
						DevirtualizeConversationMessage()
					endIf
					if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
						SilentlyToggleVPC(0)
					endIf
					if cKey
						TypeKey(cKey)
						GfjStartJob(gfjComposeField)
					else
						GfjCancelJob()
					endIf
					return
				endIf
			endIf
		elif giGfjJob == gfjReadConversation
			var object thread = GfjThreadList(doc)
			if thread
				gsGfjReaderDiag = "no shell"
				if GfjOnSearchRoute() gbGfjReadingSearchResult = true endIf
				var object initialReader
				if !gbGfjReadingSearchResult initialReader = GfjFocusedMessage(doc) endIf
				if !initialReader && gsGfjSavedReturnMessage
					initialReader = GfjMessageByKey(thread.selectNodes(gfjShells), gsGfjSavedReturnMessage)
				endIf
				if !initialReader && gbGfjReadingSearchResult
					var object resultShells = thread.selectNodes(gfjShells)
					if resultShells.length == 1 && !doc.selectSingleNode(gfjExpandAll)
						initialReader = resultShells.item(0)
					else
						var int announceChoice = !gbGfjSearchNeedsMessageChoice
						gbGfjSearchNeedsMessageChoice = true
						gbGfjAutoRead = false
						gsGfjReaderDiag = "search message choice"
						GfjCancelJob()
						if announceChoice Say("Gmail found a conversation. Use Alt Shift T to choose a message.", ot_screen_message) endIf
						return
					endIf
				endIf
				if !initialReader && !gbGfjReadingSearchResult
					initialReader = thread.selectSingleNode("(" + gfjShells + "[" + gfjBodyMarker + "])[last()]")
				endIf
				if initialReader && GfjPositionAtBody(initialReader, doc)
					gsGfjCurrentMessage = GfjMessageKey(initialReader)
					gsGfjSavedReturnMessage = cscNull
					gbGfjAutoRead = false
					var int finishViewerReturn = gbGfjProbeViewerReadPending
					gbGfjProbeViewerReadPending = false
					GfjCancelJob()
					if finishViewerReturn GfjCompleteProbeViewerRead(doc, initialReader) endIf
					return
				endIf
			endIf
		elif giGfjJob == gfjFolderExpand
			if GetFocus() != ghGfjDocument
				GfjCancelJob()
				return
			endIf
			if doc.selectSingleNode(gfjTrashLink) || giGfjAttempts <= 1
				GfjCancelJob()
				GfjFolderDialog()
				return
			endIf
		elif giGfjJob == gfjResumeList
			if GetFocus() == ghGfjOriginDocument &&
				(!gsGfjSearchReturningPath || GetDocumentPath() == gsGfjSearchReturningPath) && GfjRestoreRow(doc)
				if gbGfjMoveTempSelected
					gbGfjMoveTempSelected = false
					gbGfjListHasSelection = false
					var object resumeRow = GetGMailFocusedGridRow(doc)
					if resumeRow && resumeRow.selectSingleNode("(.//CheckBox)[1][@checked='true' or @aria-checked='true']")
						GfjArmDeleteFeedback(true)
						GfjToggleRow(resumeRow)
					endIf
				endIf
				GfjCancelJob()
				GfjForgetConversation()
				return
			endIf
		elif giGfjJob == gfjReturn
			if GfjRestoreRow(doc)
				GfjCancelJob()
				GfjForgetConversation()
				return
			endIf
			GfjInvokeBack(doc)
		elif giGfjJob == gfjManage
			if GfjRunManagement(doc) return endIf
		elif giGfjJob == gfjListFocus
			if GfjCompleteListFocus(doc) return endIf
		endIf
	endIf
endIf
giGfjAttempts = giGfjAttempts - 1
if giGfjAttempts > 0
	giGfjTimer = ScheduleFunction("GfjRunJob", 1)
else
	if giGfjJob == gfjThread || giGfjJob == gfjAttachments
		Say("JAWS could not identify every message. The Gmail conversation is still open.", ot_error)
		if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
	elif giGfjJob == gfjComposeField
		if gbGfjComposeSavedVPC && !IsVirtualPCCursor() SilentlyToggleVPC(1) endIf
		gbGfjComposeSavedVPC = false
		Say("JAWS could not find a compose field. Press Tab to reach it.", ot_error)
	elif giGfjJob == gfjVerifyMessage
		Say("JAWS could not verify focus on the selected message.", ot_error)
	elif giGfjJob == gfjListCompose
		gsGfjPendingComposeKey = cscNull
		Say("JAWS could not open the reply editor for that message.", ot_error)
	elif giGfjJob == gfjReadConversation
		if !gbGfjAutoRead
			Say("JAWS could not find the message body. Use Tab to reach the message.", ot_error)
		endIf
		gbGfjAutoRead = false
	elif giGfjJob == gfjManage
		GfjManagementTimedOut()
	elif giGfjJob == gfjFastDelete
		GfjFastDeleteTimedOut()
	elif giGfjJob == gfjDraftActivate
		GfjDraftActivateTimedOut()
	elif giGfjJob == gfjDraftField
		GfjDraftFieldTimedOut()
	elif giGfjJob == gfjSendConfirmed
		GfjConfirmedSendTimedOut()
	elif giGfjJob == gfjListFocus
		GfjListFocusTimedOut()
	elif giGfjJob == gfjResumeList && gsGfjReturnPrefix
		Say(gsGfjReturnPrefix, ot_screen_message)
		GfjForgetConversation()
	else
		Say("JAWS could not restore the original conversation row.", ot_error)
		if gbConversationMessageIsVirtualized RestoreConversationMessageRestriction() endIf
		GfjForgetConversation()
	endIf
	GfjCancelJob()
endIf
EndFunction

void function GfjStartJob(int job)
GfjCancelSearchSort()
GfjCancelJob()
ghGfjDocument = GetFocus()
ghGfjBrowser = GetAppMainWindow(ghGfjDocument)
giGfjJob = job
giGfjAttempts = 50
giGfjMinimum = 0
giGfjBodySettleWait = 0
giGfjComposeConfirm = 0
gbGfjBodyShellFocused = false
gbGfjBodyRestricted = false
gbGfjExpandRequested = false
gsGfjThreadAnchorHeading = cscNull
giGfjTimer = ScheduleFunction("GfjRunJob", 1)
EndFunction

int function GfjOpenInboxRow(int job)
if gbGfjSuspended || !IsOnWebPage() || GfjInConversationReader() || !GfjCanNavigate() return false endIf
var object row = GfjRememberRow()
if !row return false endIf
GfjClearSavedReturnPosition(true)
var int hasBtb = StringContains(" " + GetGMailNodeAttribute(row, "class") + " ", " btb ")
var object liveUiaRow = FSUIAGetFocusedElement()
if liveUiaRow && (liveUiaRow.ariaRole == "row" || liveUiaRow.controlType == UIA_DataItemControlTypeId) &&
	!StringContains(" " + liveUiaRow.className + " ", " btb ")
	hasBtb = false
endIf
var object subjectLink = row.selectSingleNode("(TableCell[@role='gridcell']//Link)[1]")
var string linkID = GetGMailNodeAttribute(subjectLink, "fsID")
var object subjectText = row.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' bog ')])[1]")
var string textID = GetGMailNodeAttribute(subjectText, "fsID")
var object subjectCell = row.selectSingleNode("(.//TableCell[@role='gridcell'][.//*[contains(concat(' ',@class,' '),' bog ')]])[1]")
if !subjectCell subjectCell = row.selectSingleNode("(TableCell[@role='gridcell'])[2]") endIf
var string cellID = GetGMailNodeAttribute(subjectCell, "fsID")
GfjStartJob(job)
if job == gfjReadConversation
	gbGfjReadingSearchResult = GfjSearchResultsTitle()
	giGfjAttempts = 60
	gsGfjReaderDiag = "row"
endIf
if linkID && PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(linkID))
	return true
endIf
if !hasBtb
	; Native Enter opens Gmail's stale btb cursor row instead of a row focused via UIA/Home/End/PageUp/PageDown.
	if textID
		var int textDec = hexToDec(textID)
		PerformActionOnElementWithID(Action_makeVisible, textDec)
		if PerformActionOnElementWithID(Action_leftMouseClick, textDec) ||
			PerformActionOnElementWithID(Action_doDefaultAction, textDec)
			return true
		endIf
	endIf
	if cellID
		var int cellDec = hexToDec(cellID)
		PerformActionOnElementWithID(Action_makeVisible, cellDec)
		if PerformActionOnElementWithID(Action_leftMouseClick, cellDec) ||
			PerformActionOnElementWithID(Action_doDefaultAction, cellDec)
			return true
		endIf
	endIf
	GfjCancelJob()
	return false
endIf
if subjectLink && GfjSendOnControl(subjectLink)
	return true
endIf
if !SetFocusToGMailXMLDomElement(row)
	GfjCancelJob()
	return false
endIf
SilentlyToggleVPC(0)
TypeKey("Enter")
return true
EndFunction

int function GfjHandleEnter()
if !gbGfjSuspended && !InHJDialog() && !UserBufferIsActive() && IsOnWebPage() && !IsVirtualPCCursor() &&
	GetObjectSubtypeCode() == wt_row && GfjInGmail() &&
	!GfjTitleMatchesFolder(StringLower(GetWindowName(GetAppMainWindow(GetFocus()))), "drafts") &&
	GfjOpenInboxRow(gfjReadConversation)
	return true
endIf
return false
EndFunction

; Intercept Enter strictly on focused Gmail message rows; pass physical Enter directly to Chrome dialogs (including Chrome's Profile dialog) when VPC is off, and delegate to PerformScript Enter() in VPC/JAWS dialogs.
Script Enter ()
if GfjHandleEnter() return endIf
if InHJDialog() || UserBufferIsActive() || IsVirtualPCCursor()
	PerformScript Enter()
elif GetCurrentScriptKeyName()
	GfjObserveSearchSubmit()
	TypeCurrentScriptKey()
else
	TypeKey("Enter")
endIf
EndScript

Script GfjOpenThread ()
gbGfjThreadFromList = true
if GfjOpenInboxRow(gfjThread) return endIf
gbGfjThreadFromList = false
if IsVirtualPCCursor()
	PerformScript SayNextCharacter()
else
	TypeCurrentScriptKey()
endIf
EndScript

Script GfjThreadChooser ()
if !GfjCanNavigate() return endIf
var object doc = GetFSXMLDomDocUnrestricted()
if GfjThreadList(doc)
	gbGfjThreadFromList = false
	GfjStartJob(gfjThread)
endIf
EndScript

Script GfjBack ()
GfjCancelSearchSort()
GfjClearSearchEntry()
if UserBufferIsActive()
	if gbGfjHelpViewerActive
		gbGfjHelpViewerActive = false
		UserBufferDeactivate()
		if !gbGfjHelpPrevVpc
			if IsVirtualPCCursor()
				SilentlyToggleVPC(0)
			endIf
			if gbGfjHelpFromList && GetObjectSubtypeCode() != wt_row
				GfjVerifyListFocus()
			endIf
		endIf
		return
	endIf
	PerformScript UpALevel()
	return
endIf
if ghGfjMoveDocument && ghGfjMoveDocument == GetFocus() && GfjInGmail() && !gbGfjSuspended
	var object moveFocus = FSUIAGetFocusedElement()
	if IsFocusOnMenu() || (moveFocus && (StringContainsCaseInsensitive(moveFocus.name, "Move-to") || StringContainsCaseInsensitive(moveFocus.name, "Label as")))
		ghGfjMoveDocument = Null()
		TypeKey("Escape")
		GfjStartJob(gfjResumeList)
		return
	endIf
	ghGfjMoveDocument = Null()
	gbGfjMoveTempSelected = false
endIf
if ghGfjSearchDocument && ghGfjSearchDocument == GetFocus() && GfjInGmail() && !gbGfjSuspended
	var object searchFocus = FSUIAGetFocusedElement()
	if searchFocus && GfjInEditor() &&
		(StringContainsCaseInsensitive(searchFocus.name, "Search") || StringContainsCaseInsensitive(searchFocus.name, "Ask Gmail"))
		ghGfjSearchDocument = Null()
		TypeKey("Escape")
		GfjStartJob(gfjResumeList)
		return
	endIf
endIf
var object doc
if !gbGfjSuspended && GfjInGmail() && !IsFocusOnMenu()
	doc = GetFSXMLDomDocUnrestricted()
	if GfjDraftPrompt(gfjPromptClose, doc) return endIf
endIf
if !GfjCanNavigate()
	PerformScript UpALevel()
	return
endIf
if giGfjJob
	var int pending = giGfjJob
	GfjCancelJob()
	if gbConversationMessageIsVirtualized && !IsVirtualDocumentViewRestricted()
		RestoreConversationMessageRestriction()
	endIf
	if pending != gfjVerifyMessage && pending != gfjReadConversation return endIf
endIf
if !doc doc = GetFSXMLDomDocUnrestricted() endIf
var object thread = GfjThreadList(doc)
if GetFocusedGMailThreadMessageID() || thread
	if gbGfjReadFromChooser && thread && (!gsGfjCurrentMessage || GfjMessageByKey(thread.selectNodes(gfjShells), gsGfjCurrentMessage))
		GfjStartJob(gfjThread)
	else
		GfjGoBackToList(doc)
	endIf
else
	if GfjExitSearchResults(doc) return endIf
	PerformScript UpALevel()
endIf
EndScript

; Capture the reader before devirtualizing. Do not reuse the application-switch snapshot.
void function GfjRememberComposeOrigin()
gsGfjComposeOriginMessage = cscNull
gsGfjComposeOriginFingerprint = cscNull
gsGfjComposeOriginAccount = cscNull
gsGfjComposeOriginPath = cscNull
gsGfjComposeOriginLineText = cscNull
gsGfjComposeOriginNode = cscNull
giGfjComposeOriginLine = 0
ghGfjComposeOriginDocument = Null()
GfjClearPersistedComposeOrigin()
if (!GfjInConversationReader() && !GetFocusedGMailThreadMessageID()) || GfjInEditor() return endIf
if IsVirtualDocumentViewRestricted()
	gsGfjComposeOriginLineText = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
	gsGfjComposeOriginNode = GetGMailNodeAttribute(GetFSXMLElementNode(), "fsID")
	giGfjComposeOriginLine = GfjGetVirtualLineNumber()
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object message = GfjFocusedMessage(doc)
var string key = GfjMessageKey(message)
if !key key = gsGfjCurrentMessage endIf
var string fp = GfjRvMessageFingerprint(doc, message)
if !fp fp = gsGfjNativeReaderFingerprint endIf
if !key && !fp return endIf
gsGfjComposeOriginMessage = key
gsGfjComposeOriginFingerprint = fp
ghGfjComposeOriginDocument = GetFocus()
gsGfjComposeOriginAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(ghGfjComposeOriginDocument)))
gsGfjComposeOriginPath = GfjNormalizeConversationPath(GetDocumentPath())
gbGfjComposeOriginChooser = gbGfjReadFromChooser
; Persist minimal window/TTL-bound origin identity across external modal transitions
; (e.g. GmailConfirmSend.ps1) without writing email body text to disk.
IniWriteString("NativeOrigin", "Fp", gsGfjComposeOriginFingerprint, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Account", gsGfjComposeOriginAccount, "GmailForJAWS.ini")
var string privatePath
if gsGfjComposeOriginPath privatePath = "opaque:" + GfjRvOpaqueHash(gsGfjComposeOriginPath) endIf
IniWriteString("NativeOrigin", "Path", privatePath, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Line", giGfjComposeOriginLine, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Chooser", gbGfjComposeOriginChooser, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "BrowserHwnd", IntToString(GetAppMainWindow(ghGfjComposeOriginDocument)), "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "DocHwnd", IntToString(ghGfjComposeOriginDocument), "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "SavedAt", GetTickCount(), "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Pending", 1, "GmailForJAWS.ini")
EndFunction

void function GfjClearPersistedComposeOrigin()
IniWriteInteger("NativeOrigin", "Pending", 0, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Fp", cscNull, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Account", cscNull, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "Path", cscNull, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Line", 0, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "LineText", cscNull, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "Chooser", 0, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "BrowserHwnd", cscNull, "GmailForJAWS.ini")
IniWriteString("NativeOrigin", "DocHwnd", cscNull, "GmailForJAWS.ini")
IniWriteInteger("NativeOrigin", "SavedAt", 0, "GmailForJAWS.ini")
EndFunction

int function GfjRestoreComposeOrigin()
var string origin = gsGfjComposeOriginMessage
var string originFp = gsGfjComposeOriginFingerprint
var string originAccount = gsGfjComposeOriginAccount
var string originPath = gsGfjComposeOriginPath
var int originLine = giGfjComposeOriginLine
var string originLineText = gsGfjComposeOriginLineText
var string originNode = gsGfjComposeOriginNode
var int originChooser = gbGfjComposeOriginChooser
var handle originDoc = ghGfjComposeOriginDocument
gsGfjComposeOriginMessage = cscNull
gsGfjComposeOriginFingerprint = cscNull
gsGfjComposeOriginAccount = cscNull
gsGfjComposeOriginPath = cscNull
var int usedPersisted = false
if StringIsBlank(originFp) && IniReadInteger("NativeOrigin", "Pending", 0, "GmailForJAWS.ini") == 1
	var string savedBrowser = IniReadString("NativeOrigin", "BrowserHwnd", cscNull, "GmailForJAWS.ini")
	var string savedDoc = IniReadString("NativeOrigin", "DocHwnd", cscNull, "GmailForJAWS.ini")
	var int savedAt = IniReadInteger("NativeOrigin", "SavedAt", 0, "GmailForJAWS.ini")
	var int age = GetTickCount() - savedAt
	if savedBrowser && savedBrowser == IntToString(GetAppMainWindow(GetFocus())) &&
		savedDoc && savedDoc == IntToString(GetFocus()) &&
		savedAt > 0 && age >= 0 && age <= 300000
		originFp = IniReadString("NativeOrigin", "Fp", cscNull, "GmailForJAWS.ini")
		originAccount = IniReadString("NativeOrigin", "Account", cscNull, "GmailForJAWS.ini")
		originPath = IniReadString("NativeOrigin", "Path", cscNull, "GmailForJAWS.ini")
		originLine = IniReadInteger("NativeOrigin", "Line", 0, "GmailForJAWS.ini")
		originChooser = IniReadInteger("NativeOrigin", "Chooser", 0, "GmailForJAWS.ini")
		usedPersisted = true
	else
		GfjSendTrace("origin-persisted-stale-or-hwnd-mismatch")
	endIf
endIf
GfjClearPersistedComposeOrigin()
if (!origin && !originFp) || (!usedPersisted && GetFocus() != originDoc) || GfjInEditor() || IsFocusOnMenu()
	if !origin && !originFp
		GfjSendTrace("origin-empty")
	elif !usedPersisted && GetFocus() != originDoc
		GfjSendTrace("origin-document-changed")
	elif GfjInEditor()
		GfjSendTrace("origin-editor")
	else
		GfjSendTrace("origin-menu")
	endIf
	return false
endIf
var string curAccount = GfjRvExtractAccountFromTitle(GetWindowName(GetAppMainWindow(GetFocus())))
var string curPath = GfjNormalizeConversationPath(GetDocumentPath())
if usedPersisted && curPath && StringStartsWith(originPath, "opaque:")
	curPath = "opaque:" + GfjRvOpaqueHash(curPath)
endIf
if StringIsBlank(originAccount) || curAccount != originAccount ||
	StringIsBlank(originPath) || curPath != originPath
	GfjSendTrace("origin-context-mismatch")
	return false
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !doc doc = GetFSXMLDomDoc() endIf
var object thread = GfjThreadList(doc)
if !thread
	if !doc
		GfjSendTrace("origin-xml-missing")
	else
		GfjSendTrace("origin-thread-missing")
	endIf
	return false
endIf
; Require unambiguous fingerprint resolution; never fall back to a weaker or volatile identifier
; if fingerprint resolution is ambiguous, missing, or volatile (fsID:).
if StringIsBlank(originFp) || StringStartsWith(originFp, "fsID:")
	GfjSendTrace("origin-volatile-or-empty-fp")
	return false
endIf
var object message = GfjRvResolveVerifiedShell(doc, 0, originFp)
if !message
	GfjSendTrace("origin-key-missing")
	return false
endIf
var string freshKey = GfjMessageKey(message)
if !freshKey
	GfjSendTrace("origin-fresh-key-missing")
	return false
endIf
ghGfjDocument = GetFocus()
GfjReadMessage(freshKey, originChooser)
if giGfjJob != gfjVerifyMessage
	GfjSendTrace("origin-read-failed")
	return false
endIf
GfjSendTrace("origin-read-queued")
gsGfjSavedReturnMessage = freshKey
giGfjSavedReturnLineNum = originLine
gsGfjSavedReturnLineText = originLineText
gsGfjSavedReturnNode = originNode
return true
EndFunction

void function GfjComposeShortcut(string nativeKey, string original, int needsMessage)
if needsMessage && gbGfjSearchNeedsMessageChoice && !gsGfjCurrentMessage && GfjCanNavigate() && GfjOnSearchRoute()
	Say("Use Alt Shift T to choose the message before replying or forwarding.", ot_screen_message)
	return
endIf
GfjRememberComposeOrigin()
if GfjCanNavigate() &&
	(!needsMessage || GetFocusedGMailThreadMessageID() || GfjThreadList(GetFSXMLDomDocUnrestricted()))
	gbGfjComposeSavedVPC = IsVirtualPCCursor()
	if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
		DevirtualizeConversationMessage()
	endIf
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	TypeKey(nativeKey)
	GfjStartJob(gfjComposeField)
elif needsMessage && !gbGfjSuspended && GfjCanNavigate() && !GfjInConversationReader() && !GfjInEditor() &&
	!IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row &&
	!GfjTitleMatchesFolder(StringLower(GetWindowName(GetAppMainWindow(GetFocus()))), "drafts")
	if GfjSearchResultsTitle()
		Say("Open the search result and verify the message before replying or forwarding.", ot_screen_message)
		return
	endIf
	; Direct Reply / Reply All / Forward from a focused Inbox list row (Outlook-style).
	gsGfjPendingComposeKey = nativeKey
	if GfjOpenInboxRow(gfjListCompose)
		return
	endIf
	gsGfjPendingComposeKey = cscNull
else
	if original == "Control+F" && IsVirtualPCCursor()
		PerformScript VirtualFind()
	elif needsMessage && GfjCanNavigate() && (original == "Control+R" || original == "Control+Shift+R")
		Say("Open a conversation to reply or focus a message row.", ot_screen_message)
	else
		TypeKey(original)
	endIf
endIf
EndFunction

string function GfjConversationSubject(object ByRef doc)
if !doc return cscNull endIf
var object h = doc.selectSingleNode("(//MainRegion//*[self::Heading or self::H2 or @role='heading'][contains(concat(' ',@class,' '),' hP ')])[1]")
if !h h = doc.selectSingleNode("(//MainRegion//*[self::Heading or @role='heading'][@aria-level='2' or @FSTag='H2' or @FSTag='h2'])[1]") endIf
var string subj = GfjNodeName(h)
if subj return subj endIf
var string title = GetWindowName(GetAppMainWindow(GetFocus()))
var int dashPos = StringContains(title, " - ")
if dashPos > 1 return StringTrimLeadingAndTrailingBlanks(StringLeft(title, dashPos - 1)) endIf
return cscNull
EndFunction

string function GfjHeaderFieldValue(object ByRef doc, object ByRef shell, int fieldNum)
if fieldNum == 1
	; From
	var object sender = shell.selectSingleNode("(" + gfjSenderSpan + ")[1]")
	var string sName = GfjNodeName(sender)
	var string sEmail = GetGMailNodeAttribute(sender, "email")
	var object sDate = shell.selectSingleNode(gfjDate)
	if !sName sName = GfjMessageSender(shell, sDate) endIf
	if sEmail && sName && !StringContainsCaseInsensitive(sName, sEmail)
		return sName + " <" + sEmail + ">"
	endIf
	if sName return sName endIf
	return sEmail
elif fieldNum == 2
	; Date / Time
	var object dateNode = shell.selectSingleNode(gfjDate)
	var string dTitle = GetGMailNodeAttribute(dateNode, "title")
	if dTitle return dTitle endIf
	return GfjNodeName(dateNode)
elif fieldNum == 3
	; To
	var object toNodes = shell.selectNodes(".//*[contains(concat(' ',@class,' '),' g2 ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])]")
	var string toList = cscNull
	if toNodes && toNodes.length
		var object tn
		ForEach tn in toNodes
			var string part = GfjNodeName(tn)
			var string addr = GetGMailNodeAttribute(tn, "email")
			if addr && part && !StringContainsCaseInsensitive(part, addr)
				part = part + " <" + addr + ">"
			elif !part
				part = addr
			endIf
			if part
				if toList toList = toList + ", " endIf
				toList = toList + part
			endIf
		EndForEach
	endIf
	if toList return toList endIf
	var object toSpan = shell.selectSingleNode("(.//*[contains(concat(' ',@class,' '),' hb ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]")
	var string hbText = GfjNodeName(toSpan)
	if hbText return hbText endIf
	var object toFallback = shell.selectSingleNode("(.//*[starts-with(normalize-space(@fsText),'to ') and not(ancestor::*[contains(concat(' ',@class,' '),' a3s ')])])[1]")
	return GfjNodeName(toFallback)
elif fieldNum == 4
	; CC (visible in expanded details table when present)
	var object ccCell = shell.selectSingleNode("(.//*[(self::TableRow or @role='row') and .//*[contains(translate(@fsText,'CC','cc'),'cc:')]]//*[self::TableCell or @role='cell'][last()])[1]")
	if ccCell return GfjNodeName(ccCell) endIf
	return cscNull
elif fieldNum == 5
	; Subject
	return GfjConversationSubject(doc)
endIf
return cscNull
EndFunction

void function GfjCacheMessageHeaders(object ByRef doc, object ByRef shell)
if !doc || !shell return endIf
ghGfjHdrCacheDoc = GetFocus()
var string sId = GetGMailNodeAttribute(shell, "fsID")
giGfjHdrCacheShellID = 0
if sId giGfjHdrCacheShellID = hexToDec(sId) endIf
gsGfjHdrCacheKey = GfjMessageKey(shell)
gsGfjHdrCacheFrom = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 1))
gsGfjHdrCacheDate = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 2))
gsGfjHdrCacheTo = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 3))
gsGfjHdrCacheCc = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 4))
gsGfjHdrCacheSubject = StringTrimLeadingAndTrailingBlanks(GfjHeaderFieldValue(doc, shell, 5))
EndFunction

int function GfjHasValidHeaderCache()
if !ghGfjHdrCacheDoc || GetFocus() != ghGfjHdrCacheDoc return false endIf
var int focusedID = GetFocusedGMailThreadMessageID()
if focusedID && giGfjHdrCacheShellID && focusedID == giGfjHdrCacheShellID
	return true
endIf
if gbConversationMessageIsVirtualized && gsGfjHdrCacheKey && gsGfjCurrentMessage &&
	gsGfjHdrCacheKey == gsGfjCurrentMessage
	return true
endIf
return false
EndFunction

string function GfjCachedHeaderValue(int fieldNum)
if fieldNum == 1 return gsGfjHdrCacheFrom
elif fieldNum == 2 return gsGfjHdrCacheDate
elif fieldNum == 3 return gsGfjHdrCacheTo
elif fieldNum == 4 return gsGfjHdrCacheCc
elif fieldNum == 5 return gsGfjHdrCacheSubject
endIf
return cscNull
EndFunction

void function GfjSpeakHeaderField(int fieldNum, string label)
if gbGfjSuspended || !GfjInGmail() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var string val
if GfjHasValidHeaderCache()
	val = GfjCachedHeaderValue(fieldNum)
else
	var object doc = GetFSXMLDomDocUnrestricted()
	var object thread = GfjThreadList(doc)
	if !thread && !GetFocusedGMailThreadMessageID()
		if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
		return
	endIf
	var object shell = GfjFocusedMessage(doc)
	if !shell && thread && !GetFocusedGMailThreadMessageID()
		var object expanded = thread.selectNodes(gfjShells + "[" + gfjBodyMarker + "]")
		if expanded && expanded.length == 1
			shell = expanded.item(0)
		endIf
	endIf
	if !shell
		Say("No open message header found.", ot_screen_message)
		return
	endIf
	GfjCacheMessageHeaders(doc, shell)
	val = GfjCachedHeaderValue(fieldNum)
endIf
if !val
	Say(label + ": not shown.", ot_screen_message)
	return
endIf
if IsSameScript()
	CopyToClipboard(val)
	Say("Copied " + label + ": " + val, ot_screen_message)
else
	Say(label + ": " + val, ot_screen_message)
endIf
EndFunction

Script GfjHeaderFrom ()
if GfjTryDraftFieldJump(1) return endIf
GfjSpeakHeaderField(1, "From")
EndScript

; Read-only diagnostic transport. A production action also needs an authenticated viewer session.
int function GfjProbeViewerDocumentMatches()
return GfjInGmail() && GetFocus() == ghGfjProbeViewerDocument &&
	GetAppMainWindow(GetFocus()) == ghGfjProbeViewerBrowser &&
	GetWindowName(ghGfjProbeViewerBrowser) == gsGfjProbeViewerOriginTitle
EndFunction

void function GfjCompleteProbeViewerRead(object ByRef doc, object ByRef shell)
gbGfjProbeViewerReadPending = false
var int started = giGfjProbeViewerStarted
giGfjProbeViewerStarted = 0
if !started || GetTickCount() - giGfjProbeViewerRequestedAt > 3000 || !GfjProbeViewerDocumentMatches()
	GfjSendTrace("viewer-route-document-rejected-ready")
	return
endIf
if GetFocusedGMailThreadMessageID() != giGfjProbeViewerOriginID
	GfjSendTrace("viewer-route-native-message-rejected")
	return
endIf
; The auto-reader may supply the virtual cursor's shell. Resolve the captured
; key independently and require agreement with the currently focused native ID.
var object target = shell
if GfjMessageKey(target) != gsGfjProbeViewerOriginKey
	var object thread = GfjThreadList(doc)
	if thread target = GfjMessageByKey(thread.selectNodes(gfjShells), gsGfjProbeViewerOriginKey) endIf
endIf
if !target || GfjMessageKey(target) != gsGfjProbeViewerOriginKey ||
	hexToDec(GetGMailNodeAttribute(target, "fsID")) != giGfjProbeViewerOriginID
	GfjSendTrace("viewer-route-message-key-rejected")
	return
endIf
GfjSendTrace("viewer-route-origin-verified")
var string date = GfjHeaderFieldValue(doc, target, 2)
if date Say("Date: " + date, ot_screen_message) endIf
EndFunction

void function GfjProbeViewerReadOrigin()
if !giGfjProbeViewerStarted || GetTickCount() - giGfjProbeViewerStarted > 120000 || !GfjProbeViewerDocumentMatches()
	giGfjProbeViewerStarted = 0
	gbGfjProbeViewerReadPending = false
	GfjSendTrace("viewer-route-document-rejected")
	return
endIf
giGfjProbeViewerRequestedAt = GetTickCount()
if giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage
	gbGfjProbeViewerReadPending = true
	GfjSendTrace("viewer-route-await-reader")
	return
endIf
var object doc = GetFSXMLDomDoc()
var object shell = GfjFocusedMessage(doc)
GfjCompleteProbeViewerRead(doc, shell)
EndFunction

void function GfjProbeViewerMetadataOrigin()
; A prior buffer name can survive Escape. Only the live marker can authorize the handoff.
if !gsGfjProbeViewerSessionName || !UserBufferIsActive() ||
	UserBufferWindowName() != gsGfjProbeViewerSessionName
	GfjSendTrace("viewer-metadata-unavailable")
	gsGfjProbeViewerSessionName = cscNull
	giGfjProbeViewerStarted = 0
	return
endIf
gsGfjProbeViewerSessionName = cscNull
GfjSendTrace("viewer-metadata-matched")
GfjProbeViewerReadOrigin()
EndFunction

int function GfjRememberViewerProbeOrigin()
if !GfjInGmail() || UserBufferIsActiveResultsViewer() || UserBufferIsActive() || giGfjJob ||
	!gbConversationMessageIsVirtualized || !gsGfjCurrentMessage
	return false
endIf
var int originID = GetFocusedGMailThreadMessageID()
if !originID || originID != giGfjReaderShellID return false endIf
ghGfjProbeViewerDocument = GetFocus()
ghGfjProbeViewerBrowser = GetAppMainWindow(ghGfjProbeViewerDocument)
gsGfjProbeViewerOriginTitle = GetWindowName(ghGfjProbeViewerBrowser)
gsGfjProbeViewerOriginKey = gsGfjCurrentMessage
giGfjProbeViewerOriginID = originID
giGfjProbeViewerStarted = GetTickCount()
gbGfjProbeViewerReadPending = false
giGfjProbeViewerToken = giGfjProbeViewerStarted
gsGfjProbeViewerSessionName = "Gmail route session " + IntToString(giGfjProbeViewerToken)
gsGfjProbeFixtureHtml = cscNull
return true
EndFunction

void function GfjOpenViewerRouteProbe(int mode)
if !GfjRememberViewerProbeOrigin() return endIf
var string functionName = "GfjProbeViewerReadOrigin"
if mode == 1
	functionName = "GfjProbeViewerMetadataOrigin"
endIf
var string callback = "SetFocusToWindowAndScheduleFunction(" + IntToString(ghGfjProbeViewerDocument) +
	",\"" + functionName + "\",3000)"
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail route diagnostic")
UserBufferAddTextResultsViewer("Read original message date", callback, "Read original message date")
if mode == 1
	UserBufferActivateEx(gsGfjProbeViewerSessionName, "Gmail route", 0, 0)
else
	UserBufferActivate()
endIf
EndFunction

Script GfjProbeViewerRoute ()
GfjOpenViewerRouteProbe(0)
EndScript

Script GfjProbeViewerMetadataRoute ()
GfjOpenViewerRouteProbe(1)
EndScript

void function GfjProbeShowFixtureHtml()
UserBufferClearResultsViewer()
UpdateResultsViewerTitle("Gmail verified fixture diagnostic")
UserBufferAddTextResultsViewer(gsGfjProbeFixtureHtml)
UserBufferActivate()
EndFunction

Script GfjProbeOpenVerifiedFixture ()
; The developer harness independently verifies the exact fixture with UIA and CF_HTML.
; This diagnostic renders only a fixed and inert representation of that fixture.
var string text = GetTextFromClipboard()
text = StringReplaceSubStrings(text, MakeCharacterFromValue(13), "")
text = StringTrimLeadingAndTrailingBlanks(StringReplaceSubStrings(text, MakeCharacterFromValue(10), " "))
if text != "ALPHA FIRST BRAVO MIDDLE CHARLIE LAST" || !GfjRememberViewerProbeOrigin() return endIf
gsGfjProbeFixtureHtml = "<html><body><div>ALPHA FIRST<br>BRAVO MIDDLE<br>CHARLIE LAST</div></body></html>"
GfjProbeShowFixtureHtml()
EndScript

Script GfjProbeRebuildVerifiedFixture ()
if gsGfjProbeFixtureHtml && !UserBufferIsActiveResultsViewer() && !UserBufferIsActive() && !giGfjJob &&
	GfjProbeViewerDocumentMatches() && gsGfjCurrentMessage == gsGfjProbeViewerOriginKey &&
	GetFocusedGMailThreadMessageID() == giGfjProbeViewerOriginID
	GfjProbeShowFixtureHtml()
endIf
EndScript

Script GfjHeaderOrFolders ()
if GfjTryDraftFieldJump(2) return endIf
if !gbGfjSuspended && GfjInGmail() && GfjCanNavigate()
	if gbConversationMessageIsVirtualized || GetFocusedGMailThreadMessageID()
		GfjSpeakHeaderField(2, "Date")
		return
	endIf
	var object doc = GetFSXMLDomDocUnrestricted()
	if GfjThreadList(doc)
		GfjSpeakHeaderField(2, "Date")
		return
	endIf
	GfjRunFoldersFromList()
	return
endIf
if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
EndScript

Script GfjHeaderTo ()
if GfjTryDraftFieldJump(3) return endIf
GfjSpeakHeaderField(3, "To")
EndScript

Script GfjHeaderCc ()
if GfjTryDraftFieldJump(4) return endIf
GfjSpeakHeaderField(4, "CC")
EndScript

Script GfjHeaderSubject ()
if GfjTryDraftFieldJump(5) return endIf
GfjSpeakHeaderField(5, "Subject")
EndScript

void function GfjStepThreadMessage(int delta)
if gbGfjSuspended || !GfjInGmail() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
var object thread = GfjThreadList(doc)
if !thread
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object shells = thread.selectNodes(gfjShells)
if !shells || shells.length <= 1
	Say("This conversation has only one message.", ot_screen_message)
	return
endIf
var object cur = GfjFocusedMessage(doc)
var string curKey = GfjMessageKey(cur)
if !curKey curKey = gsGfjCurrentMessage endIf
var int curIdx = 0, int i = 0, object sh
ForEach sh in shells
	i = i + 1
	if curKey && GfjMessageKey(sh) == curKey
		curIdx = i
	endIf
EndForEach
if !curIdx curIdx = shells.length endIf
var int nextIdx = curIdx + delta
if nextIdx < 1
	Say("First message in conversation.", ot_screen_message)
	return
endIf
if nextIdx > shells.length
	Say("Last message in conversation.", ot_screen_message)
	return
endIf
GfjClearSavedReturnPosition(true)
GfjClearHeaderCache()
var object targetShell = shells.item(nextIdx - 1)
var string targetKey = GfjMessageKey(targetShell)
var object targetDate = targetShell.selectSingleNode(gfjDate)
var string sender = GfjMessageSender(targetShell, targetDate)
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
gsGfjCurrentMessage = targetKey
gsGfjRequestedMessage = targetKey
gsGfjRequestedHeading = GfjMessageHeading(targetShell)
var string statusPrefix = "Message " + IntToString(nextIdx) + " of " + IntToString(shells.length)
if sender statusPrefix = statusPrefix + ", " + sender endIf
Say(statusPrefix, ot_screen_message)
; Focus the requested shell before touching its virtual cursor.
var string targetID = GetGMailNodeAttribute(targetShell, "fsID")
if targetID
	if !targetShell.selectSingleNode(gfjReadingBody)
		var object expandButton = doc.selectSingleNode(gfjExpandAll)
		var string expandButtonID = GetGMailNodeAttribute(expandButton, "fsID")
		if expandButtonID
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(expandButtonID))
		else
			PerformActionOnElementWithID(Action_doDefaultAction, hexToDec(targetID))
		endIf
	endIf
	SetFocusToGMailXMLDomElement(targetShell)
endIf
GfjStartJob(gfjVerifyMessage)
EndFunction

Script GfjPriorThreadMessage ()
GfjStepThreadMessage(-1)
EndScript

Script GfjNextThreadMessage ()
GfjStepThreadMessage(1)
EndScript

void function GfjStepConversation(int delta)
if gbGfjSuspended || !GfjInGmail() || !GfjCanNavigate()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if !GfjThreadList(doc) && !GetFocusedGMailThreadMessageID()
	if GetCurrentScriptKeyName() TypeCurrentScriptKey() endIf
	return
endIf
GfjClearSavedReturnPosition(true)
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	DevirtualizeConversationMessage()
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
gbGfjReadFromChooser = false
gsGfjCurrentMessage = cscNull
if delta > 0
	TypeKey("j")
else
	TypeKey("k")
endIf
gbGfjAutoRead = false
GfjStartJob(gfjReadConversation)
giGfjAttempts = 60
EndFunction

Script GfjNextConversation ()
GfjStepConversation(1)
EndScript

Script GfjPriorConversation ()
GfjStepConversation(-1)
EndScript

int function GfjHandleBrailleObjectName(int nSubtypeCode)
if nSubtypeCode != wt_row || gbGfjSuspended || IsVirtualPCCursor() || !GfjInGmail()
	return false
endIf
var int curRowID = GetObjectIA2UniqueID(0)
if curRowID && curRowID == giGfjBrailleRowID && gsGfjBrailleRowText
	BrailleAddString(gsGfjBrailleRowText, GetCursorCol(), GetCursorRow(), 0)
	return true
endIf
var string cached = StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA))
if cached
	if curRowID
		giGfjBrailleRowID = curRowID
		gsGfjBrailleRowText = cached
	endIf
	BrailleAddString(cached, GetCursorCol(), GetCursorRow(), 0)
	return true
endIf
return false
EndFunction

int function BrailleAddObjectName(int nSubtypeCode)
if GfjHandleBrailleObjectName(nSubtypeCode) return true endIf
return BrailleAddObjectName(nSubtypeCode)
EndFunction

Script GfjCompose ()
GfjComposeShortcut("c", "Control+N", false)
EndScript

Script GfjNewBrowserWindow ()
if InHJDialog() || UserBufferIsActive() return endIf
TypeKey("Control+N")
EndScript

Script GfjReply ()
GfjComposeShortcut("r", "Control+R", true)
EndScript

Script GfjReplyAll ()
GfjComposeShortcut("a", "Control+Shift+R", true)
EndScript

Script GfjForward ()
GfjComposeShortcut("f", "Control+F", true)
EndScript

int function GfjShouldKeepVirtualCursor()
if gbGfjSuspended || InHJDialog() || UserBufferIsActive() return true endIf
if !IsVirtualPCCursor() && GetObjectSubtypeCode() == wt_row return false endIf
if GfjInEditor() || GfjInInlineDraft() return false endIf
if giGfjJob == gfjComposeField || giGfjJob == gfjListCompose || giGfjJob == gfjDraftField return false endIf
if gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted() return true endIf
if giGfjJob == gfjReadConversation || giGfjJob == gfjVerifyMessage || giGfjReaderSettlingTimer return true endIf
if GetFocusedGMailThreadMessageID() return true endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc && GfjThreadList(doc) return true endIf
return false
EndFunction

int function GfjRestoreReturnFocus()
if gbGfjSuspended || giGfjJob || InHJDialog() || UserBufferIsActive() || IsFocusOnMenu() || !GfjInGmail()
	return false
endIf
var int sub = GetObjectSubtypeCode()
if sub == wt_row return false endIf
if GfjInEditor() || GfjInInlineDraft()
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	return true
endIf
if gbGfjReturnPending && GetFocus() == ghGfjReaderBodyDocument && gsGfjReaderAnchorMessage &&
	GetWindowName(GetAppMainWindow(GetFocus())) == gsGfjReaderBodyTitle &&
	GetFocusedGMailThreadMessageID() == giGfjReaderShellID
	gsGfjRequestedMessage = gsGfjReaderAnchorMessage
	gsGfjSavedReturnMessage = gsGfjReaderAnchorMessage
	gsGfjSavedReturnNode = gsGfjReaderAnchorNode
	gsGfjSavedReturnLineText = gsGfjReaderAnchorText
	giGfjSavedReturnLineNum = giGfjReaderAnchorRow
	gbGfjReturnPending = false
	GfjStartJob(gfjVerifyMessage)
	GfjSendTrace("app-anchor-restore")
	return true
endIf
if gbConversationMessageIsVirtualized && IsVirtualDocumentViewRestricted() && IsVirtualPCCursor()
	return true
endIf
var object doc = GetFSXMLDomDocUnrestricted()
if doc && GfjHasOpenDraft(doc)
	if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
		SilentlyToggleVPC(0)
	endIf
	if sub == wt_document || (sub == wt_groupBox && StringIsBlank(GetObjectName()))
		GfjFocusOpenDraftBody(doc)
	endIf
	return true
endIf
if GetFocusedGMailThreadMessageID() || (doc && GfjThreadList(doc))
	GfjLoadSavedSessionForReturn()
	gbGfjAutoRead = false
	gsGfjReaderDiag = "return"
	GfjStartJob(gfjReadConversation)
	giGfjAttempts = 30
	return true
endIf
return false
EndFunction

int function GfjGetVirtualLineNumber()
var int row = GetCursorRow()
if row > 0 return row endIf
var int n = 1
while n < 3000 && PriorLine()
	n = n + 1
endWhile
return n
EndFunction

int function GfjRestoreSavedVirtualLine(int targetLine, string targetText)
if targetLine < 1 return false endIf
if !GotoLineNumber(targetLine) return false endIf
if !targetText return true endIf
var string cur = StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160)
if cur == targetText return true endIf
; Relative timestamps ("5 minutes ago") can shift lines, so look nearby for the exact saved line.
var int d = 1
while d <= 12
	if GotoLineNumber(targetLine + d)
		if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText return true endIf
	endIf
	if targetLine - d >= 1 && GotoLineNumber(targetLine - d)
		if StringLeft(StringTrimLeadingAndTrailingBlanks(GetLine()), 160) == targetText return true endIf
	endIf
	d = d + 1
endWhile
return false
EndFunction

void function GfjClearSavedReturnPosition(optional int clearIni)
gsGfjSavedReturnNode = cscNull
giGfjSavedReturnLineNum = 0
gsGfjSavedReturnLineText = cscNull
gbGfjReturnPending = false
if giGfjReturnTimer
	UnScheduleFunction(giGfjReturnTimer)
	giGfjReturnTimer = 0
endIf
giGfjReturnTries = 0
if clearIni
	IniWriteString("Session", "LastLineNum", "0", gfjConfirmIni, true)
endIf
EndFunction

void function GfjLoadSavedSessionForReturn()
var string curTitle = GetWindowName(GetAppMainWindow(GetFocus()))
var string savedTitle = IniReadString("Session", "LastWindowTitle", cscNull, gfjConfirmIni)
if curTitle && savedTitle && curTitle == savedTitle
	gsGfjSavedReturnMessage = IniReadString("Session", "LastMessageKey", cscNull, gfjConfirmIni)
	if gbGfjReturnPending
		giGfjSavedReturnLineNum = StringToInt(IniReadString("Session", "LastLineNum", "0", gfjConfirmIni))
		gsGfjSavedReturnLineText = IniReadString("Session", "LastLineText", cscNull, gfjConfirmIni)
	endIf
else
	gsGfjSavedReturnMessage = cscNull
	giGfjSavedReturnLineNum = 0
	gsGfjSavedReturnLineText = cscNull
endIf
EndFunction

void function GfjScheduleReturnRestore(optional int ticks)
if giGfjReturnTimer
	UnScheduleFunction(giGfjReturnTimer)
endIf
if !ticks ticks = 3 endIf
giGfjReturnTimer = ScheduleFunction("GfjRunReturnRestore", ticks)
EndFunction

void function GfjRunReturnRestore()
giGfjReturnTimer = 0
if !gbGfjReturnPending || gbGfjSuspended return endIf
giGfjReturnTries = giGfjReturnTries + 1
if giGfjReturnTries > 30
	GfjClearSavedReturnPosition()
	return
endIf
; Chrome and a large Workspace page (Chat panel) can take a while to expose the document again.
if !GfjInGmail() || giGfjJob || InHJDialog() || UserBufferIsActive()
	GfjScheduleReturnRestore(4)
	return
endIf
if GetObjectSubtypeCode() == wt_row || GfjInEditor() || GfjInInlineDraft() || IsFocusOnMenu()
	GfjClearSavedReturnPosition()
	return
endIf
if gbConversationMessageIsVirtualized && IsVirtualDocumentViewRestricted() && IsVirtualPCCursor()
	GfjClearSavedReturnPosition()
	return
endIf
GfjRestoreReturnFocus()
GfjScheduleReturnRestore(4)
EndFunction

void function GfjOnAutoFinish()
GfjSendTrace("auto-finish")
GfjRestoreManageSpeech()
if !gbGfjSuspended && gbConversationMessageIsVirtualized && gsGfjCurrentMessage
	var handle savedDoc = ghGfjReaderBodyDocument
	var string winTitle = gsGfjReaderBodyTitle
	if winTitle
		IniWriteString("Session", "LastMessageKey", gsGfjCurrentMessage, gfjConfirmIni, false)
		IniWriteString("Session", "LastWindowTitle", winTitle, gfjConfirmIni, false)
		var int lineNum = 0
		var string lineText = cscNull
		if GetFocus() == savedDoc GfjRememberReaderAnchor() endIf
		if gsGfjReaderAnchorMessage == gsGfjCurrentMessage
			lineText = gsGfjReaderAnchorText
			lineNum = giGfjReaderAnchorRow
		endIf
		IniWriteString("Session", "LastLineNum", IntToString(lineNum), gfjConfirmIni, false)
		IniWriteString("Session", "LastLineText", lineText, gfjConfirmIni, true)
		gbGfjReturnPending = true
	endIf
endIf
EndFunction

void function GfjRunVpcOffGuard()
giGfjVpcOffTimer = 0
if !GfjInGmail()
	giGfjVpcOffPasses = 0
	return
endIf
if GfjRestoreReturnFocus()
	giGfjVpcOffPasses = 0
	return
endIf
if GfjShouldKeepVirtualCursor()
	giGfjVpcOffPasses = 0
	return
endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
if !giGfjJob && !GfjInEditor() && !IsFocusOnMenu() &&
	(GetObjectSubtypeCode() == wt_document || (GetObjectSubtypeCode() == wt_groupBox && StringIsBlank(GetObjectName())))
	GfjVerifyListFocus()
endIf
if giGfjVpcOffPasses > 1
	giGfjVpcOffPasses = giGfjVpcOffPasses - 1
	giGfjVpcOffTimer = ScheduleFunction("GfjRunVpcOffGuard", 4)
else
	giGfjVpcOffPasses = 0
endIf
EndFunction

void function GfjScheduleVpcOff()
if giGfjVpcOffTimer
	UnScheduleFunction(giGfjVpcOffTimer)
	giGfjVpcOffTimer = 0
endIf
if !GfjInGmail() return endIf
if GfjRestoreReturnFocus() return endIf
if GfjShouldKeepVirtualCursor() return endIf
if IsVirtualPCCursor() || GetJcfOption(OPT_VIRTUAL_PC_CURSOR) != 0
	SilentlyToggleVPC(0)
endIf
giGfjVpcOffPasses = 6
giGfjVpcOffTimer = ScheduleFunction("GfjRunVpcOffGuard", 4)
EndFunction

void function GfjOnAutoStart()
GfjSendTrace("auto-start")
ghGfjLastAutoOffDoc = Null()
gbGfjGmailCursorSynced = false
if GfjRvTryConsumeOnAutoStart() return endIf
if GfjConsumePendingSendConfirm() return endIf
if gbGfjReturnPending && !gbGfjSuspended
	GfjLoadSavedSessionForReturn()
	if !giGfjReturnTimer GfjScheduleReturnRestore(3) endIf
endIf
GfjScheduleVpcOff()
EndFunction

void function AutoStartEvent()
AutoStartEvent()
GfjOnAutoStart()
EndFunction

int function GfjHandleDocumentLoaded()
GfjSendTrace("document-loaded")
GfjSendTrace("document")
if !gbGfjSuspended && GfjInGmail() && !GfjShouldKeepVirtualCursor()
	GfjScheduleVpcOff()
	return true
endIf
return false
EndFunction

void function DocumentLoadedEvent()
if GfjHandleDocumentLoaded() return endIf
DocumentLoadedEvent()
EndFunction

void function GfjBeginVirtualHelp()
if !UserBufferIsActive()
	gbGfjHelpPrevVpc = IsVirtualPCCursor()
	gbGfjHelpFromList = (!gbGfjHelpPrevVpc && !GfjInEditor() && !GfjInInlineDraft() && !gbConversationMessageIsVirtualized && !IsVirtualDocumentViewRestricted() && !GfjSearchEditFocused())
else
	UserBufferDeactivate()
endIf
gbGfjHelpViewerActive = true
UserBufferClear()
EndFunction

void function GfjFinishVirtualHelp()
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndFunction

void function GfjShowHelpCenter()
if UserBufferIsActive()
	gbGfjHelpViewerActive = false
	UserBufferDeactivate()
endIf
var string nl = cscBufferNewLine
var string items =
	"1. Welcome and Quick Start" + LIST_ITEM_SEPARATOR +
	"2. Reading Email, Headers, and Threads" + LIST_ITEM_SEPARATOR +
	"3. Searching Gmail (Most Recent, Operators, and Conversations)" + LIST_ITEM_SEPARATOR +
	"4. Writing, Replies, Drafts, and Attachments" + LIST_ITEM_SEPARATOR +
	"5. Organizing Email, Selection, and Folders" + LIST_ITEM_SEPARATOR +
	"6. Complete Gmail Keyboard Reference" + LIST_ITEM_SEPARATOR +
	"7. Troubleshooting and Frequently Asked Questions" + LIST_ITEM_SEPARATOR +
	"8. Compatibility, Privacy, and Version Info"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS 1.1.40 - Help Center", false, 1)
if choice < 1
	if !gbGfjHelpPrevVpc && IsVirtualPCCursor()
		SilentlyToggleVPC(0)
	endIf
	return
endIf
if choice == 6
	GfjHandleHotKeyHelp()
	return
endIf
GfjBeginVirtualHelp()
if choice == 1
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - WELCOME & QUICK START" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close and return to Gmail." + nl + nl)
	UserBufferAddText("WHAT THIS PRODUCT DOES" + nl)
	UserBufferAddText("Google Workspace for JAWS enhances native Gmail and Google Calendar in Chrome and Edge using script-only JAWS domain scripting." + nl)
	UserBufferAddText("It delivers a fast, Outlook-style desktop experience with automatic Virtual PC Cursor management and zero companion apps." + nl)
	UserBufferAddText("Note: Independent community project, not affiliated with Google, Microsoft, or Freedom Scientific." + nl + nl)
	UserBufferAddText("EVERYDAY GMAIL ESSENTIALS" + nl)
	UserBufferAddText("- Verify active scripts: JAWS Key+Q should announce Gmail standalone 1.1.40." + nl)
	UserBufferAddText("- Enable Gmail Keyboard Shortcuts once in Gmail Settings -> General." + nl)
	UserBufferAddText("- Move through messages: Up Arrow and Down Arrow (Home, End, Page Up, Page Down)." + nl)
	UserBufferAddText("- Open and read a message: Enter (restricts Virtual Cursor to body line 1)." + nl)
	UserBufferAddText("- Read headers: Alt+1 (From), Alt+2 (Date), Alt+3 (To), Alt+4 (CC), Alt+5 (Subject); double-tap copies." + nl)
	UserBufferAddText("- Reply / Reply All / Forward: Ctrl+R / Ctrl+Shift+R / Ctrl+F." + nl)
	UserBufferAddText("- Compose new email: Ctrl+N (Tab moves To -> Subject -> Body -> Send; Ctrl+Enter sends)." + nl)
	UserBufferAddText("- Search Gmail: Ctrl+E, type query, press Enter. Press Alt+Shift+E for Most recent sort." + nl)
	UserBufferAddText("- Close or return: Escape returns to your exact list row, or prompts Keep / Save / Discard in a draft." + nl)
	UserBufferAddText("- Open this Help Center anytime: Alt+Shift+F1 (or press JAWS Key+H or JAWS Key+F1 twice)." + nl)
	UserBufferAddText("- Pause enhancements anytime: Alt+Shift+L toggles standard Gmail behavior." + nl + nl)
	UserBufferAddText("For complete chapters and 24 step-by-step tutorials, open docs\\USER_GUIDE.html from Start Menu or portable folder." + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
elif choice == 2
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - READING EMAIL & THREADS" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
	UserBufferAddText("IMPROVED NATIVE GMAIL READER (DEFAULT)" + nl)
	UserBufferAddText("Enter opens the message at body line 1 with Virtual PC Cursor restricted strictly to the message body." + nl)
	UserBufferAddText("Standard JAWS reading works natively: Up/Down, Say All (JAWS Key+Down), H, 1-6, K, T, P, L, and Braille." + nl + nl)
	UserBufferAddText("INSTANT CACHED HEADERS" + nl)
	UserBufferAddText("- Alt+1: From header (double-tap copies to clipboard)." + nl)
	UserBufferAddText("- Alt+2: Date and Time inside a message (double-tap copies; opens Folders in a list)." + nl)
	UserBufferAddText("- Alt+3: To recipients (double-tap copies)." + nl)
	UserBufferAddText("- Alt+4: CC recipients (double-tap copies)." + nl)
	UserBufferAddText("- Alt+5: Subject line (double-tap copies)." + nl + nl)
	UserBufferAddText("CONVERSATIONS & THREAD CHOOSER" + nl)
	UserBufferAddText("Right Arrow on a list row or Alt+Shift+T in an open conversation lists every message with sender and date." + nl)
	UserBufferAddText("When opened from Search Results, each chooser item also includes a short body preview snippet." + nl)
	UserBufferAddText("Use Alt+Up/Alt+Down to step between messages, or Ctrl+Comma / Ctrl+Period for adjacent conversations." + nl + nl)
	UserBufferAddText("OPTIONAL RESULTS VIEWER FALLBACK" + nl)
	UserBufferAddText("Press Alt+Shift+R to toggle between the default Improved Native Reader and the optional Results Viewer." + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
elif choice == 3
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - SEARCHING GMAIL" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
	UserBufferAddText("QUICK SEARCH" + nl)
	UserBufferAddText("Press Ctrl+E to focus Search mail and select any previous query. Type your search and press Enter." + nl)
	UserBufferAddText("Press Right Arrow first to edit the existing query, or Escape to cancel and return to your row." + nl + nl)
	UserBufferAddText("MOST RECENT VS MOST RELEVANT SORTING" + nl)
	UserBufferAddText("Gmail defaults to Most relevant, which can place older conversations ahead of newer emails." + nl)
	UserBufferAddText("To switch to newest-first, press Alt+Shift+E on a result row, arrow to Most recent, and press Enter." + nl)
	UserBufferAddText("Gmail remembers Most recent across Inbox navigation and subsequent searches in that account." + nl + nl)
	UserBufferAddText("ADVANCED SEARCH & OPERATORS" + nl)
	UserBufferAddText("Press Alt+Shift+O to open Gmail's native Advanced search options directly on From (Escape cancels)." + nl)
	UserBufferAddText("- Exact phrase: \"quarterly budget\"   |   Exclude words: invoice -paid" + nl)
	UserBufferAddText("- Date range: after:2026/12/01 before:2026/12/15 or newer_than:7d" + nl)
	UserBufferAddText("- Attachments: has:attachment filename:pdf   |   Scope: in:inbox is:unread or in:anywhere" + nl + nl)
	UserBufferAddText("FINDING AN OLDER MATCHING MESSAGE IN A CONVERSATION" + nl)
	UserBufferAddText("On multi-message search results, Reply/Forward is paused until you choose a message with Alt+Shift+T." + nl)
	UserBufferAddText("Each chooser entry shows sender, date, and a short body preview snippet. Escape returns to Search Results." + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
elif choice == 4
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - WRITING, REPLIES, DRAFTS & ATTACHMENTS" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
	UserBufferAddText("STARTING A MESSAGE" + nl)
	UserBufferAddText("- Ctrl+N: New message (lands in To recipients)." + nl)
	UserBufferAddText("- Ctrl+R: Reply (works in the reader and directly from the Inbox list)." + nl)
	UserBufferAddText("- Ctrl+Shift+R: Reply All.   |   Ctrl+F: Forward (lands in To recipients)." + nl + nl)
	UserBufferAddText("NAVIGATING COMPOSE FIELDS" + nl)
	UserBufferAddText("Native Tab moves cleanly through To -> Subject -> Message Body -> Send. Direct jumps:" + nl)
	UserBufferAddText("- Alt+1: To (speaks existing recipient chips)   |   Alt+2: CC   |   Alt+3: BCC" + nl)
	UserBufferAddText("- Alt+4: Subject (standalone Compose)   |   Alt+5: Message Body" + nl + nl)
	UserBufferAddText("ATTACHMENTS, SENDING & DRAFTS" + nl)
	UserBufferAddText("- Alt+Shift+A: Attach files (double-tap announces attached filenames)." + nl)
	UserBufferAddText("- Ctrl+Enter: Confirm and send (waits for positive Gmail confirmation; Alt+Shift+C toggles prompt)." + nl)
	UserBufferAddText("- Escape in a draft: Opens Keep editing / Save draft / Discard draft so unsaved text is never lost." + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
elif choice == 5
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - ORGANIZING EMAIL & FOLDERS" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
	UserBufferAddText("SELECTING MESSAGES" + nl)
	UserBufferAddText("- Ctrl+Space: Toggle selection on focused conversation." + nl)
	UserBufferAddText("- Shift+Up / Shift+Down: Extend or shrink contiguous selection range." + nl)
	UserBufferAddText("- Ctrl+Up / Ctrl+Down: Move focus without clearing selection." + nl)
	UserBufferAddText("- Alt+Shift+S: Announce folder, row position, unread count, and selection count." + nl + nl)
	UserBufferAddText("ACTIONS (APPLY TO SELECTED MESSAGES, OR FOCUSED MESSAGE IF NONE SELECTED)" + nl)
	UserBufferAddText("- Ctrl+Shift+A: Archive   |   Delete or Ctrl+D: Trash (confirms permanent delete in Trash/Spam/Drafts)" + nl)
	UserBufferAddText("- Ctrl+Q / Ctrl+U: Mark read / Mark unread   |   Ctrl+Shift+S: Star   |   Ctrl+Shift+J: Report spam" + nl)
	UserBufferAddText("- Ctrl+Shift+V: Move to folder/label   |   Ctrl+Shift+L: Labels   |   Alt+Shift+U: Undo" + nl)
	UserBufferAddText("- Ctrl+Shift+I: Jump to Inbox   |   Alt+2 (in list): Folders & Labels picker" + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
elif choice == 7
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - TROUBLESHOOTING & FAQS" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
	UserBufferAddText("- Hearing stock Gmail or Chrome? Restart JAWS and verify Chrome/Gmail customizations are enabled." + nl)
	UserBufferAddText("- Enter not opening a message? Enable Gmail Keyboard Shortcuts in Gmail Settings -> General." + nl)
	UserBufferAddText("- Missing a recent email in search? Press Alt+Shift+E on Search Results, choose Most recent, press Enter." + nl)
	UserBufferAddText("- Search opened a thread instead of the matching email? Press Alt+Shift+T for preview snippets." + nl)
	UserBufferAddText("- Hearing web chrome in a list? Press JAWS Key+Z to turn Virtual Cursor off, or Ctrl+Shift+I for Inbox." + nl)
	UserBufferAddText("- Need standard Gmail temporarily? Press Alt+Shift+L to suspend or resume enhancements anytime." + nl)
	UserBufferAddText("- Need diagnostic info for support? Press Ctrl+Shift+F12 (no PowerShell required for daily use)." + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
else
	UserBufferAddText("GOOGLE WORKSPACE FOR JAWS 1.1.40 - COMPATIBILITY, PRIVACY & VERSION" + nl)
	UserBufferAddText("Press Up and Down Arrow to read, or Escape to close." + nl + nl)
	UserBufferAddText("- Version: Google Workspace for JAWS 1.1.40 (Gmail, Google Calendar, optional Workspace Launcher)." + nl)
	UserBufferAddText("- Deployment: Script-only extraction into JAWS user settings - zero companion apps or browser extensions." + nl)
	UserBufferAddText("- Privacy: Zero readable email prose or search query text is ever written to GmailForJAWS.ini." + nl)
	UserBufferAddText("- Live-verified: Windows + Google Chrome + JAWS 2027 (enu, Desktop layout)." + nl)
	UserBufferAddText("- Compiled & install/rollback-verified: JAWS 2026 (enu). Edge, JAWS 2024/2025, Braille & Laptop noted in USER_GUIDE.html." + nl)
	UserBufferAddText("- Known limitation: Automatic silent flipping of Gmail's native Sort radio is not supported; use Alt+Shift+E." + nl + nl)
	UserBufferAddText("Press Escape to close this Help Center topic.")
endIf
GfjFinishVirtualHelp()
EndFunction

Script GfjHelpCenter ()
if gbGfjSuspended || (!GfjInGmail() && !(UserBufferIsActive() && gbGfjHelpViewerActive))
	TypeCurrentScriptKey()
	return
endIf
GfjShowHelpCenter()
EndScript

int function GfjHandleHotKeyHelp()
if UserBufferIsActive() && gbGfjHelpViewerActive && IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
if gbGfjSuspended || !GfjInGmail() return false endIf
if IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
var string nl = cscBufferNewLine
GfjBeginVirtualHelp()
UserBufferAddText("Google Workspace for JAWS 1.1.40 - Gmail Keyboard Reference" + nl)
UserBufferAddText("Press Up and Down Arrow to read, Escape to close, or press Alt+Shift+F1 (or JAWS Key+H twice) for the Help Center." + nl + nl)
UserBufferAddText("CONTEXT-DEPENDENT SHORTCUTS AT A GLANCE" + nl)
UserBufferAddText("  Alt+1: Read From (Reader) or Jump to To field (Compose)" + nl)
UserBufferAddText("  Alt+2: Open Folders & Labels (List), Read Date/Time (Reader), or Jump to CC (Compose)" + nl)
UserBufferAddText("  Alt+3: Read To (Reader) or Jump to BCC (Compose)" + nl)
UserBufferAddText("  Alt+4: Read CC (Reader) or Jump to Subject (Compose)" + nl)
UserBufferAddText("  Alt+5: Read Subject (Reader) or Jump to Message Body (Compose)" + nl + nl)
UserBufferAddText("MESSAGE LIST & SEARCH RESULTS NAVIGATION" + nl)
UserBufferAddText("  Up Arrow / Down Arrow: Move one conversation (single-spoken, clears selection)" + nl)
UserBufferAddText("  Home / End: Jump to first or last conversation on the current page" + nl)
UserBufferAddText("  Page Up / Page Down: Move up or down 10 conversations" + nl)
UserBufferAddText("  Ctrl+Shift+U: Jump to the next unread conversation (wraps to top)" + nl)
UserBufferAddText("  Alt+Shift+S: Announce folder/search status, row position, unread count, selection, and sort mode" + nl)
UserBufferAddText("  Ctrl+Space: Toggle selection on the focused conversation" + nl)
UserBufferAddText("  Shift+Up Arrow / Shift+Down Arrow: Extend or shrink contiguous multi-message selection" + nl)
UserBufferAddText("  Ctrl+Up Arrow / Ctrl+Down Arrow: Move focus without clearing existing selection" + nl)
UserBufferAddText("  Enter: Open message in Improved Native Reader at body line 1 (opens Drafts in Compose)" + nl)
UserBufferAddText("  Right Arrow: Open Thread Chooser on multi-message conversations" + nl + nl)
UserBufferAddText("READING MESSAGES, THREADS & ATTACHMENTS" + nl)
UserBufferAddText("  Up / Down / SayAll (JAWS Key+Down): Read message body (restricted to open message)" + nl)
UserBufferAddText("  H, 1-6, P, K, T, L: Standard JAWS Quick Navigation inside the open message" + nl)
UserBufferAddText("  Alt+1 through Alt+5: Read From, Date, To, CC, Subject (double-tap copies to clipboard)" + nl)
UserBufferAddText("  Alt+Up Arrow / Alt+Down Arrow: Move to previous or next message in the open conversation" + nl)
UserBufferAddText("  Ctrl+Comma / Ctrl+Period: Move to previous or next conversation without leaving reader" + nl)
UserBufferAddText("  Alt+Shift+T: Open Thread Chooser (lists every message with sender, date, and search preview)" + nl)
UserBufferAddText("  Alt+Shift+H: List and preview attachments across the conversation" + nl)
UserBufferAddText("  Ctrl+P: Print the open conversation" + nl)
UserBufferAddText("  Alt+Shift+R: Switch between Improved Native Reader (default) and optional Results Viewer" + nl)
UserBufferAddText("  Escape: Return to Thread Chooser or exact originating list row" + nl + nl)
UserBufferAddText("SEARCHING GMAIL & FOLDERS" + nl)
UserBufferAddText("  Ctrl+E: Focus Search mail and select previous query (Escape cancels to originating row)" + nl)
UserBufferAddText("  Alt+Shift+O: Open Gmail's native Advanced search options on From" + nl)
UserBufferAddText("  Alt+Shift+E: Open Gmail's native Sort options (Most recent / Most relevant) on search results" + nl)
UserBufferAddText("  Ctrl+Shift+I: Jump directly to Inbox" + nl)
UserBufferAddText("  Alt+2 (in list): Open Folders & Labels picker (Sent, Drafts, All Mail, Spam, Trash, labels)" + nl + nl)
UserBufferAddText("WRITING EMAIL, REPLIES & DRAFTS" + nl)
UserBufferAddText("  Ctrl+N: Compose a new message (focuses To recipients)" + nl)
UserBufferAddText("  Ctrl+R: Reply to focused message (works in reader and Inbox list)" + nl)
UserBufferAddText("  Ctrl+Shift+R: Reply All" + nl)
UserBufferAddText("  Ctrl+F: Forward (focuses To recipients)" + nl)
UserBufferAddText("  Tab / Shift+Tab (in Compose): Move through To, Subject, Message Body, and Send" + nl)
UserBufferAddText("  Alt+1 through Alt+5 (in draft): Direct jump to To, CC, BCC, Subject, or Message Body" + nl)
UserBufferAddText("  Alt+Shift+A (in draft): Attach files (double-tap announces attached filenames)" + nl)
UserBufferAddText("  Ctrl+Enter: Confirm and send draft (waits for positive Gmail confirmation)" + nl)
UserBufferAddText("  Alt+Shift+C: Toggle Send confirmation dialog on or off" + nl)
UserBufferAddText("  Escape (in draft): Open Keep editing / Save draft / Discard draft prompt" + nl + nl)
UserBufferAddText("ORGANIZING EMAIL" + nl)
UserBufferAddText("  Delete or Ctrl+D: Delete focused or selected message(s) (confirms permanent delete in Trash/Spam/Drafts)" + nl)
UserBufferAddText("  Ctrl+Shift+A: Archive focused or selected message(s)" + nl)
UserBufferAddText("  Ctrl+Shift+S: Star or unstar focused message" + nl)
UserBufferAddText("  Ctrl+Shift+J: Report spam" + nl)
UserBufferAddText("  Ctrl+Q / Ctrl+U: Mark as read / Mark as unread" + nl)
UserBufferAddText("  Ctrl+Shift+V: Move to folder/label" + nl)
UserBufferAddText("  Ctrl+Shift+L: Labels menu" + nl)
UserBufferAddText("  Alt+Shift+U: Undo last Gmail action" + nl + nl)
UserBufferAddText("HELP, LAUNCHER & DIAGNOSTICS" + nl)
UserBufferAddText("  Alt+Shift+F1: Open interactive Help Center directly" + nl)
UserBufferAddText("  JAWS Key+F1: Context-sensitive help (press twice for interactive Help Center)" + nl)
UserBufferAddText("  JAWS Key+H: This Keyboard Reference (press twice for interactive Help Center)" + nl)
UserBufferAddText("  Ctrl+Alt+G: Open optional Google Workspace Launcher (Mail, Calendar, Drive, Contacts, Tasks)" + nl)
UserBufferAddText("  Ctrl+Alt+N: Open a new browser window (keeps Ctrl+N for Compose)" + nl)
UserBufferAddText("  Alt+Shift+L: Temporarily suspend or re-enable Google Workspace for JAWS" + nl)
UserBufferAddText("  Ctrl+Shift+F12: Speak version and live diagnostic status" + nl + nl)
UserBufferAddText("Press Escape to close this Keyboard Reference.")
GfjFinishVirtualHelp()
return true
EndFunction

Script HotKeyHelp ()
if GfjHandleHotKeyHelp() return endIf
PerformScript HotKeyHelp()
EndScript

int function GfjHandleScreenSensitiveHelp()
if UserBufferIsActive() && gbGfjHelpViewerActive && IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
if gbGfjSuspended || !GfjInGmail() return false endIf
if IsSameScript()
	GfjShowHelpCenter()
	return true
endIf
var string nl = cscBufferNewLine
var string header = "Google Workspace for JAWS 1.1.40 - Context-Sensitive Help" + nl + nl
var string body = cscNull
var string fldName = StringLower(StringTrimLeadingAndTrailingBlanks(GetObjectName(SOURCE_CACHED_DATA)))
var int isSearchBox = (GfjSearchEditFocused() || StringContains(fldName, "search mail") || StringContains(fldName, "search in mail") || StringContains(fldName, "search all") || fldName == "search")
if isSearchBox
	body = "CURRENT CONTEXT: Gmail Search Field." + nl +
		"Type your search words or operators (such as \"exact phrase\", -exclude, after:2026/12/01, has:attachment, or from:name) and press Enter to search." + nl +
		"Press Alt+Shift+O to open Gmail's native Advanced search options, or press Escape to cancel search and return to your originating message row."
elif GfjInEditor() || GfjInInlineDraft()
	var object draftBox = GfjUiaDraftContainer()
	var int hasDraftBox = false
	if draftBox hasDraftBox = true endIf
	if !hasDraftBox && (fldName == "from" || fldName == "to" || fldName == "subject" || StringContains(fldName, "has the words") || StringContains(fldName, "doesn't have"))
		body = "CURRENT CONTEXT: Gmail Advanced Search Form." + nl +
			"Use Tab and Shift+Tab to move through From, To, Subject, Has the words, Doesn't have, Size, Date within, Search scope, and Has attachment." + nl +
			"Press Enter on the Search button to run your query, or press Escape to close Advanced Search."
	elif !hasDraftBox && !GfjInInlineDraft()
		body = "CURRENT CONTEXT: Gmail Input Field (" + GetObjectName(SOURCE_CACHED_DATA) + ")." + nl +
			"Type your text and press Enter to submit, Tab to move to the next control, or Escape to close and return to Gmail."
	elif GfjDraftFieldNameMatches(fldName, 1) || GfjDraftFieldNameMatches(fldName, 2) || GfjDraftFieldNameMatches(fldName, 3)
		body = "CURRENT CONTEXT: Gmail Recipient Field (" + GetObjectName(SOURCE_CACHED_DATA) + ")." + nl +
			"Type a name or email address and press Enter to confirm a recipient chip. Use Left and Right Arrow to review or Delete to remove chips." + nl +
			"Use Tab to move to Subject and Message Body, or jump directly with Alt+1 (To), Alt+2 (CC), Alt+3 (BCC), Alt+4 (Subject), and Alt+5 (Message Body). Press Ctrl+Enter to send, or Escape for Keep / Save / Discard."
	elif GfjDraftFieldNameMatches(fldName, 4)
		body = "CURRENT CONTEXT: Gmail Subject Field." + nl +
			"Type the email subject, then press Tab or Alt+5 to move to Message Body. Use Alt+1 through Alt+3 for To, CC, or BCC, Alt+Shift+A to attach files, Ctrl+Enter to send, or Escape for Keep / Save / Discard."
	elif GfjDraftFieldNameMatches(fldName, 5)
		body = "CURRENT CONTEXT: Gmail Message Body." + nl +
			"Type your message freely. Use Alt+1 (To), Alt+2 (CC), Alt+3 (BCC), and Alt+4 (Subject in standalone Compose) to jump to headers. Press Alt+Shift+A to attach files (double-tap lists attached files), Ctrl+Enter to confirm and send, or Escape for Keep editing / Save draft / Discard draft."
	else
		body = "CURRENT CONTEXT: Gmail Compose / Draft Control." + nl +
			"Use Alt+1 (To), Alt+2 (CC), Alt+3 (BCC), Alt+4 (Subject), and Alt+5 (Message Body) to jump directly to draft fields. Press Alt+Shift+A to attach files, Ctrl+Enter to send, or Escape for Keep / Save / Discard."
	endIf
elif gbGfjSearchNeedsMessageChoice && !gsGfjCurrentMessage && GfjOnSearchRoute()
	body = "CURRENT CONTEXT: Search Result Conversation (Message Choice Required)." + nl +
		"Gmail returned a multi-message conversation where an older message may have matched your search. Reply and Forward are paused until you pick a message." + nl +
		"Press Alt+Shift+T to open the Thread Chooser (each item includes sender, date, and a short body preview snippet), or press Escape to return to Search Results."
elif gbConversationMessageIsVirtualized || IsVirtualDocumentViewRestricted()
	body = "CURRENT CONTEXT: Improved Native Gmail Message Reader." + nl +
		"Virtual PC Cursor is restricted to the open message body. Read with Up/Down Arrow, Say All (JAWS Key+Down), or JAWS Quick Navigation (H, 1-6, K, T, L)." + nl +
		"Press Alt+1 (From), Alt+2 (Date), Alt+3 (To), Alt+4 (CC), or Alt+5 (Subject) - double-tap any header to copy it. Press Alt+Up/Down for other messages in this thread, Alt+Shift+T for Thread Chooser, Alt+Shift+H for Attachments, Ctrl+R/Ctrl+Shift+R/Ctrl+F to Reply or Forward, Alt+Shift+R to toggle optional Results Viewer, or Escape to return to your list row."
elif GfjSearchResultsTitle()
	body = "CURRENT CONTEXT: Gmail Search Results List." + nl +
		"Use Up and Down Arrow, Home, End, Page Up, and Page Down to browse results. Press Alt+Shift+E to open Gmail's native Sort options (Most recent / Most relevant), Alt+Shift+O for Advanced Search, Alt+Shift+S for page count and active sort mode, Ctrl+E for a new query, Enter to open a result, or Escape to return to your originating folder row."
else
	var string winTitle = StringLower(GetWindowName(GetAppMainWindow(GetFocus())))
	if StringContains(winTitle, "drafts")
		body = "CURRENT CONTEXT: Gmail Drafts List." + nl +
			"Use Up and Down Arrow to browse drafts. Press Enter to resume editing a draft in Compose, Delete or Ctrl+D to confirm discarding a draft without opening it, Ctrl+N for a new message, Ctrl+Shift+I for Inbox, or Alt+2 for Folders."
	elif StringContains(winTitle, "trash") || StringContains(winTitle, "bin") || StringContains(winTitle, "spam")
		body = "CURRENT CONTEXT: Gmail Trash or Spam List." + nl +
			"Use Up and Down Arrow to browse messages. Delete or Ctrl+D asks for confirmation before permanently deleting items. Press Ctrl+Shift+V to move a message out, Ctrl+Shift+I for Inbox, or Alt+2 for Folders."
	else
		body = "CURRENT CONTEXT: Gmail Message List." + nl +
			"Virtual PC Cursor is off for fast Outlook-style navigation. Use Up/Down Arrow, Ctrl+Shift+U for next unread, Alt+Shift+S for status, Enter to read, Right Arrow for Thread Chooser, Ctrl+N to compose, Ctrl+R to reply directly, Delete or Ctrl+Shift+A to archive, Ctrl+E to search, or Alt+2 for Folders & Labels."
	endIf
endIf
GfjBeginVirtualHelp()
UserBufferAddText(header)
UserBufferAddText(body + nl + nl)
UserBufferAddText("MORE HELP: Press Alt+Shift+F1 for the interactive Help Center, JAWS Key+H for the full Keyboard Reference, or Alt+Shift+L to toggle scripts." + nl)
UserBufferAddText("Press Escape to close this help window.")
GfjFinishVirtualHelp()
return true
EndFunction

Script ScreenSensitiveHelp ()
if GfjHandleScreenSensitiveHelp() return endIf
PerformScript ScreenSensitiveHelp()
EndScript
