param(
    [string] $OutputPath = ''
)

$ErrorActionPreference = 'Stop'

$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $csc -PathType Leaf)) {
    $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
}
if (!(Test-Path -LiteralPath $csc -PathType Leaf)) {
    throw 'Could not locate .NET Framework csc.exe compiler.'
}

$source = Join-Path $PSScriptRoot 'GoogleWorkspaceLauncher.cs'
if (!(Test-Path -LiteralPath $source -PathType Leaf)) {
    throw "Launcher source not found: $source"
}

if (!$OutputPath) {
    $buildDir = Join-Path (Split-Path $PSScriptRoot -Parent) 'build'
    New-Item -ItemType Directory -Path $buildDir -Force | Out-Null
    $OutputPath = Join-Path $buildDir 'GoogleWorkspaceLauncher.exe'
} else {
    $outDir = Split-Path $OutputPath -Parent
    if ($outDir) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }
}

& $csc /nologo /optimize+ /target:winexe /platform:anycpu `
    /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll `
    "/out:$OutputPath" "$source"

if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $OutputPath -PathType Leaf)) {
    throw "Failed to compile GoogleWorkspaceLauncher.exe (exit $LASTEXITCODE)."
}

$info = Get-Item -LiteralPath $OutputPath
$hash = (Get-FileHash -LiteralPath $OutputPath -Algorithm SHA256).Hash
Write-Output ("Built: {0} ({1:N0} bytes)" -f $info.FullName, $info.Length)
Write-Output ("SHA256: {0}" -f $hash)
