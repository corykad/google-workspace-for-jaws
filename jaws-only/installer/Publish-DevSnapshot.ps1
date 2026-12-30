param(
    [Parameter(Mandatory = $true)]
    [string] $SnapshotVersion,
    [string] $Notes = "Development snapshot from the dev branch. Users on the Dev Snapshots update channel will receive this prerelease automatically; Stable (main) users are unaffected."
)

$ErrorActionPreference = 'Stop'
$installerDir = $PSScriptRoot
$distDir = Join-Path (Split-Path -Parent $installerDir) 'dist'

& (Join-Path $installerDir 'Build-Installer.ps1') -SkipTests
if ($LASTEXITCODE) { throw 'Build-Installer.ps1 failed.' }

$setup = Join-Path $distDir "GoogleWorkspaceForJAWS-$SnapshotVersion-Setup.exe"
$portable = Join-Path $distDir "GoogleWorkspaceForJAWS-$SnapshotVersion-Portable.zip"
if (!(Test-Path -LiteralPath $setup) -or !(Test-Path -LiteralPath $portable)) {
    throw "Expected $setup and $portable to exist (make sure GoogleWorkspaceForJAWS.iss MyAppVersion matches '$SnapshotVersion')."
}

$tag = "v$SnapshotVersion"
gh release create $tag $setup $portable `
    --repo corykad/google-workspace-for-jaws `
    --target dev `
    --prerelease `
    --title "Google Workspace for JAWS $SnapshotVersion (Dev Snapshot)" `
    --notes $Notes
