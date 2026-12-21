$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\jaws-only\Update-GoogleWorkspace.ps1')

function Assert-True($Value, [string] $Label) {
    if (!$Value) { throw "FAIL: $Label" }
}
function Assert-Throws([scriptblock] $Action, [string] $Label) {
    $threw = $false
    try { & $Action | Out-Null } catch { $threw = $true }
    Assert-True $threw $Label
}
$stage = Join-Path $env:TEMP ('gfj-updater-test-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
try {
    $payload = Join-Path $stage 'test.exe'
    [IO.File]::WriteAllBytes($payload, [byte[]](0, 1, 2, 3))
    $digest = (Get-FileHash -LiteralPath $payload -Algorithm SHA256).Hash
    $release = [pscustomobject]@{
        tag_name = 'v2.0.1'; draft = $false; prerelease = $false
        assets = @([pscustomobject]@{
            name = 'GoogleWorkspaceForJAWS-2.0.1-Setup.exe'; state = 'uploaded'
            digest = "sha256:$digest"; size = 4
            browser_download_url = 'https://github.com/corykad/google-workspace-for-jaws/releases/download/v2.0.1/GoogleWorkspaceForJAWS-2.0.1-Setup.exe'
        })
    }
    $asset = Select-ReleaseUpdate $release ([version]'2.0.0') Setup
    Assert-True ($asset.Version -eq [version]'2.0.1') 'New stable version selected numerically'
    Assert-True ($null -eq (Select-ReleaseUpdate $release ([version]'2.0.1') Setup)) 'Equal version is ignored'
    Assert-True ($null -eq (Select-ReleaseUpdate $release ([version]'2.1.0') Setup)) 'Downgrade is ignored'
    $release.prerelease = $true
    Assert-True ($null -eq (Select-ReleaseUpdate $release ([version]'2.0.0') Setup)) 'Prerelease is ignored'
    $release.prerelease = $false
    Assert-VerifiedDownload $asset $payload
    [IO.File]::WriteAllBytes($payload, [byte[]](0, 1, 2, 4))
    Assert-Throws { Assert-VerifiedDownload $asset $payload } 'Modified bytes rejected'
    $release.assets[0].digest = ''
    Assert-Throws { Select-ReleaseUpdate $release ([version]'2.0.0') Setup } 'Missing digest rejected'
    $release.assets[0].digest = "sha256:$digest"
    $release.assets[0].browser_download_url = 'https://example.com/GoogleWorkspaceForJAWS-2.0.1-Setup.exe'
    Assert-Throws { Select-ReleaseUpdate $release ([version]'2.0.0') Setup } 'Untrusted download URL rejected'
    Set-Content -LiteralPath (Join-Path $stage 'InstalledJawsVersions.txt') -Value 'Gmail2027,Contacts2026,'
    New-Item -ItemType File -Path (Join-Path $stage 'GoogleWorkspaceLauncher.ps1') | Out-Null
    $components = Get-SetupComponents $stage
    Assert-True ($components -ceq 'gmail,contacts,launcher') 'Only installed components selected'
    $manager = Join-Path $stage 'Manage-GmailStandalone.ps1'
    Set-Content -LiteralPath $manager -Value 'param($Mode,$Component,$JawsVersion,[switch]$IncludeResultsViewer) "$Mode $Component $JawsVersion $IncludeResultsViewer"'
    $calls = @(Install-RecordedJawsComponents $stage)
    Assert-True ($calls.Count -eq 2 -and $calls[0] -ceq 'Update Gmail 2027 True' -and $calls[1] -ceq 'Update Contacts 2026 True') 'Setup applies only exact existing component and version pairs'
    $arguments = Get-SetupArguments $stage $components
    Assert-True ($arguments.Contains('/GFJAUTOUPDATE') -and $arguments.Contains('/NORESTART') -and $arguments.Contains('/NOCLOSEAPPLICATIONS')) 'Automatic installer preserves scope and avoids application restarts'
    Set-Content -LiteralPath (Join-Path $stage 'InstalledVersion.txt') -Value '2.0.0'
    Assert-True ((Get-InstalledVersion $stage) -eq [version]'2.0.0') 'Successful installation marker is authoritative'
    Set-Content -LiteralPath (Join-Path $stage 'InstalledJawsVersions.txt') -Value 'Gmail2027,unknown,'
    Assert-Throws { Get-SetupComponents $stage } 'Invalid installation scope rejected'
    Write-Output 'PASS: updater release selection, integrity verification, exact component scope, and restart-free installer arguments.'
} finally {
    $resolved = (Resolve-Path -LiteralPath $stage).Path
    if ($resolved.StartsWith([IO.Path]::GetTempPath(), [StringComparison]::OrdinalIgnoreCase)) {
        Remove-Item -LiteralPath $resolved -Recurse -Force
    }
}
