<#
.SYNOPSIS
    Automated Live Physical-Key Smoke Test & Flight Recorder Release Gate for Google Workspace for JAWS.

.DESCRIPTION
    Drives real OS keyboard input through jaws-only/mcp/JawsBridge.ps1 against an already-open
    Gmail (and optionally Calendar, Contacts, Chat) browser tab under live JAWS, checks exact
    JAWS speech for errors or "Unknown script call", and audits new flight-recorder.log entries
    against strict latency and zero-stall release gates.

    100% NON-DESTRUCTIVE: never deletes messages, sends mail/chat, or modifies real data.

.PARAMETER LogOnly
    Skip sending keys and only audit flight-recorder.log entries from the last -SinceMinutes minutes.

.PARAMETER SinceMinutes
    Window in minutes when using -LogOnly (default: 30).

.PARAMETER SkipGmail
    Skip Gmail live checks.

.PARAMETER IncludeCalendar
    Also test an already-open Google Calendar tab (Ctrl+N -> Escape smart close, Alt+Shift+F1 -> Escape).

.PARAMETER IncludeContacts
    Also test an already-open Google Contacts tab (Down/Up, Alt+Shift+F1 -> Escape).

.PARAMETER IncludeChat
    Also test an already-open Google Chat tab (Down/Up, Alt+Shift+B Browse Spaces -> Escape, Alt+Shift+F1 -> Escape).
#>
param(
    [switch] $LogOnly,
    [int] $SinceMinutes = 30,
    [switch] $SkipGmail,
    [switch] $IncludeCalendar,
    [switch] $IncludeContacts,
    [switch] $IncludeChat,
    [switch] $IncludeDrive,
    [string] $ExpectedVersion = '',
    [string[]] $ExpectedBodyLines = @(),
    [int] $MaxEscapeReturnMs = 600,
    [int] $MaxOutsideDeleteMs = 250
)

$ErrorActionPreference = 'Stop'
$scriptDir = $PSScriptRoot
$bridgePath = Join-Path $scriptDir 'mcp\JawsBridge.ps1'
$frLogPath = Join-Path $env:LOCALAPPDATA 'GmailForJAWS\flight-recorder.log'
if ([string]::IsNullOrWhiteSpace($ExpectedVersion)) {
    $issPath = Join-Path $scriptDir 'installer\GoogleWorkspaceForJAWS.iss'
    if (Test-Path -LiteralPath $issPath -PathType Leaf) {
        $vm = [regex]::Match((Get-Content -LiteralPath $issPath -Raw), '#define\s+MyAppVersion\s+"([^"]+)"')
        if ($vm.Success) { $ExpectedVersion = $vm.Groups[1].Value }
    }
}
$escVer = [regex]::Escape($ExpectedVersion)

$failures = [System.Collections.Generic.List[string]]::new()
$passes = [System.Collections.Generic.List[string]]::new()

function Add-Pass([string] $Msg) {
    $passes.Add($Msg)
    Write-Host "[PASS] $Msg" -ForegroundColor Green
}

function Add-Fail([string] $Msg) {
    $failures.Add($Msg)
    Write-Host "[FAIL] $Msg" -ForegroundColor Red
}

function Audit-FlightRecorderLines([string[]] $Lines) {
    Write-Host "`n=== Flight Recorder Release Gate Audit ($($Lines.Count) entries) ==="
    $stalls = @()
    $slowReturns = @()
    $slowDeletes = @()
    $xmlFallbackReturns = @()

    foreach ($line in $Lines) {
        if ($line -match '\[STALL\]') {
            $stalls += $line
        }
        if ($line -match 'action=EscapeReturnList\s+\|\s+EXPECTED=[^|]+\|\s+ACTUAL=([^\s|]+)\s+\|\s+elapsed=(\d+)ms') {
            $actual = $matches[1]
            $ms = [int]$matches[2]
            if ($ms -gt $MaxEscapeReturnMs) {
                $slowReturns += "${ms}ms ($actual): $line"
            }
            if ($actual -eq 'row-restored') {
                $xmlFallbackReturns += "${ms}ms: $line"
            }
        }
        if ($line -match 'action=DeleteOrArchive\s+\|\s+EXPECTED=[^|]+\|\s+ACTUAL=([^\s|]+)\s+\|\s+elapsed=(\d+)ms') {
            $actual = $matches[1]
            $ms = [int]$matches[2]
            if ($ms -gt $MaxOutsideDeleteMs) {
                $slowDeletes += "${ms}ms ($actual): $line"
            }
        }
    }

    if ($stalls.Count -eq 0) {
        Add-Pass "Zero [STALL] entries in Flight Recorder"
    } else {
        Add-Fail "$($stalls.Count) [STALL] entries detected in Flight Recorder"
        $stalls | Select-Object -First 5 | ForEach-Object { Write-Host "  STALL: $_" -ForegroundColor Yellow }
    }

    if ($slowReturns.Count -eq 0) {
        Add-Pass "All EscapeReturnList transitions <= ${MaxEscapeReturnMs}ms"
    } else {
        Add-Fail "$($slowReturns.Count) slow EscapeReturnList transition(s) (> ${MaxEscapeReturnMs}ms)"
        $slowReturns | Select-Object -First 5 | ForEach-Object { Write-Host "  SLOW RETURN: $_" -ForegroundColor Yellow }
    }

    if ($xmlFallbackReturns.Count -eq 0) {
        Add-Pass "Zero full-XML fallback EscapeReturnList transitions (all fast/instant)"
    } else {
        Add-Fail "$($xmlFallbackReturns.Count) EscapeReturnList transition(s) fell back to full-XML row-restored"
        $xmlFallbackReturns | Select-Object -First 5 | ForEach-Object { Write-Host "  XML FALLBACK: $_" -ForegroundColor Yellow }
    }

    if ($slowDeletes.Count -eq 0) {
        Add-Pass "All DeleteOrArchive actions <= ${MaxOutsideDeleteMs}ms"
    } else {
        Add-Fail "$($slowDeletes.Count) slow DeleteOrArchive action(s) (> ${MaxOutsideDeleteMs}ms)"
        $slowDeletes | Select-Object -First 5 | ForEach-Object { Write-Host "  SLOW DELETE: $_" -ForegroundColor Yellow }
    }
}

if ($LogOnly) {
    if (!(Test-Path -LiteralPath $frLogPath -PathType Leaf)) {
        Write-Host "No flight-recorder.log found at $frLogPath" -ForegroundColor Yellow
        exit 0
    }
    $cutoff = (Get-Date).AddMinutes(-$SinceMinutes)
    $recent = @(Get-Content -LiteralPath $frLogPath | Where-Object {
        if ($_ -match '^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\]') {
            try { ([datetime]::ParseExact($matches[1], 'yyyy-MM-dd HH:mm:ss', $null)) -ge $cutoff } catch { $false }
        } else { $false }
    })
    Audit-FlightRecorderLines $recent
    Write-Host "`nSummary: $($passes.Count) passed, $($failures.Count) failed."
    if ($failures.Count -gt 0) { exit 1 }
    exit 0
}

if (!(Test-Path -LiteralPath $bridgePath -PathType Leaf)) {
    throw "JawsBridge.ps1 not found at $bridgePath"
}

$frStartLength = if (Test-Path -LiteralPath $frLogPath -PathType Leaf) { (Get-Item -LiteralPath $frLogPath).Length } else { 0 }

# Start persistent JawsBridge.ps1 child process
$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = 'powershell.exe'
$psi.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$bridgePath`""
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.CreateNoWindow = $true

$bridge = [System.Diagnostics.Process]::Start($psi)
$reqId = 0

function Invoke-Bridge([string] $Cmd, [hashtable] $ArgsMap = @{}) {
    $script:reqId++
    $payload = ([ordered]@{ id = $script:reqId; cmd = $Cmd; args = $ArgsMap }) | ConvertTo-Json -Depth 6 -Compress
    $bridge.StandardInput.WriteLine($payload)
    $bridge.StandardInput.Flush()
    $respLine = $bridge.StandardOutput.ReadLine()
    if ($null -eq $respLine) {
        $err = $bridge.StandardError.ReadToEnd()
        throw "JawsBridge exited unexpectedly during '$Cmd': $err"
    }
    $resp = $respLine | ConvertFrom-Json
    if (!$resp.ok) {
        throw "JawsBridge '$Cmd' failed: $($resp.error)"
    }
    return $resp.result
}

function Test-PositiveOutcomeCheck([string] $Label, [string] $Keys, $SendRes, [string] $Speech, $FocusBefore, $FocusAfter, [string] $ExpectSpeech, [string] $ExpectFocusType, [string] $ExpectFocusName, [string] $ExpectWinTitle, [switch] $RequireFocusChange) {
    $errors = [System.Collections.Generic.List[string]]::new()
    if ($SendRes -and $SendRes.PSObject.Properties['ok'] -and !$SendRes.ok) {
        $errors.Add("bridge send_keys returned ok=false")
    }
    if ($Speech -match 'Unknown script call') {
        $errors.Add("JAWS announced 'Unknown script call'")
    }
    if (!$ExpectSpeech -and !$ExpectFocusType -and !$ExpectFocusName -and !$ExpectWinTitle -and !$RequireFocusChange) {
        $errors.Add("no positive outcome assertion specified for test step")
    }
    if ($ExpectSpeech -and ($Speech -notmatch $ExpectSpeech)) {
        $errors.Add("speech did not match /$ExpectSpeech/ (got '$Speech')")
    }
    if ($ExpectFocusType -and (!$FocusAfter -or ($FocusAfter.controlType -notmatch $ExpectFocusType))) {
        $got = if ($FocusAfter) { $FocusAfter.controlType } else { '<null>' }
        $errors.Add("focus controlType did not match /$ExpectFocusType/ (got '$got')")
    }
    if ($ExpectFocusName -and (!$FocusAfter -or ($FocusAfter.name -notmatch $ExpectFocusName))) {
        $got = if ($FocusAfter) { $FocusAfter.name } else { '<null>' }
        $errors.Add("focus name did not match /$ExpectFocusName/ (got '$got')")
    }
    if ($ExpectWinTitle -and (!$FocusAfter -or ($FocusAfter.title -notmatch $ExpectWinTitle))) {
        $got = if ($FocusAfter) { $FocusAfter.title } else { '<null>' }
        $errors.Add("window title did not match /$ExpectWinTitle/ (got '$got')")
    }
    if ($RequireFocusChange) {
        $bKey = if ($FocusBefore) { "$($FocusBefore.controlType)|$($FocusBefore.name)" } else { '' }
        $aKey = if ($FocusAfter) { "$($FocusAfter.controlType)|$($FocusAfter.name)" } else { '' }
        if ($bKey -eq $aKey -and [string]::IsNullOrWhiteSpace($Speech)) {
            $errors.Add("neither focus nor speech changed after keypress")
        }
    }
    return $errors
}

function Test-GmailBodyReadingSequence([string] $Line0, [string] $Line1, [string] $Line2, [string] $LineBack, [string[]] $ExpectedLines = @()) {
    $errs = [System.Collections.Generic.List[string]]::new()
    $noise = '^(|Copy speech history to clipboard)$'
    if ($Line1 -match $noise) { $errs.Add("Down #1 produced empty/clipboard-noise speech ('$Line1')") }
    if ($Line2 -match $noise) { $errs.Add("Down #2 produced empty/clipboard-noise speech ('$Line2')") }
    if ($LineBack -match $noise) { $errs.Add("Up produced empty/clipboard-noise speech ('$LineBack')") }
    if ($Line1 -eq $Line2) { $errs.Add("Down #1 and Down #2 produced identical speech ('$Line1') - cursor did not advance") }
    if ($Line1 -ne $LineBack) { $errs.Add("Up did not return to Down #1 body line (Down#1='$Line1' vs Up='$LineBack')") }
    if ($ExpectedLines.Count -ge 3) {
        if ($Line0 -notmatch [regex]::Escape($ExpectedLines[0])) { $errs.Add("Enter did not speak expected line 1 '$($ExpectedLines[0])' (got '$Line0')") }
        if ($Line1 -notmatch [regex]::Escape($ExpectedLines[1])) { $errs.Add("Down #1 did not speak expected line 2 '$($ExpectedLines[1])' (got '$Line1')") }
        if ($Line2 -notmatch [regex]::Escape($ExpectedLines[2])) { $errs.Add("Down #2 did not speak expected line 3 '$($ExpectedLines[2])' (got '$Line2')") }
        if ($LineBack -notmatch [regex]::Escape($ExpectedLines[1])) { $errs.Add("Up did not return to expected line 2 '$($ExpectedLines[1])' (got '$LineBack')") }
    }
    return $errs
}

function Send-PhysicalKey([string] $Label, [string] $Keys, [int] $WaitMs = 600, [string] $ExpectPattern = '', [string] $ExpectFocusType = '', [string] $ExpectFocusName = '', [string] $ExpectWinTitle = '', [switch] $RequireFocusChange, [switch] $ForbidUnknownScript) {
    $focusBefore = $null
    if ($RequireFocusChange) { $focusBefore = Invoke-Bridge 'get_focus' }
    [void](Invoke-Bridge 'read_speech_history' @{ clearAfter = $true })
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $res = Invoke-Bridge 'send_keys' @{ keys = $Keys; waitMs = $WaitMs }
    $sw.Stop()
    $speechObj = Invoke-Bridge 'read_speech_history' @{ clearAfter = $false }
    $speech = if ($speechObj.speech) { ($speechObj.speech -join ' | ') } else { '' }
    $focusAfter = $null
    if ($ExpectFocusType -or $ExpectFocusName -or $ExpectWinTitle -or $RequireFocusChange) {
        $focusAfter = Invoke-Bridge 'get_focus'
    }
    $effExpectSpeech = $ExpectPattern
    if (!$effExpectSpeech -and !$ExpectFocusType -and !$ExpectFocusName -and !$ExpectWinTitle -and !$RequireFocusChange) {
        # Default minimum positive assertion: non-empty speech (excluding clipboard noise)
        $effExpectSpeech = '^(?!Copy speech history to clipboard$).+'
    }
    $errs = Test-PositiveOutcomeCheck $Label $Keys $res $speech $focusBefore $focusAfter $effExpectSpeech $ExpectFocusType $ExpectFocusName $ExpectWinTitle -RequireFocusChange:$RequireFocusChange
    if ($errs.Count -gt 0) {
        Add-Fail "$Label ($Keys): $($errs -join '; ')"
        return $speech
    }
    $fSummary = if ($focusAfter) { " [focus=$($focusAfter.controlType):$($focusAfter.name.Substring(0, [Math]::Min(30, $focusAfter.name.Length)))]" } else { '' }
    Add-Pass "$Label ($Keys, $($sw.ElapsedMilliseconds)ms)${fSummary}: $($speech.Substring(0, [Math]::Min(90, $speech.Length)))"
    return $speech
}

try {
    Add-Type -AssemblyName UIAutomationClient -ErrorAction SilentlyContinue
    Add-Type -AssemblyName UIAutomationTypes -ErrorAction SilentlyContinue

    function Select-ChromeTabByPattern([string] $Pattern) {
        try {
            $root = [System.Windows.Automation.AutomationElement]::RootElement
            $winCond = [System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ClassNameProperty, 'Chrome_WidgetWin_1')
            $wins = $root.FindAll([System.Windows.Automation.TreeScope]::Children, $winCond)
            $tabCond = [System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::TabItem)
            foreach ($w in $wins) {
                $tabs = $w.FindAll([System.Windows.Automation.TreeScope]::Descendants, $tabCond)
                foreach ($t in $tabs) {
                    if ($t.Current.Name -match $Pattern) {
                        $sel = $null
                        if ($t.TryGetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern, [ref]$sel)) {
                            $sel.Select()
                            Start-Sleep -Milliseconds 500
                            return $true
                        }
                    }
                }
            }
        } catch {}
        return $false
    }

    Write-Host "=== Preflight & Negative-Control Assertion Engine Check ==="
    $neg1 = Test-PositiveOutcomeCheck 'NegCtrl-SendKeysFail' 'Down' ([pscustomobject]@{ ok = $false }) 'Row 1' $null $null 'Row' '' '' ''
    $neg2 = Test-PositiveOutcomeCheck 'NegCtrl-SpeechMismatch' 'Alt+0' ([pscustomobject]@{ ok = $true }) 'Copy speech history to clipboard' $null $null 'Location:' '' '' ''
    $neg3 = Test-PositiveOutcomeCheck 'NegCtrl-FocusMismatch' 'Alt+Shift+G' ([pscustomobject]@{ ok = $true }) 'File list' $null ([pscustomobject]@{ controlType='Document'; name='Home'; title='Home' }) '' 'DataItem' '' ''
    $neg4 = Test-GmailBodyReadingSequence 'Line0' 'SameLine' 'SameLine' 'SameLine'
    $neg5 = Test-GmailBodyReadingSequence 'Line0' 'Line1' 'Line2' 'UnrelatedAnnouncement'
    $neg6 = Test-GmailBodyReadingSequence 'Line0' 'WrongText' 'Line2' 'WrongText' @('Line0','ExpectedLine1','Line2')
    if ($neg1.Count -eq 0 -or $neg2.Count -eq 0 -or $neg3.Count -eq 0 -or $neg4.Count -eq 0 -or $neg5.Count -eq 0 -or $neg6.Count -eq 0) {
        throw "Assertion engine negative control failed to catch deliberate failures!"
    }
    Add-Pass "Negative-control assertion check caught all 6 deliberate failures (send_keys=false, speech mismatch, focus mismatch, static body line, unrelated Up speech, wrong expected body text)"
    $pre = Invoke-Bridge 'preflight'
    if (!$pre.ready) { throw "JAWS is not ready. Start JAWS before running live smoke tests." }
    Add-Pass "JAWS running (version=$($pre.activeJawsVersion), expected=$ExpectedVersion, script=$($pre.installedScript))"

    if (!$SkipGmail) {
        Write-Host "`n=== Gmail Non-Destructive Live Smoke Tests ==="
        [void](Select-ChromeTabByPattern ' - Gmail|Mail -')
        $act = Invoke-Bridge 'activate_gmail' @{ waitMs = 800 }
        if (!$act.ok) { throw "Could not activate an existing Gmail browser window." }

        # 1. Profile check (Ctrl+Shift+F12) against dynamic expected version
        [void](Send-PhysicalKey "Gmail Profile Check" "Ctrl+Shift+F12" 700 "Gmail standalone $escVer")

        # 2. List navigation Down / Up
        [void](Send-PhysicalKey "Gmail Inbox DownArrow" "Down" 500 -RequireFocusChange)
        [void](Send-PhysicalKey "Gmail Inbox UpArrow" "Up" 500 -RequireFocusChange)

        # 3. Open top message, read headers Alt+1..Alt+5, multi-line body Down/Down/Up, Escape return
        $line0 = Send-PhysicalKey "Gmail Open Message (Enter)" "Enter" 1200 -RequireFocusChange
        [void](Send-PhysicalKey "Gmail Header From (Alt+1)" "Alt+1" 400 "From:")
        [void](Send-PhysicalKey "Gmail Header Date (Alt+2)" "Alt+2" 400 "Date:")
        [void](Send-PhysicalKey "Gmail Header Subject (Alt+5)" "Alt+5" 400 "Subject:")
        $line1 = Send-PhysicalKey "Gmail Reader DownArrow #1" "Down" 450 -RequireFocusChange
        $line2 = Send-PhysicalKey "Gmail Reader DownArrow #2" "Down" 450 -RequireFocusChange
        $lineBack = Send-PhysicalKey "Gmail Reader UpArrow" "Up" 450 -RequireFocusChange
        $bodyErrs = Test-GmailBodyReadingSequence $line0 $line1 $line2 $lineBack $ExpectedBodyLines
        if ($bodyErrs.Count -gt 0) {
            Add-Fail "Gmail Reader Body Reading: $($bodyErrs -join '; ')"
        } else {
            Add-Pass "Gmail Reader Body Reading: verified exact Down -> Down -> Up body-line return ($($line1.Substring(0, [Math]::Min(55, $line1.Length))))"
        }
        [void](Send-PhysicalKey "Gmail Escape Return to List" "Escape" 900 -RequireFocusChange)

        # 4. Left Arrow Labels sidebar -> Right Arrow back
        [void](Send-PhysicalKey "Gmail Labels Sidebar (LeftArrow)" "Left" 500 "Labels|Inbox|NavigationRegion")
        [void](Send-PhysicalKey "Gmail Return from Labels (RightArrow)" "Right" 500 "MainRegion|rows|Inbox")

        # 5. Compose blank message -> instant Escape discard (no prompt!)
        [void](Send-PhysicalKey "Gmail Compose (Ctrl+N)" "Ctrl+N" 900 "Compose|New Message|To")
        [void](Send-PhysicalKey "Gmail Blank Compose Instant Escape" "Escape" 800 "Draft discarded|Inbox")

        # 6. Help Center Alt+Shift+F1 -> Escape
        [void](Send-PhysicalKey "Gmail Help Center (Alt+Shift+F1)" "Alt+Shift+F1" 800 "Help Center")
        [void](Send-PhysicalKey "Gmail Close Help Center (Escape)" "Escape" 500 -RequireFocusChange)
    }

    if ($IncludeCalendar) {
        Write-Host "`n=== Google Calendar Non-Destructive Live Smoke Tests ==="
        [void](Select-ChromeTabByPattern 'Google Calendar')
        $calAct = Invoke-Bridge 'activate_window' @{ titlePattern = 'Google Calendar'; waitMs = 800 }
        if ($calAct.ok) {
            [void](Send-PhysicalKey "Calendar Profile Check" "Ctrl+Shift+F12" 700 "Calendar")
            [void](Send-PhysicalKey "Calendar New Event (Ctrl+N)" "Ctrl+N" 900)
            [void](Send-PhysicalKey "Calendar Untouched Smart Escape" "Escape" 700)
            [void](Send-PhysicalKey "Calendar Help Center (Alt+Shift+F1)" "Alt+Shift+F1" 800 "Help Center")
            [void](Send-PhysicalKey "Calendar Close Help Center (Escape)" "Escape" 500)
        } else {
            Add-Fail "Google Calendar window not open"
        }
    }

    if ($IncludeContacts) {
        Write-Host "`n=== Google Contacts Non-Destructive Live Smoke Tests ==="
        [void](Select-ChromeTabByPattern 'Google Contacts')
        $conAct = Invoke-Bridge 'activate_window' @{ titlePattern = 'Google Contacts'; waitMs = 800 }
        if ($conAct.ok) {
            [void](Send-PhysicalKey "Contacts Profile Check" "Ctrl+Shift+F12" 700 "Contacts")
            [void](Send-PhysicalKey "Contacts DownArrow" "Down" 500)
            [void](Send-PhysicalKey "Contacts UpArrow" "Up" 500)
            [void](Send-PhysicalKey "Contacts Help Center (Alt+Shift+F1)" "Alt+Shift+F1" 800 "Help Center")
            [void](Send-PhysicalKey "Contacts Close Help Center (Escape)" "Escape" 500)
        } else {
            Add-Fail "Google Contacts window not open"
        }
    }

    if ($IncludeChat) {
        Write-Host "`n=== Google Chat Non-Destructive Live Smoke Tests ==="
        [void](Select-ChromeTabByPattern 'Google Chat|Chat -')
        $chatAct = Invoke-Bridge 'activate_window' @{ titlePattern = 'Google Chat|Chat -'; waitMs = 800 }
        if ($chatAct.ok) {
            [void](Send-PhysicalKey "Chat Profile Check" "Ctrl+Shift+F12" 700 "Chat")
            [void](Send-PhysicalKey "Chat DownArrow" "Down" 500)
            [void](Send-PhysicalKey "Chat UpArrow" "Up" 500)
            [void](Send-PhysicalKey "Chat Help Center (Alt+Shift+F1)" "Alt+Shift+F1" 800 "Help Center")
            [void](Send-PhysicalKey "Chat Close Help Center (Escape)" "Escape" 500)
        } else {
            Add-Fail "Google Chat window not open"
        }
    }

    if ($IncludeDrive) {
        Write-Host "`n=== Google Drive Non-Destructive Live Smoke Tests ==="
        [void](Select-ChromeTabByPattern 'Google Drive')
        $drvAct = Invoke-Bridge 'activate_window' @{ titlePattern = 'Google Drive'; waitMs = 800 }
        if ($drvAct.ok) {
            [void](Send-PhysicalKey "Drive Profile Check" "Ctrl+Shift+F12" 800 "Google Drive standalone $escVer")
            [void](Send-PhysicalKey "Drive Announce Path (Alt+0)" "Alt+0" 700 "Location:")
            [void](Send-PhysicalKey "Drive Focus File List (Alt+Shift+G)" "Alt+Shift+G" 900 -ExpectFocusType "DataItem")
            [void](Send-PhysicalKey "Drive DownArrow" "Down" 500 -ExpectFocusType "DataItem" -RequireFocusChange)
            [void](Send-PhysicalKey "Drive UpArrow" "Up" 500 -ExpectFocusType "DataItem" -RequireFocusChange)
            [void](Send-PhysicalKey "Drive End of List" "End" 700 -ExpectFocusType "DataItem" -RequireFocusChange)
            [void](Send-PhysicalKey "Drive Home Top of List" "Home" 700 -ExpectFocusType "DataItem" -RequireFocusChange)
            [void](Send-PhysicalKey "Drive Search (Ctrl+E)" "Ctrl+E" 800 "Search Drive|Ask Drive" -ExpectFocusType "Edit|ComboBox")
            [void](Send-PhysicalKey "Drive Escape from Search" "Escape" 900 -ExpectFocusType "DataItem")
            [void](Send-PhysicalKey "Drive Details Toggle On (Alt+Enter)" "Alt+Enter" 900 "details|Details Pane")
            [void](Send-PhysicalKey "Drive Details Toggle Off (Alt+Enter)" "Alt+Enter" 800 "View details|Item List|MainRegion")
            [void](Send-PhysicalKey "Drive New Folder Cancel (Ctrl+Shift+N)" "Ctrl+Shift+N" 1200 "New folder|Untitled folder")
            [void](Send-PhysicalKey "Drive Escape from New Folder" "Escape" 900 -ExpectFocusType "DataItem")
            [void](Send-PhysicalKey "Drive Help Center (Alt+Shift+F1)" "Alt+Shift+F1" 900 "Help Center")
            [void](Send-PhysicalKey "Drive Close Help Center (Escape)" "Escape" 600 -RequireFocusChange)
        } else {
            Add-Fail "Google Drive window not open"
        }
    }
} finally {
    try { $bridge.StandardInput.Close() } catch {}
    if (!$bridge.WaitForExit(3000)) {
        try { $bridge.Kill() } catch {}
    }
}

# Read only the new Flight Recorder entries written during this test run
$newLines = @()
if (Test-Path -LiteralPath $frLogPath -PathType Leaf) {
    $fs = [System.IO.File]::Open($frLogPath, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
    try {
        if ($fs.Length -gt $frStartLength) {
            [void]$fs.Seek($frStartLength, [System.IO.SeekOrigin]::Begin)
            $sr = [System.IO.StreamReader]::new($fs)
            $text = $sr.ReadToEnd()
            $sr.Close()
            $newLines = @($text -split "`r?`n" | Where-Object { ![string]::IsNullOrWhiteSpace($_) })
        }
    } finally {
        $fs.Close()
    }
}

Audit-FlightRecorderLines $newLines

Write-Host "`n================================================================"
Write-Host "LIVE SMOKE TEST SUMMARY: $($passes.Count) passed, $($failures.Count) failed."
if ($failures.Count -gt 0) {
    Write-Host "RELEASE GATE: FAILED" -ForegroundColor Red
    exit 1
}
Write-Host "RELEASE GATE: PASSED" -ForegroundColor Green
exit 0
