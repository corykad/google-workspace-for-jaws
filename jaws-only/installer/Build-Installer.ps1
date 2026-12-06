param(
    [switch] $SkipTests
)

$ErrorActionPreference = 'Stop'
$jawsOnlyDir = Split-Path -Parent $PSScriptRoot
$issPath = Join-Path $PSScriptRoot 'GoogleWorkspaceForJAWS.iss'
$launcherBuild = Join-Path $jawsOnlyDir 'launcher\Build-Launcher.ps1'

Write-Output 'Building GoogleWorkspaceLauncher.exe...'
& $launcherBuild
if ($LASTEXITCODE) { throw 'Build-Launcher.ps1 failed; aborting installer build.' }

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

$outExe = Join-Path $jawsOnlyDir 'dist\GoogleWorkspaceForJAWS-1.0.0-Setup.exe'
if (!(Test-Path -LiteralPath $outExe -PathType Leaf)) {
    throw "Expected installer was not produced: $outExe"
}
$info = Get-Item -LiteralPath $outExe
$hash = (Get-FileHash -LiteralPath $outExe -Algorithm SHA256).Hash
Write-Output "PASS: Built $($info.FullName) ($($info.Length) bytes, SHA256=$hash)"
