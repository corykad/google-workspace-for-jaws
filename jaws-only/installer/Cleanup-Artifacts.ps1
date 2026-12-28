[CmdletBinding(SupportsShouldProcess = $true)]
param()

$ErrorActionPreference = 'Stop'
$jawsOnlyDir = Split-Path -Parent $PSScriptRoot

$targets = @(
    (Join-Path $jawsOnlyDir 'build'),
    (Join-Path $jawsOnlyDir 'dist'),
    (Join-Path $PSScriptRoot 'Prebuilt')
)

$removed = 0
foreach ($dir in $targets) {
    if (Test-Path -LiteralPath $dir) {
        if ($PSCmdlet.ShouldProcess($dir, 'Remove build artifact directory')) {
            Remove-Item -LiteralPath $dir -Recurse -Force
            Write-Output "Removed: $dir"
            $removed++
        }
    }
}

if ($removed -eq 0) {
    Write-Output 'No build artifact directories found to clean.'
}
