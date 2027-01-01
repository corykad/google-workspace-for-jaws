<#
.SYNOPSIS
    All-in-one self-service QA, packaging, and release pipeline for Google Workspace for JAWS.

.DESCRIPTION
    Runs offline regression tests (JAWS 2026 & 2027 compile, static guardrails, clean-profile checks),
    live physical-key smoke tests + Flight Recorder latency/stall gates, HA Green bug-report triage,
    Setup.exe + Portable.zip packaging with SHA-256 verification, and optional GitHub Dev Snapshot
    or Stable release publishing.

    Every run writes a full timestamped log to:
      %LOCALAPPDATA%\GmailForJAWS\PipelineLogs\pipeline-YYYYMMDD-HHmmss.log
    and updates:
      %LOCALAPPDATA%\GmailForJAWS\PipelineLogs\latest.log
    so you can run it unattended and have an AI assistant inspect latest.log afterward.

.EXAMPLES
    # 1. Safe full verification (offline tests + live Gmail smoke + Flight Recorder gate + HA Green triage):
    .\jaws-only\Run-ReleasePipeline.ps1

    # 2. Safe verification across all 4 open apps (Gmail, Calendar, Contacts, Chat):
    .\jaws-only\Run-ReleasePipeline.ps1 -IncludeCalendar -IncludeContacts -IncludeChat

    # 3. Verify + build Setup.exe & Portable.zip + install locally into JAWS 2027 (no Git/GitHub changes):
    .\jaws-only\Run-ReleasePipeline.ps1 -Mode Package -InstallLocal

    # 4. Bump version, verify, package, push to dev, and publish a Dev Snapshot pre-release:
    .\jaws-only\Run-ReleasePipeline.ps1 -Mode PublishDev -Version 1.4.12 -Notes "Fix description" -InstallLocal

    # 5. Bump version, verify, package, sync to main worktree, and publish a Stable GitHub release:
    .\jaws-only\Run-ReleasePipeline.ps1 -Mode PublishStable -Version 1.4.12 -Notes "Release notes" -InstallLocal
#>
param(
    [ValidateSet('Verify', 'Package', 'PublishDev', 'PublishStable')]
    [string] $Mode = 'Verify',

    [string] $Version = '',
    [string] $Notes = '',

    [switch] $SkipOfflineTests,
    [switch] $SkipLauncherKeyboard,
    [switch] $SkipLiveTests,
    [switch] $LogOnlyLiveGate,
    [int] $LogGateMinutes = 30,
    [switch] $SkipBugTriage,

    [switch] $IncludeCalendar,
    [switch] $IncludeContacts,
    [switch] $IncludeChat,
    [switch] $IncludeDrive,

    [switch] $InstallLocal,
    [string] $LocalJawsVersion = '2027',
    [string] $MainWorktree = "$env:LOCALAPPDATA\GmailForJAWS\PublicMainWorktree2"
)

$ErrorActionPreference = 'Stop'
$jawsOnlyDir = $PSScriptRoot
$repoRoot = Split-Path -Parent $jawsOnlyDir
$distDir = Join-Path $jawsOnlyDir 'dist'
$logRoot = Join-Path $env:LOCALAPPDATA 'GmailForJAWS\PipelineLogs'
New-Item -ItemType Directory -Path $logRoot -Force | Out-Null

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$logFile = Join-Path $logRoot "pipeline-$stamp.log"
$latestLog = Join-Path $logRoot 'latest.log'
$summaryFile = Join-Path $logRoot 'latest-summary.json'

$stepResults = [System.Collections.Generic.List[object]]::new()
$pipelineSw = [System.Diagnostics.Stopwatch]::StartNew()

function Write-Log([string] $Message, [string] $Color = 'White') {
    $ts = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
    $line = "[$ts] $Message"
    Add-Content -LiteralPath $logFile -Value $line -Encoding UTF8
    if ($Color -and $Color -ne 'White') {
        Write-Host $line -ForegroundColor $Color
    } else {
        Write-Host $line
    }
}

function Invoke-PipelineStep([string] $Name, [scriptblock] $Action, [switch] $NonFatal) {
    Write-Log "=== STEP START: $Name ===" 'Cyan'
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $ok = $true
    $errMsg = ''
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    $global:LASTEXITCODE = 0
    try {
        & $Action 2>&1 | ForEach-Object {
            $text = if ($_ -is [System.Management.Automation.ErrorRecord]) { $_.ToString() } else { [string]$_ }
            Add-Content -LiteralPath $logFile -Value $text -Encoding UTF8
            Write-Host $text
        }
        if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) {
            throw "Step '$Name' exited with code $LASTEXITCODE."
        }
    } catch {
        $ok = $false
        $errMsg = $_.Exception.Message
        Write-Log "STEP FAILED: $Name -> $errMsg" 'Red'
    } finally {
        $ErrorActionPreference = $prevEap
        $sw.Stop()
    }
    $stepResults.Add([ordered]@{
        step = $Name
        status = if ($ok) { 'PASS' } elseif ($NonFatal) { 'WARN' } else { 'FAIL' }
        elapsedSec = [Math]::Round($sw.Elapsed.TotalSeconds, 1)
        error = $errMsg
    })
    if ($ok) {
        Write-Log "=== STEP PASS: $Name ($([Math]::Round($sw.Elapsed.TotalSeconds, 1))s) ===" 'Green'
    } elseif (!$NonFatal) {
        throw "Pipeline aborted at step '$Name': $errMsg"
    }
}

function Get-CurrentVersion() {
    $issPath = Join-Path $jawsOnlyDir 'installer\GoogleWorkspaceForJAWS.iss'
    $m = [regex]::Match((Get-Content -LiteralPath $issPath -Raw), '#define\s+MyAppVersion\s+"([^"]+)"')
    if (!$m.Success) { throw "Could not read MyAppVersion from $issPath" }
    return $m.Groups[1].Value
}

function Get-VersionTargetFiles() {
    # Explicit allowlist of product source, installer, doc, and test files that carry the release version.
    # Never recursively scans jaws-only/ so logs, recovery copies, binaries, and historical notes are untouched.
    return @(
        'GmailStandalone.jss',
        'GmailActions.jss',
        'GmailHelp.jss',
        'GmailLearn.jss',
        'GfjRvShared.jss',
        'calendar\GcalCore.jss',
        'calendar\GcalHelp.jss',
        'contacts\GconCore.jss',
        'contacts\GconActions.jss',
        'contacts\GconHelp.jss',
        'contacts\GconLearn.jss',
        'chat\GchatCore.jss',
        'chat\GchatActions.jss',
        'chat\GchatHelp.jss',
        'drive\GdriveCore.jss',
        'drive\GdriveActions.jss',
        'drive\GdriveHelp.jss',
        'Manage-GmailStandalone.ps1',
        'Test-Standalone.ps1',
        'launcher\GoogleWorkspaceLauncher.ps1',
        'installer\Build-Installer.ps1',
        'installer\GoogleWorkspaceForJAWS.iss',
        'docs\commands.json',
        'docs\QUICK_START.txt',
        'docs\USER_GUIDE.html',
        'PORTABLE_INSTALL.txt',
        'SHORTCUTS.txt',
        'CALENDAR_SHORTCUTS.txt',
        'CONTACTS_SHORTCUTS.txt',
        'CHAT_SHORTCUTS.txt',
        'DRIVE_SHORTCUTS.txt'
    )
}

function Bump-AllVersions([string] $OldVer, [string] $NewVer) {
    if ($OldVer -eq $NewVer) {
        Write-Output "Version is already $NewVer; no version bump needed."
        return
    }
    if ($NewVer -notmatch '^\d+\.\d+\.\d+(-[A-Za-z0-9.]+)?$') {
        throw "Invalid target version '$NewVer'. Expected SemVer like 1.5.0 or 1.5.0-dev.1."
    }
    $count = 0
    foreach ($rel in (Get-VersionTargetFiles)) {
        $full = Join-Path $jawsOnlyDir $rel
        if (!(Test-Path -LiteralPath $full -PathType Leaf)) {
            throw "Expected version target file missing: $full"
        }
        $raw = [System.IO.File]::ReadAllText($full)
        $updated = $raw.Replace($OldVer, $NewVer)
        if ($updated -ne $raw) {
            [System.IO.File]::WriteAllText($full, $updated, [System.Text.UTF8Encoding]::new($false))
            $count++
            Write-Output "Bumped ($OldVer -> $NewVer): $rel"
        }
    }
    Write-Output "Total allowlisted files bumped: $count"
}

$overallOk = $true
$fatalError = ''
$activeVersion = Get-CurrentVersion

try {
    Write-Log "Google Workspace for JAWS Release Pipeline" 'Cyan'
    Write-Log "Mode=$Mode | CurrentVersion=$activeVersion | TargetVersion=$(if ($Version) { $Version } else { '(unchanged)' }) | Log=$logFile"

    if (($Mode -eq 'PublishDev' -or $Mode -eq 'PublishStable') -and [string]::IsNullOrWhiteSpace($Version)) {
        throw "Mode '$Mode' requires -Version (e.g. -Version 1.4.12 or -Version 1.4.12)."
    }
    if ($Mode -eq 'PublishDev' -and $Version -notmatch '-') {
        throw "PublishDev requires a prerelease version suffix (e.g. 1.4.12)."
    }
    if ($Mode -eq 'PublishStable' -and $Version -match '-') {
        throw "PublishStable requires a clean stable version without a hyphen (e.g. 1.4.12)."
    }

    # Step 0: Optional Version Bump
    if ($Version -and $Version -ne $activeVersion) {
        Invoke-PipelineStep "Bump version $activeVersion -> $Version" {
            Bump-AllVersions $activeVersion $Version
        }
        $activeVersion = $Version
    }

    # Step 1: Offline Static & Compile Regression Suite (JAWS 2026 + 2027)
    if (!$SkipOfflineTests) {
        Invoke-PipelineStep "Offline Regression Suite (Test-Standalone.ps1)" {
            $argsList = @()
            if ($SkipLauncherKeyboard) { $argsList += '-SkipLauncherKeyboard' }
            & (Join-Path $jawsOnlyDir 'Test-Standalone.ps1') @argsList
        }
    }

    # Step 2: Live Physical-Key Smoke Tests + Flight Recorder Release Gate
    if (!$SkipLiveTests) {
        Invoke-PipelineStep "Live Smoke Tests & Flight Recorder Gate (Run-LiveSmokeTests.ps1)" {
            $liveArgs = @{}
            if ($LogOnlyLiveGate) {
                $liveArgs['LogOnly'] = $true
                $liveArgs['SinceMinutes'] = $LogGateMinutes
            } else {
                if ($IncludeCalendar) { $liveArgs['IncludeCalendar'] = $true }
                if ($IncludeContacts) { $liveArgs['IncludeContacts'] = $true }
                if ($IncludeChat) { $liveArgs['IncludeChat'] = $true }
                if ($IncludeDrive) { $liveArgs['IncludeDrive'] = $true }
            }
            & (Join-Path $jawsOnlyDir 'Run-LiveSmokeTests.ps1') @liveArgs
        }
    }

    # Step 3: HA Green Bug Report Triage (non-fatal if HA Green is unreachable)
    if (!$SkipBugTriage) {
        Invoke-PipelineStep "HA Green Bug Report Triage (Check-BugReports.ps1)" {
            & (Join-Path $jawsOnlyDir 'Check-BugReports.ps1') -Limit 10
        } -NonFatal
    }

    # Step 4: Build Setup.exe & Portable.zip Packages
    if ($Mode -in @('Package', 'PublishDev', 'PublishStable')) {
        Invoke-PipelineStep "Build Setup.exe & Portable.zip ($activeVersion)" {
            & (Join-Path $jawsOnlyDir 'installer\Build-Installer.ps1') -SkipTests
            $setup = Join-Path $distDir "GoogleWorkspaceForJAWS-$activeVersion-Setup.exe"
            $portable = Join-Path $distDir "GoogleWorkspaceForJAWS-$activeVersion-Portable.zip"
            if (!(Test-Path -LiteralPath $setup) -or !(Test-Path -LiteralPath $portable)) {
                throw "Expected $setup and $portable to exist after build."
            }
            Get-FileHash $setup, $portable -Algorithm SHA256 | ForEach-Object {
                Write-Output ("SHA256 {0}: {1}" -f (Split-Path -Leaf $_.Path), $_.Hash)
            }
        }
    }

    # Step 5: Optional Local JAWS Install
    if ($InstallLocal) {
        Invoke-PipelineStep "Install $activeVersion locally into JAWS $LocalJawsVersion" {
            & (Join-Path $jawsOnlyDir 'Manage-GmailStandalone.ps1') -Mode InstallOrUpdate -Component All -JawsVersion $LocalJawsVersion -IncludeResultsViewer -Force
        }
    }

    # Step 6: Publish Dev Snapshot or Stable Release
    if ($Mode -eq 'PublishDev') {
        $relNotes = if ($Notes) { $Notes } else { "Dev Snapshot $activeVersion from the dev branch." }
        Invoke-PipelineStep "Commit, push dev, and publish GitHub Pre-release v$activeVersion" {
            Push-Location -LiteralPath $repoRoot
            try {
                git add jaws-only/
                $staged = git diff --cached --name-only
                if ($staged) {
                    git commit -m "Dev snapshot $activeVersion"
                }
                git push origin dev
            } finally {
                Pop-Location
            }
            $setup = Join-Path $distDir "GoogleWorkspaceForJAWS-$activeVersion-Setup.exe"
            $portable = Join-Path $distDir "GoogleWorkspaceForJAWS-$activeVersion-Portable.zip"
            $notesFile = Join-Path $env:TEMP "gfj-notes-$activeVersion.md"
            [System.IO.File]::WriteAllText($notesFile, $relNotes, [System.Text.UTF8Encoding]::new($false))
            gh release create "v$activeVersion" $setup $portable `
                --repo corykad/google-workspace-for-jaws `
                --target dev `
                --prerelease `
                --title "Google Workspace for JAWS $activeVersion (Dev Snapshot)" `
                --notes-file $notesFile
        }
    } elseif ($Mode -eq 'PublishStable') {
        $relNotes = if ($Notes) { $Notes } else { "Google Workspace for JAWS $activeVersion stable release." }
        Invoke-PipelineStep "Commit dev, sync main worktree, and publish Stable Release v$activeVersion" {
            if (!(Test-Path -LiteralPath $MainWorktree -PathType Container)) {
                throw "Public main worktree not found at $MainWorktree"
            }
            Push-Location -LiteralPath $repoRoot
            try {
                git add jaws-only/
                $staged = git diff --cached --name-only
                if ($staged) {
                    git commit -m "Release v$activeVersion"
                }
                git push origin dev
            } finally {
                Pop-Location
            }
            git -C $MainWorktree checkout dev -- jaws-only/
            git -C $MainWorktree commit -m "Release v$activeVersion"
            git -C $MainWorktree push origin main
            $setup = Join-Path $distDir "GoogleWorkspaceForJAWS-$activeVersion-Setup.exe"
            $portable = Join-Path $distDir "GoogleWorkspaceForJAWS-$activeVersion-Portable.zip"
            $notesFile = Join-Path $env:TEMP "gfj-notes-$activeVersion.md"
            [System.IO.File]::WriteAllText($notesFile, $relNotes, [System.Text.UTF8Encoding]::new($false))
            gh release create "v$activeVersion" $setup $portable `
                --repo corykad/google-workspace-for-jaws `
                --target main `
                --latest `
                --title "Google Workspace for JAWS $activeVersion" `
                --notes-file $notesFile
        }
    }
} catch {
    $overallOk = $false
    $fatalError = $_.Exception.Message
} finally {
    $pipelineSw.Stop()
    $summary = [ordered]@{
        timestamp = (Get-Date -Format 'o')
        mode = $Mode
        version = $activeVersion
        ok = $overallOk
        elapsedSec = [Math]::Round($pipelineSw.Elapsed.TotalSeconds, 1)
        logFile = $logFile
        error = $fatalError
        steps = $stepResults
    }
    [System.IO.File]::WriteAllText($summaryFile, ($summary | ConvertTo-Json -Depth 6), [System.Text.UTF8Encoding]::new($false))
    Copy-Item -LiteralPath $logFile -Destination $latestLog -Force
    Write-Log "================================================================"
    Write-Log ("PIPELINE RESULT: {0} ({1}s) | Log saved to: {2}" -f $(if ($overallOk) { 'PASSED' } else { 'FAILED' }), $summary.elapsedSec, $latestLog) $(if ($overallOk) { 'Green' } else { 'Red' })
}

if (!$overallOk) { exit 1 }
exit 0
