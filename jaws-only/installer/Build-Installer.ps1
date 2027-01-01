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
    (Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 7\ISCC.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 7\ISCC.exe'),
    (Join-Path $env:ProgramFiles 'Inno Setup 7\ISCC.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 6\ISCC.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
    (Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\Antigravity IDE\resources\app\node_modules\innosetup\bin\ISCC.exe')
)
$iscc = $isccCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
if (!$iscc) {
    $cmd = Get-Command iscc -ErrorAction SilentlyContinue
    if ($cmd) { $iscc = $cmd.Source }
}
if (!$iscc) {
    throw 'Inno Setup 6 or 7 (ISCC.exe) was not found. Install Inno Setup 6 (6.0+) or 7 and retry.'
}
$prevEap = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$isccBanner = (& $iscc /? 2>&1 | Select-Object -First 3) -join ' '
$ErrorActionPreference = $prevEap
$innoVerMatch = [regex]::Match($isccBanner, 'Inno Setup\s+(\d+)\.(\d+)')
if ($innoVerMatch.Success) {
    $innoMajor = [int]$innoVerMatch.Groups[1].Value
    if ($innoMajor -lt 6) {
        throw "Unsupported Inno Setup version ($($innoVerMatch.Value)). Inno Setup 6.0+ or 7.x is required."
    }
    Write-Output "Detected $($innoVerMatch.Value) compiler at $iscc"
}

$verMatch = [regex]::Match((Get-Content -LiteralPath $issPath -Raw), '#define\s+MyAppVersion\s+"([^"]+)"')
$appVer = if ($verMatch.Success) { $verMatch.Groups[1].Value } else { '1.5.0-dev.3' }

# Precompile clean JAWS 2026 & JAWS 2027 binaries in an isolated profile (zero PowerShell in end-user packages).
$stageRoot = Join-Path ([IO.Path]::GetTempPath()) ('gfj-pkg-' + [Guid]::NewGuid().ToString('N'))
$pkgDir = Join-Path $stageRoot "GoogleWorkspaceForJAWS-$appVer-Portable"
$isoApp = Join-Path $stageRoot 'IsoAppData'
$isoLocal = Join-Path $stageRoot 'IsoLocalAppData'
$issPrebuiltRoot = Join-Path $PSScriptRoot 'Prebuilt'
$prevApp = $env:APPDATA
$prevLocal = $env:LOCALAPPDATA

try {
    New-Item -ItemType Directory -Path $pkgDir, (Join-Path $pkgDir 'docs'), $isoApp, $isoLocal -Force | Out-Null
    if (Test-Path -LiteralPath $issPrebuiltRoot) {
        Remove-Item -LiteralPath $issPrebuiltRoot -Recurse -Force
    }
    New-Item -ItemType Directory -Path $issPrebuiltRoot -Force | Out-Null

    $env:APPDATA = $isoApp
    $env:LOCALAPPDATA = $isoLocal
    $mgr = Join-Path $jawsOnlyDir 'Manage-GmailStandalone.ps1'
    $prebuiltFiles = @(
        'Gmail.jsb', 'Gmail.jss', 'Gmail.jkm', 'GfjRvShared.jss',
        'myExtensions.jss', 'myExtensions.jsb',
        'calendar.google.com.jsb', 'calendar.google.com.jss', 'calendar.google.com.jkm',
        'contacts.google.com.jsb', 'contacts.google.com.jss', 'contacts.google.com.jkm',
        'chat.google.com.jsb', 'chat.google.com.jss', 'chat.google.com.jkm',
        'drive.google.com.jsb', 'drive.google.com.jss', 'drive.google.com.jkm'
    )
    foreach ($ver in @('2026', '2027')) {
        $compPath = Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$ver\scompile.exe"
        if (!(Test-Path -LiteralPath $compPath -PathType Leaf)) { continue }
        $isoSettings = Join-Path $isoApp "Freedom Scientific\JAWS\$ver\Settings\enu"
        New-Item -ItemType Directory -Path $isoSettings -Force | Out-Null
        & $mgr -Mode InstallOrUpdate -Component All -JawsVersion $ver -Force -IncludeResultsViewer | Out-Null
        if ($LASTEXITCODE) { throw "Failed to build Prebuilt\JAWS-$ver binaries." }
        $dstZipVer = Join-Path $pkgDir "Prebuilt\JAWS-$ver"
        $dstIssVer = Join-Path $issPrebuiltRoot "JAWS-$ver"
        New-Item -ItemType Directory -Path $dstZipVer, $dstIssVer -Force | Out-Null
        foreach ($pf in $prebuiltFiles) {
            $srcP = Join-Path $isoSettings $pf
            if (Test-Path -LiteralPath $srcP -PathType Leaf) {
                Copy-Item -LiteralPath $srcP -Destination (Join-Path $dstZipVer $pf) -Force
                Copy-Item -LiteralPath $srcP -Destination (Join-Path $dstIssVer $pf) -Force
            }
        }
    }

    # Restore env before running Inno Setup.
    $env:APPDATA = $prevApp
    $env:LOCALAPPDATA = $prevLocal

    Write-Output "Compiling zero-PowerShell unified installer with $iscc ..."
    & $iscc $issPath
    if ($LASTEXITCODE) { throw "ISCC.exe failed with exit code $LASTEXITCODE." }

    $outExe = Join-Path $jawsOnlyDir "dist\GoogleWorkspaceForJAWS-$appVer-Setup.exe"
    if (!(Test-Path -LiteralPath $outExe -PathType Leaf)) {
        throw "Expected installer was not produced: $outExe"
    }
    $info = Get-Item -LiteralPath $outExe
    $hash = (Get-FileHash -LiteralPath $outExe -Algorithm SHA256).Hash
    Write-Output "PASS: Built $($info.FullName) ($($info.Length) bytes, SHA256=$hash)"

    # Build zero-PowerShell Portable ZIP (prebuilt JAWS 2026 & 2027 binaries + docs only; zero .ps1 or .cmd scripts).
    Write-Output 'Building zero-PowerShell portable ZIP package...'
    foreach ($f in @('PORTABLE_INSTALL.txt', 'SHORTCUTS.txt', 'CALENDAR_SHORTCUTS.txt', 'CONTACTS_SHORTCUTS.txt', 'CHAT_SHORTCUTS.txt', 'DRIVE_SHORTCUTS.txt', 'README.md')) {
        Copy-Item -LiteralPath (Join-Path $jawsOnlyDir $f) -Destination (Join-Path $pkgDir $f) -Force
    }
    foreach ($df in @('USER_GUIDE.html', 'QUICK_START.txt', 'commands.json')) {
        Copy-Item -LiteralPath (Join-Path $jawsOnlyDir "docs\$df") -Destination (Join-Path $pkgDir "docs\$df") -Force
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
    if (Test-Path -LiteralPath $issPrebuiltRoot) {
        Remove-Item -LiteralPath $issPrebuiltRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
    if (Test-Path -LiteralPath $stageRoot) {
        Remove-Item -LiteralPath $stageRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}
