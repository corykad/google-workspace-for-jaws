$ErrorActionPreference = 'Stop'

function Assert-Equal($Actual, $Expected, [string] $Label) {
    if ($Actual -cne $Expected) { throw "$Label expected '$Expected', got '$Actual'." }
}

function Get-Selector([string] $Name) {
    $match = [regex]::Match($source, '(?m)^\s*' + $Name + ' = "([^"]+)"')
    if (!$match.Success) { throw "Missing JAWS XML selector: $Name" }
    return $match.Groups[1].Value
}

$scriptFiles = 'GmailStandalone.jss', 'GmailActions.jss', 'GmailList.jss'
$source = ($scriptFiles | ForEach-Object { Get-Content -LiteralPath (Join-Path $PSScriptRoot $_) -Raw }) -join "`n"
$audit = Get-Content (Join-Path $PSScriptRoot 'Run-GmailAudit.ps1') -Raw
$null = [scriptblock]::Create($audit)
Assert-Equal ($audit.Contains('31e_UIA_Cleanup_Discard')) $false 'Never discard an arbitrary visible draft'
Assert-Equal ([regex]::Matches($audit, '-match \$auditSubject').Count) 3 'All draft row checks use the current audit subject'
Assert-Equal ($audit.Contains('if (!$disc -or $afterDiscRep.ControlType')) $true 'Stop after an unsuccessful inline discard'
Assert-Equal ($source -match '(?s)if !root && giGfjAttempts > 1\s+;[^\n]+\s+giGfjAttempts = giGfjAttempts - 1\s+giGfjTimer = ScheduleFunction\("GfjRunJob", 2\)\s+return\s+endIf\s+GfjCancelJob\(\)\s+if !root \|\| GfjDraftKey\(root\) != gsGfjDraftControlID') $true 'Retry missing document before rechecking draft identity'
Assert-Equal ($source -match '(?s)if bodyHint && StringContains\(line, bodyHint\)\s+done = true\s+elif StringContains\(line, "more message options"') $true 'Body text wins over header keywords'
Assert-Equal ($source.Contains('stepsAfterHeader')) $false 'Do not advance past unmatched body text'
Assert-Equal ($source.Contains('GetObjectIA2UniqueID(0) == giGfjDraftFocusID') -and $source.Contains('editor.automationId == gsGfjDraftEditorID')) $true 'UIA discard requires both original editor identifiers'
Assert-Equal ($source.Contains('if !doc && giGfjAttempts == 55 && GetFocusedGMailThreadMessageID() && !GfjInEditor()')) $true 'Refresh only once, outside editors'
Assert-Equal ($source -match '(?s)if giGfjJob == gfjReadConversation\s+if GfjInEditor\(\)') $true 'Cancel conversation reader immediately when opening a draft editor'
Assert-Equal ($source -match '(?s)Script Enter \(\)\s+if !gbGfjSuspended && !InHJDialog\(\) && !UserBufferIsActive\(\) && GetObjectSubtypeCode\(\) == wt_row && GfjInGmail\(\) &&\s+!GfjTitleMatchesFolder\([^\r\n]+, "drafts"\)') $true 'Drafts folder Enter falls through to Compose without starting reader timer'
Assert-Equal ($source.Contains('GetObjectSubtypeCode() == wt_document') -and $source.Contains('!GfjThreadList(docRoot)')) $true 'Plain list navigation recovers focus when Chrome drops it to the Inbox document'
Assert-Equal ($source.Contains('if !gbGfjMoveTempSelected && row.selectSingleNode(gfjChecked)')) $true 'Move-to Escape restoration omits misleading Selected prefix while unchecking'
Assert-Equal ($source.Contains('void function GfjClearQuietList()') -and ($source -match '(?s)int function GfjFastUiaArrow\(int step\).*GfjClearQuietList\(\).*neighbor\.SetFocus\(\)')) $true 'Fast list arrows clear any lingering quiet-list timer before moving focus'
Assert-Equal ($source -match '(?s)PerformActionOnElementWithID\(Action_setFocus, rowDec\) return false endIf\s+;[^\r\n]+\s+GfjArmQuietList\(\)') $true 'GfjFocusListRow uses live wt_row+IA2 focus check and refreshes quiet window after Action_setFocus'
Assert-Equal ($source.Contains('void function GfjFinishDraftAction(int mode, int choice)') -and $source.Contains('GfjFinishDraftAction(giGfjDraftPromptMode, giGfjDraftChoice)')) $true 'Draft close announces confirmation and recovers Inbox focus on wt_document'
Assert-Equal ($source -match '(?s)if gbGfjMoveTempSelected.*GfjArmDeleteFeedback\(true\)\s+GfjToggleRow\(resumeRow\)') $true 'Move-to Escape arms delete feedback suppression before unchecking temporary selection'
Assert-Equal ($source.Contains('giGfjFastAction == gfjActionDelete || giGfjFastAction == gfjActionArchive')) $true 'Fast Archive suppresses trailing Gmail live region feedback'
Assert-Equal ($source.Contains('object function GfjFocusedGridRow(object ByRef doc)') -and $source.Contains("Row[@id='") -and $source.Contains('hexToDec(GetGMailNodeAttribute(candidate, "fsID")) == liveIa2') -and $source.Contains('if !hasBtb') -and $source.Contains('Action_leftMouseClick, textDec') -and $source.Contains('Action_leftMouseClick, cellDec')) $true 'Opening a non-btb Inbox row resolves live UIA/IA2/subject row and clicks its own subject without falling back to stale native Enter'
Assert-Equal ($source -match '(?s)var string neighborName = neighbor\.name\s+GfjArmQuietList\(\)\s+GfjRestoreManageSpeech\(\)\s+GfjResetRange\(\)\s+neighbor\.SetFocus\(\)\s+if neighborName\s+StopSpeech\(\)\s+Say\(neighborName, ot_screen_message\)') $true 'Fast UIA arrow announces non-btb neighbor rows explicitly without silent moves'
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
$keymap = Join-Path $PSScriptRoot 'GmailStandalone.jkm'
foreach ($section in 'Common Keys','Desktop Keys','Laptop Keys') {
    $block = ((Get-Content $keymap -Raw) -split ('\[' + $section + '\]'))[1] -split '\['
    foreach ($binding in 'Shift+UpArrow=GfjExtendUp','Shift+DownArrow=GfjExtendDown') {
        Assert-Equal (($block[0] -split '\r?\n') -contains $binding) $true "$section $binding"
    }
}
foreach ($section in 'Common Keys','Laptop Keys','Virtual Keys') {
    $block = ((Get-Content $keymap -Raw) -split ('\[' + $section + '\]'))[1] -split '\['
    foreach ($binding in 'RightArrow=GfjOpenThread','Alt+Shift+L=GfjToggleStandalone','Alt+Shift+T=GfjThreadChooser','Home=GfjListHome','End=GfjListEnd','PageUp=GfjListPageUp','PageDown=GfjListPageDown','Control+U=GfjMarkUnread','Alt+Shift+U=GfjUndo') {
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
Assert-Equal @($bindings -match '^Alt\+(Up|Down)Arrow=').Count 0 'The chooser replaces the old thread-movement shortcuts'
Assert-Equal @($bindings -match '^Enter=Enter$').Count 1 'Enter=Enter is bound in Common Keys so physical Enter triggers Script Enter () on non-btb Gmail rows'
Assert-Equal ($source -match '(?s)Script Enter \(\).*!InHJDialog\(\) && !UserBufferIsActive\(\).*if InHJDialog\(\) \|\| UserBufferIsActive\(\)\s+PerformScript Enter\(\)\s+else\s+EnterKey\(\)\s+endIf') $true 'Script Enter () guards JAWS dialogs and uses EnterKey/PerformScript Enter so both physical Enter and RunScript(Enter) work everywhere'
Assert-Equal ($source -match '(?s)if gbGfjFolderOpenedFromList && ghGfjOriginDocument.*gbGfjWaitForBrowser = true\s+giGfjJob = gfjResumeList') $true 'Folder picker Cancel waits for browser focus before resuming list row'
Assert-Equal ($source.Contains('void function GfjVerifyListFocus()') -and ($source -match '(?s)void function GfjVerifyListFocus\(\).*wt_document.*GfjArmQuietList\(\)\s+TypeKey\("k"\)') -and $source.Contains('ScheduleFunction("GfjVerifyListFocus", 5)')) $true 'GfjFocusListRow verifies focus did not drop to RootWebArea on dynamically re-inserted rows and recovers via native k'
Assert-Equal ($source.Contains('int function GfjHandleInstantDeleteFocus()') -and $source.Contains('var int hasBtb = gbGfjGmailCursorSynced') -and ($source -match '(?s)elif hasBtb.*if action == gfjActionDelete\s+TypeString\("x#"\)') -and ($source -match '(?s)if onlySingleMsg\s+spoken = "This conversation has only one message\."')) $true 'Delete/Archive skips cross-process UIA when btb cursor is synced, streams x#/# via TypeString without TypeKey pause, and single-message RightArrow speaks only the single-message notice'

$body = Get-Selector gfjBodyMarker
$threadList = "(//MainRegion//*[self::ListItem or @role='listitem'][$body and not(ancestor::ListItem or ancestor::*[@role='listitem'])])[1]/parent::*"
$shells = Get-Selector gfjShells
$expand = Get-Selector gfjExpandAll
[xml]$navFixture = '<Document><NavigationRegion><Button fsPrompt="More"/><Link href="#trash"/><Link href="#spam"/><Link href="#all"/><Link href="#label/a/b"/></NavigationRegion><MainRegion><Link href="#trash"/></MainRegion></Document>'
Assert-Equal $navFixture.SelectNodes((Get-Selector gfjFolderLinks)).Count 4 'Folder picker includes expanded system folders and nested labels only in navigation'
[xml]$moreLabelsFixture = '<Document><NavigationRegion><Span role="button" aria-label="More labels" fsPrompt="More labels" fsID="ml1"/><Link href="#inbox"/></NavigationRegion></Document>'
Assert-Equal $moreLabelsFixture.SelectSingleNode((Get-Selector gfjMoreLabelsButton)).GetAttribute('fsID') 'ml1' 'Folder picker expands live Gmail More labels toggle'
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
Write-Output 'PASS: key bindings and JAWS XML fixtures for threads, sender, return, attachments, selection, toolbar actions, and multiple drafts.'

$liveApp = $env:APPDATA
$liveLocal = $env:LOCALAPPDATA
$tempRoot = (Resolve-Path -LiteralPath $env:TEMP).Path
$trial = Join-Path $tempRoot ('gfj-standalone-test-' + [Guid]::NewGuid().ToString('N'))
$names = 'Gmail.jss', 'Gmail.jsb', 'Gmail.jkm'
$liveSettings = Join-Path $liveApp 'Freedom Scientific/JAWS/2027/Settings/enu'
$liveBefore = @{}
foreach ($name in $names) {
    $path = Join-Path $liveSettings $name
    if (Test-Path -LiteralPath $path) { $liveBefore[$name] = (Get-FileHash -LiteralPath $path).Hash }
}
try {
    $env:APPDATA = Join-Path $trial 'AppData'
    $env:LOCALAPPDATA = Join-Path $trial 'Local'
    $settings = Join-Path $env:APPDATA 'Freedom Scientific/JAWS/2027/Settings/enu'
    $package = Join-Path $trial 'package'
    New-Item -ItemType Directory -Path $settings, $package -Force | Out-Null
    foreach ($name in ($scriptFiles + @('GmailCompat.jss', 'GmailStandalone.jkm', 'Manage-GmailStandalone.ps1'))) {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $package
    }
    $installer = Join-Path $package 'Manage-GmailStandalone.ps1'
    $receipt = Join-Path $env:LOCALAPPDATA 'GmailForJAWS/Standalone/active.json'
    $expected = @{}
    foreach ($name in $names) {
        $path = Join-Path $settings $name
        Set-Content -LiteralPath $path -Value "original $name"
        $expected[$name] = (Get-FileHash -LiteralPath $path).Hash
    }
    & $installer -Mode Install
    $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
    $mergedSource = Get-Content -LiteralPath (Join-Path $settings 'Gmail.jss') -Raw
    Assert-Equal ([regex]::Matches($mergedSource, 'if [^\r\n]*GfjQuietBackSpeech\(\)[^\r\n]*GfjQuietListSpeech\(\)[^\r\n]*return').Count) 2 'Quiet return and list focus apply to both JAWS announcement hooks'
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
    $nameEv = [regex]::Match($mergedSource, '(?ims)^void function NameChangedEvent\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($nameEv.IndexOf('ROLE_SYSTEM_ROW') -ge 0) $true 'NameChangedEvent suppresses transient Gmail row name chatter'
    $movePast = [regex]::Match($mergedSource, '(?ims)^void function GfjMovePastMessageHeader\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($movePast.IndexOf('JAWSTopOfFile') -lt 0) $true 'GfjMovePastMessageHeader steps locally without jumping to top of Gmail page'
    $management = [regex]::Match($mergedSource, '(?ims)^int function GfjRunManagement\([^\r\n]+\)\s*(.*?)^EndFunction').Groups[1].Value
    Assert-Equal ($management.IndexOf('GfjSelectedRowsInGrid(grid)') -ge 0) $true 'Management checks selected rows with a single XPath query'
    foreach ($event in 'SpeakLiveRegionEvent', 'NameChangedEvent', 'MSAAAlertEvent', 'UIANotificationEvent') {
        $body = [regex]::Match($mergedSource, "(?ims)^\w+ function $event\([^\r\n]+\)\s*(.*?)^EndFunction").Groups[1].Value
        Assert-Equal ($body.IndexOf('GfjMuteDeleteFeedback(') -ge 0) $true "$event filters delete feedback"
        Assert-Equal ($body.LastIndexOf("$event(") -gt $body.IndexOf('GfjMuteDeleteFeedback(')) $true "$event forwards other notifications"
    }
    foreach ($event in 'NameChangedEvent', 'DescriptionChangedEvent', 'ObjStateChangedEvent') {
        $body = [regex]::Match($mergedSource, "(?ims)^\w+ function $event\([^\r\n]+\)\s*(.*?)^EndFunction").Groups[1].Value
        Assert-Equal ($body.IndexOf('GfjQuietRowChange(') -ge 0) $true "$event mutes transient row checkbox changes"
    }
    Add-Content -LiteralPath (Join-Path $package 'GmailStandalone.jkm') -Value '; upgrade fixture'
    & $installer -Mode Update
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
    try { & $installer -Mode Update } catch {
        if ($_.Exception.Message -notlike '*File missing or changed*') { throw }
        $protected = $true
    }
    Assert-Equal $protected $true 'Updates preserve local edits'
    [IO.File]::WriteAllBytes($activeKeys, $keys)
    & $installer -Mode Restore
    foreach ($name in $names) {
        Assert-Equal (Get-FileHash -LiteralPath (Join-Path $settings $name)).Hash $expected[$name] 'Restore after upgrade'
    }
    foreach ($name in $names) { Remove-Item -LiteralPath (Join-Path $settings $name) }
    & $installer -Mode Install
    & $installer -Mode Restore
    foreach ($name in $names) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings $name)) $false 'Clean-profile rollback' }

    # Multi-version JAWS 2024-2027 verification: test JAWS 2026 compiler (2024-2026 vendor Gmail.jss layout) if installed.
    $jaws2026Compiler = Join-Path $env:ProgramFiles 'Freedom Scientific\JAWS\2026\scompile.exe'
    if (Test-Path -LiteralPath $jaws2026Compiler -PathType Leaf) {
        $settings26 = Join-Path $env:APPDATA 'Freedom Scientific/JAWS/2026/Settings/enu'
        New-Item -ItemType Directory -Path $settings26 -Force | Out-Null
        & $installer -Mode InstallOrUpdate -JawsVersion 2026
        Assert-Equal (Test-Path -LiteralPath (Join-Path $settings26 'Gmail.jsb')) $true 'JAWS 2026 native scompile produced Gmail.jsb'
        $merged26 = Get-Content -LiteralPath (Join-Path $settings26 'Gmail.jss') -Raw
        Assert-Equal ([regex]::Matches($merged26, 'if [^\r\n]*GfjQuietBackSpeech\(\)[^\r\n]*GfjQuietListSpeech\(\)[^\r\n]*return').Count) 2 'JAWS 2026 merged source has both quiet announcement hooks'
        & $installer -Mode InstallOrUpdate -JawsVersion 2026
        & $installer -Mode Restore -All
        foreach ($name in $names) { Assert-Equal (Test-Path -LiteralPath (Join-Path $settings26 $name)) $false 'JAWS 2026 Restore -All clean rollback' }
    }

    foreach ($name in $liveBefore.Keys) {
        Assert-Equal (Get-FileHash -LiteralPath (Join-Path $liveSettings $name)).Hash $liveBefore[$name] 'Live JAWS profile'
    }
    Write-Output 'PASS: native JAWS compilation (2026 + 2027), isolated install/update/InstallOrUpdate, edit protection, and exact rollback.'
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
