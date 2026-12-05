param(
    [switch] $SkipDraftTest,
    [switch] $SkipReversibleListActions
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName Microsoft.VisualBasic

$logDir = Join-Path $PSScriptRoot 'logs'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$logFile = Join-Path $logDir "audit-$stamp.txt"
$latestFile = Join-Path $logDir 'audit-latest.txt'
if (Test-Path -LiteralPath $latestFile) { Remove-Item -LiteralPath $latestFile -Force -ErrorAction SilentlyContinue }

function Log([string] $Line) {
    $entry = "[$(Get-Date -Format 'HH:mm:ss.fff')] $Line"
    try {
        Add-Content -LiteralPath $logFile -Value $entry -Encoding UTF8
        Add-Content -LiteralPath $latestFile -Value $entry -Encoding UTF8
    } catch {}
    Write-Host $entry
}

Log "=== Run-GmailAudit.ps1 launched ==="

function Get-TopWindowElement($Elem) {
    if ($null -eq $Elem) { return $null }
    try {
        $walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
        $cur = $Elem
        $last = $Elem
        for ($i = 0; $i -lt 35; $i++) {
            try {
                if ($cur.Current.ControlType -eq [System.Windows.Automation.ControlType]::Window) {
                    return $cur
                }
            } catch {}
            $parent = $walker.GetParent($cur)
            if ($null -eq $parent -or $parent.Equals([System.Windows.Automation.AutomationElement]::RootElement)) {
                return $cur
            }
            $last = $cur
            $cur = $parent
        }
        return $last
    } catch { return $null }
}

function Get-WebDocumentElement($TopWin) {
    if ($null -eq $TopWin) { return $null }
    try {
        $docCond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::Document
        )
        $doc = $TopWin.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $docCond)
        if ($null -ne $doc) { return $doc }
    } catch {}
    return $TopWin
}

function Get-FocusInfo {
    try {
        $el = [System.Windows.Automation.AutomationElement]::FocusedElement
        if ($null -eq $el) {
            return [pscustomobject]@{ Title=''; Summary='<null>'; Name=''; ControlType=''; Ancestors=''; TopWin=$null; Element=$null }
        }
        $top = Get-TopWindowElement $el
        $fg = ''
        if ($null -ne $top) { try { $fg = $top.Current.Name } catch {} }
        $c = $el.Current
        $ct = $c.ControlType.ProgrammaticName -replace '^ControlType\.', ''
        $name = ($c.Name -replace '[\r\n]+', ' ')
        $shortName = if ($name.Length -gt 160) { $name.Substring(0, 160) + '...' } else { $name }
        $toggle = ''
        try {
            $tp = $el.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern)
            if ($tp) { $toggle = " Toggle=$($tp.Current.ToggleState)" }
        } catch {}
        $anc = New-Object System.Collections.Generic.List[string]
        try {
            $w = [System.Windows.Automation.TreeWalker]::ControlViewWalker
            $cur = $w.GetParent($el)
            for ($i = 0; $i -lt 5 -and $null -ne $cur; $i++) {
                if ($cur.Equals([System.Windows.Automation.AutomationElement]::RootElement)) { break }
                $act = $cur.Current.ControlType.ProgrammaticName -replace '^ControlType\.', ''
                $an = ($cur.Current.Name -replace '[\r\n]+', ' ')
                if ($an.Length -gt 40) { $an = $an.Substring(0, 40) + '...' }
                $anc.Add("$act(`"$an`")")
                $cur = $w.GetParent($cur)
            }
        } catch {}
        $summary = "$ct($($c.LocalizedControlType)) Name=`"$shortName`" AutoId=`"$($c.AutomationId)`" Class=`"$($c.ClassName)`"$toggle"
        return [pscustomobject]@{
            Title = $fg; Summary = $summary; Name = $name; ControlType = $ct
            Ancestors = ($anc -join ' <- '); TopWin = $top; Element = $el
        }
    } catch {
        return [pscustomobject]@{ Title=''; Summary="<error: $($_.Exception.Message)>"; Name=''; ControlType=''; Ancestors=''; TopWin=$null; Element=$null }
    }
}

$jawsApi = New-Object -ComObject FreedomSci.JawsApi
$savedClip = $null
try { $savedClip = Get-Clipboard -Raw -ErrorAction SilentlyContinue } catch {}

function Clear-JawsHistory {
    try { [void]$jawsApi.RunFunction('ClearSpeechHistory'); Start-Sleep -Milliseconds 160 } catch {}
}

function Get-JawsHistory {
    for ($attempt = 0; $attempt -lt 3; $attempt++) {
        try {
            Set-Clipboard -Value 'GFJ_EMPTY_CLIP'
            [void]$jawsApi.RunScript('CopySpeechHistoryToClipboard')
            Start-Sleep -Milliseconds 300
            $h = Get-Clipboard -Raw -ErrorAction Stop
            if ([string]::IsNullOrWhiteSpace($h) -or $h.Trim() -eq 'GFJ_EMPTY_CLIP') { return '<no speech captured>' }
            return ($h.Trim() -replace '\r?\n', ' | ')
        } catch {
            if ($attempt -eq 2) { return "<history error: $($_.Exception.Message)>" }
            Start-Sleep -Milliseconds 150
        }
    }
    return '<no speech captured>'
}

function Dump-VisibleControls($TopWin, [string] $Label, $ControlType, [int] $MaxCount = 60) {
    if ($null -eq $TopWin) { return }
    try {
        $scope = Get-WebDocumentElement $TopWin
        $cond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty, $ControlType
        )
        $items = $scope.FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
        $names = New-Object System.Collections.Generic.List[string]
        foreach ($it in $items) {
            try {
                if ($it.Current.IsOffscreen) { continue }
                $n = ($it.Current.Name -replace '[\r\n]+', ' ').Trim()
                if ($n -and !$names.Contains($n)) {
                    $names.Add($n)
                    if ($names.Count -ge $MaxCount) { break }
                }
            } catch {}
        }
        Log "  UI_CONTROLS($Label): $($names -join ' ; ')"
    } catch { Log "  UI_CONTROLS($Label): <error: $($_.Exception.Message)>" }
}

function Invoke-UiaElement($Elem) {
    if ($null -eq $Elem) { return $false }
    try { $ip = $Elem.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern); if ($ip) { $ip.Invoke(); return $true } } catch {}
    try { $sp = $Elem.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern); if ($sp) { $sp.Select(); return $true } } catch {}
    try { $Elem.SetFocus(); return $true } catch {}
    return $false
}

$auditSubject = "JAWS-TEST-DRAFT-$([guid]::NewGuid().ToString('N'))"

function Select-JawsDialogItem($DialogWin, [string] $ItemPattern, [string] $ButtonName = 'OK') {
    if ($null -eq $DialogWin) { return $false }
    try {
        $condList = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::ListItem
        )
        $condData = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::DataItem
        )
        $itemCond = New-Object System.Windows.Automation.OrCondition($condList, $condData)
        $items = $DialogWin.FindAll([System.Windows.Automation.TreeScope]::Descendants, $itemCond)
        $allNames = New-Object System.Collections.Generic.List[string]
        $target = $null
        foreach ($it in $items) {
            try {
                $n = $it.Current.Name
                $allNames.Add($n)
                if ($ItemPattern -and $n -match $ItemPattern -and $null -eq $target) { $target = $it }
            } catch {}
        }
        Log "  DIALOG_ITEMS: $($allNames -join ' | ')"
        if ($ButtonName -eq 'Cancel') { return [bool]$jawsApi.RunScript('UpALevel') }
        if ($ButtonName -ne 'OK' -or !$ItemPattern) { return $false }
        if ($null -ne $target) {
            $sp = $target.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern)
            $sp.Select()
            Start-Sleep -Milliseconds 150
            if (!$sp.Current.IsSelected) { return $false }
        } elseif (!$allNames.Count) {
            # These prompts default to Keep. Never fall back to an arbitrary OK.
            $steps = switch ($ItemPattern) {
                'Save draft' { 1 }
                'Permanently discard' { 1 }
                'Discard draft' { 2 }
                default { return $false }
            }
            for ($i = 0; $i -lt $steps; $i++) {
                if (!$jawsApi.RunScript('SayNextLine')) { return $false }
                Start-Sleep -Milliseconds 250
            }
        } else { return $false }
        return [bool]$jawsApi.RunScript('Enter')
    } catch { Log "  DIALOG_ERROR: $($_.Exception.Message)" }
    return $false
}

function Wait-MessageReturn {
    for ($i = 0; $i -lt 35; $i++) {
        $focus = Get-FocusInfo
        if ($focus.Title -like '*Gmail*Google Chrome*' -and $focus.ControlType -eq 'ListItem') { return $focus }
        Start-Sleep -Milliseconds 100
    }
    return $focus
}

function Get-AuditRows {
    $focus = Get-FocusInfo
    if ($focus.Title -notmatch '^Inbox' -or $focus.ControlType -ne 'DataItem') { throw 'Expected an Inbox row' }
    $grid = [System.Windows.Automation.TreeWalker]::ControlViewWalker.GetParent($focus.Element)
    $cond = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::DataItem)
    $grid.FindAll([System.Windows.Automation.TreeScope]::Children,$cond) | ForEach-Object { $_.Current.Name -replace '\s+','' }
}
function Save-AuditTarget {
    $f = Get-FocusInfo
    $key = $f.Name -replace '\s+',''
    $rows = @(Get-AuditRows)
    if (!$f.Name -or $f.Name -match '\bDraft\b' -or @($rows | Where-Object { $_ -ceq $key }).Count -ne 1) { throw 'Ambiguous or draft target.' }
    $grid = [System.Windows.Automation.TreeWalker]::ControlViewWalker.GetParent($f.Element)
    $cond = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty,[System.Windows.Automation.ControlType]::DataItem)
    foreach ($item in $grid.FindAll([System.Windows.Automation.TreeScope]::Children,$cond)) {
        if ($item.Current.ClassName -match '\bx7\b') { throw 'Clear selection before the audit.' }
    }
    return $key
}
function Confirm-AuditUndo($target) {
    if (@(Get-AuditRows) -cnotcontains $target) { throw 'Undo did not restore the original Inbox row. Inspect Gmail.' }
    Log '  VERIFIED: original row present in Inbox after Undo.'
}

function Invoke-JawsStep {
    param([string] $StepName, [string] $ScriptName, [int] $WaitMs = 1200, [string] $Expected = '')
    Log "------------------------------------------------------------"
    Log "STEP: $StepName (RunScript=$ScriptName)"
    if ($Expected) { Log "  EXPECTED: $Expected" }
    $before = Get-FocusInfo
    Log "  BEFORE: WIN=`"$($before.Title)`" | $($before.Summary)"
    Clear-JawsHistory
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $ok = $jawsApi.RunScript($ScriptName)
    Log "  DISPATCH_OK: $ok"
    $lastSig = "$($before.Title)||$($before.Summary)"
    $changes = New-Object System.Collections.Generic.List[string]
    while ($sw.ElapsedMilliseconds -lt $WaitMs) {
        Start-Sleep -Milliseconds 100
        $cur = Get-FocusInfo
        $sig = "$($cur.Title)||$($cur.Summary)"
        if ($sig -cne $lastSig) {
            $changes.Add("+$($sw.ElapsedMilliseconds)ms WIN=`"$($cur.Title)`" | $($cur.Summary)")
            $lastSig = $sig
        }
    }
    $sw.Stop()
    $after = Get-FocusInfo
    $speech = Get-JawsHistory
    if ($changes.Count -eq 0) { Log "  TIMELINE: <no UIA focus/title change in ${WaitMs}ms>" }
    else { foreach ($ch in $changes) { Log "  TIMELINE: $ch" } }
    Log "  AFTER: WIN=`"$($after.Title)`" | $($after.Summary)"
    if ($after.Ancestors) { Log "  ANCESTORS: $($after.Ancestors)" }
    Log "  JAWS_SPEECH: $speech"
    return [pscustomobject]@{ Before=$before; After=$after; Speech=$speech; Changes=$changes }
}

try {
    Log "=== Gmail for JAWS Full Automated Live Audit (All 32 Bindings) ==="
    $settingsDir = Join-Path $env:APPDATA 'Freedom Scientific\JAWS\2027\Settings\enu'
    $installedJss = Join-Path $settingsDir 'Gmail.jss'
    if (Test-Path -LiteralPath $installedJss) {
        $ver = Select-String -LiteralPath $installedJss -Pattern 'Gmail standalone [0-9.]+' | Select-Object -First 1
        Log "INSTALLED_SCRIPT: $($ver.Line.Trim())"
    } else { Log "INSTALLED_SCRIPT: <MISSING Gmail.jss>" }
    foreach ($jcf in 'Gmail.JCF', 'Chrome.JCF') {
        $p = Join-Path $settingsDir $jcf
        if (Test-Path -LiteralPath $p) {
            $disabled = Select-String -LiteralPath $p -Pattern 'AppSettingsEnabled\s*=\s*0' -Quiet
            Log "CONFIG $jcf : Exists=True AppSettingsDisabled=$disabled"
        } else { Log "CONFIG $jcf : Exists=False" }
    }

    $chrome = Get-Process -Name chrome -ErrorAction SilentlyContinue |
        Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero -and $_.MainWindowTitle -like '*Gmail*' } |
        Select-Object -First 1
    if (!$chrome) {
        $chrome = Get-Process -Name chrome -ErrorAction SilentlyContinue |
            Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero -and $_.MainWindowTitle } |
            Select-Object -First 1
    }
    if (!$chrome) { throw "No open Chrome window found. Open Gmail in Chrome first, then re-run." }
    Log "TARGET_CHROME: PID=$($chrome.Id) Title=`"$($chrome.MainWindowTitle)`""
    [void]$jawsApi.SayString("Starting full automated Gmail audit. Hands off the keyboard for about three minutes.", $true)
    Start-Sleep -Seconds 2
    [Microsoft.VisualBasic.Interaction]::AppActivate($chrome.Id)
    Start-Sleep -Milliseconds 900

    $null = Invoke-JawsStep -StepName '01_Diagnostic' -ScriptName 'GfjProfileCheck' -WaitMs 800 `
        -Expected 'Gmail standalone 0.3.34 diagnostic, domain mail.google.com, virtual 0.'
    $null = Invoke-JawsStep -StepName '02_ToggleStandalone_Off' -ScriptName 'GfjToggleStandalone' -WaitMs 800 `
        -Expected 'Announces Standard Gmail navigation.'
    $null = Invoke-JawsStep -StepName '03_ToggleStandalone_On' -ScriptName 'GfjToggleStandalone' -WaitMs 800 `
        -Expected 'Announces Standalone Gmail for JAWS enabled.'

    $null = Invoke-JawsStep -StepName '04_GoToInbox_CtrlShiftI' -ScriptName 'GfjInbox' -WaitMs 1500 `
        -Expected 'Inbox title, focus on message row.'
    $null = Invoke-JawsStep -StepName '05_Inbox_Down' -ScriptName 'GfjPlainDown' -WaitMs 800 `
        -Expected 'Instant (<200ms) move to next row.'
    $null = Invoke-JawsStep -StepName '06_Inbox_Up' -ScriptName 'GfjPlainUp' -WaitMs 800 `
        -Expected 'Instant (<200ms) move back to prior row.'
    $null = Invoke-JawsStep -StepName '07_Inbox_PageDown' -ScriptName 'GfjListPageDown' -WaitMs 1200 `
        -Expected 'Jumps down 10 rows.'
    $null = Invoke-JawsStep -StepName '08_Inbox_PageUp' -ScriptName 'GfjListPageUp' -WaitMs 1200 `
        -Expected 'Jumps up 10 rows.'
    $null = Invoke-JawsStep -StepName '09_Inbox_End' -ScriptName 'GfjListEnd' -WaitMs 1200 `
        -Expected 'Jumps to last visible row.'
    $null = Invoke-JawsStep -StepName '10_Inbox_Home' -ScriptName 'GfjListHome' -WaitMs 1200 `
        -Expected 'Jumps back to first row.'

    $null = Invoke-JawsStep -StepName '11_Select_CtrlSpace_On' -ScriptName 'GfjToggleSelection' -WaitMs 1100 `
        -Expected 'Selects focused row, announces Selected.'
    $null = Invoke-JawsStep -StepName '12_KeepSelect_CtrlDown' -ScriptName 'GfjListDown' -WaitMs 1100 `
        -Expected 'Moves down while keeping row 1 selected.'
    $null = Invoke-JawsStep -StepName '13_KeepSelect_CtrlUp' -ScriptName 'GfjListUp' -WaitMs 1100 `
        -Expected 'Moves back to row 1 while keeping it selected.'
    $null = Invoke-JawsStep -StepName '14_Select_CtrlSpace_Off' -ScriptName 'GfjToggleSelection' -WaitMs 1100 `
        -Expected 'Unselects row 1, announces Unselected.'
    $null = Invoke-JawsStep -StepName '15_Extend_ShiftDown' -ScriptName 'GfjExtendDown' -WaitMs 1600 `
        -Expected 'Extends range selection down, announces Selected + row.'
    $null = Invoke-JawsStep -StepName '16_Extend_ShiftUp' -ScriptName 'GfjExtendUp' -WaitMs 1600 `
        -Expected 'Shrinks range selection back up.'
    $null = Invoke-JawsStep -StepName '17_PlainDown_ClearsSelection' -ScriptName 'GfjPlainDown' -WaitMs 1200 `
        -Expected 'Clears selection cleanly and moves down.'
    $null = Invoke-JawsStep -StepName '18_PlainUp_ReturnRow1' -ScriptName 'GfjPlainUp' -WaitMs 800 `
        -Expected 'Fast native arrow back to row 1.'

    $null = Invoke-JawsStep -StepName '19_Search_CtrlE' -ScriptName 'GfjSearch' -WaitMs 1300 `
        -Expected 'Focus moves to Gmail Search box.'
    $null = Invoke-JawsStep -StepName '20_Search_EscapeReturn' -ScriptName 'GfjBack' -WaitMs 1500 `
        -Expected 'Leaves Search box and returns focus to Inbox row.'
    $rFold = Invoke-JawsStep -StepName '21_FolderPicker_Alt2' -ScriptName 'GfjFolders' -WaitMs 1600 `
        -Expected 'Opens Gmail folders and labels dialog.'
    if ($rFold.After.Title -notlike '*Google Chrome*' -and $null -ne $rFold.After.TopWin) {
        Clear-JawsHistory
        $closed = Select-JawsDialogItem $rFold.After.TopWin '' 'Cancel'
        Start-Sleep -Milliseconds 1200
        $afterFold = Get-FocusInfo
        Log "  22_FolderPicker_Cancel: Closed=$closed | AFTER=WIN=`"$($afterFold.Title)`" | $($afterFold.Summary) | SPEECH=$(Get-JawsHistory)"
    }

    # A read, non-draft conversation preserves the original read state.
    for ($n = 0; $n -lt 20; $n++) {
        $candidate = Get-FocusInfo
        if ($candidate.ControlType -ne 'DataItem' -or $candidate.Title -notmatch '^Inbox') { throw 'No Inbox row after folder picker.' }
        if ($candidate.Name -notmatch '\bDrafts?\b|^unread,') { break }
        $null = Invoke-JawsStep '22b_SkipUnreadOrDraft' 'GfjPlainDown' 800
    }
    if ($n -ge 20) { throw 'No suitable read conversation for reply tests.' }
    $null = Save-AuditTarget
    $rOpen = Invoke-JawsStep -StepName '23_OpenMessage_Enter' -ScriptName 'Enter' -WaitMs 2600 `
        -Expected 'Opens message, turns Virtual PC Cursor ON, positions at body first line.'
    if ($rOpen.After.ControlType -ne 'ListItem') { throw "Message did not open." }
    Dump-VisibleControls $rOpen.After.TopWin 'OpenMessage_Buttons' ([System.Windows.Automation.ControlType]::Button) 25
    $null = Invoke-JawsStep -StepName '24_InsideMessage_Diagnostic' -ScriptName 'GfjProfileCheck' -WaitMs 800 `
        -Expected 'virtual 1 (Virtual PC Cursor ON).'
    $null = Invoke-JawsStep -StepName '25_InsideMessage_Down1' -ScriptName 'GfjPlainDown' -WaitMs 800 `
        -Expected 'Reads next line of message body.'
    $null = Invoke-JawsStep -StepName '26_InsideMessage_Down2' -ScriptName 'GfjPlainDown' -WaitMs 800 `
        -Expected 'Reads following line of message body.'
    $null = Invoke-JawsStep -StepName '27_InsideMessage_QuickNav_Heading' -ScriptName 'MoveToNextHeading' -WaitMs 800 `
        -Expected 'Moves to next heading or announces no more headings.'
    $null = Invoke-JawsStep -StepName '28_InsideMessage_QuickNav_Button' -ScriptName 'MoveToNextButton' -WaitMs 800 `
        -Expected 'Moves to next button or announces no more buttons.'
    $rAtt = Invoke-JawsStep -StepName '29_InsideMessage_Attachments_AltShiftH' -ScriptName 'GfjAttachments' -WaitMs 1600 `
        -Expected 'Lists attachments dialog or announces no attachments.'
    if ($rAtt.After.Title -notlike '*Google Chrome*' -and $null -ne $rAtt.After.TopWin) {
        Clear-JawsHistory
        $closed = Select-JawsDialogItem $rAtt.After.TopWin '' 'Cancel'
        Start-Sleep -Milliseconds 1000
        Log "  29b_Attachments_Cancel: Closed=$closed | SPEECH=$(Get-JawsHistory)"
    }
    $rThrIn = Invoke-JawsStep -StepName '30_InsideMessage_ThreadChooser_AltShiftT' -ScriptName 'GfjThreadChooser' -WaitMs 2000 `
        -Expected 'Opens Messages in this Gmail conversation dialog.'
    if ($rThrIn.After.Title -notlike '*Google Chrome*' -and $null -ne $rThrIn.After.TopWin) {
        Clear-JawsHistory
        $closed = Select-JawsDialogItem $rThrIn.After.TopWin '' 'Cancel'
        Start-Sleep -Milliseconds 1200
        Log "  30b_ThreadChooserInMsg_Cancel: Closed=$closed | SPEECH=$(Get-JawsHistory)"
    }
    $rRep = Invoke-JawsStep -StepName '31_InsideMessage_Reply_CtrlR' -ScriptName 'GfjReply' -WaitMs 1800 `
        -Expected 'Opens inline reply editor with focus ready to type.'
    Dump-VisibleControls $rRep.After.TopWin 'Reply_Buttons' ([System.Windows.Automation.ControlType]::Button) 80
    $rRepEsc = Invoke-JawsStep -StepName '31b_Reply_EscapeDiscard' -ScriptName 'GfjBack' -WaitMs 1500 `
        -Expected 'Opens Close this Gmail draft? dialog.'
    if ($rRepEsc.After.Title -eq 'Close this Gmail draft?' -and $null -ne $rRepEsc.After.TopWin) {
        Clear-JawsHistory
        $disc = Select-JawsDialogItem $rRepEsc.After.TopWin 'Discard draft' 'OK'
        Start-Sleep -Milliseconds 1600
        $afterDiscRep = Wait-MessageReturn
        Log "  31c_Reply_Discarded: OK=$disc | AFTER=$($afterDiscRep.Summary) | SPEECH=$(Get-JawsHistory)"
        if ($afterDiscRep.ControlType -in 'Edit','ComboBox') {
            $null = Invoke-JawsStep -StepName '31d_Reply_StillOpen_Diag' -ScriptName 'GfjProfileCheck' -WaitMs 800 `
                -Expected 'Logs draftDiag when reply draft remained open.'
        }
    } else {
        $null = Invoke-JawsStep -StepName '31d_Reply_DraftDiag' -ScriptName 'GfjProfileCheck' -WaitMs 800 `
            -Expected 'Reports draftDiag reason why GfjDraftRoot returned null.'
        throw 'Reply prompt missing. Inspect the draft manually.'
    }
    if (!$disc -or $afterDiscRep.ControlType -ne 'ListItem' -or $afterDiscRep.Title -notlike '*Google Chrome*') {
        throw 'Reply did not return to the message. Stopping before Reply All.'
    }
    $rRepAll = Invoke-JawsStep -StepName '32_InsideMessage_ReplyAll_CtrlShiftR' -ScriptName 'GfjReplyAll' -WaitMs 1800 `
        -Expected 'Opens inline reply-all editor (or no-op if single sender).'
    if ($rRepAll.After.ControlType -in 'Edit','ComboBox','Document','List') {
        $rRepAllEsc = Invoke-JawsStep -StepName '32b_ReplyAll_EscapeDiscard' -ScriptName 'GfjBack' -WaitMs 1500 `
            -Expected 'Opens Close this Gmail draft? dialog.'
        if ($rRepAllEsc.After.Title -eq 'Close this Gmail draft?' -and $null -ne $rRepAllEsc.After.TopWin) {
            Clear-JawsHistory
            $disc = Select-JawsDialogItem $rRepAllEsc.After.TopWin 'Discard draft' 'OK'
            Start-Sleep -Milliseconds 1400
            if (!$disc -or (Wait-MessageReturn).ControlType -ne 'ListItem') { throw 'Reply All still open.' }
            Log "  32c_ReplyAll_Discarded: OK=$disc | SPEECH=$(Get-JawsHistory)"
        } else { throw 'Reply All prompt missing.' }
    }
    $rFwd = Invoke-JawsStep -StepName '33_InsideMessage_Forward_CtrlF' -ScriptName 'GfjForward' -WaitMs 1800 `
        -Expected 'Opens inline forward editor.'
    $rFwdEsc = Invoke-JawsStep -StepName '33b_Forward_EscapeDiscard' -ScriptName 'GfjBack' -WaitMs 1500 `
        -Expected 'Opens Close this Gmail draft? dialog.'
    if ($rFwdEsc.After.Title -eq 'Close this Gmail draft?' -and $null -ne $rFwdEsc.After.TopWin) {
        Clear-JawsHistory
        $disc = Select-JawsDialogItem $rFwdEsc.After.TopWin 'Discard draft' 'OK'
        Start-Sleep -Milliseconds 1400
        if (!$disc -or (Wait-MessageReturn).ControlType -ne 'ListItem') { throw 'Forward still open.' }
        Log "  33c_Forward_Discarded: OK=$disc | SPEECH=$(Get-JawsHistory)"
    } else { throw 'Forward prompt missing.' }
    $null = Invoke-JawsStep -StepName '34_InsideMessage_EscapeReturn' -ScriptName 'GfjBack' -WaitMs 2200 `
        -Expected 'Returns to Inbox on original row, virtual 0.'
    if ((Get-FocusInfo).ControlType -ne 'DataItem') { throw "Message did not return to an Inbox row." }
    $null = Invoke-JawsStep -StepName '35_AfterReturn_Diagnostic' -ScriptName 'GfjProfileCheck' -WaitMs 800 `
        -Expected 'virtual 0 back in Inbox.'

    $rThread = Invoke-JawsStep -StepName '36_Inbox_RightArrow_Thread' -ScriptName 'GfjOpenThread' -WaitMs 2400 `
        -Expected 'Opens thread chooser or bounces back saying only one message.'
    if ($rThread.After.Title -notlike '*Google Chrome*' -and $null -ne $rThread.After.TopWin) {
        Clear-JawsHistory
        $closed = Select-JawsDialogItem $rThread.After.TopWin '' 'Cancel'
        Start-Sleep -Milliseconds 1400
        $afterTh = Get-FocusInfo
        Log "  36b_ThreadChooser_Cancel: Closed=$closed | AFTER=WIN=`"$($afterTh.Title)`" | $($afterTh.Summary) | SPEECH=$(Get-JawsHistory)"
    }

    # Defensive cleanup before Section 7: close Find bar / return to Inbox via UIA if needed
    $pre7 = Get-FocusInfo
    if ($pre7.ControlType -eq 'Edit' -and $pre7.Name -eq 'Find' -and $null -ne $pre7.TopWin) {
        $btnCond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::Button
        )
        foreach ($b in $pre7.TopWin.FindAll([System.Windows.Automation.TreeScope]::Descendants, $btnCond)) {
            try { if ($b.Current.Name -match 'Close find bar') { [void](Invoke-UiaElement $b); Start-Sleep -Milliseconds 400; break } } catch {}
        }
    }
    if ((Get-FocusInfo).Title -notmatch '^Inbox') {
        $curTop = (Get-FocusInfo).TopWin
        if ($null -ne $curTop) {
            $scope = Get-WebDocumentElement $curTop
            $lCond = New-Object System.Windows.Automation.PropertyCondition(
                [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
                [System.Windows.Automation.ControlType]::Hyperlink
            )
            foreach ($lk in $scope.FindAll([System.Windows.Automation.TreeScope]::Descendants, $lCond)) {
                try { if ($lk.Current.Name -match '^Inbox\b') { [void](Invoke-UiaElement $lk); Start-Sleep -Milliseconds 1400; break } } catch {}
            }
        }
    }
    if ((Get-FocusInfo).ControlType -ne 'DataItem') {
        $null = Invoke-JawsStep -StepName '36c_EnsureInboxRow' -ScriptName 'GfjInbox' -WaitMs 1500 -Expected 'Focus Inbox row before list actions.'
    }

    if (!$SkipReversibleListActions) {
        $rowStart = Get-FocusInfo
        if ($rowStart.Title -match '^Inbox' -and $rowStart.ControlType -eq 'DataItem') {
            $null = Save-AuditTarget
            $wasUnread = ($rowStart.Name -match '^unread,')
            Log "  LIST_ACTIONS_TARGET: WasUnread=$wasUnread Name=`"$($rowStart.Name)`""
            if ($wasUnread) {
                $null = Invoke-JawsStep -StepName '37_Inbox_MarkRead_CtrlQ' -ScriptName 'GfjMarkRead' -WaitMs 2200 `
                    -Expected 'Marks focused unread row as read.'
                $null = Invoke-JawsStep -StepName '38_Inbox_MarkUnread_CtrlU' -ScriptName 'GfjMarkUnread' -WaitMs 2200 `
                    -Expected 'Restores row back to unread.'
            } else {
                $null = Invoke-JawsStep -StepName '37_Inbox_MarkUnread_CtrlU' -ScriptName 'GfjMarkUnread' -WaitMs 2200 `
                    -Expected 'Marks focused read row as unread.'
                $null = Invoke-JawsStep -StepName '38_Inbox_MarkRead_CtrlQ' -ScriptName 'GfjMarkRead' -WaitMs 2200 `
                    -Expected 'Restores row back to read.'
            }

            $null = Invoke-JawsStep -StepName '39_Inbox_MoveTo_CtrlShiftV' -ScriptName 'GfjMoveTo' -WaitMs 1400 `
                -Expected 'Opens Gmail Move-to label menu.'
            $null = Invoke-JawsStep -StepName '39b_MoveTo_EscapeCancel' -ScriptName 'GfjBack' -WaitMs 1200 `
                -Expected 'Closes Move-to menu without moving message.'

            $target = Save-AuditTarget
            $null = Invoke-JawsStep -StepName '40_Inbox_Archive_CtrlShiftA' -ScriptName 'GfjArchive' -WaitMs 1800 `
                -Expected 'Fast Archive announces Message archived + next row, NO Selected leak.'
            if (@(Get-AuditRows) -ccontains $target) { throw "Target still present. Skipping unrelated Undo." }
            $null = Invoke-JawsStep -StepName '40b_Undo_AfterArchive_AltShiftU' -ScriptName 'GfjUndo' -WaitMs 1600 `
                -Expected 'Undoes Archive so message returns to Inbox.'
            Confirm-AuditUndo $target

            $target = Save-AuditTarget
            $null = Invoke-JawsStep -StepName '41_Inbox_Delete_Fast' -ScriptName 'GfjDelete' -WaitMs 1800 `
                -Expected 'Fast UIA Delete moves to Trash (<400ms), announces Message deleted + next row, NO Selected leak.'
            if (@(Get-AuditRows) -ccontains $target) { throw "Target still present. Skipping unrelated Undo." }
            $null = Invoke-JawsStep -StepName '41b_Undo_AfterDelete_AltShiftU' -ScriptName 'GfjUndo' -WaitMs 1600 `
                -Expected 'Undoes Delete so message returns from Trash to Inbox.'
            Confirm-AuditUndo $target

            $target = Save-AuditTarget
            $null = Invoke-JawsStep -StepName '42_Inbox_DeleteOutlook_CtrlD' -ScriptName 'GfjDeleteOutlook' -WaitMs 1800 `
                -Expected 'Ctrl+D moves to Trash cleanly, announces Message deleted + next row.'
            if (@(Get-AuditRows) -ccontains $target) { throw "Target still present. Skipping unrelated Undo." }
            $null = Invoke-JawsStep -StepName '42b_Undo_AfterCtrlD_AltShiftU' -ScriptName 'GfjUndo' -WaitMs 1600 `
                -Expected 'Undoes Ctrl+D so message returns from Trash to Inbox.'
            Confirm-AuditUndo $target
        } else {
            Log "  SKIP_LIST_ACTIONS: Not on an Inbox DataItem (WIN=`"$($rowStart.Title)`" CT=$($rowStart.ControlType))."
        }
    }

    if (!$SkipDraftTest) {
        $rComp = Invoke-JawsStep -StepName '43_Compose_CtrlN' -ScriptName 'GfjCompose' -WaitMs 2000 `
            -Expected 'Opens compose dialog in To/edit field.'
        $chromeTop = $rComp.After.TopWin
        Dump-VisibleControls $chromeTop 'Compose_Buttons' ([System.Windows.Automation.ControlType]::Button) 80

        if ($null -ne $chromeTop) {
            $editCond = New-Object System.Windows.Automation.PropertyCondition(
                [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
                [System.Windows.Automation.ControlType]::Edit
            )
            $subjBox = $null; $bodyBox = $null
            foreach ($ed in $chromeTop.FindAll([System.Windows.Automation.TreeScope]::Descendants, $editCond)) {
                try {
                    if ($ed.Current.IsOffscreen) { continue }
                    if ($ed.Current.Name -match '^Subject') { if ($subjBox) { $multipleSubjects = $true }; $subjBox = $ed }
                    elseif ($ed.Current.Name -match 'Message Body') { $bodyBox = $ed }
                } catch {}
            }
            if ($multipleSubjects) { throw "Multiple compose windows. Stopping." }
            if ($null -ne $subjBox) {
                try {
                    $vp = $subjBox.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
                    if ($vp.Current.Value) { throw "Nonempty subject" }
                    if ($vp) { $vp.SetValue($auditSubject); Log "  SET_SUBJECT: $auditSubject" }
                } catch { throw }
                Start-Sleep -Milliseconds 500
                if ($null -ne $bodyBox) { try { $bodyBox.SetFocus() } catch {}; Start-Sleep -Milliseconds 400 }

                if (!$vp -or $vp.Current.Value -ne $auditSubject -or (Get-FocusInfo).ControlType -notin 'Edit','ComboBox') { throw "Unverified compose editor" }
                $rSend = Invoke-JawsStep -StepName '44_Compose_SendPrompt_CtrlEnter' -ScriptName 'GfjSend' -WaitMs 1600 `
                    -Expected 'Opens Send this Gmail draft? dialog.'
                if ($rSend.After.Title -eq 'Send this Gmail draft?' -and $null -ne $rSend.After.TopWin) {
                    Clear-JawsHistory
                    $canc = Select-JawsDialogItem $rSend.After.TopWin 'Cancel' 'Cancel'
                    Start-Sleep -Milliseconds 1200
                    Log "  44b_SendPrompt_Canceled: OK=$canc | SPEECH=$(Get-JawsHistory)"
                }

                $rEscDraft = Invoke-JawsStep -StepName '45_Compose_EscapePrompt' -ScriptName 'GfjBack' -WaitMs 1600 `
                    -Expected 'Opens Close this Gmail draft? dialog.'
                if ($rEscDraft.After.Title -eq 'Close this Gmail draft?' -and $null -ne $rEscDraft.After.TopWin) {
                    Clear-JawsHistory
                    $saved = Select-JawsDialogItem $rEscDraft.After.TopWin 'Save draft' 'OK'
                    Start-Sleep -Milliseconds 1800
                    $afterSave = Get-FocusInfo
                    Log "  45b_Compose_SaveDraft: OK=$saved | AFTER=WIN=`"$($afterSave.Title)`" | $($afterSave.Summary) | SPEECH=$(Get-JawsHistory)"
                    if ($afterSave.Title -like 'Compose:*' -or $afterSave.ControlType -in 'Edit','ComboBox') {
                        $null = Invoke-JawsStep -StepName '45c_Compose_StillOpen_Diag' -ScriptName 'GfjProfileCheck' -WaitMs 800 `
                            -Expected 'Logs draftDiag when compose draft remained open.'
                    }
                }

                $curTop = (Get-FocusInfo).TopWin
                if ($null -ne $curTop) {
                    $linkCond = New-Object System.Windows.Automation.PropertyCondition(
                        [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
                        [System.Windows.Automation.ControlType]::Hyperlink
                    )
                    $draftsLink = $null
                    foreach ($lk in $curTop.FindAll([System.Windows.Automation.TreeScope]::Descendants, $linkCond)) {
                        try { if ($lk.Current.Name -match '^Drafts\b') { $draftsLink = $lk; break } } catch {}
                    }
                    if ($null -ne $draftsLink) {
                        Clear-JawsHistory
                        [void](Invoke-UiaElement $draftsLink)
                        Start-Sleep -Milliseconds 2200
                        $inDrafts = Get-FocusInfo
                        Log "------------------------------------------------------------"
                        Log "STEP: 46_OpenDrafts_Link | AFTER: WIN=`"$($inDrafts.Title)`" | $($inDrafts.Summary) | SPEECH=$(Get-JawsHistory)"
                        Dump-VisibleControls $inDrafts.TopWin 'Drafts_Buttons' ([System.Windows.Automation.ControlType]::Button) 35

                        $rowCond = New-Object System.Windows.Automation.PropertyCondition(
                            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
                            [System.Windows.Automation.ControlType]::DataItem
                        )
                        $testRow = $null
                        foreach ($rw in $inDrafts.TopWin.FindAll([System.Windows.Automation.TreeScope]::Descendants, $rowCond)) {
                            try { if ($rw.Current.Name -match $auditSubject) { $testRow = $rw; break } } catch {}
                        }
                        if ($null -ne $testRow) {
                            try { $testRow.SetFocus() } catch {}
                            Start-Sleep -Milliseconds 600
                            if ((Get-FocusInfo).Name -match $auditSubject) {
                                $rDelKeep = Invoke-JawsStep -StepName '47_Drafts_Delete_Keep' -ScriptName 'GfjDelete' -WaitMs 1600 `
                                    -Expected 'Opens Discard this Gmail draft? dialog WITHOUT opening draft.'
                                if ($rDelKeep.After.Title.StartsWith('Discard this Gmail draft?') -and $rDelKeep.After.Title.Contains($auditSubject) -and $null -ne $rDelKeep.After.TopWin) {
                                    Clear-JawsHistory
                                    $kept = Select-JawsDialogItem $rDelKeep.After.TopWin 'Keep draft' 'Cancel'
                                    Start-Sleep -Milliseconds 1300
                                    Log "  47b_Drafts_KeepCancel: OK=$kept | AFTER=$( (Get-FocusInfo).Summary ) | SPEECH=$(Get-JawsHistory)"
                                    try { $testRow.SetFocus() } catch {}
                                    Start-Sleep -Milliseconds 500
                                    if ((Get-FocusInfo).Name -match $auditSubject) {
                                        $rDelGo = Invoke-JawsStep -StepName '48_Drafts_Delete_ConfirmOpen' -ScriptName 'GfjDelete' -WaitMs 1600 `
                                            -Expected 'Opens Discard this Gmail draft? dialog.'
                                        if ($rDelGo.After.Title.StartsWith('Discard this Gmail draft?') -and $rDelGo.After.Title.Contains($auditSubject) -and $null -ne $rDelGo.After.TopWin) {
                                            Clear-JawsHistory
                                            $disc = Select-JawsDialogItem $rDelGo.After.TopWin 'Permanently discard' 'OK'
                                            Start-Sleep -Milliseconds 2600
                                            $afterDisc = Get-FocusInfo
                                            Log "  48b_Drafts_ConfirmDiscard: OK=$disc | AFTER=WIN=`"$($afterDisc.Title)`" | $($afterDisc.Summary) | SPEECH=$(Get-JawsHistory)"
                                            if (!$disc -or $afterDisc.Title -notmatch '^Drafts' -or @($afterDisc.TopWin.FindAll([System.Windows.Automation.TreeScope]::Descendants,$rowCond) | Where-Object { $_.Current.Name.Contains($auditSubject) }).Count) { throw "Test draft deletion unverified." }
                                            Log "  VERIFIED: unique test draft removed."
                                            Dump-VisibleControls $afterDisc.TopWin 'Drafts_AfterDiscard_Buttons' ([System.Windows.Automation.ControlType]::Button) 30
                                        } else { throw "Unexpected discard confirmation. Review the selected draft." }
                                    }
                                } else {
                                    Log "  FAIL_DRAFTS_DELETE: Did not open confirm dialog! AFTER=$($rDelKeep.After.Summary)"
                                    Dump-VisibleControls $rDelKeep.After.TopWin 'Drafts_DeleteFailed_Buttons' ([System.Windows.Automation.ControlType]::Button) 35
                                }
                            } else { Log "  SAFETY_SKIP: Could not focus JAWS-TEST-DRAFT row." }
                        } else { Log "  NOTE: JAWS-TEST-DRAFT row not found in Drafts." }
                    } else { Log "  NOTE: Drafts navigation link not found via UIA." }
                }
            } else { Log "  NOTE: Subject edit box not found in Compose dialog." }
        }

        $null = Invoke-JawsStep -StepName '49_ReturnToInbox' -ScriptName 'GfjInbox' -WaitMs 1600 `
            -Expected 'Returns cleanly to Inbox.'
    }

    Log "=== Audit steps finished. Review results. ==="
    try { [void]$jawsApi.SayString("Gmail audit finished. Review the results.", $false) } catch {}
} catch {
    Log "FATAL_ERROR: $($_.Exception.ToString())"
    try { [void]$jawsApi.SayString("Gmail audit stopped. Check the audit log.", $false) } catch {}
    throw
} finally {
    if ($null -ne $savedClip) { try { Set-Clipboard -Value $savedClip } catch {} }
    Write-Output "Saved audit report to: $latestFile"

}
