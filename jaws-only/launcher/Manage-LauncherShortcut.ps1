param(
    [ValidateSet('Install', 'Uninstall')]
    [string] $Mode = 'Install',
    [string] $ExePath = '',
    [string] $Hotkey = 'CTRL+ALT+G'
)

$ErrorActionPreference = 'Stop'

$startMenuPrograms = [Environment]::GetFolderPath('Programs')
$folder = Join-Path $startMenuPrograms 'Google Workspace for JAWS'
$shortcutPath = Join-Path $folder 'Google Workspace Launcher.lnk'

if ($Mode -eq 'Uninstall') {
    if (Test-Path -LiteralPath $shortcutPath -PathType Leaf) {
        Remove-Item -LiteralPath $shortcutPath -Force
        Write-Output "Removed launcher shortcut: $shortcutPath"
    }
    if ((Test-Path -LiteralPath $folder -PathType Container) -and @(Get-ChildItem -LiteralPath $folder -Force).Count -eq 0) {
        Remove-Item -LiteralPath $folder -Force
    }
    return
}

if (!$ExePath) {
    $ExePath = Join-Path (Split-Path $PSScriptRoot -Parent) 'build\GoogleWorkspaceLauncher.exe'
}
if (!(Test-Path -LiteralPath $ExePath -PathType Leaf)) {
    throw "Launcher executable not found: $ExePath"
}

New-Item -ItemType Directory -Path $folder -Force | Out-Null
$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($shortcutPath)
$lnk.TargetPath = (Resolve-Path -LiteralPath $ExePath).Path
$lnk.WorkingDirectory = Split-Path $lnk.TargetPath -Parent
$lnk.Description = 'Open Gmail or Google Calendar in your default browser (Ctrl+Alt+G)'
$lnk.Hotkey = $Hotkey
$lnk.Save()

Write-Output "Installed launcher shortcut: $shortcutPath (Hotkey: $Hotkey -> $($lnk.TargetPath))"
