param([switch] $SkipLauncherKeyboard)

$ErrorActionPreference = 'Stop'

function Assert-Equal($Actual, $Expected, [string] $Label) {
    if ($Actual -cne $Expected) { throw "$Label expected '$Expected', got '$Actual'." }
}

function Get-Selector([string] $Name) {
    $match = [regex]::Match($source, '(?m)^\s*' + $Name + ' = "([^"]+)"')
    if (!$match.Success) { throw "Missing JAWS XML selector: $Name" }
    return $match.Groups[1].Value
}

$scriptFiles = 'GmailStandalone.jss', 'GmailActions.jss', 'GmailList.jss', 'GmailReaderRv.jss', 'GmailHelp.jss', 'GmailLearn.jss', 'GfjBugReport.jss'
$source = ($scriptFiles | ForEach-Object { Get-Content -LiteralPath (Join-Path $PSScriptRoot $_) -Raw }) -join "`n"
Assert-Equal ($source.Contains('int function GfjIsEmailPreviewPadding(string line)') -and $source.Contains('code == 847 || code == 173') -and $source.Contains('return paddingMarks >= 2')) $true 'Native email preview padding recognizes repeated invisible grapheme joiners and soft hyphens'
Assert-Equal ($source.Contains('if !gbGfjReaderHasPreviewPadding || gbGfjSuspended') -and $source.Contains('GfjMovePastEmailPreviewPadding(-1)') -and $source.Contains('GfjMovePastEmailPreviewPadding(1)')) $true 'Both physical reader arrows use padding handling only for the verified native preheader body'
$audit = Get-Content (Join-Path $PSScriptRoot 'Run-GmailAudit.ps1') -Raw
$null = [scriptblock]::Create($audit)
Assert-Equal ($audit.Contains('31e_UIA_Cleanup_Discard')) $false 'Never discard an arbitrary visible draft'
Assert-Equal ([regex]::Matches($audit, '-match \$auditSubject').Count) 3 'All draft row checks use the current audit subject'
Assert-Equal ($audit.Contains('if (!$disc -or $afterDiscRep.ControlType')) $true 'Stop after an unsuccessful inline discard'
Assert-Equal ($source -match '(?s)if !root && giGfjAttempts > 1\s+;[^\n]+\s+giGfjAttempts = giGfjAttempts - 1\s+giGfjTimer = ScheduleFunction\("GfjRunJob", 4\)\s+return\s+endIf\s+GfjCancelJob\(\)\s+if !root \|\| GfjDraftKey\(root\) != gsGfjDraftControlID') $true 'Retry missing document before rechecking draft identity'
Assert-Equal ($source -match '(?s)if bodyHint && StringContains\(line, bodyHint\)\s+done = true\s+elif StringContains\(line, "more message options"') $true 'Body text wins over header keywords'
Assert-Equal ($source.Contains('stepsAfterHeader')) $false 'Do not advance past unmatched body text'
Assert-Equal ($source.Contains('GetObjectIA2UniqueID(0) == giGfjDraftFocusID') -and $source.Contains('editor.automationId == gsGfjDraftEditorID')) $true 'UIA discard requires both original editor identifiers'
Assert-Equal ($source.Contains('if !doc && giGfjAttempts == 55 && GetFocusedGMailThreadMessageID() && !GfjInEditor()')) $true 'Refresh only once, outside editors'
Assert-Equal ($source -match '(?s)if giGfjJob == gfjReadConversation\s+if GfjInEditor\(\)') $true 'Cancel conversation reader immediately when opening a draft editor'
Assert-Equal ($source -match '(?s)int function GfjHandleEnter\(\).*?if !gbGfjSuspended && !InHJDialog\(\) && !UserBufferIsActive\(\) && IsOnWebPage\(\) && !IsVirtualPCCursor\(\) &&\s+GetObjectSubtypeCode\(\) == wt_row && GfjInGmail\(\) &&\s+!GfjTitleMatchesFolder\([^\r\n]+, "drafts"\)') $true 'Drafts folder Enter falls through to Compose without starting reader timer'
Assert-Equal ($source.Contains('GetObjectSubtypeCode() == wt_document') -and $source.Contains('!GfjThreadList(docRoot)')) $true 'Plain list navigation recovers focus when Chrome drops it to the Inbox document'
Assert-Equal ($source.Contains('if !gbGfjMoveTempSelected && row.selectSingleNode(gfjChecked)')) $true 'Move-to Escape restoration omits misleading Selected prefix while unchecking'
Assert-Equal ($source.Contains('void function GfjClearQuietList()') -and ($source -match '(?s)int function GfjFastUiaArrow\(int step\).*GfjClearQuietList\(\).*neighbor\.SetFocus\(\)')) $true 'Fast list arrows clear any lingering quiet-list timer before moving focus'
Assert-Equal ($source -match '(?s)PerformActionOnElementWithID\(Action_setFocus, rowDec\) return false endIf\s+;[^\r\n]+\s+GfjArmQuietList\(\)') $true 'GfjFocusListRow uses live wt_row+IA2 focus check and refreshes quiet window after Action_setFocus'
Assert-Equal ($source.Contains('void function GfjFinishDraftAction(int mode, int choice)') -and $source.Contains('GfjFinishDraftAction(giGfjDraftPromptMode, giGfjDraftChoice)')) $true 'Draft close announces confirmation and recovers Inbox focus on wt_document'
Assert-Equal ($source -match '(?s)if gbGfjMoveTempSelected.*GfjArmDeleteFeedback\(true\)\s+GfjToggleRow\(resumeRow\)') $true 'Move-to Escape arms delete feedback suppression before unchecking temporary selection'
Assert-Equal ($source.Contains('giGfjFastAction == gfjActionDelete || giGfjFastAction == gfjActionArchive')) $true 'Fast Archive suppresses trailing Gmail live region feedback'
Assert-Equal ($source.Contains('object function GfjFocusedGridRow(object ByRef doc)') -and $source.Contains("Row[@id='") -and $source.Contains('hexToDec(GetGMailNodeAttribute(candidate, "fsID")) == liveIa2') -and $source.Contains('if !hasBtb') -and $source.Contains('Action_leftMouseClick, textDec') -and $source.Contains('Action_leftMouseClick, cellDec')) $true 'Opening a non-btb Inbox row resolves live UIA/IA2/subject row and clicks its own subject without falling back to stale native Enter'
Assert-Equal ($source -match '(?s)var string neighborName = neighbor\.name\s+gbGfjGmailCursorSynced = false\s+GfjArmQuietList\(\)\s+GfjRestoreManageSpeech\(\)\s+GfjResetRange\(\)\s+neighbor\.SetFocus\(\)\s+if neighborName\s+StopSpeech\(\)\s+Say\(neighborName, ot_screen_message\)') $true 'Fast UIA arrow announces non-btb neighbor rows explicitly without silent moves'
Assert-Equal (($source -match '(?s)int function GfjHandleBrailleObjectName\(int nSubtypeCode\)(?:(?!EndFunction).)*GetObjectName\(SOURCE_CACHED_DATA\)(?:(?!EndFunction).)*EndFunction') -and ($source -notmatch '(?s)int function GfjHandleBrailleObjectName\(int nSubtypeCode\)(?:(?!EndFunction).)*(GetFSXMLDomDocUnrestricted|FSUIAGetFocusedElement)')) $true 'BrailleAddObjectName uses zero-IPC cached row name instead of GetFSXMLDomDocUnrestricted or UIA'
Assert-Equal (($source -match '(?s)int function GfjQuietListSpeech\(optional int nLevel\)\s+var int lvlSub = GetObjectSubtypeCode\(SOURCE_CACHED_DATA, nLevel\)') -and ($source -notmatch '(?s)int function GfjQuietListSpeech\(optional int nLevel\)(?:(?!EndFunction).)*(GfjInEditor|GfjInInlineDraft)')) $true 'GfjQuietListSpeech checks cached subtype first with zero UIA calls on arrowing and delete'
Assert-Equal ($source -match '(?s)int function GfjInEditor\(\)(?:(?!FSUIAGetFocusedElement).)*kind == wt_row(?:(?!FSUIAGetFocusedElement).)*return false') $true 'GfjInEditor short-circuits wt_row without cross-process FSUIAGetFocusedElement'
Assert-Equal ($source -match '(?s)int function GfjFastUiaArrow\(int step\)(?:(?!FSUIAGetFocusedElement).)*if gbGfjGmailCursorSynced \|\| StringContains') $true 'GfjFastUiaArrow takes zero-UIA fast path when Gmail btb cursor is synced or in IA2 cache'
Assert-Equal ($source -match '(?s)int function GfjCheckConversationHeading\(\)\s+if GfjHandleInstantDeleteFocus\(\) return true endIf(?:(?!GfjInEditor).)*if subtype == wt_row return false endIf') $true 'GfjCheckConversationHeading runs instant-delete focus first and exits immediately on wt_row without UIA or disk checks'
Assert-Equal ($source.Contains('var int onRow = (liveFocus && (liveFocus.ariaRole == "row" || liveFocus.controlType == UIA_DataItemControlTypeId))') -and $source.Contains('if !onRow') -and $source.Contains('GfjStartJob(gfjResumeList)')) $true 'Draft close checks live UIA row focus and recovers Inbox via gfjResumeList when Compose drops focus to Group/Document'
Assert-Equal ($source.Contains('GetObjectSubtypeCode() == wt_groupBox && StringIsBlank(GetObjectName())')) $true 'Plain list navigation recovers focus from empty wrapper Group as well as wt_document'
Assert-Equal ([regex]::Matches($audit, '(?m)^\s+Confirm-AuditUndo \$target').Count) 3 'Archive and both delete bindings verify restoration'
Assert-Equal ($audit.Contains('$rDelGo.After.Title.Contains($auditSubject)')) $true 'Permanent draft dialog identifies this run'
# Exercise restoration checks with synthetic rows, without initializing UIA or JAWS.
& {
    $ast = [scriptblock]::Create($audit).Ast
    $fn = $ast.Find({param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq 'Confirm-AuditUndo'}, $true)
    . ([scriptblock]::Create($fn.Extent.Text))
    function Log($line) {}
    function Get-AuditRows { 'first','restored' }
    Confirm-AuditUndo 'restored'
    $rejected = $false
    try { Confirm-AuditUndo 'missing' } catch { $rejected = $true }
    Assert-Equal $rejected $true 'Stop when Undo did not restore the target'
}
Assert-Equal ($source.Contains('if GetFocus() != ghGfjReaderBodyDocument || !IsVirtualDocumentViewRestricted()')) $true 'GfjFindLineInRestrictedBuffer aborts immediately if focus leaves Gmail for Electron/other apps'
Assert-Equal ($source.Contains('if giGfjNativeVerifyTimer') -and $source.Contains('GfjCancelJob()')) $true 'GfjOnAutoFinish cancels pending timers and jobs on app switch'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalCore.jss') -Raw) -match '(?s)void function AutoFinishEvent\(\).*?GcalCancelJob\(\)') $true 'Calendar AutoFinishEvent cancels pending timers and jobs on app switch'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'contacts\GconCore.jss') -Raw) -match '(?s)void function AutoFinishEvent\(\).*?giGconVpcOffTimer.*?GconCancelJob\(\)') $true 'Contacts AutoFinishEvent cancels pending timers and jobs on app switch'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'chat\GchatCore.jss') -Raw) -match '(?s)void function AutoFinishEvent\(\).*?giGchatVpcTimer.*?GchatCancelJob\(\)') $true 'Chat AutoFinishEvent cancels pending timers and jobs on app switch'
Assert-Equal ($source.Contains('Gmail standalone 1.5.0-dev.4 diagnostic')) $true 'Expected standalone release diagnostic'
Assert-Equal ($source -match '(?s)GfjArmQuietList\(6\)\s+if GfjRestoreComposeOrigin\(\)') $true 'Structural - send branch references reader restoration'
Assert-Equal ($source -match '(?s)void function GfjComposeShortcut[^\r\n]*\s+if needsMessage && gbGfjSearchNeedsMessageChoice[^\r\n]*\s+Say\([^\r\n]*\s+return\s+endIf\s+GfjRememberComposeOrigin\(\)') $true 'Compose captures the verified origin before changing focus, after the ambiguous search result guard'
Assert-Equal ($source.Contains('GfjPositionAtBody(targetShell)')) $false 'Structural - no direct positioning call on targetShell'
Assert-Equal ($source.Contains('RestrictToConversationMessage(hexToDec(bodyID))')) $true 'Structural - body ID is passed to the restriction helper'
$keymap = Join-Path $PSScriptRoot 'GmailStandalone.jkm'
foreach ($section in 'Common Keys','Desktop Keys','Laptop Keys') {
    $block = ((Get-Content $keymap -Raw) -split ('\[' + $section + '\]'))[1] -split '\['
    foreach ($binding in 'Shift+UpArrow=GfjExtendUp','Shift+DownArrow=GfjExtendDown') {
        Assert-Equal (($block[0] -split '\r?\n') -contains $binding) $true "$section $binding"
    }
}
foreach ($section in 'Common Keys','Laptop Keys','Virtual Keys') {
    $block = ((Get-Content $keymap -Raw) -split ('\[' + $section + '\]'))[1] -split '\['
    foreach ($binding in 'RightArrow=GfjOpenThread','Alt+Shift+L=GfjToggleStandalone','Alt+Shift+C=GfjToggleConfirmSend','Alt+Control+N=GfjNewBrowserWindow','Alt+Shift+T=GfjThreadChooser','Home=GfjListHome','End=GfjListEnd','PageUp=GfjListPageUp','PageDown=GfjListPageDown','Control+U=GfjMarkUnread','Alt+Shift+U=GfjUndo') {
        Assert-Equal (($block[0] -split '\r?\n') -contains $binding) $true "$section $binding"
    }
}
$bindings = @(Get-Content -LiteralPath $keymap | Where-Object { $_ -match '=' })
foreach ($line in $bindings) {
    $script = ($line -split '=', 2)[1]
    if ($source -notmatch ('(?im)^Script\s+' + [regex]::Escape($script) + '\s*\(')) {
        throw "Unimplemented key mapping: $line"
    }
}
foreach ($key in 'UpArrow', 'DownArrow', 'Home', 'End', 'PageUp', 'PageDown', 'Escape', 'Delete', 'Control+D') {
    $expectedCount = if ($key -in 'Home','End','PageUp','PageDown') { 3 } else { 1 }
    Assert-Equal @($bindings.Where({ $_.StartsWith("$key=") })).Count $expectedCount "Native binding for $key"
}
Assert-Equal @($bindings -match '^Alt\+(Up|Down)Arrow=Gfj(Prior|Next)ThreadMessage$').Count 6 'Alt+Up/DownArrow navigate messages in an open thread across Common, Laptop, and Virtual Keys'
Assert-Equal @($bindings -match '^Enter=').Count 0 'Enter is NEVER bound in GmailStandalone.jkm so Chrome Profile dialog and Chrome UI always receive native Windows Enter'
foreach ($searchBinding in 'Control+E=GfjSearch','Alt+Shift+O=GfjAdvancedSearch','Alt+Shift+E=GfjSearchSortOptions') {
    $commonKeys = ((Get-Content -LiteralPath $keymap -Raw) -split '\[Common Keys\]')[1] -split '\['
    Assert-Equal (($commonKeys[0] -split '\r?\n') -contains $searchBinding) $true "Gmail search binding $searchBinding"
}
Assert-Equal ($source -match '(?s)if !initialReader && !gbGfjReadingSearchResult\s+initialReader = thread.selectSingleNode\(') $true 'Search conversation opening cannot use the last-message fallback'
Assert-Equal ($source -match 'if GfjOnSearchRoute\(\) gbGfjReadingSearchResult = true endIf\s+var object initialReader\s+if !gbGfjReadingSearchResult && !focusedShellOnly initialReader = GfjFocusedMessage\(doc\) endIf\s+if !initialReader && focusedShellOnly && !gbGfjReadingSearchResult initialReader = focusedShellOnly endIf') $true 'Native focus alone cannot select a message in a Gmail search conversation'
Assert-Equal ($source -match 'if button && recent != gbGfjPreviousSearchSortRecent\s+gsGfjSearchDiagnostic = "native order confirmed"\s+IniWriteInteger\("Search", "MostRecent"') $true 'Search order is saved only after Gmail exposes a changed native mode'
Assert-Equal ($source -match '(?s)\(!gsGfjSearchReturningPath \|\| GetDocumentPath\(\) == gsGfjSearchReturningPath\) && GfjRestoreRow\(doc\)') $true 'Search exit requires the originating path before restoring the saved row'
Assert-Equal ($source -match 'privatePath = "opaque:" \+ GfjRvOpaqueHash\(gsGfjComposeOriginPath\) endIf\s+IniWriteString\("NativeOrigin", "Path", privatePath,') $true 'Compose origin cannot write a Gmail search query to the INI through its document path'
Assert-Equal ($source.Contains('int function GfjMoveByBtb(')) $true 'GmailList.jss syncs Gmail btb cursor via GfjMoveByBtb on Home/End/PageUp/PageDown so native Enter opens the exact focused row'
Assert-Equal ($source.Contains('int function GfjFastExtendArrow(int step)') -and $source.Contains('int function GfjFastKeepArrow(int step)')) $true 'Shift+Up/Down and Ctrl+Up/Down use instant direct UIA selection without FSXMLDOM polling'
# Retry guards prevent expensive confirmed-send and document searches on adjacent timer ticks.
Assert-Equal ($source -match '(?s)if giGfjJob == gfjReadConversation \|\| giGfjJob == gfjVerifyMessage\s+var int readerDocAge = GetTickCount\(\) - giGfjLastReaderFullDocAt.*?readerDocAge < 400.*?ScheduleFunction\("GfjRunJob", 4\).*?return.*?giGfjLastReaderFullDocAt = GetTickCount\(\).*?GetFSXMLDomDocUnrestricted\(\)') $true 'Reader focus rescheduling cannot repeat full-document reads within 400 ms'
$calendarActionSource = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalActions.jss') -Raw
$calendarEditorResult = [regex]::Match($calendarActionSource, '(?ms)^void function GcalHandleEditorAction\(.*?^EndFunction').Value
Assert-Equal ($calendarEditorResult -ne '' -and $calendarEditorResult -notmatch 'GcalStartJob\(gcalJobConfirm(?:Save|Cancel)Done, \d+, 1\)') $true 'Calendar dialog results cannot schedule a full document read on the next tick'
$draftContainerRunner = [regex]::Match($source, '(?ms)^object function GfjUiaDraftContainer\(\).*?^EndFunction').Value
Assert-Equal ($draftContainerRunner -match 'while container && depth < 18' -and $draftContainerRunner -match 'if subjEl return container endIf' -and $draftContainerRunner -match 'fallbackBodyContainer = container' -and $draftContainerRunner -notmatch 'if subjEl \|\| \(bodyEl') $true 'Draft container continues searching for an outer Subject while preserving body fallback'
$draftChoiceRunner = [regex]::Match($source, '(?ms)^void function GfjApplyDraftChoice\(\).*?^EndFunction').Value
Assert-Equal ($draftChoiceRunner -match 'ScheduleFunction\("GfjRunJob", 4\)') $true 'Draft choice spaces unrestricted document retries'
Assert-Equal ($source -match '(?s)if didFullDocumentRead \|\| giGfjJob == gfjDraftActivate \|\| giGfjJob == gfjDraftField\s+giGfjTimer = ScheduleFunction\("GfjRunJob", 4\)') $true 'Gmail jobs space full document, draft activation and field lookup retries'
$sendRunner = [regex]::Match($source, '(?ms)^int function GfjRunConfirmedSend\(\).*?^EndFunction').Value
Assert-Equal ($sendRunner -match '(?s)giGfjAttempts <= 28.*?giGfjAttempts % 5.*?GfjInvokeUiaDraftButton' -and $sendRunner -match 'giGfjAttempts % 5.*?!GfjUiaDraftContainer') $true 'Confirmed send spaces UIA searches and retains a bounded timeout'
foreach ($retryComponent in @(@('calendar\GcalCore.jss','Gcal'), @('contacts\GconCore.jss','Gcon'))) {
    $retrySource = Get-Content -LiteralPath (Join-Path $PSScriptRoot $retryComponent[0]) -Raw
    $retryRunner = [regex]::Match($retrySource, '(?s)void function ' + $retryComponent[1] + 'RunJob\(\).*?EndFunction').Value
    Assert-Equal ($retryRunner -ne '' -and $retryRunner -notmatch ('ScheduleFunction\("' + $retryComponent[1] + 'RunJob", [12]\)')) $true "$($retryComponent[1]) job spaces document retries"
    if ($retryComponent[1] -eq 'Gcal') { Assert-Equal ($retryRunner -match '(?s)if giGcalJob == gcalJobDetailsPosition.*?return\s+endIf\s+var object doc = GcalDoc\(\)') $true 'Calendar detail positioning avoids an unrestricted document read' }
    if ($retryComponent[1] -eq 'Gcon') { Assert-Equal ($retryRunner -notmatch 'GconStartJob\(gconJobReturnList, 25, 1\)') $true 'Discard return cannot schedule another full document read on the next tick' }
}

$calendarJobSource = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalCore.jss') -Raw
$contactsJobSource = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'contacts\GconCore.jss') -Raw
Assert-Equal ($calendarJobSource -match '(?s)gcalJobNewEvent\s+var object titleNode = Null\(\)\s+if doc titleNode = doc.selectSingleNode') $true 'Calendar never queries a missing accessibility document'
Assert-Equal ($calendarJobSource -match 'giGcalAttempts = giGcalAttempts - 4' -and $calendarJobSource -notmatch '(?s)GcalActivateNodeByID\(GcalAttr\((?:cancelDiscardBtn|discardBtn), "fsID"\)\)\s+giGcalAttempts') $true 'Calendar discard retries spend the common budget and always reach timeout cleanup'
Assert-Equal ($contactsJobSource -match 'void function GconRunJob\(\)\s+giGconTimer = 0\s+if !giGconJob return endIf' -and $contactsJobSource -match 'giGconAttempts = giGconAttempts - 2') $true 'Contacts stale jobs return before snapshot and retry budget retains original duration'
Assert-Equal ($sendRunner -match 'if gbGfjSendStatusObserved' -and ([regex]::Matches($sendRunner,'GfjFinishDraftAction\(gfjPromptSend, 2\)').Count -eq 1)) $true 'A disappeared draft cannot independently produce a successful send receipt'
$compatSource = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailCompat.jss') -Raw
$managerSource = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Raw
Assert-Equal ($source.Contains('int function GfjRestoreReturnFocus()') -and $source.Contains('void function GfjOnAutoFinish()') -and $source.Contains('int function GfjGetVirtualLineNumber()') -and $source.Contains('int function GfjRestoreSavedVirtualLine(int targetLine, string targetText)') -and $source.Contains('GotoLineNumber(targetLine)') -and $source.Contains('int function GfjHasOpenDraft(object ByRef doc)') -and $source.Contains('int function GfjFocusOpenDraftBody(object ByRef doc)') -and $source.Contains('if !doc || GfjThreadList(doc) || GfjHasOpenDraft(doc)') -and $compatSource.Contains('GfjOnAutoFinish()') -and $managerSource.Contains('GfjOnAutoFinish()')) $true 'Structural - application return, saved-line and draft helpers are present'
Assert-Equal ($source.Contains('int function GfjInInlineDraft(optional int msgLevel)') -and $source.Contains('int function GfjHandleInlineDraftFocus()') -and $source.Contains('if IsFocusOnMenu() || (!GfjInEditor() && !GfjInInlineDraft()) return false endIf') -and ($source -match '(?im)^Script\s+ControlEnter\s*\(') -and $compatSource.Contains('if messageLevel > 0 && GfjHandleInlineDraftFocus() return false endIf') -and $managerSource.Contains('if GfjHandleInlineDraftFocus() return false endIf')) $true 'Inline Reply/Reply All/Forward controls devirtualize even outside h7 message containers and ControlEnter routes to GfjSend'
Assert-Equal ($source.Contains('int function GfjTryDraftFieldJump(int fieldNum)') -and $source.Contains('int function GfjRunDraftFieldJump()') -and $source.Contains('object function GfjUiaDraftContainer()') -and ($source -match '(?s)Script GfjHeaderFrom \(\).*?if GfjTryDraftFieldJump\(1\) return endIf') -and ($source -match '(?s)elif giGfjJob == gfjComposeField.*SilentlyToggleVPC\(0\)(?!.*TurnOnFormsMode\(\))')) $true 'Alt+1..Alt+5 jump directly to To/CC/BCC/Subject/Body inside drafts and gfjComposeField keeps VPC off without re-enabling Auto Forms Mode'
Assert-Equal ($source.Contains('void function GfjSpeakDraftRecipientsContext()') -and $source.Contains('string function GfjGetFocusedRecipientChips()') -and $source.Contains('int function GfjCountRecipientInputsInContainer(') -and $managerSource.Contains('GfjSpeakDraftRecipientsContext()')) $true 'Focusing To/CC/BCC draft recipient fields automatically speaks existing recipient chips without Left/Right arrowing'
Assert-Equal ($source.Contains('if composeThread && composeThread.selectSingleNode(gfjReadingBody)')) $true 'Direct list Reply/Reply All/Forward waits for message body before sending native compose key'
Assert-Equal ($source.Contains('int function GfjQuietListSpeech(optional int nLevel)') -and $source.Contains('lvlSub == wt_document') -and $source.Contains('if gsGfjInstantResult && nLevel == 0 && GetObjectSubtypeCode() == wt_row')) $true 'GfjQuietListSpeech silences transient Gmail document title/focus announcements without swallowing instant-delete next-row focus'
Assert-Equal ($source -match '(?s)int function GfjHandleInstantDeleteFocus\(\)\s+var handle curWin = GetAppMainWindow\(GetFocus\(\)\)\s+var int fsub = GetObjectSubtypeCode\(\)\s+if gsGfjInstantResult.*if fsub == wt_document.*if goGfjInstantNextUia.*GfjRefocusBtbZeroShift\(\).*return true.*endIf.*GfjScheduleFocusVerify\(3, 2\)') $true 'GfjHandleInstantDeleteFocus handles gsGfjInstantResult before post-delete focus verify, immediately announces pre-captured UIA sibling on RootWebArea drops, and uses zero-shift jk/kj refocus'
Assert-Equal ($managerSource.Contains('if GfjHandleInstantDeleteFocus() || GfjQuietManagementFocus() || GfjQuietBackSpeech() || GfjQuietListSpeech() || GfjCheckConversationHeading() return true endIf')) $true 'FocusRedirectedOnFocusChangedEventEx runs GfjHandleInstantDeleteFocus BEFORE GfjQuietListSpeech so mid-delete RootWebArea events are never swallowed'
Assert-Equal ($source.Contains('void function GfjRefocusBtbZeroShift()') -and $source.Contains('object function GfjFindSurvivingUiaSibling(') -and $source.Contains('var int rapidDocDelete')) $true 'Delete pre-captures surviving UIA sibling, uses net-zero jk/kj btb refocus, and supports rapid delete during brief RootWebArea redraws'
Assert-Equal ($source.Contains('int function GfjIsSendConfirmSkipped()') -and $source.Contains('int function GfjLaunchSendConfirmDialog(') -and $source.Contains('int function GfjConsumePendingSendConfirm()') -and $source.Contains('int function GfjRunConfirmedSend()') -and $source.Contains('int function GfjShowBuiltinSendPrompt()') -and $source.Contains('gbGfjConfirmPsBlocked') -and $source.Contains('void function GfjCheckSendConfirmResult()') -and ($source -match '(?im)^Script\s+GfjToggleConfirmSend\s*\(')) $true 'Confirm-send dialog supports persistent Do not show again preference, reload-safe result handoff, PowerShell-blocked built-in fallback, and Alt+Shift+C toggle'
Assert-Equal ($source.Contains('void function GfjArmSendFeedback()') -and $source.Contains('gbGfjSendFeedbackQuiet') -and $source.Contains('giGfjJob == gfjSendConfirmed') -and $source.Contains('StringStartsWith(text, "sending")')) $true 'Structural - send feedback suppression hooks are present'
$confirmPs1 = Join-Path $PSScriptRoot 'GmailConfirmSend.ps1'
Assert-Equal (Test-Path -LiteralPath $confirmPs1 -PathType Leaf) $true 'GmailConfirmSend.ps1 exists'
$null = [scriptblock]::Create((Get-Content -LiteralPath $confirmPs1 -Raw))
$issText = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'installer\GoogleWorkspaceForJAWS.iss') -Raw
Assert-Equal (!$issText.Contains('powershell.exe') -and !$issText.Contains('.ps1') -and $issText.Contains('InstalledVersion.txt')) $true 'Unified installer is 100% native zero-PowerShell and records InstalledVersion.txt'
$gfjSharedGlobalSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjRvShared.jss') -Raw
Assert-Equal ($gfjSharedGlobalSrc -match '(?im)^Script\s+GfjWorkspaceLauncher\s*\(') $true 'GfjRvShared.jss defines pure-JAWS global Script GfjWorkspaceLauncher ()'
Assert-Equal ($gfjSharedGlobalSrc.IndexOf('powershell.exe', [StringComparison]::OrdinalIgnoreCase) -lt 0) $true 'GfjRvShared.jss global launcher contains zero powershell.exe references'
Assert-Equal ($issText.Contains('Name: "launcher"; Description: "Global JAWS Workspace Launcher (Ctrl+Alt+Shift+G from anywhere in Windows)"; Types: full custom')) $true 'Setup exposes the optional global launcher component'
Assert-Equal ($issText.Contains('InstallLauncherForVersion') -and $issText.Contains('RestoreLauncherForVersion') -and $issText.Contains("WizardIsComponentSelected('launcher')") -and $issText.Contains("RememberPair(PreviousPairs, 'Launcher', DetectedVersions[I])") -and $issText.Contains("RestoreLauncherPairs(Pairs, Failed)")) $true 'Setup installs, records, and restores Launcher pairs per selected JAWS version'
Assert-Equal ($issText.Contains('myExtensions.jss') -and $issText.Contains('myExtensions.jsb') -and $issText.Contains('include "GfjRvShared.jss"') -and $issText.Contains('default.jkm') -and $issText.Contains('Control+Alt+Shift+G=GfjWorkspaceLauncher') -and $issText.Contains('EnsureLauncherBackup') -and $issText.Contains('RestoreLauncherBackup') -and $issText.Contains('scompile')) $true 'Setup merges myExtensions.jss and default.jkm non-destructively and compiles natively with scompile.exe'
foreach ($lp in @(@('GmailStandalone.jkm','Control+Alt+Shift+G=GfjWorkspaceLauncher'), @('calendar\calendar.google.com.jkm','Control+Alt+Shift+G=GcalWorkspaceLauncher'), @('contacts\contacts.google.com.jkm','Control+Alt+Shift+G=GconWorkspaceLauncher'))) {
    Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot $lp[0]) -Raw).Contains($lp[1])) $true "$($lp[0]) binds in-app fallback $($lp[1])"
}
Assert-Equal ($source.Contains('Script GfjWorkspaceLauncher ()') -and ([System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'calendar\GcalHelp.jss'))).Contains('Script GcalWorkspaceLauncher ()') -and ([System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'contacts\GconHelp.jss'))).Contains('Script GconWorkspaceLauncher ()')) $true 'All three apps provide in-app Ctrl+Alt+Shift+G fallback launcher scripts'
$buildInstallerSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'installer\Build-Installer.ps1') -Raw
Assert-Equal ($buildInstallerSrc.Contains("'myExtensions.jss'") -and $buildInstallerSrc.Contains("'myExtensions.jsb'") -and $buildInstallerSrc.Contains('-IncludeResultsViewer')) $true 'Build-Installer.ps1 prebuilds myExtensions.jss and myExtensions.jsb for Setup.exe and Portable.zip'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'PORTABLE_INSTALL.txt') -Raw).Contains('Control+Alt+Shift+G=GfjWorkspaceLauncher')) $true 'PORTABLE_INSTALL.txt documents optional global Ctrl+Alt+Shift+G launcher setup'
Assert-Equal ($source.Contains('giGfjAttempts > 58 || ((58 - giGfjAttempts) % 4) != 0')) $true 'Heading wait permits a prompt fallback and spaces repeated XML extractions'
Assert-Equal ($source -match 'if maxNodes > 256 return endIf') $true 'Large messages avoid an incomplete and potentially ambiguous reader anchor index'
Assert-Equal (!$source.Contains('powershell.exe')) $true 'Gmail JSL scripts never launch powershell.exe'
foreach ($helpCheck in @(
    @('GmailHelp.jss', 'void function GfjCheckForUpdates()'),
    @('calendar\GcalHelp.jss', 'void function GcalCheckForUpdates()'),
    @('contacts\GconHelp.jss', 'void function GconCheckForUpdates()')
)) {
    $hRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot $helpCheck[0]) -Raw
    Assert-Equal ($hRaw.Contains($helpCheck[1]) -and $hRaw.Contains('13. Check for Updates (GitHub)') -and $hRaw.Contains('14. Open Full User Guide in Browser')) $true "$($helpCheck[0]) provides native zero-PowerShell Check for Updates and User Guide in Help Center"
}
foreach ($component in @('Gmail', 'Calendar', 'Contacts')) {
    Assert-Equal ($issText.Contains("InstallComponentPair('$component', DetectedVersions[I])") -and
        $issText.Contains("RememberPair(PreviousPairs, '$component', DetectedVersions[I])") -and
        $issText.Contains("RestorePairs('$component', Pairs, Failed)")) $true "Setup installs, records, and restores $component per selected JAWS version natively"
    Assert-Equal ($issText.Contains("Pos(',' + Component + Ver + ',', ',' + Pairs)") -and
        !$issText.Contains('RestoreCsv')) $true 'Mixed upgrades must never restore a cross product of versions and components'
}
$mgrVer = [regex]::Match($managerSource, '\$scriptVersion\s*=\s*''([^'']+)''').Groups[1].Value
$issVer = [regex]::Match($issText, '#define\s+MyAppVersion\s+"([^"]+)"').Groups[1].Value
Assert-Equal $issVer $mgrVer 'GoogleWorkspaceForJAWS.iss MyAppVersion matches Manage-GmailStandalone.ps1'
Assert-Equal ($source.Contains("Gmail standalone $mgrVer diagnostic.") -and $source.Contains("Google Workspace for JAWS $mgrVer")) $true 'Gmail scripts match Manage-GmailStandalone.ps1 version'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalCore.jss') -Raw).Contains("gcalVersion = `"$mgrVer`"")) $true 'Calendar GcalCore.jss matches Manage-GmailStandalone.ps1 version'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalHelp.jss') -Raw).Contains('Google Workspace for JAWS " + gcalVersion')) $true 'Calendar GcalHelp.jss references gcalVersion'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'launcher\GoogleWorkspaceLauncher.ps1') -Raw).Contains("GOOGLE WORKSPACE FOR JAWS $mgrVer")) $true 'Launcher matches Manage-GmailStandalone.ps1 version'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'SHORTCUTS.txt') -Raw).Contains("Gmail for JAWS $mgrVer") -and (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'CALENDAR_SHORTCUTS.txt') -Raw).Contains("Google Calendar for JAWS $mgrVer") -and (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'PORTABLE_INSTALL.txt') -Raw).Contains("Google Workspace for JAWS $mgrVer")) $true 'Shortcut and portable docs match Manage-GmailStandalone.ps1 version'
Assert-Equal ($source -match '(?s)int function GfjHandleEnter\(\).*!InHJDialog\(\) && !UserBufferIsActive\(\).*Script Enter \(\)\s+if GfjHandleEnter\(\) return endIf\s+if InHJDialog\(\) \|\| UserBufferIsActive\(\) \|\| IsVirtualPCCursor\(\)\s+PerformScript Enter\(\)\s+elif GetCurrentScriptKeyName\(\)\s+GfjObserveSearchSubmit\(\)\s+TypeCurrentScriptKey\(\)\s+else\s+TypeKey\("Enter"\)\s+endIf') $true 'Enter observes Gmail search before native submission and preserves the JAWS dialog and Chrome Profile dialog routes'
Assert-Equal ($source -match '(?s)if gbGfjFolderOpenedFromList && ghGfjOriginDocument.*gbGfjWaitForBrowser = true\s+giGfjJob = gfjResumeList') $true 'Folder picker Cancel waits for browser focus before resuming list row'
Assert-Equal ($source.Contains('void function GfjVerifyListFocus()') -and ($source -match '(?s)void function GfjVerifyListFocus\(\).*wt_document.*TypeKey\("k"\)') -and $source.Contains('ScheduleFunction("GfjVerifyListFocus",')) $true 'GfjFocusListRow and post-delete verify focus did not drop to RootWebArea and recover onto the active btb row or via native k'
Assert-Equal ($source.Contains('int function GfjHandleInstantDeleteFocus()') -and $source.Contains('var int hasBtb = gbGfjGmailCursorSynced') -and ($source -match '(?s)elif hasBtb.*if action == gfjActionDelete\s+TypeString\("x#"\)') -and ($source -match '(?s)if onlySingleMsg\s+spoken = "This conversation has only one message\."')) $true 'Delete/Archive skips cross-process UIA when btb cursor is synced, streams x#/# via TypeString without TypeKey pause, and single-message RightArrow speaks only the single-message notice'
Assert-Equal ($source.Contains('void function AutoStartEvent()') -and $source.Contains('void function DocumentLoadedEvent()') -and $source.Contains('void function GfjScheduleVpcOff()')) $true 'Gmail automatically turns Virtual PC Cursor off on launch and tab entry outside open conversations'
Assert-Equal (($source -match '(?im)^Script\s+HotKeyHelp\s*\(') -and ($source -match '(?im)^Script\s+ScreenSensitiveHelp\s*\(')) $true 'Gmail provides JAWSKey+H HotKeyHelp and JAWSKey+F1 ScreenSensitiveHelp'
Assert-Equal ($source -match '(?s)Script GfjNewBrowserWindow \(\).*TypeKey\("Control\+N"\)') $true 'Gmail provides Ctrl+Alt+N (GfjNewBrowserWindow) to open a new browser window while keeping Ctrl+N for Compose'
Assert-Equal ($source -match '(?s)Script GfjInbox \(\).*if !GfjInGmail\(\) \|\| gbGfjSuspended.*TypeKey\("Control\+Shift\+I"\).*if GfjInEditor\(\) \|\| GfjInInlineDraft\(\) \|\| GfjHasDialogAncestorFast\(\).*Close compose or dialog first\.') $true 'GfjInbox never forwards Control+Shift+I (Chrome DevTools) while in Gmail edit or dialog contexts'
Assert-Equal ($source.Contains('object function GfjMessageByIA2ID(object ByRef doc, int targetID)') -and $source.Contains('var object byID = GfjMessageByIA2ID(doc, focusedID)') -and $source.Contains('if !IsVirtualPCCursor() return Null() endIf') -and ($source -match '(?s)void function GfjSpeakHeaderField.*if !shell && thread && !GetFocusedGMailThreadMessageID\(\).*expanded\.length == 1') -and (-not $source.Contains('shell = thread.selectSingleNode("(" + gfjShells + "[" + gfjBodyMarker + "])[last()]")'))) $true 'GfjFocusedMessage matches focused IA2 ID directly without stale VPC GetFSXMLElementNode fallback and GfjSpeakHeaderField rejects ambiguous multi-message [last()] fallback'
$rvSharedPath = Join-Path $PSScriptRoot 'GfjRvShared.jss'
$rvJkmPath = Join-Path $PSScriptRoot 'ResultsViewer.jkm'
Assert-Equal ((Test-Path -LiteralPath $rvSharedPath -PathType Leaf) -and (Test-Path -LiteralPath $rvJkmPath -PathType Leaf)) $true 'GfjRvShared.jss and ResultsViewer.jkm exist for cooperative script-only Results Viewer integration'
$rvSharedSrc = Get-Content -LiteralPath $rvSharedPath -Raw
$rvJkmSrc = Get-Content -LiteralPath $rvJkmPath -Raw
Assert-Equal ($rvSharedSrc.Contains('/Document/Div[@id=') -and $rvSharedSrc.Contains('UserBufferDeactivateResultsViewer()') -and (-not $rvSharedSrc.Contains('SetFocusToWindowAndScheduleFunction')) -and $rvSharedSrc.Contains('GfjRvClearPendingIntent()') -and $rvSharedSrc.Contains('gfjRvIntentTtlMs') -and $rvSharedSrc.Contains('TypeCurrentScriptKey()') -and $rvSharedSrc.Contains('int function GfjRvSpeakHeaderInViewer(') -and $rvSharedSrc.Contains('StringIsBlank(expAccount) || currentAccount != expAccount') -and $rvSharedSrc.Contains('StringIsBlank(expPath) || currentPath != expPath') -and $rvSharedSrc.Contains('StringIsBlank(expMsgKey) || currentMsgKey != expMsgKey')) $true 'GfjRvShared.jss enforces live DOM ownership, in-viewer headers, fail-closed non-empty origin checks, zero scheduled callbacks, atomic clear, TTL expiry, and passthrough for foreign viewers'
Assert-Equal ($source.Contains('string function GfjRvEscapeHtml(') -and $source.Contains('string function GfjRvSafeHref(') -and $source.Contains("default-src 'none'; img-src data:; style-src 'none'; script-src 'none';") -and $source.Contains('string function GfjRvSerializeBodyIterative(') -and $source.Contains('int function GfjRvIsTrimmedContentNode(') -and $source.Contains('string function GfjRvBodySnippet(') -and $source.Contains('string function GfjRvMessageFingerprint(') -and $source.Contains('object function GfjRvResolveVerifiedShell(') -and $source.Contains('if matchCount != 1') -and $source.Contains('resolve-rejected-ambiguous-') -and $source.Contains('if StringStartsWith(expMsgKey, "fsID:")') -and $source.Contains('int function GfjRvTryConsumeOnAutoStart()') -and $source.Contains('int function GfjRvTryRestoreAfterDraft(') -and $source.Contains('restore-rejected-superseded') -and $source.Contains('restore-rejected-msg-mismatch')) $true 'GmailReaderRv.jss provides iterative secure HTML serialization, CSP, trimmed-content rejection, unambiguous body-snippet fingerprint resolution, volatile-fsID guard, delayed-restore identity guards, AutoStart consumption, and post-draft reader restoration'
Assert-Equal ($rvJkmSrc.Contains('Alt+2=GfjRvHeaderDate') -and $rvJkmSrc.Contains('Control+R=GfjRvReply') -and $rvJkmSrc.Contains('Escape=GfjRvBack') -and $rvJkmSrc.Contains('Delete=GfjRvDelete') -and $rvJkmSrc.Contains('Control+D=GfjRvDelete') -and $rvJkmSrc.Contains('Control+Shift+A=GfjRvArchive') -and (-not ($rvJkmSrc -match '(?im)^Control\+F=')) -and (-not ($rvJkmSrc -match '(?im)^Alt\+[NP]='))) $true 'ResultsViewer.jkm binds Gmail reader commands including Escape=GfjRvBack, Delete=GfjRvDelete, Control+D=GfjRvDelete, and Archive without colliding with native Control+F Find or Leasey Alt+N/Alt+P'
Assert-Equal ($source.Contains('GfjRvOpenMessageShell(doc, shell, messageID)') -and $rvSharedSrc.Contains('Script GfjRvBack ()') -and $source.Contains('elif action == "Back"')) $true 'Message opening supports Results Viewer via GfjRvOpenMessageShell with silent fallback and Escape routes through GfjRvBack'
Assert-Equal ($source.Contains('int function GfjRvIsPrimaryReader()') -and $source.Contains('Script GfjToggleReaderMode ()') -and $source.Contains('int function GfjIsNativeRestrictionHolding()') -and $source.Contains('void function GfjVerifyNativeReaderBoundary()') -and $source.Contains('gsGfjNativeReaderBodySnippet') -and $source.Contains('origin-volatile-or-empty-fp') -and $source.Contains('gsGfjComposeOriginFingerprint = fp') -and $source.Contains('var object message = GfjRvResolveVerifiedShell(doc, 0, originFp)')) $true 'Improved Native Gmail Reader defaults on with positive body boundary verification, strict non-fallback fingerprint restoration, and opt-in Results Viewer toggle'
Assert-Equal ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailStandalone.jkm') -Raw).Contains('Alt+Shift+R=GfjToggleReaderMode')) $true 'GmailStandalone.jkm exposes Alt+Shift+R accessible reader mode toggle'
Assert-Equal ($source -match 'if gbGfjSuspended\s+if gbConversationMessageIsVirtualized\s+(?:;[^\r\n]*\r?\n\s*)*giSavedVPCMode = GetJCFOptionFromFile\(SECTION_OSM, hKey_UseVirtualPCCursor\)') $true 'Standard navigation restores the configured VPC setting when the native reader closes'
$readerBodies = "//*[contains(concat(' ',normalize-space(@class),' '),' a3s ')]"
$readerText = ".//*[self::Static or self::Text][@fsText!='']"
Assert-Equal ($source.Contains('var object bodies = rDoc.selectNodes("' + $readerBodies + '")') -and $source.Contains('elif body.selectSingleNode("' + $readerText + '")') -and $source.Contains('hexToDec(id) == giGfjReaderBodyID')) $true 'Native verification checks the intended body and foreign readable content instead of counting shell wrappers'
[xml]$restrictedFixture = '<Document><MainRegion><ListItem class="h7"><Div class="a3s" fsID="1"><Static fsText="ALPHA FIRST"/><Static fsText="BRAVO MIDDLE"/><Static fsText="CHARLIE LAST"/></Div></ListItem><ListItem class="h7"><Div class="a3s" fsID="2"><Button fsPrompt="Show trimmed content"/></Div></ListItem></MainRegion></Document>'
$bodies = $restrictedFixture.SelectNodes($readerBodies)
Assert-Equal $bodies.Count 2 'Restricted multi-message XML can retain two body wrappers'
Assert-Equal $bodies[0].SelectNodes($readerText).Count 3 'Target body retains its three readable lines'
Assert-Equal $bodies[1].SelectNodes($readerText).Count 0 'Empty foreign body wrapper does not prove a restriction failure'
$foreignText = $restrictedFixture.CreateElement('Static')
$foreignText.SetAttribute('fsText', 'DIFFERENT MESSAGE')
[void]$bodies[1].AppendChild($foreignText)
Assert-Equal $bodies[1].SelectNodes($readerText).Count 1 'Exposed foreign message text still invalidates the body restriction'
$primaryJawsVer = @('2027', '2026', '2025', '2024') | Where-Object {
    Test-Path -LiteralPath "C:\Program Files\Freedom Scientific\JAWS\$_\scompile.exe" -PathType Leaf
} | Select-Object -First 1
if (-not $primaryJawsVer) { $primaryJawsVer = '2027' }

# Minimal clean-profile Gmail-only deployment check (NO myExtensions, NO ResultsViewer.jkm, NO Leasey)
$minIsoRoot = Join-Path $env:TEMP ("gfj-min-native-" + [Guid]::NewGuid().ToString('N'))
$minIsoApp = Join-Path $minIsoRoot 'Roaming'
$minIsoLocal = Join-Path $minIsoRoot 'Local'
$minIsoSettings = Join-Path $minIsoApp "Freedom Scientific\JAWS\$primaryJawsVer\Settings\enu"
New-Item -ItemType Directory -Path $minIsoSettings, $minIsoLocal -Force | Out-Null
$prevMinApp = $env:APPDATA
$prevMinLocal = $env:LOCALAPPDATA
try {
    $env:APPDATA = $minIsoApp
    $env:LOCALAPPDATA = $minIsoLocal
    $null = & (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Mode Install -Component Gmail -JawsVersion $primaryJawsVer -Language enu
    Assert-Equal (Test-Path -LiteralPath (Join-Path $minIsoSettings 'Gmail.jsb') -PathType Leaf) $true 'Minimal native install produces Gmail.jsb'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $minIsoSettings 'Gmail.jkm') -PathType Leaf) $true 'Minimal native install produces Gmail.jkm'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $minIsoSettings 'myExtensions.jss')) $false 'Minimal native install does NOT require or touch myExtensions.jss'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $minIsoSettings 'myExtensions.jsb')) $false 'Minimal native install does NOT require or touch myExtensions.jsb'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $minIsoSettings 'ResultsViewer.jkm')) $false 'Minimal native install does NOT require or touch ResultsViewer.jkm'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $minIsoSettings 'GfjRvShared.jss')) $false 'Minimal native install does NOT require or touch GfjRvShared.jss'
    $null = & (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Mode Restore -Component Gmail -JawsVersion $primaryJawsVer -Language enu
} finally {
    $env:APPDATA = $prevMinApp
    $env:LOCALAPPDATA = $prevMinLocal
    Remove-Item -LiteralPath $minIsoRoot -Recurse -Force -ErrorAction SilentlyContinue
}
# Isolated clean-profile extraction-only compilation check for GfjRvShared.jss + cooperative myExtensions.jss (2026 + 2027)
foreach ($rvVer in @('2026', '2027')) {
    $rvSc = Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$rvVer\scompile.exe"
    if (Test-Path -LiteralPath $rvSc -PathType Leaf) {
        $cleanDir = Join-Path $env:TEMP ("gfj-clean-rv-" + [Guid]::NewGuid().ToString('N'))
        New-Item -ItemType Directory -Path $cleanDir -Force | Out-Null
        try {
            Copy-Item -LiteralPath $rvSharedPath -Destination (Join-Path $cleanDir 'GfjRvShared.jss') -Force
            Copy-Item -LiteralPath $rvJkmPath -Destination (Join-Path $cleanDir 'ResultsViewer.jkm') -Force
            Push-Location -LiteralPath $cleanDir
            try {
                Set-Content -LiteralPath (Join-Path $cleanDir 'myExtensions.jss') -Value 'include "GfjRvShared.jss"' -Encoding Ascii
                $out = & $rvSc (Join-Path $cleanDir 'myExtensions.jss') 2>&1
                if ($LASTEXITCODE -ne 0) { throw "Clean-profile myExtensions.jss compile failed on JAWS $rvVer`: $out" }
                Assert-Equal (Test-Path -LiteralPath (Join-Path $cleanDir 'myExtensions.jsb') -PathType Leaf) $true "Clean-profile extraction-only myExtensions.jsb compiled on JAWS $rvVer"
                # Also verify cooperative compilation on a customized profile with existing myExtensions code + Leasey ResultsViewer.jkm
                Set-Content -LiteralPath (Join-Path $cleanDir 'myExtensions.jss') -Value "include `"GfjRvShared.jss`"`r`nvoid function UserCustomHelper()`r`nEndFunction`r`n" -Encoding Ascii
                $out2 = & $rvSc (Join-Path $cleanDir 'myExtensions.jss') 2>&1
                if ($LASTEXITCODE -ne 0) { throw "Customized-profile cooperative myExtensions.jss compile failed on JAWS $rvVer`: $out2" }
                Assert-Equal (Test-Path -LiteralPath (Join-Path $cleanDir 'myExtensions.jsb') -PathType Leaf) $true "Simulated user/Leasey myExtensions.jss with existing lines + include GfjRvShared compiles on JAWS $rvVer"
                Set-Content -LiteralPath (Join-Path $cleanDir 'myExtensions.jss') -Value "include `"GfjRvShared.jss`"`r`nScript LeaseyUserSample()`r`nSayString(`"Leasey script intact.`")`r`nEndScript`r`nvoid function UserCustomHelper()`r`nEndFunction`r`n" -Encoding Ascii
                $out3 = & $rvSc (Join-Path $cleanDir 'myExtensions.jss') 2>&1
                if ($LASTEXITCODE -ne 0) { throw "Simulated Leasey myExtensions.jss compile failed on JAWS $rvVer`: $out3" }
                Assert-Equal (Test-Path -LiteralPath (Join-Path $cleanDir 'myExtensions.jsb') -PathType Leaf) $true "Simulated Leasey Script and user function myExtensions.jss with include GfjRvShared compiles on JAWS $rvVer"
            } finally {
                Pop-Location
            }
        } finally {
            Remove-Item -LiteralPath $cleanDir -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}
# Test Manage-GmailStandalone.ps1 -IncludeResultsViewer cooperative merge + exact rollback on isolated synthetic Leasey profile
$rvIsoRoot = Join-Path $env:TEMP ("gfj-rv-iso-" + [Guid]::NewGuid().ToString('N'))
$rvIsoAppData = Join-Path $rvIsoRoot 'Roaming'
$rvIsoLocal = Join-Path $rvIsoRoot 'Local'
$rvIsoSettings = Join-Path $rvIsoAppData "Freedom Scientific\JAWS\$primaryJawsVer\Settings\enu"
New-Item -ItemType Directory -Path $rvIsoSettings -Force | Out-Null
New-Item -ItemType Directory -Path $rvIsoLocal -Force | Out-Null
$origLeaseyJkm = "[virtual keys]`r`nalt+n=ALTN`r`nalt+p=ALTP`r`n"
$origUserExt = "void function UserKeepMe()`r`nEndFunction`r`n"
$origRvJsb = "LEASEY-BINARY-SENTINEL"
[IO.File]::WriteAllText((Join-Path $rvIsoSettings 'ResultsViewer.jkm'), $origLeaseyJkm, [Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText((Join-Path $rvIsoSettings 'myExtensions.jss'), $origUserExt, [Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText((Join-Path $rvIsoSettings 'ResultsViewer.jsb'), $origRvJsb, [Text.UTF8Encoding]::new($false))
$savedAppData = $env:APPDATA
$savedLocal = $env:LOCALAPPDATA
try {
    $env:APPDATA = $rvIsoAppData
    $env:LOCALAPPDATA = $rvIsoLocal
    $null = & (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Mode Install -Component Gmail -JawsVersion $primaryJawsVer -Language enu -IncludeResultsViewer
    $mergedJkm = Get-Content -LiteralPath (Join-Path $rvIsoSettings 'ResultsViewer.jkm') -Raw
    $mergedExt = Get-Content -LiteralPath (Join-Path $rvIsoSettings 'myExtensions.jss') -Raw
    $afterRvJsb = Get-Content -LiteralPath (Join-Path $rvIsoSettings 'ResultsViewer.jsb') -Raw
    Assert-Equal ($mergedJkm.Contains('alt+n=ALTN') -and $mergedJkm.Contains('alt+p=ALTP') -and $mergedJkm.Contains('Alt+2=GfjRvHeaderDate') -and $mergedJkm.Contains('Control+R=GfjRvReply')) $true 'Cooperative ResultsViewer.jkm merge preserves Leasey bindings and adds Gmail reader keys'
    Assert-Equal ($mergedExt.Contains('include "GfjRvShared.jss"') -and $mergedExt.Contains('void function UserKeepMe()')) $true 'Cooperative myExtensions.jss merge preserves existing user functions'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $rvIsoSettings 'myExtensions.jsb') -PathType Leaf) $true 'Cooperative myExtensions.jsb compiled during Install -IncludeResultsViewer'
    Assert-Equal $afterRvJsb $origRvJsb 'ResultsViewer.jsb is never touched or overwritten'
    $null = & (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Mode Restore -Component Gmail -JawsVersion $primaryJawsVer -Language enu
    Assert-Equal ([IO.File]::ReadAllText((Join-Path $rvIsoSettings 'ResultsViewer.jkm'))) $origLeaseyJkm 'Restore rolls back ResultsViewer.jkm to exact original Leasey content'
    Assert-Equal ([IO.File]::ReadAllText((Join-Path $rvIsoSettings 'myExtensions.jss'))) $origUserExt 'Restore rolls back myExtensions.jss to exact original user content'
    Assert-Equal (Test-Path -LiteralPath (Join-Path $rvIsoSettings 'GfjRvShared.jss')) $false 'Restore removes newly added GfjRvShared.jss'
    Assert-Equal ([IO.File]::ReadAllText((Join-Path $rvIsoSettings 'ResultsViewer.jsb'))) $origRvJsb 'ResultsViewer.jsb remains untouched after Restore'
} finally {
    $env:APPDATA = $savedAppData
    $env:LOCALAPPDATA = $savedLocal
    Remove-Item -LiteralPath $rvIsoRoot -Recurse -Force -ErrorAction SilentlyContinue
}

$body = Get-Selector gfjBodyMarker
$threadList = "(//MainRegion//*[self::ListItem or @role='listitem'][$body and not(ancestor::ListItem or ancestor::*[@role='listitem'])])[1]/parent::*"
$shells = Get-Selector gfjShells
$expand = Get-Selector gfjExpandAll
[xml]$navFixture = '<Document><NavigationRegion><Button fsPrompt="More"/><Link href="#trash"/><Link href="#spam"/><Link href="#all"/><Link href="#label/a/b"/></NavigationRegion><MainRegion><Link href="#trash"/></MainRegion></Document>'
Assert-Equal $navFixture.SelectNodes((Get-Selector gfjFolderLinks)).Count 4 'Folder picker includes expanded system folders and nested labels only in navigation'
[xml]$moreLabelsFixture = '<Document><NavigationRegion><Span role="button" aria-label="More labels" fsPrompt="More labels" fsID="ml1"/><Link href="#inbox"/></NavigationRegion></Document>'
Assert-Equal $moreLabelsFixture.SelectSingleNode((Get-Selector gfjMoreLabelsButton)).GetAttribute('fsID') 'ml1' 'Folder picker expands live Gmail More labels toggle'
[xml]$workspaceNav = '<Document><Group><Link href="https://mail.google.com/mail/u/0/#inbox"/><Link href="https://mail.google.com/mail/u/0/#starred"/><Link href="https://mail.google.com/mail/u/0/#label/_Inbox/Perkins+Receipts"/><Link href="https://mail.google.com/mail/u/0/"/><Link href=""/></Group><Group><Button aria-label="More labels" fsID="ml2"/></Group><MainRegion><Grid><Row><Link href="https://mail.google.com/mail/u/0/#inbox/FMfcg"/></Row></Grid></MainRegion></Document>'
Assert-Equal $workspaceNav.SelectNodes((Get-Selector gfjFolderLinks)).Count 3 'Workspace (Perkins) folder picker finds nav links without a NavigationRegion and skips message list links'
Assert-Equal $workspaceNav.SelectSingleNode((Get-Selector gfjMoreLabelsButton)).GetAttribute('fsID') 'ml2' 'Workspace More labels button found without NavigationRegion'
Assert-Equal ($source.Contains('void function GfjRunReturnRestore()') -and $source.Contains('gbGfjReturnPending') -and $source.Contains('GfjScheduleReturnRestore(3)')) $true 'Returning to a message after Alt+Tab keeps retrying focus/line restore on slow Workspace pages'
[xml]$backDescFixture = '<Document><Div role="button" fsText="Back" description="Back to Inbox" fsID="bk1"/></Document>'
Assert-Equal $backDescFixture.SelectSingleNode((Get-Selector gfjBackButton)).GetAttribute('fsID') 'bk1' 'Back button matches Chrome description attribute when aria-label is absent'
$undoPath = [regex]::Match($source, 'var object undo = doc.selectNodes\("([^"]+)"\)').Groups[1].Value
[xml]$undoFixture = '<Document><Alert><Button fsText="Undo"/></Alert><Row><Link fsText="Undo"/></Row><Alert aria-hidden="true"><Button fsText="Undo"/></Alert></Document>'
Assert-Equal $undoFixture.SelectNodes($undoPath).Count 1 'Only the visible Gmail notification offers Undo'
$back = Get-Selector gfjBackButton
[xml] $before = @'
<Document><Button fsPrompt="Back to Inbox"/><MainRegion><Button fsPrompt="Expand all"/><List>
  <ListItem fsID="1"/><Div class="kQ adv"><Button fsPrompt="6"/></Div><ListItem fsID="8"/>
  <ListItem fsID="9"><Div data-message-id="m9"/></ListItem>
</List></MainRegion></Document>
'@
Assert-Equal $before.SelectSingleNode($threadList).SelectNodes($shells).Count 3 'Visible grouped message shells'
Assert-Equal $before.SelectNodes($expand).Count 1 'Expand all control'
Assert-Equal $before.SelectNodes($back).Count 1 'Back outside the main region'

$messages = 1..9 | ForEach-Object {
    '<ListItem fsID="{0}"><Grid><TableCell role="gridcell"><Span class="gD"><Static fsText="Sender {0}"/></Span></TableCell><TableCell role="gridcell" title="Date {0}"/></Grid><Div data-message-id="m{0}"><Div class="aQH"><Link class="aQy" fsID="a{0}"/></Div><Div class="a3s"><Static fsText="First line {0}" fsID="b{0}"/><List><ListItem><Span email="wrong@example.invalid"/></ListItem></List></Div></Div></ListItem>' -f $_
}
[xml] $after = '<Document><Button aria-label="Back to Sent"/><MainRegion><List>' + ($messages -join '') + '</List></MainRegion></Document>'
$list = $after.SelectSingleNode($threadList)
$items = $list.SelectNodes($shells)
Assert-Equal $items.Count 9 'Expanded messages'
Assert-Equal $items[1].SelectSingleNode('.//*[@data-message-id]').GetAttribute('data-message-id') 'm2' 'Older message ID'
Assert-Equal $after.SelectNodes($expand).Count 0 'Expander removed'
Assert-Equal $after.SelectNodes($back).Count 1 'Return to a non-Inbox folder'
$sender = $items[1].SelectSingleNode((Get-Selector gfjSenderSpan))
Assert-Equal $sender.SelectSingleNode('.//Static').GetAttribute('fsText') 'Sender 2' 'Sender when the email attribute is absent'
$readingBody = $items[1].SelectSingleNode((Get-Selector gfjReadingBody))
Assert-Equal $readingBody.SelectSingleNode('(.//*[self::Static or self::Text][@fsID and (@fsText!="" or @fsPrompt!="")])[1]').GetAttribute('fsText') 'First line 2' 'Reading targets the selected message body'

[xml] $flattenedHeading = @'
<ListItem><Heading fsID="20" display="none"><Static fsText="Hidden sender"/></Heading>
<Heading fsID="21"><TableCell role="gridcell"><Static fsText="Sender in heading"/></TableCell></Heading>
<TableCell fsID="22" class="g3" role="gridcell" title="Today's date"/>
<Div class="a3s"><Heading><Static fsText="Unrelated heading in the message body"/></Heading></Div></ListItem>
'@
$time = $flattenedHeading.SelectSingleNode((Get-Selector gfjDate))
$beforeTime = "[following::*[@fsID='$($time.GetAttribute('fsID'))']]"
Assert-Equal $flattenedHeading.SelectNodes((Get-Selector gfjSenderSpan)).Count 0 'Inline span omitted in the flattened header'
$headingSender = $flattenedHeading.SelectNodes((Get-Selector gfjSenderHeading) + $beforeTime)
Assert-Equal $headingSender.Count 1 'Only the sender heading precedes the date'
Assert-Equal $headingSender[0].SelectSingleNode('.//Static').GetAttribute('fsText') 'Sender in heading' 'Name in the exposed heading'

[xml] $flattenedCell = @'
<ListItem><TableCell role="gridcell"><Button fsText="Not starred"/></TableCell>
<TableCell role="gridcell"><Static fsText="Sender in cell"/></TableCell>
<TableCell fsID="22" class="g3" title="Today's date"/>
<Div class="a3s"><TableCell role="gridcell"><Static fsText="Quoted text"/></TableCell></Div></ListItem>
'@
$cellSender = $flattenedCell.SelectNodes((Get-Selector gfjSenderCell) + $beforeTime)
Assert-Equal $cellSender.Count 1 'Sender gridcell without a Grid wrapper'
Assert-Equal $cellSender[0].SelectSingleNode('.//Static').GetAttribute('fsText') 'Sender in cell' 'Name in the exposed gridcell'

[xml] $flattenedText = @'
<ListItem><Button role="button"><Static fsText="Ignore this control"/></Button><Static fsText="Sender in text"/>
<Static fsID="22" class="g3" title="Today's date"/><Static fsText="After the date"/></ListItem>
'@
$textSender = $flattenedText.SelectNodes((Get-Selector gfjHeaderStatic) + $beforeTime)
Assert-Equal $textSender.Count 1 'Sender text without a heading or cell'
Assert-Equal $textSender[0].GetAttribute('fsText') 'Sender in text' 'Static text fallback skips controls and after-date text'

Assert-Equal $items[1].SelectSingleNode((Get-Selector gfjPreviewControls)).GetAttribute('fsID') 'a2' 'Unlabelled attachment preview'
Assert-Equal $list.SelectNodes((Get-Selector gfjPreviewControls)).Count 9 'Attachments across all messages'

[xml] $folder = @'
<Document><MainRegion><Grid id="active"><Row fsID="41"><TableCell role="gridcell"><Span class="bog" fsText="Original conversation"/></TableCell><CheckBox checked="false"/><Button fsPrompt="Delete"/></Row>
<Row fsID="42"><TableCell role="gridcell"><Span class="bog" fsText="Next conversation"/></TableCell><CheckBox checked="true"/></Row>
<Row fsID="43" aria-selected="true"><TableCell role="gridcell"><Span class="bog" fsText="Another checked conversation"/></TableCell><CheckBox/></Row>
<Row fsID="44" display="none"><TableCell role="gridcell"/><CheckBox checked="true"/></Row></Grid>
<Grid id="other"><Row fsID="61"><TableCell role="gridcell"/><CheckBox checked="true"/></Row></Grid></MainRegion>
<Button fsPrompt="Delete" display="none"/><Button fsPrompt="Delete" fsID="f1"/><Button fsPrompt="Delete forever"/><Button fsPrompt="Archive"/><Button fsPrompt="Move to"/><Button fsPrompt="Mark as read"/><Button fsPrompt="Mark as unread"/></Document>
'@
Assert-Equal $folder.SelectNodes((Get-Selector gfjRows)).Count 4 'Inbox rows without an exposed Link'
$visibleGrid = $folder.SelectSingleNode("//Grid[@id='active']")
$gridRows = Get-Selector gfjGridRows
Assert-Equal $visibleGrid.SelectNodes($gridRows).Count 3 'Only visible rows in the active grid'
Assert-Equal $visibleGrid.SelectNodes("$gridRows[$(Get-Selector gfjChecked)]").Count 2 'Checkbox or selected row states exclude the focused row and the other grid'
$toolbarOnly = Get-Selector gfjToolbarOnly
$deleteControl = (Get-Selector gfjDeleteControl) + $toolbarOnly
Assert-Equal $folder.SelectNodes($deleteControl).Count 1 'Only the visible, reversible toolbar Delete matches'
Assert-Equal $folder.SelectSingleNode($deleteControl).GetAttribute('fsID') 'f1' 'Permanent Delete and row hover excluded'
foreach ($selector in 'gfjArchiveControl', 'gfjMoveControl', 'gfjReadControl', 'gfjUnreadControl') {
    Assert-Equal $folder.SelectNodes((Get-Selector $selector) + $toolbarOnly).Count 1 $selector
}

[xml] $anonymousList = @'
<Document><MainRegion><Grid>
  <Row fsID="81" aria-selected="true"><TableCell role="gridcell"/><CheckBox checked="false"/><CheckBox checked="true" fsPrompt="Starred"/></Row>
  <Row fsID="82"><TableCell role="gridcell"/><CheckBox checked="true"/></Row>
  <Row fsID="83"><TableCell role="gridcell"/><CheckBox aria-checked="true"/></Row>
</Grid></MainRegion></Document>
'@
$managedChecked = Get-Selector gfjChecked
$anonymousGrid = $anonymousList.SelectSingleNode('//MainRegion//Grid')
Assert-Equal $anonymousGrid.SelectNodes($gridRows).Count 3 'Mail rows with no exposed subjects, links, or grid ID'
$managedIDs = @($anonymousGrid.SelectNodes("$gridRows[$managedChecked]") | ForEach-Object { $_.GetAttribute('fsID') })
Assert-Equal ($managedIDs -join ',') '82,83' 'Management confirms the selection checkbox and skips the focused or starred row'
$target = $anonymousGrid.SelectSingleNode(".//Row[@fsID='82']")
[void] $anonymousGrid.RemoveChild($target)
Assert-Equal $anonymousGrid.SelectSingleNode(".//Row[@fsID='83']/ancestor::Grid[1]").SelectNodes($gridRows).Count 2 'The next row identifies the anonymous list after removal'
$permanent = (Get-Selector gfjPermanentControl) + $toolbarOnly
Assert-Equal $folder.SelectNodes($permanent).Count 1 'Delete forever is distinct from ordinary Delete'
[xml] $draftsToolbar = @'
<Document><MainRegion><Div role="button" fsID="d1"><Static fsText="Discard drafts"/></Div><Div role="button" aria-label="Discard drafts" aria-disabled="true"/><Grid><Row><Button aria-label="Discard draft"/><CheckBox checked="true"/></Row></Grid></MainRegion></Document>
'@
$discardToolbar = (Get-Selector gfjDiscardDraftsToolbar) + $toolbarOnly
Assert-Equal $draftsToolbar.SelectNodes($discardToolbar).Count 1 'Drafts toolbar matches only the active Discard drafts button'
Assert-Equal $draftsToolbar.SelectSingleNode($discardToolbar).GetAttribute('fsID') 'd1' 'Drafts toolbar excludes disabled and row buttons'
[xml] $emptySearch = '<Document><MainRegion><Static fsText="No messages matched your search."/></MainRegion></Document>'
Assert-Equal $emptySearch.SelectNodes((Get-Selector gfjEmptyList)).Count 1 'Last search result removed'
[xml] $emptySocial = '<Document><MainRegion><Static fsText="Your Social tab is empty."/></MainRegion></Document>'
Assert-Equal $emptySocial.SelectNodes((Get-Selector gfjEmptyList)).Count 1 'Social tab empty state'
[xml] $emptySpam = '<Document><MainRegion><Static fsText="Hooray, no spam here!"/></MainRegion></Document>'
Assert-Equal $emptySpam.SelectNodes((Get-Selector gfjEmptyList)).Count 1 'Spam empty state'
[xml] $rowText = '<Document><MainRegion><Grid><Row><Static fsText="No conversations."/></Row></Grid></MainRegion></Document>'
Assert-Equal $rowText.SelectNodes((Get-Selector gfjEmptyList)).Count 0 'A subject cannot signal an empty list'

[xml] $toolbars = @'
<Document><MainRegion><Div class="D E G-atb"><Div role="button" aria-label="Select" fsID="78"/><Div role="button" aria-label="More email options" fsID="79"/></Div>
<Grid><Row><Button fsPrompt="More email options"/><CheckBox checked="false"/></Row></Grid>
<Div display="none"><Button fsPrompt="More email options"/></Div></MainRegion></Document>
'@
$parkButton = $toolbars.SelectNodes((Get-Selector gfjMoreMailOptions) + $toolbarOnly)
Assert-Equal $parkButton.Count 1 'Delete parks on the visible toolbar control outside the message row'
Assert-Equal $parkButton[0].GetAttribute('fsID') '79' 'More email options is the parked focus'
Assert-Equal $toolbars.SelectNodes((Get-Selector gfjSelectToolbar) + $toolbarOnly).Count 1 'Toolbar offers a fallback focus control'

[xml] $compose = @'
<Document><MainRegion><Grid><Row fsID="inboxRow"><TableCell role="gridcell"/><CheckBox checked="false"/></Row></Grid></MainRegion>
<Dialog><Edit fsID="first"/><Div><Edit fsID="body"/></Div><Div role="button" aria-label="Send &#x202A;(Ctrl-Enter)&#x202C;"/><Div role="button" aria-label="Discard draft &#x202A;(Ctrl-Shift-D)&#x202C;" fsID="e1"/><Button fsPrompt="Save &amp; close"/></Dialog>
<Dialog><Edit fsID="second"/><Button aria-label="Send (Ctrl+Enter)"/><Button fsPrompt="Discard draft" fsID="e2"/></Dialog></Document>
'@
$send = Get-Selector gfjSendControl
$discard = Get-Selector gfjDiscardControl
$draftRootExpr = "ancestor-or-self::*[not(self::Document) and not(self::MainRegion) and not(.//MainRegion) and not(.//Grid//Row[.//CheckBox]) and count($send)=1 and count($discard)=1][1]"
foreach ($field in 'first', 'body') {
    $draftRoot = $compose.SelectSingleNode("//*[@fsID='$field']/$draftRootExpr")
    Assert-Equal $draftRoot.SelectNodes($send).Count 1 "Send belongs to the focused draft from $field"
    Assert-Equal $draftRoot.SelectNodes((Get-Selector gfjSaveDraftControl)).Count 1 'Save and close control'
    Assert-Equal $draftRoot.SelectSingleNode($discard).GetAttribute('fsID') 'e1' 'Discard belongs to the opened draft'
    Assert-Equal $draftRoot.SelectNodes(".//Edit[@fsID='second']").Count 0 'Other draft excluded'
}
$secondRoot = $compose.SelectSingleNode("//*[@fsID='second']/$draftRootExpr")
Assert-Equal $secondRoot.SelectSingleNode($discard).GetAttribute('fsID') 'e2' 'Send (Ctrl+Enter) matches second draft'
[xml] $singleDraftWithInbox = @'
<Document><MainRegion><Grid><Row fsID="inboxRow"><TableCell role="gridcell"/><CheckBox checked="false"/></Row></Grid></MainRegion>
<Dialog><Edit fsID="first"/><Button aria-label="Send (Ctrl+Enter)"/><Button aria-label="Discard draft" fsID="e1"/></Dialog></Document>
'@
Assert-Equal ($null -eq $singleDraftWithInbox.SelectSingleNode("//*[@fsID='inboxRow']/$draftRootExpr")) $true 'Inbox focus never matches an open compose dialog as draft root'
[xml] $fsTextCompose = @'
<Document><Dialog><Button fsText="Save &amp; close" fsID="sc1"/><Form><Edit fsID="b1"/><Button fsText="Send &#x202A;(Ctrl-Enter)&#x202C;"/><Button fsText="Discard draft &#x202A;(Ctrl-Shift-D)&#x202C;" fsID="d9"/></Form></Dialog></Document>
'@
$draftDialogExpr = "ancestor-or-self::*[self::Dialog or @role='dialog'][not(self::Document) and not(self::MainRegion) and not(.//MainRegion) and not(.//Grid//Row[.//CheckBox]) and count($send)=1 and count($discard)=1][1]"
$fsRoot = $fsTextCompose.SelectSingleNode("//*[@fsID='b1']/$draftDialogExpr")
Assert-Equal $fsRoot.SelectSingleNode($discard).GetAttribute('fsID') 'd9' 'Chrome FSXMLDOM @fsText Send and Discard draft buttons match'
Assert-Equal $fsRoot.SelectSingleNode((Get-Selector gfjSaveDraftControl)).GetAttribute('fsID') 'sc1' 'Compose Dialog root includes header Save & close outside inner Form'
[xml] $paragraphBody = '<Div class="a3s"><Static fsID="nb1" fsText="&#160;"/><Paragraph fsID="p1" fsText="Hello from paragraph"/></Div>'
$nbspChar = [char]160
Assert-Equal $paragraphBody.SelectSingleNode("(.//*[self::Static or self::Text or self::Paragraph or self::Heading or self::Link][@fsID and (normalize-space(translate(@fsText,'$nbspChar',' '))!='' or normalize-space(translate(@fsPrompt,'$nbspChar',' '))!='') and not(ancestor-or-self::*[@aria-hidden='true' or @display='none'])])[1]").GetAttribute('fsID') 'p1' 'Body reader skips leading NBSP nodes and targets Paragraph text nodes'
Write-Output 'PASS: Gmail structural source checks, key bindings and offline JAWS XML fixtures for threads, sender, return, attachments, selection, toolbar actions, and multiple drafts.'

# Google Calendar for JAWS static, keymap, and XML fixture assertions.
$calDir = Join-Path $PSScriptRoot 'calendar'
$calScriptFiles = 'GcalCore.jss', 'GcalActions.jss', 'GcalHelp.jss', 'GcalLearn.jss'
$calSource = ($calScriptFiles | ForEach-Object { Get-Content -LiteralPath (Join-Path $calDir $_) -Raw }) -join "`n"
$calKeymap = Join-Path $calDir 'calendar.google.com.jkm'
$calBindings = @(Get-Content -LiteralPath $calKeymap | Where-Object { $_ -match '=' -and $_ -notmatch '^\s*;' })
foreach ($line in $calBindings) {
    $script = ($line -split '=', 2)[1]
    if ($calSource -notmatch ('(?im)^Script\s+' + [regex]::Escape($script) + '\s*\(')) {
        throw "Unimplemented Calendar key mapping: $line"
    }
}
foreach ($builtinKey in 'UpArrow', 'DownArrow', 'Home', 'End', 'PageUp', 'PageDown', 'RightArrow', 'Escape') {
    Assert-Equal @($calBindings.Where({ $_.StartsWith("$builtinKey=") })).Count 0 "Calendar JKM omits $builtinKey so Chrome UI never triggers unknown script calls"
}
foreach ($delBind in @($calBindings.Where({ $_.StartsWith('Delete=') -or $_.StartsWith('ExtendedDelete=') }))) {
    Assert-Equal ($delBind -split '=', 2)[1] 'JAWSDelete' "Calendar JKM maps $delBind to built-in JAWSDelete so Chrome UI never triggers unknown script calls"
}
foreach ($enterBind in @($calBindings.Where({ $_.StartsWith('Enter=') }))) {
    Assert-Equal ($enterBind -split '=', 2)[1] 'Enter' "Calendar JKM maps $enterBind to built-in Enter so Chrome UI never triggers unknown script calls"
}
foreach ($tabBind in @($calBindings.Where({ $_.StartsWith('Tab=') }))) {
    Assert-Equal ($tabBind -split '=', 2)[1] 'Tab' "Calendar JKM maps $tabBind to built-in Tab so Chrome UI never triggers unknown script calls"
}
foreach ($stabBind in @($calBindings.Where({ $_.StartsWith('Shift+Tab=') }))) {
    Assert-Equal ($stabBind -split '=', 2)[1] 'ShiftTab' "Calendar JKM maps $stabBind to built-in ShiftTab so Chrome UI never triggers unknown script calls"
}
foreach ($override in 'SayPriorLine', 'SayNextLine', 'JAWSHome', 'JAWSEnd', 'JAWSPageUp', 'JAWSPageDown', 'SayNextCharacter', 'UpALevel', 'JAWSDelete', 'Enter', 'Tab', 'ShiftTab') {
    Assert-Equal ($calSource -match ('(?im)^Script\s+' + $override + '\s*\(')) $true "Calendar overrides built-in script $override"
}
Assert-Equal ($calSource.Contains('int function GcalEditorTabStep(') -and $calSource.Contains('int function GcalEditorHasUnsavedChanges(') -and $calSource.Contains('gcalJobConfirmSaveDone') -and $calSource.Contains('gcalJobConfirmCancelDone') -and ($calSource -match '(?im)^Script\s+GcalAdvancedOptions\s*\(') -and ($calSource -match '(?im)^Script\s+GcalToggleEditorTabMode\s*\(') -and ($calSource -match '(?im)^Script\s+GcalEditorField8\s*\(') -and ($calSource -match '(?im)^Script\s+GcalEditorField9\s*\(')) $true 'Calendar provides Outlook-style streamlined Tab navigation, smart Escape, positive-evidence Save, End Date/All Day shortcuts, and Advanced Options'
Assert-Equal ($calSource.Contains('Action_leftMouseClick') -and ($calSource -notmatch '(?s)Script GcalSearch\b.*?Action_leftMouseClick')) $true 'Calendar Search never sends leftMouseClick to the header'
Assert-Equal ($calSource -match '(?s)Script GcalSearch\b.*?TypeString\("/"\)') $true 'Calendar Search opens search via native / character'
Assert-Equal ($calSource -match '(?s)void function GcalHandleCalendarToggle.*?GcalStartJob\(gcalJobRestoreFocus') $true 'Calendar visibility toggle restores focus to the event list'
Assert-Equal ($calSource -match '(?s)void function GcalHandleEventDetailsOpen.*?GcalStartJob\(gcalJobDetailsPosition') $true 'Event Details positions virtual cursor at title after settling'
Assert-Equal ($calSource.Contains('void function AutoStartEvent()') -and $calSource.Contains('void function DocumentLoadedEvent()') -and $calSource.Contains('void function GcalScheduleVpcOff()')) $true 'Google Calendar automatically turns Virtual PC Cursor off on launch and tab entry outside Event Details'
Assert-Equal (($calSource -match '(?im)^Script\s+HotKeyHelp\s*\(') -and ($calSource -match '(?im)^Script\s+ScreenSensitiveHelp\s*\(')) $true 'Google Calendar provides JAWSKey+H HotKeyHelp and JAWSKey+F1 ScreenSensitiveHelp'
foreach ($calSection in 'Common Keys','Desktop Keys','Laptop Keys','Virtual Keys') {
    $calBlock = ((Get-Content $calKeymap -Raw) -split ('\[' + $calSection + '\]'))[1] -split '\['
    Assert-Equal (($calBlock[0] -split '\r?\n') -contains 'Alt+Control+N=GcalNewBrowserWindow') $true "Calendar $calSection Alt+Control+N=GcalNewBrowserWindow"
}
Assert-Equal ($calSource -match '(?s)Script GcalNewBrowserWindow \(\).*TypeKey\("Control\+N"\)') $true 'Google Calendar provides Ctrl+Alt+N (GcalNewBrowserWindow) to open a new browser window while keeping Ctrl+N for New Event'

function Get-CalSelector([string] $Name) {
    $match = [regex]::Match($calSource, '(?m)^\s*' + $Name + ' = "([^"]+)"')
    if (!$match.Success) { throw "Missing Calendar XML selector: $Name" }
    return $match.Groups[1].Value
}
[xml]$calFixture = @'
<Document>
  <BannerRegion><Button label="Search" fsID="s1"/></BannerRegion>
  <MainRegion>
    <Button class="nUt0vb" label="Sunday, Dec 6" fsID="d1"/>
    <Button class="URIUGf rFUW1c" label="7am to 8am, Standup" fsID="e1"/>
    <Button class="GTG3wb rFUW1c" label="2pm to 3pm, Review" fsID="e2"/>
    <Button class="KF4T6b" label="All day, Holiday" fsID="e3"/>
    <Button class="rFUW1c" display="none" label="Hidden event" fsID="e4"/>
  </MainRegion>
  <CheckBox class="KGC9Kd-muHVFf-bMcfAe" label="Personal" checked="true" fsID="c1"/>
  <CheckBox class="KGC9Kd-muHVFf-bMcfAe" label="Holidays" checked="false" fsID="c2"/>
  <Dialog>
    <Button id="xDetDlgCloseBu" fsID="cl1"/>
    <Button aria-label="Edit event" fsID="ed1"/>
    <Button id="xDetDlgDelBu" fsID="dl1"/>
    <Button id="xRsvpYesBu" fsID="ry1"/>
    <Button id="xRsvpNoBu" fsID="rn1"/>
    <Button id="xRsvpMaybeBu" fsID="rm1"/>
  </Dialog>
  <Dialog><Static fsText="Delete recurring event"/><Button fsText="Discard" fsID="dc1"/></Dialog>
  <Edit id="xTiIn" fsID="ti1"/><Button id="xSaveBu" fsID="sv1"/><Button id="xCancelBu" fsID="cn1"/>
  <Alert><Button fsText="Undo" fsID="u1"/></Alert>
</Document>
'@
Assert-Equal $calFixture.SelectNodes((Get-CalSelector gcalEventChips)).Count 3 'Calendar event chips match Schedule, Week/Day, and Month while skipping hidden chips'
Assert-Equal $calFixture.SelectNodes((Get-CalSelector gcalDayHeaders)).Count 1 'Calendar day headers match'
Assert-Equal $calFixture.SelectNodes((Get-CalSelector gcalCalendarCheckboxes)).Count 2 'Calendar sidebar checkboxes match'
Assert-Equal ($null -ne $calFixture.SelectSingleNode((Get-CalSelector gcalPopupDialog))) $true 'Calendar Event Details dialog matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalPopupCloseBtn)).GetAttribute('fsID') 'cl1' 'Calendar Event Details Close button matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalPopupEditBtn)).GetAttribute('fsID') 'ed1' 'Calendar Event Details Edit button matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalPopupDeleteBtn)).GetAttribute('fsID') 'dl1' 'Calendar Event Details Delete button matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalPopupRsvpYes)).GetAttribute('fsID') 'ry1' 'Calendar RSVP Yes button matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalSearchBtn)).GetAttribute('fsID') 's1' 'Calendar Search button matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalEditorTitle)).GetAttribute('fsID') 'ti1' 'Calendar Editor Title matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalEditorSave)).GetAttribute('fsID') 'sv1' 'Calendar Editor Save matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalEditorCancel)).GetAttribute('fsID') 'cn1' 'Calendar Editor Cancel matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalDiscardConfirmBtn)).GetAttribute('fsID') 'dc1' 'Calendar Discard confirm matches'
Assert-Equal ($null -ne $calFixture.SelectSingleNode((Get-CalSelector gcalRecurringDeleteDialog))) $true 'Calendar recurring delete dialog matches'
Assert-Equal $calFixture.SelectSingleNode((Get-CalSelector gcalUndoBtn)).GetAttribute('fsID') 'u1' 'Calendar visible alert Undo matches'
Write-Output 'PASS: Google Calendar structural source checks, key bindings and offline JAWS XML fixtures.'

# Automated Documentation & Help Center drift validation (commands.json vs .jkm/.jss + offline docs)
$docsDir = Join-Path $PSScriptRoot 'docs'
$cmdJsonPath = Join-Path $docsDir 'commands.json'
$guideHtmlPath = Join-Path $docsDir 'USER_GUIDE.html'
$quickTxtPath = Join-Path $docsDir 'QUICK_START.txt'
Assert-Equal (Test-Path -LiteralPath $cmdJsonPath -PathType Leaf) $true 'docs/commands.json exists'
Assert-Equal (Test-Path -LiteralPath $guideHtmlPath -PathType Leaf) $true 'docs/USER_GUIDE.html exists'
Assert-Equal (Test-Path -LiteralPath $quickTxtPath -PathType Leaf) $true 'docs/QUICK_START.txt exists'
$mgrVerMatch = [regex]::Match($managerSource, '\$scriptVersion\s*=\s*''([^'']+)''')
Assert-Equal $mgrVerMatch.Success $true 'Manage-GmailStandalone.ps1 exposes $scriptVersion'
$expectedVer = $mgrVerMatch.Groups[1].Value
$cmdInv = Get-Content -LiteralPath $cmdJsonPath -Raw | ConvertFrom-Json
Assert-Equal $cmdInv.version $expectedVer 'docs/commands.json version matches Manage-GmailStandalone.ps1'
$guideHtml = Get-Content -LiteralPath $guideHtmlPath -Raw
$quickTxt = Get-Content -LiteralPath $quickTxtPath -Raw
Assert-Equal ($guideHtml.Contains($expectedVer) -and $guideHtml.Contains('<!DOCTYPE html>') -and $guideHtml.Contains('<nav') -and ($guideHtml -notmatch '<script\b')) $true 'docs/USER_GUIDE.html matches version, has semantic nav, and uses zero JavaScript'
Assert-Equal ($quickTxt.Contains($expectedVer)) $true 'docs/QUICK_START.txt matches version'
Assert-Equal ($source.Contains('void function GfjShowHelpCenter') -and $source.Contains('GfjFormatHelpForUserBuffer(bodyHtml)') -and $source.Contains('WT_HTML_HEADING1') -and $source.Contains('WT_HTML_HEADING2') -and $source.Contains('false, role, 0)') -and (-not $source.Contains('UserBufferAddTextResultsViewer(docHtml)')) -and $source.Contains('Table of Contents') -and $source.Contains('<h1>Gmail Keyboard Command Reference')) $true 'GmailHelp.jss implements structured in-process UserBuffer Help Center, TOC, and headings with single-Escape dismissal'
Assert-Equal ($calSource.Contains('void function GcalShowHelpCenter') -and $calSource.Contains('GcalFormatHelpForUserBuffer(bodyHtml)') -and $calSource.Contains('WT_HTML_HEADING1') -and $calSource.Contains('WT_HTML_HEADING2') -and $calSource.Contains('false, role, 0)') -and (-not $calSource.Contains('UserBufferAddTextResultsViewer(docHtml)')) -and $calSource.Contains('Table of Contents') -and $calSource.Contains('<h1>Google Calendar Keyboard Command Reference')) $true 'GcalHelp.jss implements structured in-process UserBuffer Help Center, TOC, and headings with single-Escape dismissal'
Assert-Equal ($source.IndexOf([char]0x2014) -lt 0 -and $calSource.IndexOf([char]0x2014) -lt 0) $true 'JSL source files contain zero UTF-8 em-dashes (scompile.exe ANSI mojibake guard)'
Assert-Equal ($source.Contains('gbGfjHelpViewerActive') -and $source.Contains('if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGfjHelpViewerActive && IsSameScript()') -and $source.Contains('Script GfjHelpCenter ()') -and $source.Contains('StringContains(fldName, "search mail")') -and $source.Contains('elif !hasDraftBox && !GfjInInlineDraft()')) $true 'Gmail Help handles double-tap inside ResultsViewer/UserBuffer, Alt+Shift+F1, Escape list-focus recovery, and Search field detection'
Assert-Equal ($calSource.Contains('gbGcalHelpViewerActive') -and $calSource.Contains('if (UserBufferIsActiveResultsViewer() || UserBufferIsActive()) && gbGcalHelpViewerActive && IsSameScript()') -and $calSource.Contains('Script GcalHelpCenter ()')) $true 'Calendar Help handles double-tap inside ResultsViewer/UserBuffer, Alt+Shift+F1, and Escape VPC restoration'
$gmailBoundScripts = @($bindings | ForEach-Object { ($_ -split '=', 2)[1].Trim() })
foreach ($cmd in $cmdInv.gmail) {
    $sc = [string]$cmd.script
    if ($sc -and $sc -like 'Gfj*') {
        Assert-Equal ($source -match ('(?im)^Script\s+' + [regex]::Escape($sc) + '\s*\(')) $true "commands.json Gmail script $sc exists in source"
        Assert-Equal ($gmailBoundScripts -contains $sc) $true "commands.json Gmail script $sc is bound in GmailStandalone.jkm"
    }
}
$calBoundScripts = @($calBindings | ForEach-Object { ($_ -split '=', 2)[1].Trim() })
foreach ($cmd in $cmdInv.calendar) {
    $sc = [string]$cmd.script
    if ($sc -and $sc -like 'Gcal*') {
        Assert-Equal ($calSource -match ('(?im)^Script\s+' + [regex]::Escape($sc) + '\s*\(')) $true "commands.json Calendar script $sc exists in source"
        Assert-Equal ($calBoundScripts -contains $sc) $true "commands.json Calendar script $sc is bound in calendar.google.com.jkm"
    }
}
Write-Output "PASS: Help Center and documentation drift checks ($($cmdInv.gmail.Count) Gmail + $($cmdInv.calendar.Count) Calendar commands verified)."

# Group 8: Interactive Learning Center & Safe Simulation Isolation checks
Assert-Equal ($source.Contains('Script GfjLearningCenter ()') -and $source.Contains('GfjLearnShowWelcome') -and $source.Contains('GfjLearnCheckFirstRun') -and $source.Contains('GfjLearnIsOwned')) $true 'GmailLearn.jss provides Learning Center, First-Run Welcome, upgrader guard, and ownership verification'
Assert-Equal ($calSource.Contains('Script GcalLearningCenter ()') -and $calSource.Contains('GcalLearnShowWelcome') -and $calSource.Contains('GcalLearnCheckFirstRun') -and $calSource.Contains('GcalLearnIsOwned')) $true 'GcalLearn.jss provides Learning Center, First-Run Welcome, upgrader guard, and ownership verification'
foreach ($mutGmail in @('Script GfjSend ()', 'Script GfjDelete ()', 'Script GfjDeleteOutlook ()', 'Script GfjArchive ()', 'Script GfjReportSpam ()', 'Script GfjCompose ()', 'Script GfjReply ()')) {
    $idx = $source.IndexOf($mutGmail)
    Assert-Equal ($idx -ge 0) $true "Gmail mutating script exists: $mutGmail"
    $slice = $source.Substring($idx, [Math]::Min(160, $source.Length - $idx))
    Assert-Equal ($slice.Contains('if GfjLearnIsActive()') -and $slice.Contains('GfjLearnHandleAction(')) $true "Gmail mutating script $mutGmail enforces strict Safe Practice isolation guard"
}
foreach ($mutCal in @('Script GcalSaveEvent ()', 'Script GcalDeleteEvent ()', 'Script JAWSDelete ()', 'Script GcalRsvp ()', 'Script GcalNewEvent ()', 'Script GcalEditEvent ()')) {
    $idx = $calSource.IndexOf($mutCal)
    Assert-Equal ($idx -ge 0) $true "Calendar mutating script exists: $mutCal"
    $slice = $calSource.Substring($idx, [Math]::Min(160, $calSource.Length - $idx))
    Assert-Equal ($slice.Contains('if GcalLearnIsActive()') -and $slice.Contains('GcalLearnHandleAction(')) $true "Calendar mutating script $mutCal enforces strict Safe Practice isolation guard"
}
Assert-Equal ($source.Contains('curFocus != ghGfjLearnFocus || curBrowser != ghGfjLearnBrowser') -and $calSource.Contains('curFocus != ghGcalLearnFocus || curBrowser != ghGcalLearnBrowser')) $true 'Both Learning Centers verify exact focus and browser window ownership (not flag-only)'
Assert-Equal ($source.Contains('IniReadString("Session", "LastWindowTitle"') -and $calSource.Contains('IniReadString("Session", "LastWindowTitle"')) $true 'Both First-Run guards silently skip existing upgraders'
Write-Output 'PASS: Interactive Learning Center and Safe Simulation Isolation checks.'

# Group 9: Google Contacts 1.5.0-dev.4 structural, command drift, Help, and Safe Practice Isolation checks
$conDir = Join-Path $PSScriptRoot 'contacts'
$conScriptFiles = 'GconCore.jss', 'GconActions.jss', 'GconHelp.jss', 'GconLearn.jss'
$conSource = ($conScriptFiles | ForEach-Object { Get-Content -LiteralPath (Join-Path $conDir $_) -Raw }) -join "`r`n"
$conKeymapPath = Join-Path $conDir 'contacts.google.com.jkm'
# Native Help callbacks use the section ordinal. Detect missing or reordered destinations.
foreach ($helpFile in 'GmailHelp.jss','calendar\GcalHelp.jss','contacts\GconHelp.jss') {
    $markup = (Get-Content -LiteralPath (Join-Path $PSScriptRoot $helpFile) -Raw).Replace('\"','"')
    $links = @([regex]::Matches($markup, '<a href="#([^"]+)">') | ForEach-Object { $_.Groups[1].Value })
    $targets = @([regex]::Matches($markup, '<h2 id="([^"]+)">') | ForEach-Object { $_.Groups[1].Value })
    Assert-Equal ($links.Count -gt 0) $true "$helpFile has contents entries"
    Assert-Equal ($links -join ',') ($targets -join ',') "$helpFile contents order matches heading destinations"
}
$conBindings = Get-Content -LiteralPath $conKeymapPath | Where-Object { $_ -match '=' }
$conBoundScripts = @($conBindings | ForEach-Object { ($_ -split '=', 2)[1].Trim() })
Assert-Equal ($conSource.Contains('gconVersion = "1.5.0-dev.4"')) $true 'Google Contacts version is synchronized at 1.5.0-dev.4'
Assert-Equal ($conSource.IndexOf([char]0x2014) -lt 0) $true 'Google Contacts JSL contains zero UTF-8 em-dashes'
Assert-Equal ($conSource.Contains('"Section: "')) $false 'Google Contacts Help uses native JAWS headings instead of legacy Section: prefix'
Assert-Equal ($conSource.Contains('void function GconShowHelpCenter') -and $conSource.Contains('GconFormatHelpForUserBuffer(bodyHtml)') -and $conSource.Contains('WT_HTML_HEADING1') -and $conSource.Contains('WT_HTML_HEADING2') -and $conSource.Contains('false, role, 0)') -and (-not $conSource.Contains('UserBufferAddTextResultsViewer(docHtml)')) -and $conSource.Contains('<h1>Google Contacts Keyboard Command Reference')) $true 'GconHelp.jss implements structured in-process UserBuffer Help Center, TOC, and headings with single-Escape dismissal'
$dropStaleFn = [regex]::Match($conSource, '(?ims)^void function GconDropStaleReaderContext\(\)(.*?)^EndFunction').Groups[1].Value
Assert-Equal ($dropStaleFn.Contains('if InHJDialog() return endIf')) $true 'CONT-20: GconDropStaleReaderContext ignores modal JAWS dialogs so Details reader identity is preserved'
Assert-Equal ($conSource.Contains('void function GconOpenPendingHtmlHelp()') -and $conSource.Contains('ScheduleFunction("GconOpenPendingHtmlHelp", 4)') -and $conSource.Contains('gbGconHelpModalReturning')) $true 'CONT-20: GconShowHelpCenter defers UserBuffer activation after DlgSelectItemInList and protects Details restoration'
Assert-Equal ($conSource.Contains('StringContainsCaseInsensitive(title, "Google Contacts")')) $true 'Edge/iframe domain-drift fallback present in GconInContacts'
$calCoreSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalCore.jss') -Raw
Assert-Equal ($calCoreSrc.Contains('StringContainsCaseInsensitive(title, "Google Calendar")') -and $calCoreSrc.Contains('StringContains(t, " - Microsoft")')) $true 'Edge/iframe domain-drift fallback and Microsoft Edge title suffix handling present in GcalCore.jss'
$mgrSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Raw
Assert-Equal ($mgrSrc.Contains("'Chrome', 'msedge', 'Gmail', 'calendar.google.com', 'contacts.google.com'")) $true 'Manage-GmailStandalone.ps1 checks msedge and all Google Workspace JCFs for AppSettingsEnabled=0'
$learnSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailLearn.jss') -Raw
Assert-Equal ($learnSrc.Contains('void function GfjLearnSyncVpcForStep()') -and $learnSrc.Contains('if exp == "enter"') -and $learnSrc.Contains('SilentlyToggleVPC(1)')) $true 'LEARN-06: Gmail Safe Practice enables VPC on Enter steps so Enter is intercepted without binding Enter= in GmailStandalone.jkm'
Assert-Equal ($conSource.Contains('Script GconLearningCenter ()') -and $conSource.Contains('GconLearnShowWelcome') -and $conSource.Contains('curFocus != ghGconLearnFocus || curBrowser != ghGconLearnBrowser')) $true 'GconLearn.jss provides 7-lesson Learning Center and strict HWND ownership verification'
foreach ($mutCon in @('Script GconSaveContact ()', 'Script GconDeleteContact ()', 'Script JAWSDelete ()', 'Script GconNewContact ()', 'Script GconEditContact ()', 'Script GconEmailContact ()', 'Script GconScheduleWithContact ()', 'Script GconMergeAndFix ()')) {
    $idx = $conSource.IndexOf($mutCon)
    Assert-Equal ($idx -ge 0) $true "Contacts mutating script exists: $mutCon"
    $slice = $conSource.Substring($idx, [Math]::Min(160, $conSource.Length - $idx))
    Assert-Equal ($slice.Contains('if GconLearnIsActive()') -and $slice.Contains('GconLearnHandleAction(')) $true "Contacts mutating script $mutCon enforces strict Safe Practice isolation guard"
}
Assert-Equal ($conSource.Contains('if GconInEditor() || !GconInContacts() || gbGconSuspended')) $true 'Contacts Delete never hijacks text editing inside input fields'
Assert-Equal ($conSource.Contains('gconRowOpenBtn') -and $conSource.Contains('dgqZp') -and (-not $conSource.Contains('JcPRM'))) $true 'Contacts Enter activates real focusable dgqZp contact button, never empty JcPRM spacer'
Assert-Equal ($conSource.Contains('W7Nbnf') -and $conSource.Contains('gconDetailsCard') -and $conSource.Contains('gconDetailsNameHeading') -and $conSource.Contains('gconDetailsEmployment')) $true 'Contacts reader and field commands target verified W7Nbnf, qhML4e, pgIK8e, and j3urvf Contact details card'
Assert-Equal ($conSource.Contains('gconJobCreateMenu') -and $conSource.Contains('gconCreateOneItem')) $true 'Ctrl+N handles Google Contacts Create contact menu item (Create a contact)'
Assert-Equal ($conSource.Contains('gsGconLearnDocPath') -and $conSource.Contains('gsGconLearnWinTitle')) $true 'Contacts Safe Practice enforces tab-level document path and window title isolation'
$emailFnMatch = [regex]::Match($conSource, '(?ims)^Script GconEmailContact \(\)(.*?)^EndScript').Groups[1].Value
Assert-Equal ($emailFnMatch.IndexOf('CopyToClipboard') -gt $emailFnMatch.IndexOf('DlgSelectItemInList')) $true 'GconEmailContact never copies to clipboard before explicit user confirmation'
# CSV structural integrity validation (prevents unquoted commas shifting columns)
$repoRootPath = Split-Path -Parent $PSScriptRoot
foreach ($csvRel in @('CONTACTS_TEST_MATRIX.csv', 'TEST_MATRIX.csv')) {
    $csvFull = Join-Path $repoRootPath $csvRel
    if (Test-Path -LiteralPath $csvFull -PathType Leaf) {
        $csvLines = @(Get-Content -LiteralPath $csvFull | Where-Object { ![string]::IsNullOrWhiteSpace($_) })
        $parsed = $csvLines | ConvertFrom-Csv
        Assert-Equal ($parsed.Count -gt 0) $true "$csvRel has valid rows"
        $idsSeen = @{}
        foreach ($row in $parsed) {
            Assert-Equal ([string]::IsNullOrWhiteSpace($row.ID)) $false "$csvRel row has non-empty ID"
            Assert-Equal ($idsSeen.ContainsKey($row.ID)) $false "$csvRel unique ID $($row.ID)"
            $idsSeen[$row.ID] = $true
            Assert-Equal (@('Pass','Fail','Not tested','Blocked') -contains $row.Status) $true "$csvRel $($row.ID) valid Status ('$($row.Status)')"
        }
    }
}
foreach ($cmd in $cmdInv.contacts) {
    $sc = [string]$cmd.script
    if ($sc -and $sc -like 'Gcon*') {
        Assert-Equal ($conSource -match ('(?im)^Script\s+' + [regex]::Escape($sc) + '\s*\(')) $true "commands.json Contacts script $sc exists in source"
        Assert-Equal ($conBoundScripts -contains $sc) $true "commands.json Contacts script $sc is bound in contacts.google.com.jkm"
    }
}
Write-Output "PASS: Google Contacts 1.5.0-dev.4 structural, Help, Safe Practice isolation, and command drift checks ($($cmdInv.contacts.Count) Contacts commands verified)."

# Group 10: Google Chat & Spaces 1.5.0-dev.4 structural, Help, Flight Recorder, packaging, and command drift checks
$chatDir = Join-Path $PSScriptRoot 'chat'
$chatScriptFiles = 'GchatCore.jss', 'GchatActions.jss', 'GchatHelp.jss'
$chatSource = ($chatScriptFiles | ForEach-Object { Get-Content -LiteralPath (Join-Path $chatDir $_) -Raw }) -join "`n"
$chatKeymapPath = Join-Path $chatDir 'chat.google.com.jkm'
Assert-Equal (Test-Path -LiteralPath $chatKeymapPath -PathType Leaf) $true 'chat.google.com.jkm exists'
Assert-Equal ((Get-Content -LiteralPath $chatKeymapPath -Raw) -match '=(GchatEnter|GchatEscape|GchatMoveUp|GchatMoveDown|GchatMoveHome|GchatMoveEnd|GchatDeleteOrLeave)\b') $false 'chat.google.com.jkm never binds Enter/Escape/Arrows/Delete to custom Gchat* names (prevents Unknown script call in Chrome Address Bar)'
Assert-Equal (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'CHAT_SHORTCUTS.txt') -PathType Leaf) $true 'CHAT_SHORTCUTS.txt exists'
$chatBindings = Get-Content -LiteralPath $chatKeymapPath | Where-Object { $_ -match '=' }
$chatBoundScripts = @($chatBindings | ForEach-Object { ($_ -split '=', 2)[1].Trim() })
Assert-Equal ($chatSource.Contains('gchatVersion = "1.5.0-dev.4"')) $true 'Google Chat version is synchronized at 1.5.0-dev.4'
$rvSharedSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjRvShared.jss') -Raw
Assert-Equal ($rvSharedSrc.Contains('gfjGlobalVersion = "1.5.0-dev.4"')) $true 'GfjRvShared global launcher version is synchronized at 1.5.0-dev.4'
Assert-Equal ($chatSource.IndexOf([char]0x2014) -lt 0) $true 'Google Chat JSL contains zero UTF-8 em-dashes'
Assert-Equal ($chatSource.Contains('void function GchatShowHelpCenter') -and $chatSource.Contains('GchatFormatHelpForUserBuffer(bodyHtml)') -and $chatSource.Contains('WT_HTML_HEADING1') -and $chatSource.Contains('WT_HTML_HEADING2')) $true 'GchatHelp.jss implements structured native JAWS UserBuffer Help Center, TOC, and headings'
Assert-Equal ($chatSource.Contains('Script GchatMarkBugSnapshot ()') -and $chatSource.Contains('flight-recorder.log') -and $chatSource.Contains('if giGchatFrPending > 0')) $true 'GchatCore.jss implements privacy-safe Flight Recorder with idle flush guard'
$issRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'installer\GoogleWorkspaceForJAWS.iss') -Raw
Assert-Equal ($issRaw.Contains('#define MyAppVersion "1.5.0-dev.4"') -and $issRaw.Contains('Name: "chat";') -and $issRaw.Contains("Component = 'Chat'")) $true 'GoogleWorkspaceForJAWS.iss includes Chat component and version 1.5.0-dev.4'
$buildRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'installer\Build-Installer.ps1') -Raw
Assert-Equal ($buildRaw.Contains('chat.google.com.jsb') -and $buildRaw.Contains('CHAT_SHORTCUTS.txt')) $true 'Build-Installer.ps1 packages Chat binaries and CHAT_SHORTCUTS.txt'
Assert-Equal ($cmdInv.chat.Count -ge 30) $true 'commands.json includes Google Chat command inventory'
foreach ($cmd in $cmdInv.chat) {
    $sc = [string]$cmd.script
    if ($sc -and $sc -like 'Gchat*') {
        Assert-Equal ($chatSource -match ('(?im)^Script\s+' + [regex]::Escape($sc) + '\s*\(')) $true "commands.json Chat script $sc exists in source"
        Assert-Equal ($chatBoundScripts -contains $sc) $true "commands.json Chat script $sc is bound in chat.google.com.jkm"
    }
}
Write-Output "PASS: Google Chat & Spaces 1.5.0-dev.4 structural, Help, Flight Recorder, packaging, and command drift checks ($($cmdInv.chat.Count) Chat commands verified)."

# Google Drive 1.5.0-dev.4 structural, Help, Flight Recorder, Laptop keymap, packaging, and command drift checks
$driveDir = Join-Path $PSScriptRoot 'drive'
$driveScriptFiles = @('GdriveCore.jss', 'GdriveActions.jss', 'GdriveHelp.jss')
foreach ($df in $driveScriptFiles) {
    Assert-Equal (Test-Path -LiteralPath (Join-Path $driveDir $df) -PathType Leaf) $true "Drive script $df exists"
}
$driveSource = ($driveScriptFiles | ForEach-Object { Get-Content -LiteralPath (Join-Path $driveDir $_) -Raw }) -join "`n"
$driveKeymapPath = Join-Path $driveDir 'drive.google.com.jkm'
Assert-Equal (Test-Path -LiteralPath $driveKeymapPath -PathType Leaf) $true 'drive.google.com.jkm exists'
$driveKeymapRaw = Get-Content -LiteralPath $driveKeymapPath -Raw
Assert-Equal (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'DRIVE_SHORTCUTS.txt') -PathType Leaf) $true 'DRIVE_SHORTCUTS.txt exists'
$driveBindings = Get-Content -LiteralPath $driveKeymapPath | Where-Object { $_ -match '=' }
$driveBoundScripts = @($driveBindings | ForEach-Object { ($_ -split '=', 2)[1].Trim() })
Assert-Equal ($driveSource.Contains('gdriveVersion = "1.5.0-dev.4"')) $true 'Google Drive version is synchronized at 1.5.0-dev.4'
Assert-Equal ($driveSource.IndexOf([char]0x2014) -lt 0) $true 'Google Drive JSL contains zero UTF-8 em-dashes'
Assert-Equal ($driveSource.Contains('GdriveCancelFocusTimer()') -and $driveSource.Contains('GdriveScheduleListFocus(') -and $driveSource.Contains('GdriveGetFocusedItemName()') -and $driveSource.Contains('GdriveMixHash(') -and !$driveSource.Contains('if cap > 12 cap = 12 endIf')) $true 'GdriveCore.jss implements tracked focus timers, full un-truncated selection hashing, and selected-item identity verification'
Assert-Equal ($rvSharedSrc.Contains('int function GfjRestorePortableDriveMapping()') -and $rvSharedSrc.Contains('Script GfjPortableRollbackDriveMapping ()') -and $rvSharedSrc.Contains('Rollback - Restore Previous Google Drive Mapping')) $true 'GfjRvShared.jss wires GfjRestorePortableDriveMapping into production rollback flows'
Assert-Equal ($driveSource.Contains('Script ScreenSensitiveHelp ()') -and $driveSource.Contains('void function GdriveShowHelpCenter')) $true 'GdriveHelp.jss implements Context Help and Drive Help Center'
Assert-Equal ($driveSource.Contains('Script GdriveMarkBugSnapshot ()') -and $driveSource.Contains('flight-recorder.log')) $true 'GdriveCore.jss implements Flight Recorder and Bug Reporter'
Assert-Equal ($driveKeymapRaw -match '(?m)^\[Laptop Keys\]' -and $driveKeymapRaw -match 'Control\+Shift\+L=GdriveCopyLink') $true 'drive.google.com.jkm includes Laptop Keys and Ctrl+Shift+L Copy Link'
Assert-Equal ($issRaw.Contains('Name: "drive";') -and $issRaw.Contains("Component = 'Drive'") -and $issRaw.Contains('ApplyDriveConfigNames') -and $issRaw.Contains('RestoreDriveConfigNames')) $true 'GoogleWorkspaceForJAWS.iss includes Drive component and transactional ConfigNames rollback'
Assert-Equal ($buildRaw.Contains('drive.google.com.jsb') -and $buildRaw.Contains('DRIVE_SHORTCUTS.txt')) $true 'Build-Installer.ps1 packages Drive binaries and DRIVE_SHORTCUTS.txt'
Assert-Equal ($cmdInv.drive.Count -ge 25) $true 'commands.json includes Google Drive command inventory'
foreach ($cmd in $cmdInv.drive) {
    $sc = [string]$cmd.script
    if ($sc -and $sc -like 'Gdrive*') {
        Assert-Equal ($driveSource -match ('(?im)^Script\s+' + [regex]::Escape($sc) + '\s*\(')) $true "commands.json Drive script $sc exists in source"
        Assert-Equal ($driveBoundScripts -contains $sc) $true "commands.json Drive script $sc is bound in drive.google.com.jkm"
    }
}
Write-Output "PASS: Google Drive 1.5.0-dev.4 structural, Help, Flight Recorder, ConfigNames rollback, packaging, and command drift checks ($($cmdInv.drive.Count) Drive commands verified)."

$liveApp = $env:APPDATA
$liveLocal = $env:LOCALAPPDATA
$tempRoot = (Resolve-Path -LiteralPath $env:TEMP).Path
$trial = Join-Path $tempRoot ('gfj-standalone-test-' + [Guid]::NewGuid().ToString('N'))
$names = 'Gmail.jss', 'Gmail.jsb', 'Gmail.jkm'
$liveSettings = Join-Path $liveApp "Freedom Scientific/JAWS/$primaryJawsVer/Settings/enu"
$liveBefore = @{}
foreach ($name in $names) {
    $path = Join-Path $liveSettings $name
    if (Test-Path -LiteralPath $path) { $liveBefore[$name] = (Get-FileHash -LiteralPath $path).Hash }
}
try {
    $env:APPDATA = Join-Path $trial 'AppData'
    $env:LOCALAPPDATA = Join-Path $trial 'Local'
    $settings = Join-Path $env:APPDATA "Freedom Scientific/JAWS/$primaryJawsVer/Settings/enu"
    $package = Join-Path $trial 'package'
    New-Item -ItemType Directory -Path $settings, $package -Force | Out-Null
    foreach ($name in ($scriptFiles + @('GmailCompat.jss', 'GmailStandalone.jkm', 'Manage-GmailStandalone.ps1'))) {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $package
    }
    $pkgCal = Join-Path $package 'calendar'
    New-Item -ItemType Directory -Path $pkgCal -Force | Out-Null
    foreach ($name in @('GcalCore.jss', 'GcalActions.jss', 'GcalHelp.jss', 'GcalLearn.jss', 'calendar.google.com.jkm')) {
        Copy-Item -LiteralPath (Join-Path $calDir $name) -Destination $pkgCal
    }
    $pkgCon = Join-Path $package 'contacts'
    New-Item -ItemType Directory -Path $pkgCon -Force | Out-Null
    foreach ($name in @('GconCore.jss', 'GconActions.jss', 'GconHelp.jss', 'GconLearn.jss', 'contacts.google.com.jkm')) {
        Copy-Item -LiteralPath (Join-Path $conDir $name) -Destination $pkgCon
    }
    $chatDir = Join-Path $PSScriptRoot 'chat'
    $pkgChat = Join-Path $package 'chat'
    New-Item -ItemType Directory -Path $pkgChat -Force | Out-Null
    foreach ($name in @('GchatCore.jss', 'GchatActions.jss', 'GchatHelp.jss', 'chat.google.com.jkm')) {
        Copy-Item -LiteralPath (Join-Path $chatDir $name) -Destination $pkgChat
    }
    $driveDir = Join-Path $PSScriptRoot 'drive'
    $pkgDrive = Join-Path $package 'drive'
    New-Item -ItemType Directory -Path $pkgDrive -Force | Out-Null
    foreach ($name in @('GdriveCore.jss', 'GdriveActions.jss', 'GdriveHelp.jss', 'drive.google.com.jkm')) {
        Copy-Item -LiteralPath (Join-Path $driveDir $name) -Destination $pkgDrive
    }
    $installer = Join-Path $package 'Manage-GmailStandalone.ps1'
    $receiptName = if ($primaryJawsVer -eq '2027') { 'active.json' } else { "active-$primaryJawsVer-enu.json" }
    $receipt = Join-Path $env:LOCALAPPDATA "GmailForJAWS/Standalone/$receiptName"
    $expected = @{}
    foreach ($name in $names) {
        $path = Join-Path $settings $name
        Set-Content -LiteralPath $path -Value "original $name"
        $expected[$name] = (Get-FileHash -LiteralPath $path).Hash
    }
    & $installer -Mode Install -JawsVersion $primaryJawsVer
    $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
    $mergedSource = Get-Content -LiteralPath (Join-Path $settings 'Gmail.jss') -Raw
    Assert-Equal ([regex]::Matches($mergedSource, 'if [^\r\n]*GfjQuietBackSpeech\(\)[^\r\n]*GfjQuietListSpeech\([^\r\n]*return').Count) 2 'Quiet return and list focus apply to both JAWS announcement hooks'
    Assert-Equal ([regex]::Matches($mergedSource, 'if GfjOpeningReader\(\) return true endIf').Count) 1 'JAWS preserves the custom opening position'
    Assert-Equal ([regex]::Matches($mergedSource, 'if GfjHandleQuickNavKeyMode\(\) return endIf').Count) 1 'Quick Navigation keys remain enabled in virtualized messages'
    $silentVpc = [regex]::Match($mergedSource, '(?ims)^void function SilentlyToggleVPC\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($silentVpc.IndexOf('VirtualPCCursorToggle') -lt 0) $true 'SilentlyToggleVPC never calls VirtualPCCursorToggle (which toggles VPC back off)'
    $ensureVpc = [regex]::Match($mergedSource, '(?ims)^int function GfjEnsureVirtualCursor\([^\r\n]*\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($ensureVpc.IndexOf('VirtualPCCursorToggle') -lt 0) $true 'GfjEnsureVirtualCursor never calls VirtualPCCursorToggle'
    Assert-Equal ($mergedSource.IndexOf('PerformScript JAWSTopOfFile') -lt 0) $true 'Never invokes JAWSTopOfFile via PerformScript'
    $quietMgmt = [regex]::Match($mergedSource, '(?ims)^int function GfjInQuietManagement\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($quietMgmt.IndexOf('gfjListFocus') -ge 0) $true 'GfjInQuietManagement silences range selection updates'
    Assert-Equal ($mergedSource.IndexOf('int function GfjRunDraftActivate()') -ge 0) $true 'Multi-stage draft button activation is included'
    Assert-Equal ($mergedSource.IndexOf('int function ShouldProcessLiveRegion(') -ge 0) $true 'ShouldProcessLiveRegion filters Gmail live regions before queueing'
    $suppressName = [regex]::Match($mergedSource, '(?ims)^int function GfjSuppressNameChanged\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    $suppressDesc = [regex]::Match($mergedSource, '(?ims)^int function GfjSuppressDescriptionChanged\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    $nameEv = [regex]::Match($mergedSource, '(?ims)^void function NameChangedEvent\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    $descEv = [regex]::Match($mergedSource, '(?ims)^void function DescriptionChangedEvent\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($suppressName.IndexOf('ROLE_SYSTEM_ROW') -ge 0 -and $suppressName.IndexOf('GfjQuietRowChange(') -ge 0 -and $suppressName.IndexOf('GfjMuteDeleteFeedback(') -ge 0 -and $nameEv.IndexOf('GfjSuppressNameChanged(') -ge 0) $true 'NameChangedEvent delegates to GfjSuppressNameChanged for row chatter, checkbox noise, and delete feedback'
    Assert-Equal ($suppressDesc.IndexOf('ROLE_SYSTEM_ROW') -ge 0 -and $suppressDesc.IndexOf('GfjQuietRowChange(') -ge 0 -and $descEv.IndexOf('GfjSuppressDescriptionChanged(') -ge 0) $true 'DescriptionChangedEvent delegates to GfjSuppressDescriptionChanged for row chatter and checkbox noise'
    $movePast = [regex]::Match($mergedSource, '(?ims)^void function GfjMovePastMessageHeader\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($movePast.IndexOf('JAWSTopOfFile') -lt 0) $true 'GfjMovePastMessageHeader steps locally without jumping to top of Gmail page'
    $management = [regex]::Match($mergedSource, '(?ims)^int function GfjRunManagement\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($management.IndexOf('GfjSelectedRowsInGrid(grid)') -ge 0) $true 'Management checks selected rows with a single XPath query'
    foreach ($event in 'SpeakLiveRegionEvent', 'MSAAAlertEvent', 'UIANotificationEvent') {
        $body = [regex]::Match($mergedSource, "(?ims)^\w+ function $event\([^\r\n]+\)\s*(.*?)^EndFunction").Groups[1].Value
        Assert-Equal ($body.IndexOf('GfjMuteDeleteFeedback(') -ge 0) $true "$event filters delete feedback"
        Assert-Equal ($body.LastIndexOf("$event(") -gt $body.IndexOf('GfjMuteDeleteFeedback(')) $true "$event forwards other notifications"
    }
    $objStateEv = [regex]::Match($mergedSource, '(?ims)^void function ObjStateChangedEvent\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($objStateEv.IndexOf('GfjQuietRowChange(') -ge 0) $true 'ObjStateChangedEvent mutes transient row checkbox changes'
    # Start managing optional viewer files on an existing installation.
    foreach ($name in @('GfjRvShared.jss','ResultsViewer.jkm')) {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $package
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $settings
    }
    Set-Content -LiteralPath (Join-Path $settings 'myExtensions.jss') -Value '; user extension before update'
    Set-Content -LiteralPath (Join-Path $settings 'myExtensions.jsb') -Value 'original compiled extension'
    $viewerNames = 'GfjRvShared.jss','ResultsViewer.jkm','myExtensions.jss','myExtensions.jsb'
    foreach ($name in $viewerNames) { $expected[$name] = (Get-FileHash -LiteralPath (Join-Path $settings $name)).Hash }
    Add-Content -LiteralPath (Join-Path $package 'GmailStandalone.jkm') -Value '; upgrade fixture'
    & $installer -Mode Update -JawsVersion $primaryJawsVer -IncludeResultsViewer
    $viewerReceipt = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
    foreach ($name in $viewerNames) {
        Assert-Equal (Get-FileHash -LiteralPath (Join-Path $viewerReceipt.Backup $name)).Hash $expected[$name] 'Upgrade backs up newly managed optional viewer file'
    }
    & $installer -Mode Update -JawsVersion $primaryJawsVer
    $current = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
    Assert-Equal $current.Backup $previous.Backup 'Update preserves the original backup location'
    foreach ($entry in $current.Files) {
        Assert-Equal $entry.OriginalHash $expected[$entry.Name] 'Update preserves the pre-trial hash'
        Assert-Equal (Get-FileHash -LiteralPath (Join-Path $settings $entry.Name)).Hash $entry.StandaloneHash 'Updated file hash'
    }
    $activeKeys = Join-Path $settings 'Gmail.jkm'
    $keys = [IO.File]::ReadAllBytes($activeKeys)
    Add-Content -LiteralPath $activeKeys -Value '; local edit'
    $protected = $false
    try { & $installer -Mode Update -JawsVersion $primaryJawsVer } catch {
        if ($_.Exception.Message -notlike '*File missing or changed*') { throw }
        $protected = $true
    }
    Assert-Equal $protected $true 'Updates preserve local edits'
    [IO.File]::WriteAllBytes($activeKeys, $keys)
    & $installer -Mode Restore -JawsVersion $primaryJawsVer
    foreach ($name in ($names + $viewerNames)) {
        Assert-Equal (Get-FileHash -LiteralPath (Join-Path $settings $name)).Hash $expected[$name] 'Restore after upgrade, including optional viewer files'
    }
    foreach ($name in $names) { Remove-Item -LiteralPath (Join-Path $settings $name) }
    & $installer -Mode Install -JawsVersion $primaryJawsVer
    & $installer -Mode Restore -JawsVersion $primaryJawsVer
    foreach ($name in $names) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings $name)) $false 'Clean-profile rollback' }

    # Google Calendar native JAWS compile, install, update, and clean rollback.
    $calNames = 'calendar.google.com.jss', 'calendar.google.com.jsb', 'calendar.google.com.jkm'
    & $installer -Mode InstallOrUpdate -Component Calendar -JawsVersion $primaryJawsVer
    foreach ($cn in $calNames) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings $cn)) $true "JAWS $primaryJawsVer Calendar installed $cn" }
    & $installer -Mode InstallOrUpdate -Component Calendar -JawsVersion $primaryJawsVer
    & $installer -Mode Restore -Component Calendar -All
    foreach ($cn in $calNames) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings $cn)) $false "JAWS $primaryJawsVer Calendar clean rollback $cn" }

    # Google Contacts native JAWS compile, install, update, and clean rollback.
    $conNames = 'contacts.google.com.jss', 'contacts.google.com.jsb', 'contacts.google.com.jkm'
    & $installer -Mode InstallOrUpdate -Component Contacts -JawsVersion $primaryJawsVer
    foreach ($kn in $conNames) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings $kn)) $true "JAWS $primaryJawsVer Contacts installed $kn" }
    & $installer -Mode InstallOrUpdate -Component Contacts -JawsVersion $primaryJawsVer
    & $installer -Mode Restore -Component Contacts -All
    foreach ($kn in $conNames) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings $kn)) $false "JAWS $primaryJawsVer Contacts clean rollback $kn" }

    # Multi-version JAWS 2024-2027 verification: test JAWS 2026 compiler (Gmail + Calendar + Contacts) if installed.
    $jaws2026Compiler = Join-Path $env:ProgramFiles 'Freedom Scientific\JAWS\2026\scompile.exe'
    if (Test-Path -LiteralPath $jaws2026Compiler -PathType Leaf) {
        $settings26 = Join-Path $env:APPDATA 'Freedom Scientific/JAWS/2026/Settings/enu'
        New-Item -ItemType Directory -Path $settings26 -Force | Out-Null
        & $installer -Mode InstallOrUpdate -Component All -JawsVersion 2026
        Assert-Equal (Test-Path -LiteralPath (Join-Path $settings26 'Gmail.jsb')) $true 'JAWS 2026 native scompile produced Gmail.jsb'
        Assert-Equal (Test-Path -LiteralPath (Join-Path $settings26 'calendar.google.com.jsb')) $true 'JAWS 2026 native scompile produced calendar.google.com.jsb'
        Assert-Equal (Test-Path -LiteralPath (Join-Path $settings26 'contacts.google.com.jsb')) $true 'JAWS 2026 native scompile produced contacts.google.com.jsb'
        $merged26 = Get-Content -LiteralPath (Join-Path $settings26 'Gmail.jss') -Raw
        Assert-Equal ([regex]::Matches($merged26, 'if [^\r\n]*GfjQuietBackSpeech\(\)[^\r\n]*GfjQuietListSpeech\([^\r\n]*return').Count) 2 'JAWS 2026 merged source has both quiet announcement hooks'
        & $installer -Mode InstallOrUpdate -Component All -JawsVersion 2026
        & $installer -Mode Restore -Component All -All
        foreach ($name in ($names + $calNames + $conNames)) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings26 $name)) $false "JAWS 2026 Restore -All clean rollback $name" }
    }

    foreach ($name in $liveBefore.Keys) {
        Assert-Equal (Get-FileHash -LiteralPath (Join-Path $liveSettings $name)).Hash $liveBefore[$name] 'Live JAWS profile'
    }
    Write-Output 'PASS: native JAWS compilation (2026 + 2027), isolated install/update/InstallOrUpdate, edit protection, and exact rollback.'

    # Google Workspace Launcher (signed powershell.exe + WinForms .ps1) syntax and keyboard/CLI functional verification.
    $launcherScript = Join-Path $PSScriptRoot 'launcher\GoogleWorkspaceLauncher.ps1'
    Assert-Equal (Test-Path -LiteralPath $launcherScript -PathType Leaf) $true 'GoogleWorkspaceLauncher.ps1 exists'
    $null = [scriptblock]::Create((Get-Content -LiteralPath $launcherScript -Raw))
    $psExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $confirmLog = Join-Path $trial 'confirm-send-dryrun.ini'
    $cp = Start-Process -FilePath $psExe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File `"$confirmPs1`" -ResultFile `"$confirmLog`" -DryRun" -Wait -PassThru
    Assert-Equal $cp.ExitCode 0 'GmailConfirmSend.ps1 -DryRun exited cleanly'
    $confirmIniText = Get-Content -LiteralPath $confirmLog -Raw
    Assert-Equal ($confirmIniText.Contains('Send=0') -and $confirmIniText.Contains('DontShowAgain=0')) $true 'GmailConfirmSend.ps1 writes INI result cleanly'
    foreach ($flag in @(@('-Mail', 'https://mail.google.com'), @('-Calendar', 'https://calendar.google.com'))) {
        $flagLog = Join-Path $trial ('gwl-' + [Guid]::NewGuid().ToString('N') + '.txt')
        $lp = Start-Process -FilePath $psExe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File `"$launcherScript`" $($flag[0]) -DryRun -DryRunLog `"$flagLog`"" -Wait -PassThru
        Assert-Equal $lp.ExitCode 0 "Launcher $($flag[0]) exited cleanly"
        Assert-Equal ((Get-Content -LiteralPath $flagLog -Raw).Trim()) $flag[1] "Launcher $($flag[0]) target URL"
    }
    Add-Type -TypeDefinition @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class GwlTestWinMsg {
    public const uint WM_KEYDOWN = 0x0100;
    public const uint WM_KEYUP = 0x0101;
    public delegate bool EnumChildProc(IntPtr hwnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr hWndParent, EnumChildProc lpEnumFunc, IntPtr lParam);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
    public static IntPtr FindListBox(IntPtr parent) {
        IntPtr found = IntPtr.Zero;
        EnumChildWindows(parent, (h, l) => {
            var sb = new StringBuilder(128);
            GetClassName(h, sb, sb.Capacity);
            if (sb.ToString().IndexOf("LISTBOX", StringComparison.OrdinalIgnoreCase) >= 0) { found = h; return false; }
            return true;
        }, IntPtr.Zero);
        return found;
    }
}
"@ -ErrorAction SilentlyContinue
    $launcherCases = @(
        @{ Label = 'M hotkey'; Keys = @(0x4D); Expected = 'https://mail.google.com' },
        @{ Label = 'C hotkey'; Keys = @(0x43); Expected = 'https://calendar.google.com' },
        @{ Label = 'D hotkey (Drive)'; Keys = @(0x44); Expected = 'https://drive.google.com' },
        @{ Label = 'O hotkey (Contacts)'; Keys = @(0x4F); Expected = 'https://contacts.google.com' },
        @{ Label = 'H hotkey (Chat)'; Keys = @(0x48); Expected = 'https://chat.google.com' },
        @{ Label = 'Down + Enter'; Keys = @(0x28, 0x0D); Expected = 'https://calendar.google.com' },
        @{ Label = 'Escape cancel'; Keys = @(0x1B); Expected = '' }
    )
    if ($SkipLauncherKeyboard) {
        Write-Output 'PASS: Google Workspace Launcher CLI dry runs. SKIPPED interactive Launcher keyboard checks; full suite remains required for release.'
    } else {
        foreach ($tc in $launcherCases) {
            $kLog = Join-Path $trial ('gwl-k-' + [Guid]::NewGuid().ToString('N') + '.txt')
            $psi = New-Object System.Diagnostics.ProcessStartInfo
            $psi.FileName = $psExe
            $psi.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File `"$launcherScript`" -DryRun -DryRunLog `"$kLog`""
            $psi.UseShellExecute = $false
            $psi.CreateNoWindow = $true
            $kp = [System.Diagnostics.Process]::Start($psi)
            try {
                $deadline = [DateTime]::UtcNow.AddSeconds(15)
                while ($kp.MainWindowHandle -eq 0 -and -not $kp.HasExited -and [DateTime]::UtcNow -lt $deadline) { Start-Sleep -Milliseconds 50; $kp.Refresh() }
                Assert-Equal ($kp.MainWindowHandle -ne [IntPtr]::Zero) $true "Launcher window opened for $($tc.Label)"
                Assert-Equal $kp.MainWindowTitle 'Google Workspace Launcher' "Launcher title for $($tc.Label)"
                Start-Sleep -Milliseconds 120
                $lbHwnd = [GwlTestWinMsg]::FindListBox($kp.MainWindowHandle)
                Assert-Equal ($lbHwnd -ne [IntPtr]::Zero) $true "Launcher exposes native Win32 ListBox for $($tc.Label)"
                foreach ($vk in $tc.Keys) {
                    [GwlTestWinMsg]::PostMessage($lbHwnd, [GwlTestWinMsg]::WM_KEYDOWN, [IntPtr]$vk, [IntPtr]::Zero) | Out-Null
                    [GwlTestWinMsg]::PostMessage($lbHwnd, [GwlTestWinMsg]::WM_KEYUP, [IntPtr]$vk, [IntPtr]::Zero) | Out-Null
                    Start-Sleep -Milliseconds 70
                }
                Assert-Equal ($kp.WaitForExit(6000)) $true "Launcher exited after $($tc.Label)"
                $got = if (Test-Path -LiteralPath $kLog) { (Get-Content -LiteralPath $kLog -Raw).Trim() } else { '' }
                Assert-Equal $got $tc.Expected "Launcher $($tc.Label)"
            } finally {
                if (-not $kp.HasExited) { $kp.Kill() }
            }
        }
        Write-Output 'PASS: Google Workspace Launcher (.ps1 via signed powershell.exe) Win32 ListBox, M/C/Down+Enter/Escape, and CLI flags.'
    }
    $launcherRaw = Get-Content -LiteralPath $launcherScript -Raw
    Assert-Equal ($launcherRaw.Contains('MOD_CONTROL | GwlNative.MOD_ALT | GwlNative.MOD_SHIFT | GwlNative.MOD_NOREPEAT') -and $launcherRaw.Contains('Ctrl+Alt+Shift+G')) $true 'Launcher uses Ctrl+Alt+Shift+G and does not collide with Drive desktop search'
    Assert-Equal ($issText.Contains("RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'GoogleWorkspaceForJAWSLauncher')")) $true 'Setup cleans up any legacy PowerShell launcher autostart entry'
    Assert-Equal ($launcherRaw.Contains('RegisterHotKey') -and $launcherRaw.Contains('Show-LauncherHelp') -and $launcherRaw.Contains('Show-UpdateDialog') -and $launcherRaw.Contains('Check for Updates - U') -and $launcherRaw.Contains('Help topics') -and $launcherRaw.Contains('Open Full &User Guide') -and $launcherRaw.Contains('CONTACTS_SHORTCUTS.txt') -and $launcherRaw.Contains('Show-ProfileOptionsDialog') -and $launcherRaw.Contains('Try-FocusExistingBrowserTab') -and $launcherRaw.Contains('$Listen') -and $launcherRaw.Contains('$StopListener')) $true 'Launcher includes Win32 RegisterHotKey listener, StopListener, Check for Updates dialog, topic-based F1 Help, Profile picker, and existing-tab focus switching'

    # Verify 64-bit and 32-bit PowerShell JAWS detection + Inno Setup 64-bit path hygiene.
    foreach ($issName in @('installer\GoogleWorkspaceForJAWS.iss', 'installer\GmailForJAWS.iss')) {
        $issRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot $issName) -Raw
        Assert-Equal ($issRaw.Contains('ArchitecturesInstallIn64BitMode=x64compatible') -and $issRaw.Contains('{commonpf64}') -and $issRaw.Contains('HKLM64') -and !$issRaw.Contains('{autopf64}')) $true "$issName runs in 64-bit mode and locates JAWS via HKLM64 + commonpf64 (never per-user autopf64)"
    }
    $ps32 = Join-Path $env:WINDIR 'SysWOW64\WindowsPowerShell\v1.0\powershell.exe'
    if (Test-Path -LiteralPath $ps32 -PathType Leaf) {
        $ver32 = (& $ps32 -NoProfile -ExecutionPolicy Bypass -File $installer -Mode ListVersions) -join ''
        Assert-Equal ($ver32 -match $primaryJawsVer) $true "32-bit PowerShell ListVersions still detects 64-bit JAWS $primaryJawsVer (got '$ver32')"
    }

    # Regression guard: never rely on vendor-update-only GetXMLDomDocItemText in Gmail, Calendar, or Manager prototypes.
    foreach ($srcFile in @('GmailStandalone.jss', 'GmailActions.jss', 'GmailList.jss', 'GmailReaderRv.jss', 'GmailHelp.jss', 'GmailLearn.jss', 'GfjBugReport.jss', 'GmailCompat.jss', 'Manage-GmailStandalone.ps1', 'calendar\GcalCore.jss', 'calendar\GcalActions.jss', 'calendar\GcalHelp.jss', 'calendar\GcalLearn.jss', 'contacts\GconCore.jss', 'contacts\GconActions.jss', 'contacts\GconHelp.jss', 'contacts\GconLearn.jss')) {
        $rawSrc = Get-Content -LiteralPath (Join-Path $PSScriptRoot $srcFile) -Raw
        Assert-Equal ($rawSrc.IndexOf('GetXMLDomDocItemText', [System.StringComparison]::OrdinalIgnoreCase) -lt 0) $true "$srcFile does not depend on JAWS-2027-update-only GetXMLDomDocItemText"
    }
    $gmailStandaloneRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailStandalone.jss') -Raw
    Assert-Equal ($gmailStandaloneRaw.Contains('string function GfjXmlText(object ByRef node)')) $true 'GmailStandalone.jss defines self-contained GfjXmlText helper'
    $gmailEnter = [regex]::Match($gmailStandaloneRaw, '(?ims)^Script Enter\s*\(\)\s*(.*?)^EndScript').Groups[1].Value
    Assert-Equal ($gmailEnter.Contains('TypeCurrentScriptKey()') -and $gmailEnter.Contains('IsVirtualPCCursor()') -and !$gmailEnter.Contains('EnterKey()')) $true 'Gmail Script Enter passes physical Enter through TypeCurrentScriptKey when VPC is off (preserving Chrome Profile dialog)'
    $gmailRightArrow = [regex]::Match($gmailStandaloneRaw, '(?ims)^Script GfjOpenThread\s*\(\)\s*(.*?)^EndScript').Groups[1].Value
    Assert-Equal ($gmailRightArrow.Contains('PerformScript SayNextCharacter()') -and !$gmailRightArrow.Contains('TypeCurrentScriptKey()')) $true 'Gmail Script GfjOpenThread delegates non-row RightArrow to PerformScript SayNextCharacter() in both VPC and editor modes (prevents silent RightArrow after 1-3 chars)'
    Assert-Equal ($gmailStandaloneRaw.Contains('int function GfjFindLineInRestrictedBuffer(string targetText, int preferredRow, int blankOffset)') -and $gmailStandaloneRaw.Contains('string function GfjCaptureNearestNonBlankAbove(int ByRef blankOffset)')) $true 'Gmail reader restriction recovery captures live line (including blank-line offset) and scans the restricted buffer instead of jumping back to line 1'
    $calActionsRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'calendar\GcalActions.jss') -Raw
    $calEnter = [regex]::Match($calActionsRaw, '(?ims)^Script Enter\s*\(\)\s*(.*?)^EndScript').Groups[1].Value
    Assert-Equal ($calEnter.Contains('TypeCurrentScriptKey()') -and $calEnter.Contains('IsVirtualPCCursor()') -and !$calEnter.Contains('EnterKey()')) $true 'Calendar Script Enter passes physical Enter through TypeCurrentScriptKey when VPC is off'
    $gmailActionsRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailActions.jss') -Raw
    $conActionsRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'contacts\GconActions.jss') -Raw
    $invokeBtnFn = [regex]::Match($gmailActionsRaw, '(?ims)^int function GfjInvokeUiaDraftButton\(.*?^EndFunction').Value
    Assert-Equal ($invokeBtnFn.Contains('while container && depth < 18')) $true 'GfjInvokeUiaDraftButton matches GfjUiaDraftContainer 18-level ancestor bound'
    $draftPromptFn = [regex]::Match($gmailActionsRaw, '(?ims)^int function GfjDraftPrompt\(.*?^EndFunction').Value
    Assert-Equal ($draftPromptFn.Contains('if mode == gfjPromptSend && !existingDoc && GfjUiaDraftContainer()')) $true 'GfjDraftPrompt uses fast zero-XML UIA container check first on Ctrl+Enter send'
    Assert-Equal ($gmailStandaloneRaw.Contains('GfjHasDialogAncestorFast() && GfjInEditor()') -and $gmailStandaloneRaw.Contains('GfjInEditor() || GfjInInlineDraft() || GfjHasDialogAncestorFast()')) $true 'Gmail web dialogs (such as Ctrl+K Insert Link) keep VPC off and pass Enter directly through in dialog edit fields'
    Assert-Equal ($gmailStandaloneRaw.Contains('(GetFocus() == ghGfjReaderBodyDocument && !StringIsBlank(gsGfjNativeReaderFingerprint))')) $true 'Gmail Escape recognizes verified restricted reader even after Refresh or shell ID reassignment'
    Assert-Equal ($calActionsRaw.Contains('Google Calendar tab is settling.') -and $calActionsRaw.Contains('Already in an event editor.') -and $conActionsRaw.Contains('Google Contacts tab is settling.') -and $gmailStandaloneRaw.Contains('Close the current draft or dialog before replying.')) $true 'Ctrl+N and Ctrl+R never leak New Window or Reload Tab while settling or inside editors'

    # Static JSL call-graph & prototype audit against the oldest installed JAWS baseline (prevents dangling prototypes from hiding runtime "unknown function call" errors).
    $baselineVer = @('2024', '2025', '2026', '2027') | Where-Object {
        Test-Path -LiteralPath (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$_\Scripts\enu\default.jsd") -PathType Leaf
    } | Select-Object -First 1
    if ($baselineVer) {
        $baseJsdDir = Join-Path $env:ProgramData "Freedom Scientific\JAWS\$baselineVer\Scripts\enu"
        $baseDefined = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
        foreach ($jsdName in @('default.jsd', 'builtin.jsd', 'UIA.jsd', 'FSXmlDomFunctions.jsd', 'Chrome.jsd', 'Braille.jsd')) {
            $jsdPath = Join-Path $baseJsdDir $jsdName
            if (Test-Path -LiteralPath $jsdPath -PathType Leaf) {
                foreach ($m in [regex]::Matches((Get-Content -LiteralPath $jsdPath -Raw), '(?im)^:(?:function|script)\s+([A-Za-z_][A-Za-z0-9_]*)')) {
                    $null = $baseDefined.Add($m.Groups[1].Value)
                }
            }
        }
        # Native JAWS engine builtins used in stock Chrome.jss + functions synthesized by Manage-GmailStandalone.ps1.
        foreach ($builtinFn in @('MoveToElementWithUniqueID', 'RestrictToElementsWithUniqueIDs', 'VirtualFind', 'GMailAppendContextPart', 'SayObjectTypeAndText', 'GetFSXMLDomDocUnrestricted', 'GetObjectIA2Attribute', 'GetTabID')) {
            $null = $baseDefined.Add($builtinFn)
        }
        $jslKeywords = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
        foreach ($kw in @('if', 'elif', 'else', 'while', 'for', 'foreach', 'return', 'switch', 'case', 'not', 'and', 'or', 'var', 'const', 'globals', 'include', 'import', 'use', 'prototype', 'string', 'int', 'void', 'object', 'handle', 'byref', 'optional', 'collection', 'script', 'function', 'endscript', 'endfunction', 'endif', 'endwhile', 'endfor', 'endforeach', 'endswitch', 'default', 'true', 'false', 'null')) {
            $null = $jslKeywords.Add($kw)
        }

        $assertResolvedCalls = {
            param([string[]] $SourcePaths, [string[]] $ExtraDefPaths, [string] $SuiteName)
            $suiteDefined = New-Object 'System.Collections.Generic.HashSet[string]' ($baseDefined, [System.StringComparer]::OrdinalIgnoreCase)
            $varNames = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
            foreach ($p in ($ExtraDefPaths + $SourcePaths)) {
                if (!(Test-Path -LiteralPath $p -PathType Leaf)) { continue }
                $raw = Get-Content -LiteralPath $p -Raw
                foreach ($m in [regex]::Matches($raw, '(?im)^[ \t]*(?:(?:string|int|void|object|handle)\s+)?(?:function|script)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(')) {
                    $null = $suiteDefined.Add($m.Groups[1].Value)
                }
                # Capture object/array variables so COM indexer syntax like buttons(i) is not treated as a function call.
                foreach ($m in [regex]::Matches($raw, '(?im)\b(?:object|stringArray|intArray|variantArray|collection)\s+([A-Za-z_][A-Za-z0-9_]*)\b')) {
                    $null = $varNames.Add($m.Groups[1].Value)
                }
            }
            $unresolved = New-Object 'System.Collections.Generic.SortedSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
            $danglingProtos = New-Object 'System.Collections.Generic.SortedSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
            foreach ($p in $SourcePaths) {
                foreach ($line in (Get-Content -LiteralPath $p)) {
                    $clean = [regex]::Replace($line, '"(?:[^"\\]|\\.)*"', '""')
                    $clean = [regex]::Replace($clean, ';.*$', '')
                    if ($clean -match '(?i)^\s*prototype\s+(?:(?:string|int|void|object|handle)\s+)?function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(') {
                        $protoFn = $Matches[1]
                        if (!$suiteDefined.Contains($protoFn)) { $null = $danglingProtos.Add($protoFn) }
                        continue
                    }
                    if ($clean -match '(?i)^\s*(?:include|import|use|const|globals)\b') { continue }
                    foreach ($m in [regex]::Matches($clean, '(?<![A-Za-z0-9_\.])([A-Za-z_][A-Za-z0-9_]*)\s*\(')) {
                        $fn = $m.Groups[1].Value
                        if (!$jslKeywords.Contains($fn) -and !$suiteDefined.Contains($fn) -and !$varNames.Contains($fn)) {
                            $null = $unresolved.Add($fn)
                        }
                    }
                }
            }
            Assert-Equal $danglingProtos.Count 0 "$SuiteName has no dangling prototypes against JAWS $baselineVer baseline (found: $($danglingProtos -join ', '))"
            Assert-Equal $unresolved.Count 0 "$SuiteName has no unresolved function calls against JAWS $baselineVer baseline (found: $($unresolved -join ', '))"
        }

        $baseVendorGmail = Join-Path $env:ProgramData "Freedom Scientific\JAWS\$baselineVer\Scripts\Gmail.jss"
        $gmailSrcPaths = @('GmailCompat.jss', 'GmailStandalone.jss', 'GmailActions.jss', 'GmailList.jss', 'GmailReaderRv.jss', 'GmailHelp.jss', 'GmailLearn.jss', 'GfjBugReport.jss') | ForEach-Object { Join-Path $PSScriptRoot $_ }
        & $assertResolvedCalls $gmailSrcPaths @($baseVendorGmail) 'Gmail'

        $calSrcPaths = @('calendar\GcalCore.jss', 'calendar\GcalActions.jss', 'calendar\GcalHelp.jss', 'calendar\GcalLearn.jss', 'GfjBugReport.jss') | ForEach-Object { Join-Path $PSScriptRoot $_ }
        & $assertResolvedCalls $calSrcPaths @() 'Google Calendar'

        $conSrcPaths = @('contacts\GconCore.jss', 'contacts\GconActions.jss', 'contacts\GconHelp.jss', 'contacts\GconLearn.jss', 'GfjBugReport.jss') | ForEach-Object { Join-Path $PSScriptRoot $_ }
        & $assertResolvedCalls $conSrcPaths @() 'Google Contacts'

        $chatSrcPaths = @('chat\GchatCore.jss', 'chat\GchatActions.jss', 'chat\GchatHelp.jss', 'GfjBugReport.jss') | ForEach-Object { Join-Path $PSScriptRoot $_ }
        & $assertResolvedCalls $chatSrcPaths @() 'Google Chat'

        # Also validate every prototype injected by Manage-GmailStandalone.ps1.
        $mgrRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'Manage-GmailStandalone.ps1') -Raw
        $mgrDangling = New-Object 'System.Collections.Generic.List[string]'
        foreach ($m in [regex]::Matches($mgrRaw, "prototype\s+(?:(?:string|int|void|object|handle)\s+)?function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(")) {
            $pf = $m.Groups[1].Value
            if (!$baseDefined.Contains($pf)) { $mgrDangling.Add($pf) }
        }
        Assert-Equal $mgrDangling.Count 0 "Manage-GmailStandalone.ps1 injects no dangling prototypes against JAWS $baselineVer baseline (found: $($mgrDangling -join ', '))"
        Write-Output "PASS: Static JSL call-graph & prototype audit against minimal JAWS $baselineVer baseline (0 unresolved calls, 0 dangling prototypes)."
    }

    # Regression test: merge and natively compile against a synthetic newer JAWS 2027 vendor Gmail.jss
    # that defines AutoStartEvent, AutoFinishEvent, DocumentLoadedEvent, FormsModeEvent, BrailleAddObjectName,
    # HotKeyHelp, ScreenSensitiveHelp, live-region/name events, and full vendor message-virtualization helpers.
    $synthVendorPath = Join-Path $trial 'SyntheticNewVendorGmail.jss'
    $compatRaw = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailCompat.jss') -Raw)
    # Strip Gfj* prototype/hook lines from compatRaw so it resembles a pure Freedom Scientific vendor Gmail.jss.
    $compatPure = [regex]::Replace($compatRaw, '(?im)^[ \t]*prototype\b[^\r\n]*\bGfj[A-Za-z0-9_]+\b[^\r\n]*\r?\n', '')
    $compatPure = [regex]::Replace($compatPure, '(?im)^[ \t]*if\s+[^\r\n]*\bGfj[A-Za-z0-9_]+\([^\r\n]*\bendIf[ \t]*\r?\n', '')
    $compatPure = $compatPure.Replace(' && !GfjOpeningReader()', '')
    $compatPure = [regex]::Replace($compatPure, '(?im)^[ \t]*GfjRestoreManageSpeech\(\)\r?\n', '')
    # Simulate real JAWS 2027 vendor Gmail.jss where IsFocusOnMenu() is written multi-line instead of one line.
    $compatPure = $compatPure.Replace('if IsFocusOnMenu() return false endIf', "if IsFocusOnMenu()`n`treturn false`nendIf")
    $synthVendor = @"
include "hjConst.jsh"
include "common.jsm"
include "MSAAconst.jsh"
include "UIA.jsh"
import "UIA.jsd"
import "FSXMLDomFunctions.jsd"

script ScriptFileName()
ScriptAndAppNames(msgGMailAppName)
EndScript

$compatPure

void function AutoStartEvent()
AutoStartEvent()
EndFunction

void function DocumentLoadedEvent()
DocumentLoadedEvent()
EndFunction

void function FormsModeEvent(int bEntering, optional int lastMovementUnit)
FormsModeEvent(bEntering, lastMovementUnit)
EndFunction

int function BrailleAddObjectName(int nSubtypeCode)
return BrailleAddObjectName(nSubtypeCode)
EndFunction

int function ShouldProcessLiveRegion(string text, string attribs)
return ShouldProcessLiveRegion(text, attribs)
EndFunction

int function SpeakLiveRegionEvent(string text, int suggestedOutputType, int containsSpeechMarkup)
return SpeakLiveRegionEvent(text, suggestedOutputType, containsSpeechMarkup)
EndFunction

void function NameChangedEvent(handle hwnd, int objId, int childId, int nObjType, string sOldName, string sNewName)
NameChangedEvent(hwnd, objId, childId, nObjType, sOldName, sNewName)
EndFunction

void function DescriptionChangedEvent(handle hwnd, int objId, int childId, int nObjType, string sOldDescription, string sNewDescription, optional int bFromFocusObject)
DescriptionChangedEvent(hwnd, objId, childId, nObjType, sOldDescription, sNewDescription, bFromFocusObject)
EndFunction

void function FocusChangedEvent(handle FocusWindow, handle PrevWindow)
FocusChangedEvent(FocusWindow, PrevWindow)
EndFunction

Script HotKeyHelp ()
PerformScript HotKeyHelp()
EndScript

Script ScreenSensitiveHelp ()
PerformScript ScreenSensitiveHelp()
EndScript
"@
    Set-Content -LiteralPath $synthVendorPath -Value $synthVendor -Encoding UTF8
    $mgrAst = [scriptblock]::Create((Get-Content -LiteralPath $installer -Raw)).Ast
    $mgrFuncs = @('Get-JawsProgramDir','Test-JawsDefaultJsdHas','Get-JslParamNames','Test-JslHasDefinition','Remove-JslDefinition','Get-JslPrototypeFromSource','Inject-JslHookIntoVendor','Build-MergedSource')
    $synthMerged = & {
        $scriptVersion = [regex]::Match($managerSource, '\$scriptVersion\s*=\s*''([^'']+)''').Groups[1].Value
        foreach ($fnName in $mgrFuncs) {
            $fAst = $mgrAst.Find({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and $n.Name -eq $fnName }, $true)
            $fnText = $fAst.Extent.Text.Replace('$PSScriptRoot', ("'" + $PSScriptRoot.Replace("'", "''") + "'"))
            . ([scriptblock]::Create($fnText))
        }
        Build-MergedSource $synthVendorPath '2027' 'enu'
    }
    Assert-Equal ([regex]::Matches($synthMerged, '(?im)^[ \t]*void\s+function\s+AutoStartEvent\s*\(').Count) 1 'Synthetic newer vendor Gmail.jss has exactly one AutoStartEvent definition'
    Assert-Equal ([regex]::Matches($synthMerged, '(?im)^[ \t]*void\s+function\s+DocumentLoadedEvent\s*\(').Count) 1 'Synthetic newer vendor Gmail.jss has exactly one DocumentLoadedEvent definition'
    Assert-Equal ([regex]::Matches($synthMerged, '(?im)^[ \t]*void\s+function\s+FormsModeEvent\s*\(').Count) 1 'Synthetic newer vendor Gmail.jss has exactly one FormsModeEvent definition'
    Assert-Equal ([regex]::Matches($synthMerged, '(?im)^[ \t]*int\s+function\s+BrailleAddObjectName\s*\(').Count) 1 'Synthetic newer vendor Gmail.jss has exactly one BrailleAddObjectName definition'
    Assert-Equal ([regex]::Matches($synthMerged, '(?im)^[ \t]*Script\s+HotKeyHelp\s*\(').Count) 1 'Synthetic newer vendor Gmail.jss has exactly one HotKeyHelp script'
    Assert-Equal ($synthMerged.Contains('GfjOnAutoStart()') -and $synthMerged.Contains('if GfjHandleInlineDraftFocus() return false endIf') -and $synthMerged.Contains('GfjHandleFormsMode(bEntering)') -and $synthMerged.Contains('&& !GfjOpeningReader()') -and $synthMerged.Contains('GfjRestoreKnownReaderBody()') -and $synthMerged.Contains('IsVirtualDocumentViewRestricted()')) $true 'Synthetic newer vendor Gmail.jss receives all Gfj hooks including JAWS 2027 reader-open and body-restriction parity guards'
    $synthVirt = [regex]::Match($synthMerged, '(?ims)^void function VirtualizeConversationMessage\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($synthVirt.IndexOf('GfjHandleInlineDraftFocus') -lt 0 -and $synthVirt.IndexOf('messageLevel') -lt 0) $true 'VirtualizeConversationMessage is never polluted by inline-draft hook injection'
    $synthCompiler = "C:\Program Files\Freedom Scientific\JAWS\$primaryJawsVer\scompile.exe"
    if (Test-Path -LiteralPath $synthCompiler -PathType Leaf) {
        $synthStaging = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$primaryJawsVer\Settings\enu\GfjSynthVendorTest.jss"
        $synthStagingJsb = [IO.Path]::ChangeExtension($synthStaging, '.jsb')
        try {
            [IO.File]::WriteAllText($synthStaging, $synthMerged, (New-Object Text.UTF8Encoding($false)))
            $synthOut = & $synthCompiler $synthStaging 2>&1
            if ($LASTEXITCODE -ne 0) {
                throw "Synthetic newer vendor Gmail.jss failed scompile.exe: $($synthOut -join '; ')"
            }
            Write-Output "PASS: Synthetic newer JAWS 2027 vendor Gmail.jss (with AutoStartEvent + overlapping events/scripts) compiled cleanly via JAWS $primaryJawsVer scompile.exe."
        } finally {
            Remove-Item -LiteralPath $synthStaging, $synthStagingJsb -Force -ErrorAction SilentlyContinue
        }
    }
} finally {
    $env:APPDATA = $liveApp
    $env:LOCALAPPDATA = $liveLocal
    if (Test-Path -LiteralPath $trial) {
        $resolved = (Resolve-Path -LiteralPath $trial).Path
        $prefix = Join-Path $tempRoot 'gfj-standalone-test-'
        if ($resolved.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase) -and $resolved -eq $trial) {
            Remove-Item -LiteralPath $resolved -Recurse -Force
        }
    }
}

# Systemic safety guardrails: strict Chrome_RenderWidgetHostHWND whitelist, post-DOM focus re-check,
# deferred Help Center activation, VPC-off guard UserBuffer bailouts, and zero-blank-line Help rendering.
foreach ($appGuard in @(
    @('GmailStandalone.jss', 'int function GfjInGmail()'),
    @('calendar\GcalCore.jss', 'int function GcalInCalendar()'),
    @('contacts\GconCore.jss', 'int function GconInContacts()'),
    @('chat\GchatCore.jss', 'int function GchatInChat()')
)) {
    $rawGuard = Get-Content -LiteralPath (Join-Path $PSScriptRoot $appGuard[0]) -Raw
    $fnBody = [regex]::Match($rawGuard, '(?ims)^' + [regex]::Escape($appGuard[1]) + '(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($fnBody.Contains('GetWindowClass(GetFocus()) != "Chrome_RenderWidgetHostHWND"')) $true "$($appGuard[0]) enforces strict Chrome_RenderWidgetHostHWND whitelist"
}
foreach ($vpcGuard in @(
    @('GmailStandalone.jss', 'void function GfjRunVpcOffGuard()', 'gbGfjHelpViewerActive'),
    @('calendar\GcalCore.jss', 'void function GcalRunVpcOffGuard()', 'gbGcalHelpViewerActive'),
    @('contacts\GconCore.jss', 'void function GconRunVpcOffGuard()', 'GconShouldKeepVirtualCursor()'),
    @('chat\GchatCore.jss', 'void function GchatRunVpcOffGuard()', 'gbGchatHelpViewerActive')
)) {
    $rawVpc = Get-Content -LiteralPath (Join-Path $PSScriptRoot $vpcGuard[0]) -Raw
    $fnBody = [regex]::Match($rawVpc, '(?ims)^' + [regex]::Escape($vpcGuard[1]) + '(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($fnBody.Contains($vpcGuard[2])) $true "$($vpcGuard[0]) $($vpcGuard[1]) bails out while Help/UserBuffer is active"
}
foreach ($helpGuard in @(
    @('GmailHelp.jss', 'void function GfjOpenPendingHtmlHelp()', 'ScheduleFunction("GfjOpenPendingHtmlHelp", 4)'),
    @('calendar\GcalHelp.jss', 'void function GcalOpenPendingHtmlHelp()', 'ScheduleFunction("GcalOpenPendingHtmlHelp", 4)'),
    @('contacts\GconHelp.jss', 'void function GconOpenPendingHtmlHelp()', 'ScheduleFunction("GconOpenPendingHtmlHelp", 4)'),
    @('chat\GchatHelp.jss', 'void function GchatOpenPendingHtmlHelp()', 'ScheduleFunction("GchatOpenPendingHtmlHelp", 4)')
)) {
    $rawHelp = Get-Content -LiteralPath (Join-Path $PSScriptRoot $helpGuard[0]) -Raw
    Assert-Equal ($rawHelp.Contains($helpGuard[1]) -and $rawHelp.Contains($helpGuard[2]) -and $rawHelp.Contains('StringTrimLeadingAndTrailingBlanks(part)') -and $rawHelp.Contains('UserBufferAddText(clean + nl,') -and $rawHelp.Contains('UserBufferAddText(hText + nl,')) $true "$($helpGuard[0]) defers Help Center activation and enforces clean heading/line formatting"
}
$gmailBoundaryFn = [regex]::Match((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailStandalone.jss') -Raw), '(?ims)^void function GfjVerifyNativeReaderBoundary\(\)(.*?)^EndFunction').Groups[1].Value
Assert-Equal ($gmailBoundaryFn -match '(?s)GetFSXMLDomDocUnrestricted\(\).*?GetFocus\(\)\s*!=\s*ghGfjReaderBodyDocument') $true 'GfjVerifyNativeReaderBoundary re-verifies focus after GetFSXMLDomDocUnrestricted()'
$gmailStandaloneRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailStandalone.jss') -Raw
$gmailListRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailList.jss') -Raw
$fastRememberFn = [regex]::Match($gmailStandaloneRaw, '(?ims)^int function GfjRememberRowFast\(\)(.*?)^EndFunction').Groups[1].Value
$fastReturnFn = [regex]::Match($gmailStandaloneRaw, '(?ims)^int function GfjTryFastReturnRow\(\)(.*?)^EndFunction').Groups[1].Value
$pureListFn = [regex]::Match($gmailStandaloneRaw, '(?ims)^int function GfjIsPureListRoute\(\)(.*?)^EndFunction').Groups[1].Value
$verifyFocusFn = [regex]::Match($gmailListRaw, '(?ims)^void function GfjVerifyListFocus\(\)(.*?)^EndFunction').Groups[1].Value
Assert-Equal ($fastRememberFn.Contains('giGfjOriginRowID = GetObjectIA2UniqueID(0)') -and $fastRememberFn.Contains('"starred, "') -and $fastReturnFn.Contains('curRowID == giGfjOriginRowID') -and $fastReturnFn.Contains('hasBtb && !gsGfjSearchReturningPath')) $true 'Zero-XML Escape return matches IA2 row ID, starred/important prefixes, and active btb row without full-DOM stall'
Assert-Equal ($pureListFn.Contains('StringStartsWith(frag, "category/")') -and $pureListFn.Contains('StringStartsWith(frag, "label/")') -and $pureListFn.Contains('StringStartsWith(frag, "search/")')) $true 'GfjIsPureListRoute recognizes single-segment category, label, and search list routes'
Assert-Equal ($verifyFocusFn.Contains('GfjTryUiaFocusActiveBtbRow()') -and $verifyFocusFn.Contains('GfjInNavigationOrComplementaryAncestor()')) $true 'GfjVerifyListFocus rescues dropped list focus via zero-XML UIA btb lookup and guards navigation/complementary sidebars'
$restoreReturnFn = [regex]::Match($gmailStandaloneRaw, '(?ims)^int function GfjRestoreReturnFocus\(\)(.*?)^EndFunction').Groups[1].Value
$convActionFn = [regex]::Match($gmailListRaw, '(?ims)^int function GfjConversationAction\(.*?\)(.*?)^EndFunction').Groups[1].Value
$fastDeleteFn = [regex]::Match($gmailListRaw, '(?ims)^int function GfjStartFastUiaDelete\(.*?\)(.*?)^EndFunction').Groups[1].Value
$gmailActionsRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailActions.jss') -Raw
Assert-Equal ($restoreReturnFn -match '(?s)if focusedThreadID && !hasComposeQuery.*?return true.*?GetFSXMLDomDocUnrestricted\(\)') $true 'GfjRestoreReturnFocus skips full-DOM XML dump when already focused on a thread message with no compose query'
Assert-Equal ($convActionFn.Contains('var int focusedMsgID = GetFocusedGMailThreadMessageID()') -and $convActionFn.Contains('giGfjOriginRowID = 0') -and $convActionFn.Contains('giGfjBackAttempts = 0')) $true 'GfjConversationAction avoids pre-delete XML dump, clears giGfjOriginRowID, and sets giGfjBackAttempts = 0 for fast return'
Assert-Equal ($fastDeleteFn.Contains('(giGfjFocusVerifyTimer && curSub != wt_row)')) $true 'GfjStartFastUiaDelete only guards FocusVerifyTimer when focus actually dropped off the row'
Assert-Equal ($gmailStandaloneRaw.Contains('returningFromAttachmentPreview') -and $gmailActionsRaw.Contains('gbGfjAttachmentPreviewOpen = true') -and $gmailActionsRaw.Contains('PerformScript GfjAttachments()')) $true 'Attachment preview Escape restores native message reader and Alt+Shift+A opens received attachments in reader'
foreach ($bugTapCheck in @(
    @('GmailStandalone.jss', 'GfjOpenBugSnapshotDialog'),
    @('calendar\GcalCore.jss', 'GcalOpenBugSnapshotDialog'),
    @('contacts\GconCore.jss', 'GconOpenBugSnapshotDialog'),
    @('chat\GchatCore.jss', 'GchatOpenBugSnapshotDialog'),
    @('drive\GdriveCore.jss', 'GdriveOpenBugSnapshotDialog')
)) {
    $btRaw = Get-Content -LiteralPath (Join-Path $PSScriptRoot $bugTapCheck[0]) -Raw
    Assert-Equal ($btRaw.Contains('ScheduleFunction("' + $bugTapCheck[1] + '", 4)') -and $btRaw.Contains('8. Turn ON Flight Recorder')) $true "$($bugTapCheck[0]) defers bug snapshot dialog for clean double-tap toggle and includes menu toggle"
}
Write-Output 'PASS: Systemic safety guardrails (Chrome_RenderWidgetHostHWND whitelist, post-DOM focus re-check, deferred Help Center, VPC-off UserBuffer bailouts, clean Help line breaks, zero-XML return/focus, attachment preview restore, deferred bug dialog double-tap).'

Write-Output 'LIVE SEND-02 NOT RUN by this offline suite. See tests/POST_SEND_OBSERVATION.md and tests/Test-Send02Reader.ps1.'
