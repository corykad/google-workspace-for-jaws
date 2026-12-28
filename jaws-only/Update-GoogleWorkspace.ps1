[CmdletBinding()]
param(
    [ValidateSet('Check', 'Install', 'Automatic', 'Enable', 'Disable', 'Download', 'ApplySetup')]
    [string] $Mode = 'Check'
)

$ErrorActionPreference = 'Stop'
$script:UpdaterRoot = $PSScriptRoot
$script:ReleaseRepository = 'corykad/google-workspace-for-jaws'
$script:ReleaseApi = "https://api.github.com/repos/$script:ReleaseRepository/releases/latest"

function ConvertTo-StableVersion {
    param([string] $Tag)
    if ($Tag -notmatch '^[vV]?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$') {
        throw "Unsupported release version '$Tag'."
    }
    [version]($Tag.TrimStart('v', 'V'))
}

function Get-InstalledVersion {
    param([string] $InstallRoot)
    $marker = Join-Path $InstallRoot 'InstalledVersion.txt'
    if (Test-Path -LiteralPath $marker -PathType Leaf) {
        return ConvertTo-StableVersion (Get-Content -LiteralPath $marker -Raw).Trim()
    }
    $commands = Get-Content -LiteralPath (Join-Path $InstallRoot 'docs\commands.json') -Raw | ConvertFrom-Json
    ConvertTo-StableVersion $commands.version
}

function Get-LatestRelease {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    Invoke-RestMethod -Uri $script:ReleaseApi -Headers @{
        Accept = 'application/vnd.github+json'
        'User-Agent' = 'GoogleWorkspaceForJAWS-Updater'
        'X-GitHub-Api-Version' = '2026-03-10'
    } -TimeoutSec 20 -ErrorAction Stop
}

function Select-ReleaseUpdate {
    param($Release, [version] $InstalledVersion, [ValidateSet('Setup', 'Portable')][string] $Kind)
    if ($Release.draft -or $Release.prerelease) { return }
    $version = ConvertTo-StableVersion $Release.tag_name
    if ($version -le $InstalledVersion) { return }

    $extension = if ($Kind -eq 'Setup') { 'exe' } else { 'zip' }
    $name = "GoogleWorkspaceForJAWS-$version-$Kind.$extension"
    $assets = @($Release.assets | Where-Object { $_.name -ceq $name -and $_.state -eq 'uploaded' })
    if ($assets.Count -ne 1) { throw "The release does not have exactly one $name asset." }
    $asset = $assets[0]
    if ($asset.digest -notmatch '^sha256:([0-9a-fA-F]{64})$') {
        throw "The release asset $name has no valid GitHub SHA-256 digest."
    }
    $digest = $Matches[1].ToUpperInvariant()
    $size = [long]$asset.size
    if ($size -le 0 -or $size -gt 100MB) { throw "The release asset has an unexpected size." }

    $url = [uri]$asset.browser_download_url
    $expectedPath = "/$script:ReleaseRepository/releases/download/$($Release.tag_name)/$name"
    if (!$url.IsAbsoluteUri -or $url.Scheme -ne 'https' -or $url.Host -ne 'github.com' -or
        $url.AbsolutePath -cne $expectedPath -or $url.Query -or $url.Fragment -or $url.UserInfo) {
        throw 'The release asset URL does not identify the expected public GitHub repository and release.'
    }
    [pscustomobject]@{
        Version = $version
        Name = $name
        Url = $url.AbsoluteUri
        Sha256 = $digest
        Size = $size
    }
}

function Assert-VerifiedDownload {
    param($Asset, [string] $Path)
    $file = Get-Item -LiteralPath $Path -ErrorAction Stop
    if ($file.Length -ne $Asset.Size) { throw 'The downloaded release has the wrong size.' }
    if ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -cne $Asset.Sha256) {
        throw 'The downloaded release failed SHA-256 verification.'
    }
}

function Save-VerifiedDownload {
    param($Asset, [string] $Destination)
    if (Test-Path -LiteralPath $Destination -PathType Leaf) {
        Assert-VerifiedDownload $Asset $Destination
        return
    }
    $partial = $Destination + '.' + [guid]::NewGuid().ToString('N') + '.partial'
    try {
        Invoke-WebRequest -Uri $Asset.Url -UseBasicParsing -OutFile $partial -TimeoutSec 180 -ErrorAction Stop
        Assert-VerifiedDownload $Asset $partial
        Move-Item -LiteralPath $partial -Destination $Destination -ErrorAction Stop
    } finally {
        if (Test-Path -LiteralPath $partial -PathType Leaf) { Remove-Item -LiteralPath $partial -Force }
    }
}

function Get-SetupComponents {
    param([string] $InstallRoot)
    $components = New-Object 'System.Collections.Generic.List[string]'
    $manifest = Join-Path $InstallRoot 'InstalledJawsVersions.txt'
    if (Test-Path -LiteralPath $manifest -PathType Leaf) {
        $pairs = @((Get-Content -LiteralPath $manifest -Raw).Trim() -split ',' | Where-Object { $_ })
        if (!$pairs.Count) { throw 'The existing JAWS installation record is empty.' }
        foreach ($pair in $pairs) {
            if ($pair -notmatch '^(Gmail|Calendar|Contacts|Chat|Launcher)202[4-7]$') {
                throw 'The existing JAWS installation record does not contain exact component/version pairs. Use the normal installer to upgrade this older installation.'
            }
            $component = $Matches[1].ToLowerInvariant()
            if (!$components.Contains($component)) { $components.Add($component) }
        }
    } elseif (Test-Path -LiteralPath (Join-Path $InstallRoot 'Manage-GmailStandalone.ps1')) {
        throw 'No managed JAWS installation record is available. Use the portable download or the normal installer.'
    }
    if (Test-Path -LiteralPath (Join-Path $InstallRoot 'GoogleWorkspaceLauncher.ps1')) {
        $components.Add('launcher')
    }
    if (!$components.Count) { throw 'This is not an existing Setup-managed installation.' }
    return $components -join ','
}

function Install-RecordedJawsComponents {
    param([string] $InstallRoot)
    $null = Get-SetupComponents $InstallRoot
    $manifest = Join-Path $InstallRoot 'InstalledJawsVersions.txt'
    if (!(Test-Path -LiteralPath $manifest -PathType Leaf)) { return }
    $manager = Join-Path $InstallRoot 'Manage-GmailStandalone.ps1'
    $pairs = @((Get-Content -LiteralPath $manifest -Raw).Trim() -split ',' | Where-Object { $_ } | Select-Object -Unique)
    foreach ($pair in $pairs) {
        if ($pair -match '^Launcher(202[4-7])$') { continue }
        if ($pair -notmatch '^(Gmail|Calendar|Contacts|Chat)(202[4-7])$') { throw "Invalid managed installation pair: $pair" }
        & $manager -Mode Update -Component $Matches[1] -JawsVersion $Matches[2] -IncludeResultsViewer
    }
}

function Get-SetupArguments {
    param([string] $InstallRoot, [string] $Components)
    @(
        '/VERYSILENT', '/SUPPRESSMSGBOXES', '/SP-',
        '/NORESTART', '/NOCLOSEAPPLICATIONS', '/NORESTARTAPPLICATIONS',
        '/GFJAUTOUPDATE',
        ('/DIR="' + $InstallRoot + '"'),
        ('/COMPONENTS="' + $Components + '"')
    ) -join ' '
}

function Invoke-VerifiedSetupUpdate {
    param($Asset, [string] $InstallRoot)
    $components = Get-SetupComponents $InstallRoot
    $updateRoot = Join-Path $env:LOCALAPPDATA 'GoogleWorkspaceForJAWS\Updates'
    New-Item -ItemType Directory -Path $updateRoot -Force | Out-Null
    $destination = Join-Path $updateRoot $Asset.Name
    Save-VerifiedDownload $Asset $destination
    # Recheck immediately before launching the verified installer.
    Assert-VerifiedDownload $Asset $destination
    $process = Start-Process -FilePath $destination -ArgumentList (Get-SetupArguments $InstallRoot $components) -Wait -PassThru -WindowStyle Hidden
    if ($process.ExitCode -ne 0) { throw "Setup returned exit code $($process.ExitCode). See the installation log." }
    $marker = Join-Path $InstallRoot 'InstalledVersion.txt'
    if (!(Test-Path -LiteralPath $marker -PathType Leaf) -or
        (ConvertTo-StableVersion (Get-Content -LiteralPath $marker -Raw).Trim()) -ne $Asset.Version) {
        throw 'Setup did not record the expected completed installation version.'
    }
    Remove-Item -LiteralPath $destination -Force
}

function Write-UpdateLog {
    param([string] $Message)
    $logRoot = Join-Path $env:LOCALAPPDATA 'GoogleWorkspaceForJAWS\Updates'
    New-Item -ItemType Directory -Path $logRoot -Force | Out-Null
    Add-Content -LiteralPath (Join-Path $logRoot 'update.log') -Value ('{0:o}  {1}' -f (Get-Date), $Message)
}

function Get-UpdateTaskName {
    'GoogleWorkspaceForJAWS-Update-' + [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
}

function Test-OwnUpdateTask {
    param($Task, [string] $ScriptPath)
    foreach ($action in $Task.Actions) {
        $expectedArguments = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $ScriptPath + '" -Mode Automatic'
        $expectedExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
        if (@($Task.Actions).Count -eq 1 -and $action.Execute -eq $expectedExe -and $action.Arguments -eq $expectedArguments) {
            return $true
        }
    }
    return $false
}

function Enable-AutomaticUpdates {
    param([string] $InstallRoot)
    $null = Get-SetupComponents $InstallRoot
    $scriptPath = Join-Path $InstallRoot 'Update-GoogleWorkspace.ps1'
    $taskName = Get-UpdateTaskName
    $existing = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($existing -and !(Test-OwnUpdateTask $existing $scriptPath)) { throw 'An unrelated scheduled task already uses the updater name.' }
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $powershell = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $action = New-ScheduledTaskAction -Execute $powershell -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $scriptPath + '" -Mode Automatic')
    $triggers = @(
        New-ScheduledTaskTrigger -AtLogOn -User $identity.Name
        New-ScheduledTaskTrigger -Daily -At '10:00'
    )
    $principal = New-ScheduledTaskPrincipal -UserId $identity.Name -LogonType Interactive -RunLevel Limited
    $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $triggers -Principal $principal -Settings $settings -Description 'Checks public Google Workspace for JAWS releases daily and installs verified stable updates.' -Force | Out-Null
    Write-Output 'Automatic updates are enabled for this Windows user.'
}

function Disable-AutomaticUpdates {
    param([string] $InstallRoot)
    $taskName = Get-UpdateTaskName
    $task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($task -and (Test-OwnUpdateTask $task (Join-Path $InstallRoot 'Update-GoogleWorkspace.ps1'))) {
        Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
    }
    Write-Output 'Automatic updates are disabled for this Windows user.'
}

function Invoke-WorkspaceUpdater {
    param([string] $Action, [string] $InstallRoot)
    if ($Action -eq 'ApplySetup') { Install-RecordedJawsComponents $InstallRoot; return }
    if ($Action -eq 'Enable') { Enable-AutomaticUpdates $InstallRoot; return }
    if ($Action -eq 'Disable') { Disable-AutomaticUpdates $InstallRoot; return }

    $isSetup = (Test-Path -LiteralPath (Join-Path $InstallRoot 'InstalledVersion.txt')) -or
        (Test-Path -LiteralPath (Join-Path $InstallRoot 'InstalledJawsVersions.txt')) -or
        (Test-Path -LiteralPath (Join-Path $InstallRoot 'GoogleWorkspaceLauncher.ps1'))
    if ($Action -in 'Install', 'Automatic' -and !$isSetup) {
        throw 'Automatic installation is available for Setup-managed installations. Portable users can check and download the verified portable release.'
    }
    $kind = if ($Action -eq 'Download' -or !$isSetup) { 'Portable' } else { 'Setup' }
    $installedVersion = Get-InstalledVersion $InstallRoot
    $release = Get-LatestRelease
    $asset = Select-ReleaseUpdate $release $installedVersion $kind
    if (!$asset) {
        Write-Output "Google Workspace for JAWS $installedVersion is up to date."
        return
    }
    Write-Output "Google Workspace for JAWS $($asset.Version) is available."
    if ($Action -eq 'Check') { return }
    if ($Action -eq 'Download') {
        $downloads = Join-Path ([Environment]::GetFolderPath('UserProfile')) 'Downloads'
        New-Item -ItemType Directory -Path $downloads -Force | Out-Null
        $destination = Join-Path $downloads $asset.Name
        Save-VerifiedDownload $asset $destination
        Write-Output "Verified portable update downloaded to $destination. Follow PORTABLE_INSTALL.txt to update the desired JAWS profile."
        return
    }
    Invoke-VerifiedSetupUpdate $asset $InstallRoot
    $message = "Installed Google Workspace for JAWS $($asset.Version). Restart JAWS when convenient to activate the scripts."
    Write-UpdateLog $message
    Write-Output $message
}

if ($MyInvocation.InvocationName -ne '.') {
    $mutex = $null
    $held = $false
    try {
        if ($Mode -in 'Install','Automatic') {
            $mutex = [Threading.Mutex]::new($false, ('Local\' + (Get-UpdateTaskName)))
            try { $held = $mutex.WaitOne(0) } catch [Threading.AbandonedMutexException] { $held = $true }
            if (!$held) { Write-Output 'Another update is already running.'; return }
        }
        Invoke-WorkspaceUpdater $Mode $script:UpdaterRoot
    } catch {
        Write-UpdateLog $_.Exception.Message
        Write-Error $_.Exception.Message -ErrorAction Continue
        exit 1
    } finally {
        if ($mutex) {
            if ($held) { $mutex.ReleaseMutex() }
            $mutex.Dispose()
        }
    }
}
