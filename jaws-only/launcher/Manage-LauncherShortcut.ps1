param(
    [ValidateSet('Install', 'Uninstall')]
    [string] $Mode = 'Install',
    [string] $ScriptPath = '',
    [ValidateSet('Desktop', 'StartMenu')]
    [string] $Location = 'Desktop',
    [switch] $NoStartListener
)

$ErrorActionPreference = 'Stop'

$desktopDir = [Environment]::GetFolderPath('Desktop')
$startMenuPrograms = [Environment]::GetFolderPath('Programs')
$shortcutPath = if ($Location -eq 'Desktop') {
    Join-Path $desktopDir 'Google Workspace Launcher.lnk'
} else {
    Join-Path $startMenuPrograms 'Google Workspace Launcher.lnk'
}
$runKey = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$runName = 'GoogleWorkspaceForJAWSLauncher'
$psExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

if ($Mode -eq 'Uninstall') {
    if ($ScriptPath -and (Test-Path -LiteralPath $ScriptPath -PathType Leaf)) {
        & $psExe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $ScriptPath -StopListener 2>$null
    } else {
        $fallback = Join-Path $env:LOCALAPPDATA 'GoogleWorkspaceForJAWS\GoogleWorkspaceLauncher.ps1'
        if (Test-Path -LiteralPath $fallback -PathType Leaf) {
            & $psExe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $fallback -StopListener 2>$null
        }
    }
    if (Test-Path -LiteralPath $runKey) {
        Remove-ItemProperty -LiteralPath $runKey -Name $runName -ErrorAction SilentlyContinue
    }
    if (Test-Path -LiteralPath $shortcutPath -PathType Leaf) {
        Remove-Item -LiteralPath $shortcutPath -Force
        Write-Output "Removed launcher shortcut: $shortcutPath"
    }
    return
}

if (!$ScriptPath) {
    $ScriptPath = Join-Path $PSScriptRoot 'GoogleWorkspaceLauncher.ps1'
}
if (!(Test-Path -LiteralPath $ScriptPath -PathType Leaf)) {
    throw "Launcher script not found: $ScriptPath"
}

$resolvedScript = (Resolve-Path -LiteralPath $ScriptPath).Path
$listenArgs = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File `"$resolvedScript`" -Listen"

# Stop any prior listener instance cleanly before starting the updated script.
& $psExe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File $resolvedScript -StopListener 2>$null
Start-Sleep -Milliseconds 200

# Create shortcut (no duplicate .lnk Hotkey so Win32 RegisterHotKey owns Ctrl+Alt+G cleanly).
$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($shortcutPath)
$lnk.TargetPath = $psExe
$lnk.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File `"$resolvedScript`""
$lnk.WorkingDirectory = Split-Path $resolvedScript -Parent
$lnk.Description = 'Open Gmail or Google Calendar in your default browser (Ctrl+Alt+G)'
$lnk.WindowStyle = 7
$lnk.Hotkey = ''
$lnk.Save()

# Register logon auto-start for the signed powershell.exe RegisterHotKey listener.
if (!(Test-Path -LiteralPath $runKey)) { New-Item -Path $runKey -Force | Out-Null }
Set-ItemProperty -LiteralPath $runKey -Name $runName -Value "`"$psExe`" $listenArgs"

if (!$NoStartListener) {
    Start-Process -FilePath $psExe -ArgumentList $listenArgs -WindowStyle Hidden
}

Write-Output "Installed launcher shortcut ($shortcutPath) and Ctrl+Alt+G global hotkey listener -> $resolvedScript"
