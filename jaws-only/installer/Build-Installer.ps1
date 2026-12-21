param(
    [switch] $SkipTests
)

$ErrorActionPreference = 'Stop'
$jawsOnlyDir = Split-Path -Parent $PSScriptRoot
$issPath = Join-Path $PSScriptRoot 'GoogleWorkspaceForJAWS.iss'

if (!$SkipTests) {
    Write-Output 'Running Test-Standalone.ps1 before building installer...'
    & (Join-Path $jawsOnlyDir 'Test-Standalone.ps1')
    if ($LASTEXITCODE) { throw 'Test-Standalone.ps1 failed; aborting installer build.' }
}

$isccCandidates = @(
    (Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 6\ISCC.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
    (Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe')
)
$iscc = $isccCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
if (!$iscc) {
    $cmd = Get-Command iscc -ErrorAction SilentlyContinue
    if ($cmd) { $iscc = $cmd.Source }
}
if (!$iscc) {
    throw 'Inno Setup 6 (ISCC.exe) was not found. Install Inno Setup 6 and retry.'
}

Write-Output "Compiling unified installer with $iscc ..."
& $iscc $issPath
if ($LASTEXITCODE) { throw "ISCC.exe failed with exit code $LASTEXITCODE." }

$verMatch = [regex]::Match((Get-Content -LiteralPath $issPath -Raw), '#define\s+MyAppVersion\s+"([^"]+)"')
$appVer = if ($verMatch.Success) { $verMatch.Groups[1].Value } else { '2.0.2' }
$outExe = Join-Path $jawsOnlyDir "dist\GoogleWorkspaceForJAWS-$appVer-Setup.exe"
if (!(Test-Path -LiteralPath $outExe -PathType Leaf)) {
    throw "Expected installer was not produced: $outExe"
}
$info = Get-Item -LiteralPath $outExe
$hash = (Get-FileHash -LiteralPath $outExe -Algorithm SHA256).Hash
Write-Output "PASS: Built $($info.FullName) ($($info.Length) bytes, SHA256=$hash)"

# Also build a portable ZIP package (source + .cmd portable installer + prebuilt JAWS 2026/2027 binaries)
# for computers that cannot run .exe installers.
Write-Output 'Building portable ZIP package...'
$stageRoot = Join-Path ([IO.Path]::GetTempPath()) ('gfj-portable-' + [Guid]::NewGuid().ToString('N'))
$pkgDir = Join-Path $stageRoot "GoogleWorkspaceForJAWS-$appVer-Portable"
$isoApp = Join-Path $stageRoot 'IsoAppData'
$isoLocal = Join-Path $stageRoot 'IsoLocalAppData'
$prevApp = $env:APPDATA
$prevLocal = $env:LOCALAPPDATA
try {
    New-Item -ItemType Directory -Path $pkgDir, (Join-Path $pkgDir 'calendar'), (Join-Path $pkgDir 'contacts'), (Join-Path $pkgDir 'launcher'), (Join-Path $pkgDir 'docs'), $isoApp, $isoLocal -Force | Out-Null
    foreach ($f in @('PORTABLE_INSTALL.txt', 'SHORTCUTS.txt', 'CALENDAR_SHORTCUTS.txt', 'CONTACTS_SHORTCUTS.txt', 'README.md',
        'Manage-GmailStandalone.ps1', 'Update-GoogleWorkspace.ps1', 'GmailCompat.jss', 'GmailStandalone.jss', 'GmailActions.jss',
        'GmailList.jss', 'GmailReaderRv.jss', 'GmailHelp.jss', 'GmailLearn.jss', 'GfjRvShared.jss', 'ResultsViewer.jkm',
        'GmailStandalone.jkm', 'GmailConfirmSend.ps1')) {
        Copy-Item -LiteralPath (Join-Path $jawsOnlyDir $f) -Destination (Join-Path $pkgDir $f) -Force
    }
    foreach ($df in @('USER_GUIDE.html', 'QUICK_START.txt', 'commands.json')) {
        Copy-Item -LiteralPath (Join-Path $jawsOnlyDir "docs\$df") -Destination (Join-Path $pkgDir "docs\$df") -Force
    }
    foreach ($cf in @('GcalCore.jss', 'GcalActions.jss', 'GcalHelp.jss', 'GcalLearn.jss', 'calendar.google.com.jkm')) {
        Copy-Item -LiteralPath (Join-Path $jawsOnlyDir "calendar\$cf") -Destination (Join-Path $pkgDir "calendar\$cf") -Force
    }
    foreach ($cnf in @('GconCore.jss', 'GconActions.jss', 'GconHelp.jss', 'GconLearn.jss', 'contacts.google.com.jkm')) {
        Copy-Item -LiteralPath (Join-Path $jawsOnlyDir "contacts\$cnf") -Destination (Join-Path $pkgDir "contacts\$cnf") -Force
    }
    Copy-Item -LiteralPath (Join-Path $jawsOnlyDir 'launcher\GoogleWorkspaceLauncher.ps1') -Destination (Join-Path $pkgDir 'launcher\GoogleWorkspaceLauncher.ps1') -Force

    @'
@echo off
setlocal
rem Prefer Windows PowerShell modules when launched from PowerShell 7.
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules;%PSModulePath%"
echo Installing Google Workspace for JAWS (Portable)...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Manage-GmailStandalone.ps1" -Mode InstallOrUpdate -Component All -All -IncludeResultsViewer -Force
if errorlevel 1 (
    echo.
    echo Installation encountered an error. See the message above.
    pause
    exit /b 1
)
echo.
echo Done! Please restart JAWS to activate the new scripts.
pause
'@ | Set-Content -LiteralPath (Join-Path $pkgDir 'Install-Portable.cmd') -Encoding ASCII

    @'
@echo off
setlocal
rem Prefer Windows PowerShell modules when launched from PowerShell 7.
set "PSModulePath=%SystemRoot%\System32\WindowsPowerShell\v1.0\Modules;%PSModulePath%"
echo Restoring previous JAWS scripts...
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Manage-GmailStandalone.ps1" -Mode Restore -Component All -All -Force
if errorlevel 1 (
    echo.
    echo Restore encountered an error. See the message above.
    pause
    exit /b 1
)
echo.
echo Restored! Please restart JAWS.
pause
'@ | Set-Content -LiteralPath (Join-Path $pkgDir 'Uninstall-Portable.cmd') -Encoding ASCII

    @'
@echo off
setlocal
start "" /b powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File "%~dp0launcher\GoogleWorkspaceLauncher.ps1" -Listen -RestartListener
start "" /b powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File "%~dp0launcher\GoogleWorkspaceLauncher.ps1"
'@ | Set-Content -LiteralPath (Join-Path $pkgDir 'Start-Launcher.cmd') -Encoding ASCII

    # Compile prebuilt ready-to-copy binaries for each installed JAWS version (e.g. 2026 & 2027) in an isolated profile.
    $env:APPDATA = $isoApp
    $env:LOCALAPPDATA = $isoLocal
    $mgr = Join-Path $jawsOnlyDir 'Manage-GmailStandalone.ps1'
    foreach ($ver in @('2026', '2027')) {
        $compPath = Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$ver\scompile.exe"
        if (!(Test-Path -LiteralPath $compPath -PathType Leaf)) { continue }
        $isoSettings = Join-Path $isoApp "Freedom Scientific\JAWS\$ver\Settings\enu"
        New-Item -ItemType Directory -Path $isoSettings -Force | Out-Null
        & $mgr -Mode InstallOrUpdate -Component All -JawsVersion $ver -IncludeResultsViewer -Force | Out-Null
        if ($LASTEXITCODE) { throw "Failed to build Prebuilt\JAWS-$ver binaries." }
        $prebuiltDir = Join-Path $pkgDir "Prebuilt\JAWS-$ver"
        New-Item -ItemType Directory -Path $prebuiltDir -Force | Out-Null
        foreach ($pf in @('Gmail.jsb', 'Gmail.jss', 'Gmail.jkm', 'GmailConfirmSend.ps1',
            'GfjRvShared.jss', 'myExtensions.jss', 'myExtensions.jsb', 'ResultsViewer.jkm',
            'calendar.google.com.jsb', 'calendar.google.com.jss', 'calendar.google.com.jkm',
            'contacts.google.com.jsb', 'contacts.google.com.jss', 'contacts.google.com.jkm')) {
            $srcP = Join-Path $isoSettings $pf
            if (Test-Path -LiteralPath $srcP -PathType Leaf) {
                Copy-Item -LiteralPath $srcP -Destination (Join-Path $prebuiltDir $pf) -Force
            }
        }
    }

    $outZip = Join-Path $jawsOnlyDir "dist\GoogleWorkspaceForJAWS-$appVer-Portable.zip"
    if (Test-Path -LiteralPath $outZip -PathType Leaf) {
        Remove-Item -LiteralPath $outZip -Force
    }
    Compress-Archive -Path (Join-Path $pkgDir '*') -DestinationPath $outZip -CompressionLevel Optimal -Force
    $zipInfo = Get-Item -LiteralPath $outZip
    $zipHash = (Get-FileHash -LiteralPath $outZip -Algorithm SHA256).Hash
    Write-Output "PASS: Built $($zipInfo.FullName) ($($zipInfo.Length) bytes, SHA256=$zipHash)"
} finally {
    $env:APPDATA = $prevApp
    $env:LOCALAPPDATA = $prevLocal
    if (Test-Path -LiteralPath $stageRoot) {
        Remove-Item -LiteralPath $stageRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}
