param(
    [int] $DurationSeconds = 240,
    [int] $PollMs = 120,
    [switch] $NoSpeechHistory
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

$logDir = Join-Path $PSScriptRoot 'logs'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$logFile = Join-Path $logDir "session-$timestamp.txt"
$latestFile = Join-Path $logDir 'session-latest.txt'

function Write-Log([string] $Line) {
    $entry = "[$(Get-Date -Format 'HH:mm:ss.fff')] $Line"
    Add-Content -LiteralPath $logFile -Value $entry -Encoding UTF8
}

function Get-TopWindowElement($Elem) {
    if ($null -eq $Elem) { return $null }
    try {
        $walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
        $cur = $Elem
        $last = $Elem
        for ($i = 0; $i -lt 35; $i++) {
            $parent = $walker.GetParent($cur)
            if ($null -eq $parent -or $parent.Equals([System.Windows.Automation.AutomationElement]::RootElement)) {
                return $cur
            }
            $last = $cur
            $cur = $parent
        }
        return $last
    } catch {
        return $null
    }
}

function Get-ElementSummary($Elem) {
    if ($null -eq $Elem) { return '<none>' }
    try {
        $c = $Elem.Current
        $ct = $c.ControlType.ProgrammaticName -replace '^ControlType\.', ''
        $name = ($c.Name -replace '[\r\n]+', ' ')
        if ($name.Length -gt 160) { $name = $name.Substring(0, 160) + '...' }
        $aid = $c.AutomationId
        $cls = $c.ClassName
        $aria = $c.LocalizedControlType
        $toggle = ''
        try {
            $tp = $Elem.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern)
            if ($tp) { $toggle = " Toggle=$($tp.Current.ToggleState)" }
        } catch {}
        $anc = New-Object System.Collections.Generic.List[string]
        try {
            $w = [System.Windows.Automation.TreeWalker]::ControlViewWalker
            $cur = $w.GetParent($Elem)
            for ($i = 0; $i -lt 5 -and $null -ne $cur; $i++) {
                if ($cur.Equals([System.Windows.Automation.AutomationElement]::RootElement)) { break }
                $act = $cur.Current.ControlType.ProgrammaticName -replace '^ControlType\.', ''
                $an = ($cur.Current.Name -replace '[\r\n]+', ' ')
                if ($an.Length -gt 35) { $an = $an.Substring(0, 35) + '...' }
                $anc.Add("$act(`"$an`")")
                $cur = $w.GetParent($cur)
            }
        } catch {}
        $ancStr = if ($anc.Count -gt 0) { " | ANC=" + ($anc -join ' <- ') } else { '' }
        return "$ct($aria) Name=`"$name`" AutoId=`"$aid`" Class=`"$cls`"$toggle$ancStr"
    } catch {
        return "<unavailable: $($_.Exception.Message)>"
    }
}

function Log-VisibleButtons($TopWin, [string] $Reason) {
    if ($null -eq $TopWin) { return }
    try {
        $cond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::Button
        )
        $btns = $TopWin.FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
        $names = New-Object System.Collections.Generic.List[string]
        foreach ($b in $btns) {
            try {
                if ($b.Current.IsOffscreen) { continue }
                $n = ($b.Current.Name -replace '[\r\n]+', ' ').Trim()
                if ($n -and !$names.Contains($n)) {
                    $names.Add($n)
                    if ($names.Count -ge 35) { break }
                }
            } catch {}
        }
        if ($names.Count -gt 0) {
            Write-Log "BUTTONS($Reason): $($names -join ' ; ')"
        }
    } catch {}
}

$settingsDir = Join-Path $env:APPDATA 'Freedom Scientific\JAWS\2027\Settings\enu'
$installedJss = Join-Path $settingsDir 'Gmail.jss'
if (Test-Path -LiteralPath $installedJss) {
    $ver = Select-String -LiteralPath $installedJss -Pattern 'Gmail standalone [0-9.]+' | Select-Object -First 1
    Write-Log "INSTALLED_SCRIPT: $($ver.Line.Trim())"
} else {
    Write-Log "INSTALLED_SCRIPT: <MISSING Gmail.jss>"
}
foreach ($jcf in 'Gmail.JCF', 'Chrome.JCF') {
    $p = Join-Path $settingsDir $jcf
    if (Test-Path -LiteralPath $p) {
        $disabled = Select-String -LiteralPath $p -Pattern 'AppSettingsEnabled\s*=\s*0' -Quiet
        Write-Log "CONFIG $jcf : Exists=True AppSettingsDisabled=$disabled"
    } else {
        Write-Log "CONFIG $jcf : Exists=False"
    }
}

$jawsApi = $null
if (!$NoSpeechHistory) {
    try {
        $jawsApi = New-Object -ComObject FreedomSci.JawsApi
        [void]$jawsApi.RunFunction('ClearSpeechHistory')
    } catch {
        $jawsApi = $null
    }
}

Write-Log "=== Gmail external session watch started (Duration=${DurationSeconds}s, Poll=${PollMs}ms, JawsApi=$($null -ne $jawsApi)) ==="
Write-Output "Watching Chrome/Gmail UIA focus externally (read-only, outside JAWS)."
Write-Output "Log file: $logFile"
Write-Output "Switch to Gmail and test. Press Ctrl+C here when finished (or wait $DurationSeconds seconds)."

$lastSig = ''
$lastTitle = ''
$sw = [System.Diagnostics.Stopwatch]::StartNew()
$lastMs = 0
$deadline = (Get-Date).AddSeconds($DurationSeconds)
try {
    while ((Get-Date) -lt $deadline) {
        try {
            $focused = [System.Windows.Automation.AutomationElement]::FocusedElement
            $top = Get-TopWindowElement $focused
            $title = ''
            if ($null -ne $top) {
                try { $title = $top.Current.Name } catch {}
            }
            $summary = Get-ElementSummary $focused
            $sig = "$title || $summary"
            if ($sig -cne $lastSig) {
                $nowMs = $sw.ElapsedMilliseconds
                $delta = $nowMs - $lastMs
                $lastMs = $nowMs
                $lastSig = $sig
                Write-Log "+${delta}ms | WIN=`"$title`" | FOCUS=$summary"
                if ($title -cne $lastTitle -and $title -like '*Gmail*') {
                    $lastTitle = $title
                    Log-VisibleButtons $top $title
                }
            }
        } catch {
            # Ignore transient UIA element-not-available errors during page transitions.
        }
        Start-Sleep -Milliseconds $PollMs
    }
} finally {
    Write-Log '=== Watch stopped ==='
    if ($jawsApi) {
        try {
            $savedClip = $null
            try { $savedClip = Get-Clipboard -Raw -ErrorAction SilentlyContinue } catch {}
            [void]$jawsApi.RunScript('CopySpeechHistoryToClipboard')
            Start-Sleep -Milliseconds 350
            $history = Get-Clipboard -Raw -ErrorAction SilentlyContinue
            if ($history) {
                Add-Content -LiteralPath $logFile -Value "`r`n=== JAWS SPEECH HISTORY ===`r`n$history" -Encoding UTF8
            }
            if ($null -ne $savedClip) {
                try { Set-Clipboard -Value $savedClip } catch {}
            }
        } catch {
            Write-Log "Could not capture JAWS Speech History: $($_.Exception.Message)"
        }
    }
    Copy-Item -LiteralPath $logFile -Destination $latestFile -Force
    Write-Output "Saved session log to: $latestFile"
    if ($jawsApi) {
        try { [void]$jawsApi.SayString("Session log saved.", $false) } catch {}
    }
}
