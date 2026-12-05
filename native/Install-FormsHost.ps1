param(
    [Parameter(Mandatory)]
    [ValidatePattern('^[a-p]{32}$')]
    [string] $ExtensionId
)

$ErrorActionPreference = 'Stop'
$installDir = Join-Path $env:LOCALAPPDATA 'GmailForJAWS\FormsHost'
New-Item -Path $installDir -ItemType Directory -Force | Out-Null
$exe = Join-Path $installDir 'FormsHost.exe'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$assemblyRoot = Join-Path $env:WINDIR 'Microsoft.NET\assembly\GAC_MSIL'
$references = foreach ($name in @('UIAutomationClient', 'UIAutomationTypes')) {
    $assembly = Get-ChildItem (Join-Path $assemblyRoot $name) -Filter "$name.dll" -File -Recurse |
        Select-Object -First 1
    if (!$assembly) { throw "Missing Windows UI Automation assembly $name." }
    "/reference:$($assembly.FullName)"
}
& $compiler /nologo /target:winexe /platform:x64 "/out:$exe" @references (Join-Path $PSScriptRoot 'FormsHost.cs')
if ($LASTEXITCODE) { throw "Forms host compilation failed with exit code $LASTEXITCODE." }

$name = 'com.gmail_for_jaws.forms'
$manifest = Join-Path $installDir "$name.json"
@{
    name = $name
    description = 'Enable JAWS Forms Mode in the focused Gmail message editor'
    path = $exe
    type = 'stdio'
    allowed_origins = @("chrome-extension://$ExtensionId/")
} | ConvertTo-Json | Set-Content -LiteralPath $manifest -Encoding ascii
$registration = "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$name"
New-Item -Path $registration -Force | Out-Null
Set-Item -LiteralPath $registration -Value $manifest
Write-Output "Registered the Gmail Forms Mode helper for $ExtensionId."
