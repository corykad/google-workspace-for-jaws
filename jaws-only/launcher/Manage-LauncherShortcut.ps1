param(
    [ValidateSet('Install', 'Uninstall')]
    [string] $Mode = 'Install',
    [string] $ScriptPath = '',
    [ValidateSet('Desktop', 'StartMenu')]
    [string] $Location = 'Desktop',
    [string] $Hotkey = 'CTRL+ALT+G'
)

$ErrorActionPreference = 'Stop'

$desktopDir = [Environment]::GetFolderPath('Desktop')
$startMenuPrograms = [Environment]::GetFolderPath('Programs')
$shortcutPath = if ($Location -eq 'Desktop') {
    Join-Path $desktopDir 'Google Workspace Launcher.lnk'
} else {
    Join-Path $startMenuPrograms 'Google Workspace Launcher.lnk'
}

if ($Mode -eq 'Uninstall') {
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
$psExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($shortcutPath)
$lnk.TargetPath = $psExe
$lnk.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File `"$resolvedScript`""
$lnk.WorkingDirectory = Split-Path $resolvedScript -Parent
$lnk.Description = 'Open Gmail or Google Calendar in your default browser (Ctrl+Alt+G)'
$lnk.WindowStyle = 7
if ($Hotkey) { $lnk.Hotkey = $Hotkey }
$lnk.Save()

Write-Output "Installed launcher shortcut: $shortcutPath (Hotkey: $Hotkey -> $resolvedScript)"
