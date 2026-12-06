param(
    [ValidateSet('Build', 'Install', 'Update', 'Restore')]
    [string] $Mode = 'Build'
)

$ErrorActionPreference = 'Stop'
$settings = Join-Path $env:APPDATA 'Freedom Scientific\JAWS\2027\Settings\enu'
if ($Mode -in 'Install','Update') {
    foreach ($app in 'Chrome','Gmail') {
        $config = Join-Path $settings "$app.jcf"
        if ((Test-Path -LiteralPath $config) -and (Select-String -LiteralPath $config -Pattern '^\s*AppSettingsEnabled\s*=\s*0\s*$' -Quiet)) {
            Write-Warning "JAWS has customized settings disabled for $app. Check Manage Application Settings before testing shortcuts."
        }
    }
}
$compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) 'Freedom Scientific\JAWS\2027\Settings\enu'
$vendorSource = Join-Path $env:ProgramData 'Freedom Scientific\JAWS\2027\Scripts\Gmail.jss'
$compiler = Join-Path $env:ProgramFiles 'Freedom Scientific\JAWS\2027\scompile.exe'
$stateDirectory = Join-Path $env:LOCALAPPDATA 'GmailForJAWS\Standalone'
$receipt = Join-Path $stateDirectory 'active.json'
$names = @('Gmail.jss', 'Gmail.jsb', 'Gmail.jkm')

function Assert-FileHash([string] $Path, [string] $Hash) {
    if (!(Test-Path -LiteralPath $Path -PathType Leaf) -or
        (Get-FileHash -LiteralPath $Path).Hash -cne $Hash) {
        throw "File missing or changed since the backup was recorded: $Path"
    }
}

function Restore-OriginalFiles($Record) {
    foreach ($file in $Record.Files) {
        $destination = Join-Path $settings $file.Name
        if ($file.OriginalHash) {
            Copy-Item -LiteralPath (Join-Path $Record.Backup $file.Name) -Destination $destination -Force
        } elseif (Test-Path -LiteralPath $destination) {
            Remove-Item -LiteralPath $destination
        }
    }
}

if ($Mode -eq 'Restore') {
    if (!(Test-Path -LiteralPath $receipt)) { throw 'No active JAWS-only installation has been recorded.' }
    $record = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
    foreach ($file in $record.Files) {
        $active = Join-Path $settings $file.Name
        $activeHash = $null
        if (Test-Path -LiteralPath $active -PathType Leaf) {
            $activeHash = (Get-FileHash -LiteralPath $active).Hash
        }
        if ($activeHash -cne $file.StandaloneHash -and $activeHash -cne $file.OriginalHash -and
            (!$file.PreviousStandaloneHash -or $activeHash -cne $file.PreviousStandaloneHash)) {
            throw "The Gmail file was edited after installation: $active"
        }
        if ($file.OriginalHash) {
            Assert-FileHash (Join-Path $record.Backup $file.Name) $file.OriginalHash
        }
    }
    Restore-OriginalFiles $record
    Remove-Item -LiteralPath $receipt
    Write-Output 'Restored the previous Gmail scripts. Restart JAWS to load them.'
    return
}

if ($Mode -eq 'Install' -and (Test-Path -LiteralPath $receipt)) {
    throw 'The JAWS-only trial is already installed. Use -Mode Update to install a new build.'
}

$previous = $null
if ($Mode -eq 'Update') {
    if (!(Test-Path -LiteralPath $receipt)) { throw 'Install the JAWS-only profile before updating it.' }
    $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
    foreach ($file in $previous.Files) {
        Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
        if ($file.OriginalHash) {
            Assert-FileHash (Join-Path $previous.Backup $file.Name) $file.OriginalHash
        }
    }
}

$scriptingFiles = 'GmailCompat.jss', 'GmailStandalone.jss', 'GmailActions.jss', 'GmailList.jss', 'GmailStandalone.jkm'
foreach ($file in (@($compiler, $vendorSource) + @($scriptingFiles | ForEach-Object { Join-Path $PSScriptRoot $_ }))) {
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Required build file missing: $file" }
}

$id = [Guid]::NewGuid().ToString('N')
$source = Join-Path $compilerSettings "GfjStandalone$id.jss"
$binary = Join-Path $compilerSettings "GfjStandalone$id.jsb"
$keymap = Join-Path $PSScriptRoot 'GmailStandalone.jkm'
$vendor = [IO.File]::ReadAllText($vendorSource)
$identity = 'ScriptAndAppNames(msgGMailAppName)'
if (!$vendor.Contains($identity)) { throw 'Cannot identify Gmail script status command.' }
$vendor = $vendor.Replace($identity, 'ScriptAndAppNames("Gmail standalone 0.3.35")')
$prototype = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailStandalone.jss') -Raw) + "`r`n" +
    (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailActions.jss') -Raw) + "`r`n" +
    (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailList.jss') -Raw)
$vendor = $vendor.Replace("`r`n", "`n")
$hasVendorHelpers = ($vendor -match 'function GetGMailFocusedMessageGrid') -and
    ($vendor -match 'function VirtualizeConversationMessage')
if (!$hasVendorHelpers) {
    $compatIncludes = "include `"MSAAconst.jsh`"`ninclude `"UIA.jsh`"`nimport `"UIA.jsd`"`n"
    $importAnchor = 'import "FSXMLDomFunctions.jsd"'
    if ($vendor.Contains($importAnchor)) {
        $vendor = $vendor.Replace($importAnchor, "$importAnchor`n$compatIncludes")
    } else {
        $vendor = $compatIncludes + $vendor
    }
    $compatSource = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailCompat.jss') -Raw).Replace("`r`n", "`n")
    $vendor = $vendor + "`n" + $compatSource
}
$focusHook = "int nChangeDepth)`nif nChangeDepth == 5"
if ($vendor.IndexOf($focusHook) -lt 0 -or $vendor.IndexOf($focusHook) -ne $vendor.LastIndexOf($focusHook)) {
    throw 'The installed Gmail focus hook differs from the version supported by this build.'
}
$vendor = $vendor.Replace($focusHook, "int nChangeDepth)`nif GfjQuietManagementFocus() || GfjQuietBackSpeech() || GfjQuietListSpeech() || GfjCheckConversationHeading() return true endIf`nif nChangeDepth == 5")
$speechHook = 'void function SayObjectTypeAndText(optional int nLevel, int includeContainerName, int drawHighLight)'
if ($vendor.IndexOf($speechHook) -lt 0 -or $vendor.IndexOf($speechHook) -ne $vendor.LastIndexOf($speechHook)) {
    throw 'The installed Gmail speech hook differs from the version supported by this build.'
}
$vendor = $vendor.Replace($speechHook, "$speechHook`nif GfjQuietManagementFocus() || (nLevel == 0 && GfjQuietBackSpeech()) || GfjQuietListSpeech() return endIf")
if ($hasVendorHelpers) {
    $readHook = "if messageLevel == 0`n`t;The focus is on the message itself"
    if ($vendor.IndexOf($readHook) -lt 0 -or $vendor.IndexOf($readHook) -ne $vendor.LastIndexOf($readHook)) {
        throw 'The installed Gmail reader hook differs from the version supported by this build.'
    }
    $vendor = $vendor.Replace($readHook, "if messageLevel == 0`n`tif GfjOpeningReader() return true endIf`n`tif GfjBeginAutoBodyRead() return true endIf`n`t;The focus is on the message itself")
    $quickNavPattern = '(?im)^([ \t]*void\s+function\s+SetQuickNavKeyModeForConversationMessage\s*\([^\r\n]*\)\s*\n)'
    if ([regex]::Matches($vendor, $quickNavPattern).Count -ne 1) {
        throw 'The installed Gmail Quick Navigation hook differs from the version supported by this build.'
    }
    $vendor = [regex]::Replace($vendor, $quickNavPattern, "`$1if GfjHandleQuickNavKeyMode() return endIf`n", 1)
}

try {
    [IO.File]::WriteAllText($source, $vendor + "`r`n" + $prototype, [Text.UTF8Encoding]::new($false))
    & $compiler $source
    if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary)) { throw 'JAWS could not compile the Gmail trial.' }

    $build = Join-Path $PSScriptRoot 'build'
    New-Item -ItemType Directory -Path $build -Force | Out-Null
    Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'Gmail.jsb') -Force
    Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'Gmail.jkm') -Force
    if ($Mode -eq 'Build') {
        Write-Output "Built the JAWS-only trial in $build. The active Gmail scripts were left in place."
        return
    }

    $snapshot = Join-Path $stateDirectory $id
    New-Item -ItemType Directory -Path $snapshot | Out-Null
    $backup = $snapshot
    if ($previous) { $backup = $previous.Backup }
    $outputs = @{ 'Gmail.jss' = $source; 'Gmail.jsb' = $binary; 'Gmail.jkm' = $keymap }
    $files = foreach ($name in $names) {
        $priorHash = $null
        $active = Join-Path $settings $name
        if (Test-Path -LiteralPath $active -PathType Leaf) {
            $copy = Join-Path $snapshot $name
            Copy-Item -LiteralPath $active -Destination $copy
            $priorHash = (Get-FileHash -LiteralPath $copy).Hash
            Assert-FileHash $active $priorHash
        }
        $originalHash = $priorHash
        if ($previous) { $originalHash = ($previous.Files | Where-Object Name -EQ $name).OriginalHash }
        [pscustomobject]@{
            Name = $name
            OriginalHash = $originalHash
            StandaloneHash = (Get-FileHash -LiteralPath $outputs[$name]).Hash
            PreviousStandaloneHash = if ($previous) { $priorHash } else { $null }
        }
    }
    $record = [pscustomobject]@{ Backup = $backup; Files = @($files) }
    $record | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $receipt -Encoding UTF8
    try {
        foreach ($file in $record.Files) {
            $destination = Join-Path $settings $file.Name
            Copy-Item -LiteralPath $outputs[$file.Name] -Destination $destination -Force
            Assert-FileHash $destination $file.StandaloneHash
        }
    } catch {
        if ($previous) {
            foreach ($file in $previous.Files) {
                Copy-Item -LiteralPath (Join-Path $snapshot $file.Name) -Destination (Join-Path $settings $file.Name) -Force
            }
            $previous | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $receipt -Encoding UTF8
        } else {
            Restore-OriginalFiles $record
            if (Test-Path -LiteralPath $receipt) { Remove-Item -LiteralPath $receipt }
        }
        throw
    }
    Write-Output "Installed the JAWS-only trial. Previous files are backed up in $backup."
    Write-Output 'Restart JAWS to load the trial.'
} finally {
    foreach ($file in @($source, $binary)) {
        if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file }
    }
}
