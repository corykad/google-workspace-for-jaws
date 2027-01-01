param(
    [ValidateSet('Build', 'Install', 'Update', 'InstallOrUpdate', 'Restore', 'ListVersions')]
    [string] $Mode = 'Build',
    [ValidateSet('Gmail', 'Calendar', 'Contacts', 'Chat', 'Drive', 'All')]
    [string] $Component = 'Gmail',
    [string[]] $JawsVersion = @(),
    [string] $Language = '',
    [switch] $All,
    [switch] $Force,
    [switch] $IncludeResultsViewer
)

$ErrorActionPreference = 'Stop'
$scriptVersion = '1.5.0-dev.4'
$supportedVersions = @('2027', '2026', '2025', '2024')
$nonLanguageFolders = @('notifications', 'voiceprofiles', 'speechandsoundsschemes', 'braille', 'scripts', 'personalizedsettings', 'dictionaries')
$stateDirectory = Join-Path $env:LOCALAPPDATA 'GmailForJAWS\Standalone'
$names = @('Gmail.jss', 'Gmail.jsb', 'Gmail.jkm')
$calendarNames = @('calendar.google.com.jss', 'calendar.google.com.jsb', 'calendar.google.com.jkm')
$contactsNames = @('contacts.google.com.jss', 'contacts.google.com.jsb', 'contacts.google.com.jkm')
$chatNames = @('chat.google.com.jss', 'chat.google.com.jsb', 'chat.google.com.jkm')
$driveNames = @('drive.google.com.jss', 'drive.google.com.jsb', 'drive.google.com.jkm')

function Get-JawsProgramDir([string] $Version) {
    foreach ($view in @([Microsoft.Win32.RegistryView]::Registry64, [Microsoft.Win32.RegistryView]::Registry32)) {
        try {
            $base = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine, $view)
            $sub = $base.OpenSubKey("SOFTWARE\Freedom Scientific\JAWS\$Version")
            if ($sub) {
                $target = [string]$sub.GetValue('Target')
                $sub.Close()
                $base.Close()
                if ($target) {
                    $trimmed = $target.TrimEnd('\')
                    if (Test-Path -LiteralPath (Join-Path $trimmed 'scompile.exe') -PathType Leaf) {
                        return $trimmed
                    }
                }
            } else {
                $base.Close()
            }
        } catch {}
    }
    $roots = @($env:ProgramW6432, $env:ProgramFiles, ${env:ProgramFiles(x86)}) | Where-Object { $_ } | Select-Object -Unique
    foreach ($root in $roots) {
        $dir = Join-Path $root "Freedom Scientific\JAWS\$Version"
        if (Test-Path -LiteralPath (Join-Path $dir 'scompile.exe') -PathType Leaf) {
            return $dir
        }
    }
    return $null
}

function Get-InstalledJawsVersions {
    $found = New-Object System.Collections.Generic.List[string]
    foreach ($ver in $supportedVersions) {
        if (Get-JawsProgramDir $ver) {
            $found.Add($ver)
        }
    }
    return @($found)
}

function Get-JawsLanguages([string] $Version, [string] $RequestedLanguage) {
    if ($RequestedLanguage) {
        return @($RequestedLanguage)
    }
    $settingsRoot = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings"
    $langs = New-Object System.Collections.Generic.List[string]
    if (Test-Path -LiteralPath $settingsRoot -PathType Container) {
        foreach ($dir in @(Get-ChildItem -LiteralPath $settingsRoot -Directory -ErrorAction SilentlyContinue)) {
            $lower = $dir.Name.ToLowerInvariant()
            if ($lower -match '^[a-z]{3}$' -and $nonLanguageFolders -notcontains $lower) {
                $langs.Add($dir.Name)
            }
        }
    }
    if ($langs.Count -eq 0) {
        $langs.Add('enu')
    }
    return @($langs)
}

function Get-ReceiptPath([string] $Version, [string] $Lang, [string] $Comp = 'Gmail') {
    if ($Comp -eq 'Calendar') {
        return Join-Path $stateDirectory "calendar-active-$Version-$Lang.json"
    }
    if ($Comp -eq 'Contacts') {
        return Join-Path $stateDirectory "contacts-active-$Version-$Lang.json"
    }
    if ($Comp -eq 'Chat') {
        return Join-Path $stateDirectory "chat-active-$Version-$Lang.json"
    }
    if ($Comp -eq 'Drive') {
        return Join-Path $stateDirectory "drive-active-$Version-$Lang.json"
    }
    $legacy = Join-Path $stateDirectory 'active.json'
    if ($Version -eq '2027' -and $Lang.Equals('enu', [StringComparison]::OrdinalIgnoreCase)) {
        if ((Test-Path -LiteralPath $legacy -PathType Leaf) -or !(Test-Path -LiteralPath (Join-Path $stateDirectory "active-$Version-$Lang.json") -PathType Leaf)) {
            return $legacy
        }
    }
    return Join-Path $stateDirectory "active-$Version-$Lang.json"
}

function Get-VendorGmailSource([string] $Version, [string] $Lang) {
    $jawsDir = Get-JawsProgramDir $Version
    $candidates = @(
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Scripts\Gmail.jss"),
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Settings\$Lang\Gmail.jss"),
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Settings\enu\Gmail.jss")
    )
    if ($jawsDir) {
        $candidates += (Join-Path $jawsDir "Settings\$Lang\Gmail.jss")
        $candidates += (Join-Path $jawsDir 'Settings\enu\Gmail.jss')
    }
    foreach ($p in $candidates) {
        if (Test-Path -LiteralPath $p -PathType Leaf) {
            return $p
        }
    }
    return $null
}

function Assert-FileHash([string] $Path, [string] $Hash) {
    if (!(Test-Path -LiteralPath $Path -PathType Leaf) -or
        (Get-FileHash -LiteralPath $Path).Hash -cne $Hash) {
        throw "File missing or changed since the backup was recorded: $Path"
    }
}

function Restore-OriginalFiles([string] $SettingsDir, $Record) {
    foreach ($file in $Record.Files) {
        $destination = Join-Path $SettingsDir $file.Name
        if ($file.OriginalHash) {
            New-Item -ItemType Directory -Path $SettingsDir -Force | Out-Null
            Copy-Item -LiteralPath (Join-Path $Record.Backup $file.Name) -Destination $destination -Force
        } elseif (Test-Path -LiteralPath $destination) {
            Remove-Item -LiteralPath $destination -Force
        }
    }
}

function Get-FileEncodingSafe([string] $Path) {
    $bytes = [IO.File]::ReadAllBytes($Path)
    if ($bytes.Length -ge 2 -and $bytes[0] -eq 0xFF -and $bytes[1] -eq 0xFE) { return [Text.Encoding]::Unicode }
    if ($bytes.Length -ge 2 -and $bytes[0] -eq 0xFE -and $bytes[1] -eq 0xFF) { return [Text.Encoding]::BigEndianUnicode }
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) { return [Text.UTF8Encoding]::new($true) }
    return [Text.UTF8Encoding]::new($false)
}

function Get-IniDomainsDriveValue([string] $RawText) {
    $inDomains = $false
    foreach ($line in ($RawText -split "`r?`n")) {
        $trim = $line.Trim()
        if ($trim -match '^\[(.+)\]$') {
            $inDomains = ($Matches[1].Trim() -ieq 'Domains')
            continue
        }
        if ($inDomains -and $trim -match '^(?i)drive\.google\.com\s*=(.*)$') {
            return [pscustomobject]@{ Found = $true; Value = $Matches[1].Trim() }
        }
    }
    return [pscustomobject]@{ Found = $false; Value = $null }
}

function Set-IniDomainsDriveLine([string] $RawText, [string] $NewValue, [switch] $Remove) {
    $lines = [System.Collections.Generic.List[string]]::new()
    if ($RawText.Length -gt 0) {
        foreach ($l in ($RawText -split "`r?`n")) { $lines.Add($l) }
        if ($lines.Count -gt 0 -and $lines[$lines.Count - 1] -eq '') { $lines.RemoveAt($lines.Count - 1) }
    }
    $inDomains = $false
    $domainsHeaderIdx = -1
    $entryIdx = -1
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $trim = $lines[$i].Trim()
        if ($trim -match '^\[(.+)\]$') {
            $inDomains = ($Matches[1].Trim() -ieq 'Domains')
            if ($inDomains -and $domainsHeaderIdx -lt 0) { $domainsHeaderIdx = $i }
            continue
        }
        if ($inDomains -and $trim -match '^(?i)drive\.google\.com\s*=') {
            $entryIdx = $i
            break
        }
    }
    if ($Remove) {
        if ($entryIdx -ge 0) { $lines.RemoveAt($entryIdx) }
        if ($domainsHeaderIdx -ge 0 -and $domainsHeaderIdx -lt $lines.Count) {
            $hasOther = $false
            for ($j = $domainsHeaderIdx + 1; $j -lt $lines.Count; $j++) {
                $t = $lines[$j].Trim()
                if ($t -match '^\[.+\]$') { break }
                if ($t -ne '' -and !$t.StartsWith(';')) { $hasOther = $true; break }
            }
            if (!$hasOther) { $lines.RemoveAt($domainsHeaderIdx) }
        }
    } else {
        $newLine = "drive.google.com=$NewValue"
        if ($entryIdx -ge 0) {
            $lines[$entryIdx] = $newLine
        } elseif ($domainsHeaderIdx -ge 0) {
            $lines.Insert($domainsHeaderIdx + 1, $newLine)
        } else {
            if ($lines.Count -gt 0 -and $lines[$lines.Count - 1].Trim() -ne '') { $lines.Add('') }
            $lines.Add('[Domains]')
            $lines.Add($newLine)
        }
    }
    if ($lines.Count -eq 0) { return '' }
    return ($lines -join "`r`n") + "`r`n"
}

function Set-DriveConfigNamesMapping([string] $SettingsDir, $ExistingState) {
    $cfgIni = Join-Path $SettingsDir 'ConfigNames.ini'
    $state = $ExistingState
    if (!$state) {
        if (!(Test-Path -LiteralPath $cfgIni -PathType Leaf)) {
            $state = [ordered]@{
                Existed = $false
                HadEntry = $false
                PriorValue = $null
                OwnedValue = 'drive.google.com'
            }
        } else {
            $enc = Get-FileEncodingSafe $cfgIni
            $raw = [IO.File]::ReadAllText($cfgIni, $enc)
            $cur = Get-IniDomainsDriveValue $raw
            $state = [ordered]@{
                Existed = $true
                HadEntry = [bool]$cur.Found
                PriorValue = $cur.Value
                OwnedValue = 'drive.google.com'
            }
        }
    }
    if (!(Test-Path -LiteralPath $cfgIni -PathType Leaf)) {
        [IO.File]::WriteAllText($cfgIni, "[Domains]`r`ndrive.google.com=drive.google.com`r`n", [Text.UTF8Encoding]::new($false))
    } else {
        $enc = Get-FileEncodingSafe $cfgIni
        $raw = [IO.File]::ReadAllText($cfgIni, $enc)
        $cur = Get-IniDomainsDriveValue $raw
        # On upgrade, never silently overwrite a custom non-default mapping the user configured after initial install.
        if ($ExistingState -and $cur.Found -and $cur.Value -ine 'drive.google.com' -and $cur.Value -ine 'Google Docs' -and ![string]::IsNullOrWhiteSpace($cur.Value)) {
            return $state
        }
        $updated = Set-IniDomainsDriveLine $raw 'drive.google.com'
        [IO.File]::WriteAllText($cfgIni, $updated, $enc)
    }
    return $state
}

function Restore-DriveConfigNamesMapping([string] $SettingsDir, $State) {
    $cfgIni = Join-Path $SettingsDir 'ConfigNames.ini'
    if (!(Test-Path -LiteralPath $cfgIni -PathType Leaf)) { return }
    $enc = Get-FileEncodingSafe $cfgIni
    $raw = [IO.File]::ReadAllText($cfgIni, $enc)
    $cur = Get-IniDomainsDriveValue $raw
    # Ownership guard: only roll back if [Domains] drive.google.com is still our owned value.
    if (!$cur.Found -or ($cur.Value -ine [string]$State.OwnedValue)) { return }
    if ($State.HadEntry) {
        $restored = Set-IniDomainsDriveLine $raw ([string]$State.PriorValue)
        [IO.File]::WriteAllText($cfgIni, $restored, $enc)
    } else {
        $restored = Set-IniDomainsDriveLine $raw '' -Remove
        if (!$State.Existed -and [string]::IsNullOrWhiteSpace($restored)) {
            Remove-Item -LiteralPath $cfgIni -Force -ErrorAction SilentlyContinue
        } else {
            [IO.File]::WriteAllText($cfgIni, $restored, $enc)
        }
    }
}

function Invoke-RestoreTarget([string] $Version, [string] $Lang, [string] $ReceiptPath, [string] $Comp = 'Gmail') {
    $label = if ($Comp -eq 'Calendar') { 'Google Calendar' } elseif ($Comp -eq 'Contacts') { 'Google Contacts' } elseif ($Comp -eq 'Chat') { 'Google Chat' } elseif ($Comp -eq 'Drive') { 'Google Drive' } else { 'Gmail' }
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    if (!(Test-Path -LiteralPath $ReceiptPath -PathType Leaf)) {
        throw "No active $label for JAWS installation has been recorded for JAWS $Version ($Lang)."
    }
    $record = Get-Content -LiteralPath $ReceiptPath -Raw | ConvertFrom-Json
    foreach ($file in $record.Files) {
        $active = Join-Path $settings $file.Name
        $activeHash = $null
        if (Test-Path -LiteralPath $active -PathType Leaf) {
            $activeHash = (Get-FileHash -LiteralPath $active).Hash
        }
        if (!$Force -and $activeHash -cne $file.StandaloneHash -and $activeHash -cne $file.OriginalHash -and
            (!$file.PreviousStandaloneHash -or $activeHash -cne $file.PreviousStandaloneHash)) {
            throw "The $label file was edited after installation: $active"
        }
        if ($file.OriginalHash) {
            Assert-FileHash (Join-Path $record.Backup $file.Name) $file.OriginalHash
        }
    }
    Restore-OriginalFiles $settings $record
    if ($Comp -eq 'Gmail') {
        $confirmHelper = Join-Path $settings 'GmailConfirmSend.ps1'
        if (Test-Path -LiteralPath $confirmHelper -PathType Leaf) {
            Remove-Item -LiteralPath $confirmHelper -Force -ErrorAction SilentlyContinue
        }
    }
    if ($Comp -eq 'Drive' -and $record.PSObject.Properties['ConfigNamesState'] -and $record.ConfigNamesState) {
        Restore-DriveConfigNamesMapping $settings $record.ConfigNamesState
    }
    Remove-Item -LiteralPath $ReceiptPath -Force
    Write-Output "Restored the previous $label scripts for JAWS $Version ($Lang). Restart JAWS to load them."
}

function Test-JawsDefaultJsdHas([string] $Version, [string] $Lang, [string] $FunctionName) {
    $jsdCandidates = @(
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Scripts\$Lang\default.jsd"),
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Scripts\enu\default.jsd"),
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Settings\$Lang\default.jsd"),
        (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Settings\enu\default.jsd")
    )
    foreach ($p in $jsdCandidates) {
        if (Test-Path -LiteralPath $p -PathType Leaf) {
            return [bool](Select-String -LiteralPath $p -Pattern ("(?im)^:function\s+" + [regex]::Escape($FunctionName) + "\b") -Quiet)
        }
    }
    return ([int]$Version -ge 2025)
}

function Get-JslParamNames([string] $ParamList) {
    $names = New-Object System.Collections.Generic.List[string]
    if ([string]::IsNullOrWhiteSpace($ParamList)) { return @() }
    foreach ($part in ($ParamList -split ',')) {
        $m = [regex]::Match($part.Trim(), '([A-Za-z_][A-Za-z0-9_]*)\s*$')
        if ($m.Success) { $names.Add($m.Groups[1].Value) }
    }
    return $names.ToArray()
}

function Test-JslHasDefinition([string] $Source, [string] $Kind, [string] $Name) {
    $esc = [regex]::Escape($Name)
    if ($Kind -eq 'Script') {
        return [bool]([regex]::IsMatch($Source, "(?ims)^[ \t]*Script\s+$esc\s*\("))
    }
    return [bool]([regex]::IsMatch($Source, "(?ims)^[ \t]*(?:(?:void|int|string|object|handle)\s+)?function\s+$esc\s*\("))
}

function Remove-JslDefinition([string] $Source, [string] $Kind, [string] $Name) {
    $esc = [regex]::Escape($Name)
    if ($Kind -eq 'Script') {
        return [regex]::Replace($Source, "(?ims)^[ \t]*Script\s+$esc\s*\([^)]*\).*?^[ \t]*EndScript[ \t]*(?:\r?\n)?", '')
    }
    return [regex]::Replace($Source, "(?ims)^[ \t]*(?:(?:void|int|string|object|handle)\s+)?function\s+$esc\s*\([^)]*\).*?^[ \t]*EndFunction[ \t]*(?:\r?\n)?", '')
}

function Get-JslPrototypeFromSource([string] $Source, [string] $Name) {
    $esc = [regex]::Escape($Name)
    $m = [regex]::Match($Source, "(?ims)^[ \t]*((?:(?:void|int|string|object|handle)\s+)?function\s+$esc\s*\([^)]*\))")
    if (!$m.Success) { return $null }
    $sig = [regex]::Replace($m.Groups[1].Value.Trim(), '\s+', ' ')
    return "prototype $sig"
}

function Inject-JslHookIntoVendor([string] $Vendor, [string] $Kind, [string] $Name, [string] $Position, [scriptblock] $HookFactory) {
    $esc = [regex]::Escape($Name)
    $pattern = if ($Kind -eq 'Script') {
        "(?ims)^([ \t]*Script\s+$esc\s*\(([^)]*)\)[ \t]*\r?\n)(.*?)(^[ \t]*EndScript[ \t]*)"
    } else {
        "(?ims)^([ \t]*(?:(?:void|int|string|object|handle)\s+)?function\s+$esc\s*\(([^)]*)\)[ \t]*\r?\n)(.*?)(^[ \t]*EndFunction[ \t]*)"
    }
    $m = [regex]::Match($Vendor, $pattern)
    if (!$m.Success) { return $null }
    $header = $m.Groups[1].Value
    $params = @(Get-JslParamNames $m.Groups[2].Value)
    $body = $m.Groups[3].Value
    $footer = $m.Groups[4].Value
    $hook = (& $HookFactory $params)
    if (!$hook) { return $Vendor }
    if ($Position -eq 'End') {
        $body = [regex]::Replace($body, '(?im)^([ \t]*)(return\b)', "`$1$hook`n`$1`$2")
        $replacement = "$header$body$hook`n$footer"
    } else {
        $replacement = "$header$hook`n$body$footer"
    }
    return $Vendor.Substring(0, $m.Index) + $replacement + $Vendor.Substring($m.Index + $m.Length)
}

function Build-MergedSource([string] $VendorSourcePath, [string] $Version, [string] $Lang) {
    $prototype = ((Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailStandalone.jss') -Raw) + "`n" +
        (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailActions.jss') -Raw) + "`n" +
        (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailList.jss') -Raw) + "`n" +
        (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailReaderRv.jss') -Raw) + "`n" +
        (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailHelp.jss') -Raw) + "`n" +
        (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailLearn.jss') -Raw) + "`n" +
        (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjBugReport.jss') -Raw)).Replace("`r`n", "`n")

    if ($VendorSourcePath) {
        $vendor = [IO.File]::ReadAllText($VendorSourcePath)
    } else {
        $vendor = @"
; Fallback base wrapper when JAWS $Version does not ship a vendor Gmail.jss.
include "hjConst.jsh"
include "common.jsm"

script ScriptFileName()
ScriptAndAppNames("Gmail standalone $scriptVersion")
EndScript
"@
    }

    $vendor = $vendor.Replace("`r`n", "`n")
    $identity = 'ScriptAndAppNames(msgGMailAppName)'
    if ($vendor.Contains($identity)) {
        $vendor = $vendor.Replace($identity, "ScriptAndAppNames(`"Gmail standalone $scriptVersion`")")
    } elseif ($vendor -notmatch 'ScriptAndAppNames\(') {
        $vendor = $vendor + "`nscript ScriptFileName()`nScriptAndAppNames(`"Gmail standalone $scriptVersion`")`nEndScript`n"
    }

    $hasVendorHelpers = ($vendor -match 'function GetGMailFocusedMessageGrid') -and
        ($vendor -match 'function VirtualizeConversationMessage')
    $hasUnrestrictedXml = Test-JawsDefaultJsdHas $Version $Lang 'GetFSXMLDomDocUnrestricted'
    $hasIa2Attr = Test-JawsDefaultJsdHas $Version $Lang 'GetObjectIA2Attribute'

    # Ensure required headers/imports exist (JAWS 2024-2026 Gmail.jss omits common.jsm and FSXMLDomFunctions.jsd).
    $requiredDirectives = New-Object System.Collections.Generic.List[string]
    if ($vendor -notmatch '(?im)^\s*include\s+"hjConst\.jsh"') { $requiredDirectives.Add('include "hjConst.jsh"') }
    if ($vendor -notmatch '(?im)^\s*include\s+"common\.jsm"') { $requiredDirectives.Add('include "common.jsm"') }
    if ($vendor -notmatch '(?im)^\s*import\s+"FSXMLDomFunctions\.jsd"') {
        $fsXmlJsd = @(
            (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Scripts\$Lang\FSXmlDomFunctions.jsd"),
            (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Scripts\enu\FSXmlDomFunctions.jsd"),
            (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Settings\$Lang\FSXmlDomFunctions.jsd"),
            (Join-Path $env:ProgramData "Freedom Scientific\JAWS\$Version\Settings\enu\FSXmlDomFunctions.jsd")
        ) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
        if ($fsXmlJsd) { $requiredDirectives.Add('import "FSXMLDomFunctions.jsd"') }
    }
    if (!$hasVendorHelpers) {
        if ($vendor -notmatch '(?im)^\s*include\s+"MSAAconst\.jsh"') { $requiredDirectives.Add('include "MSAAconst.jsh"') }
        if ($vendor -notmatch '(?im)^\s*include\s+"UIA\.jsh"') { $requiredDirectives.Add('include "UIA.jsh"') }
        if ($vendor -notmatch '(?im)^\s*import\s+"UIA\.jsd"') { $requiredDirectives.Add('import "UIA.jsd"') }
    }
    # Explicit prototypes protect compilation when a user's Settings\<lang>\DEFAULT.JSD (e.g. Leasey) shadows ProgramData\default.jsd.
    $protoLines = @(
        'prototype object function GetFSXMLDomDoc(optional string byRef XMLString)',
        'prototype object function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)',
        'prototype object function GetFSXMLElementNode(optional int depth)',
        'prototype string function GetXMLDomNodeText(object node)',
        'prototype string function GetObjectIA2Attribute(string attributeName, optional int level)'
    )
    $directiveBlock = (($requiredDirectives + $protoLines) -join "`n") + "`n"
    $allDirectives = [regex]::Matches($vendor, '(?im)^[ \t]*(?:include|import|use)\s+"[^"]+"\s*\n')
    if ($allDirectives.Count -gt 0) {
        $lastDir = $allDirectives[$allDirectives.Count - 1]
        $pos = $lastDir.Index + $lastDir.Length
        $vendor = $vendor.Insert($pos, $directiveBlock)
    } else {
        $vendor = $directiveBlock + $vendor
    }

    if (!$hasUnrestrictedXml) {
        $vendor = $vendor + @"

object function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)
return GetFSXMLDomDoc(XMLString)
EndFunction
"@
    }
    if (!$hasIa2Attr) {
        $vendor = $vendor + @"

string function GetObjectIA2Attribute(string attributeName, optional int level)
return cscNull
EndFunction
"@
    }
    if ($vendor -notmatch '(?im)\bfunction\s+GMailAppendContextPart\b') {
        $vendor = $vendor + @"

string function GMailAppendContextPart(string sText, string sPart)
if !sPart return sText endIf
if !sText return sPart endIf
return sText + ", " + sPart
EndFunction
"@
    }

    if (!$hasVendorHelpers) {
        $compatSource = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GmailCompat.jss') -Raw).Replace("`r`n", "`n")
        foreach ($compatMatch in [regex]::Matches($compatSource, '(?im)^[ \t]*(?:(?:void|int|string|object|handle)\s+)?function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(')) {
            $compatName = $compatMatch.Groups[1].Value
            if (Test-JslHasDefinition $vendor 'Function' $compatName) {
                $compatSource = Remove-JslDefinition $compatSource 'Function' $compatName
            }
        }
        $vendor = $vendor + "`n" + $compatSource
    }

    $focusGuard = 'if GfjHandleInstantDeleteFocus() || GfjQuietManagementFocus() || GfjQuietBackSpeech() || GfjQuietListSpeech() || GfjCheckConversationHeading() return true endIf'
    $focusHook = "int nChangeDepth)`nif nChangeDepth == 5"
    if ($vendor.IndexOf($focusHook) -ge 0 -and $vendor.IndexOf($focusHook) -eq $vendor.LastIndexOf($focusHook)) {
        $vendor = $vendor.Replace($focusHook, "int nChangeDepth)`n$focusGuard`nif nChangeDepth == 5")
    } elseif ($vendor -match '(?ims)^[ \t]*int\s+function\s+FocusRedirectedOnFocusChangedEventEx\s*\([^)]*\)\s*\n') {
        $vendor = [regex]::Replace(
            $vendor,
            '(?ims)^([ \t]*int\s+function\s+FocusRedirectedOnFocusChangedEventEx\s*\([^)]*\)\s*\n)',
            "`$1$focusGuard`n",
            1
        )
    } else {
        $vendor = $vendor + @"

int function FocusRedirectedOnFocusChangedEventEx (
	handle hwndFocus, int nObject, int nChild,
	handle hwndPrevFocus, int nPrevObject, int nPrevChild,
	int nChangeDepth)
$focusGuard
return FocusRedirectedOnFocusChangedEventEx (hwndFocus, nObject, nChild, hwndPrevFocus, nPrevObject, nPrevChild, nChangeDepth)
EndFunction
"@
    }

    $speechGuard = 'if GfjQuietManagementFocus() || (nLevel == 0 && GfjQuietBackSpeech()) || GfjQuietListSpeech(nLevel) return endIf'
    $speechHook = 'void function SayObjectTypeAndText(optional int nLevel, int includeContainerName, int drawHighLight)'
    if ($vendor.IndexOf($speechHook) -ge 0 -and $vendor.IndexOf($speechHook) -eq $vendor.LastIndexOf($speechHook)) {
        $vendor = $vendor.Replace($speechHook, "$speechHook`n$speechGuard")
        $vendor = Inject-JslHookIntoVendor $vendor 'Function' 'SayObjectTypeAndText' 'End' {
            param($p)
            $lvl = if ($p.Count -ge 1) { $p[0] } else { '0' }
            "if $lvl == 0 GfjSpeakDraftRecipientsContext() endIf"
        }
    } elseif (Test-JslHasDefinition $vendor 'Function' 'SayObjectTypeAndText') {
        $vendor = Inject-JslHookIntoVendor $vendor 'Function' 'SayObjectTypeAndText' 'Start' {
            param($p)
            $lvl = if ($p.Count -ge 1) { $p[0] } else { '0' }
            "if GfjQuietManagementFocus() || ($lvl == 0 && GfjQuietBackSpeech()) || GfjQuietListSpeech($lvl) return endIf"
        }
        $vendor = Inject-JslHookIntoVendor $vendor 'Function' 'SayObjectTypeAndText' 'End' {
            param($p)
            $lvl = if ($p.Count -ge 1) { $p[0] } else { '0' }
            "if $lvl == 0 GfjSpeakDraftRecipientsContext() endIf"
        }
    } else {
        $vendor = $vendor + @"

$speechHook
$speechGuard
SayObjectTypeAndText(nLevel, includeContainerName, drawHighLight)
if nLevel == 0 GfjSpeakDraftRecipientsContext() endIf
EndFunction
"@
    }

    if ($hasVendorHelpers) {
        $readHook = "if messageLevel == 0`n`t;The focus is on the message itself"
        if ($vendor.IndexOf($readHook) -lt 0 -or $vendor.IndexOf($readHook) -ne $vendor.LastIndexOf($readHook)) {
            throw 'The installed Gmail reader hook differs from the version supported by this build.'
        }
        $vendor = $vendor.Replace($readHook, "if messageLevel == 0`n`tif GfjOpeningReader() return true endIf`n`tif GfjBeginAutoBodyRead() return true endIf`n`t;The focus is on the message itself")
        # Prevent transient focus loss during reader open from devirtualizing and turning VPC off mid-open.
        $vendor = [regex]::Replace(
            $vendor,
            '(?m)^([ \t]*if\s+gbConversationMessageIsVirtualized\s*&&\s*!IsFocusOnMenu\(\))([ \t]*\n[ \t]*DevirtualizeConversationMessage\(\))',
            '$1 && !GfjOpeningReader()$2',
            1
        )
        # Prevent repeated focus events on an already-restricted shell from re-running GfjBeginAutoBodyRead and resetting cursor to line 1.
        if ($vendor -notmatch 'giVirtualizedConversationMessageID\s*==\s*messageID\s*&&\s*IsVirtualPCCursor\(\)') {
            $sameShellGuard = "if gbConversationMessageIsVirtualized && giVirtualizedConversationMessageID == messageID && IsVirtualPCCursor() && IsVirtualDocumentViewRestricted()`n`tif messageLevel == 0 return true endIf`n`treturn false`nendIf`n"
            $virtCheckHook = "if !gbConversationMessageIsVirtualized || giVirtualizedConversationMessageID != messageID"
            if ($vendor.IndexOf($virtCheckHook) -gt 0 -and $vendor.IndexOf($virtCheckHook) -eq $vendor.LastIndexOf($virtCheckHook)) {
                $vendor = $vendor.Replace($virtCheckHook, "$sameShellGuard$virtCheckHook")
            }
        }
        # Inject the inline-draft guard strictly at the start of the conversation-focus function containing $readHook
        # (never matching VirtualizeConversationMessage, and with zero reliance on vendor local variable names).
        $readPos = $vendor.IndexOf('if GfjOpeningReader() return true endIf')
        if ($readPos -gt 0) {
            $beforeRead = $vendor.Substring(0, $readPos)
            $fnMatches = [regex]::Matches($beforeRead, '(?ims)^[ \t]*(?:int\s+)?function\s+[A-Za-z_][A-Za-z0-9_]*\s*\([^)]*\)[ \t]*\n')
            if ($fnMatches.Count -gt 0) {
                $targetFn = $fnMatches[$fnMatches.Count - 1]
                $insertAt = $targetFn.Index + $targetFn.Length
                $vendor = $vendor.Insert($insertAt, "if GfjHandleInlineDraftFocus() return false endIf`n")
            }
        }
        $quickNavPattern = '(?im)^([ \t]*void\s+function\s+SetQuickNavKeyModeForConversationMessage\s*\([^\r\n]*\)\s*\n)'
        if ([regex]::Matches($vendor, $quickNavPattern).Count -ne 1) {
            throw 'The installed Gmail Quick Navigation hook differs from the version supported by this build.'
        }
        $vendor = [regex]::Replace($vendor, $quickNavPattern, "`$1if GfjHandleQuickNavKeyMode() return endIf`n", 1)
    }

    # Merge any standard JAWS event/script overrides that the installed vendor Gmail.jss also defines,
    # preventing duplicate-definition errors across newer JAWS 2027+ updates while preserving both layers.
    $vendorHooks = @(
        @{ Kind = 'Function'; Name = 'VirtualizeConversationMessage'; Position = 'Start'; Factory = { param($p) "if GfjDeferShellVirtualize($($p[0])) return true endIf" } },
        @{ Kind = 'Function'; Name = 'RestoreConversationMessageRestriction'; Position = 'Start'; Factory = { param($p) 'if GfjRestoreKnownReaderBody() return endIf' } },
        @{ Kind = 'Function'; Name = 'AutoStartEvent'; Position = 'End'; Factory = { param($p) 'GfjOnAutoStart()' } },
        @{ Kind = 'Function'; Name = 'AutoFinishEvent'; Position = 'Start'; Factory = { param($p) 'GfjOnAutoFinish()' } },
        @{ Kind = 'Function'; Name = 'DocumentLoadedEvent'; Position = 'Start'; Factory = { param($p) 'if GfjHandleDocumentLoaded() return endIf' } },
        @{ Kind = 'Function'; Name = 'DocumentUpdated'; Position = 'Start'; Factory = { param($p) "GfjTraceDocumentUpdated($($p[0]), $($p[1]))" } },
        @{ Kind = 'Function'; Name = 'FormsModeEvent'; Position = 'Start'; Factory = { param($p) "if GfjHandleFormsMode($($p[0])) return endIf" } },
        @{ Kind = 'Function'; Name = 'BrailleAddObjectName'; Position = 'Start'; Factory = { param($p) "if GfjHandleBrailleObjectName($($p[0])) return true endIf" } },
        @{ Kind = 'Script';   Name = 'Enter'; Position = 'Start'; Factory = { param($p) 'if GfjHandleEnter() return endIf' } },
        @{ Kind = 'Script';   Name = 'HotKeyHelp'; Position = 'Start'; Factory = { param($p) 'if GfjHandleHotKeyHelp() return endIf' } },
        @{ Kind = 'Script';   Name = 'ScreenSensitiveHelp'; Position = 'Start'; Factory = { param($p) 'if GfjHandleScreenSensitiveHelp() return endIf' } },
        @{ Kind = 'Function'; Name = 'ShouldProcessLiveRegion'; Position = 'Start'; Factory = { param($p) "if GfjObserveSendStatus($($p[0]), `"live-filter`") return false endIf`nif (!GfjSendStatusPending() && GfjInQuietManagement(GetFocus())) || GfjMuteDeleteFeedback($($p[0])) return false endIf" } },
        @{ Kind = 'Function'; Name = 'SpeakLiveRegionEvent'; Position = 'Start'; Factory = { param($p) "if GfjObserveSendStatus($($p[0]), `"live-speech`") return true endIf`nif (!GfjSendStatusPending() && GfjInQuietManagement(GetFocus())) || GfjMuteDeleteFeedback($($p[0])) return true endIf" } },
        @{ Kind = 'Function'; Name = 'NameChangedEvent'; Position = 'Start'; Factory = { param($p) "if GfjSuppressNameChanged($($p[0]), $($p[3]), $($p[5])) return endIf" } },
        @{ Kind = 'Function'; Name = 'DescriptionChangedEvent'; Position = 'Start'; Factory = { param($p) "if GfjSuppressDescriptionChanged($($p[0]), $($p[3])) return endIf" } },
        @{ Kind = 'Function'; Name = 'ObjStateChangedEvent'; Position = 'Start'; Factory = { param($p) "if GfjQuietRowChange($($p[0]), $($p[1])) return endIf" } },
        @{ Kind = 'Function'; Name = 'ActiveItemChangedEvent'; Position = 'Start'; Factory = { param($p) "if GfjInQuietManagement($($p[0])) return endIf" } },
        @{ Kind = 'Function'; Name = 'ValueChangedEvent'; Position = 'Start'; Factory = { param($p) "if GfjInQuietManagement($($p[0])) return endIf" } },
        @{ Kind = 'Function'; Name = 'SelectionChangedEvent'; Position = 'Start'; Factory = { param($p) 'if GfjInQuietManagement(GetFocus()) || GfjInDeleteFeedback() return endIf' } },
        @{ Kind = 'Function'; Name = 'TextSelectedEvent'; Position = 'Start'; Factory = { param($p) 'if GfjInQuietManagement(GetFocus()) || GfjInDeleteFeedback() return endIf' } },
        @{ Kind = 'Function'; Name = 'FocusChangedEvent'; Position = 'Start'; Factory = { param($p) "if GfjInQuietManagement($($p[0])) return endIf" } },
        @{ Kind = 'Function'; Name = 'MSAAAlertEvent'; Position = 'Start'; Factory = { param($p) "if GetAppMainWindow($($p[0])) == GetAppMainWindow(GetFocus()) && GfjObserveSendStatus($($p[2]), `"msaa`") return endIf`nif (!GfjSendStatusPending() && GfjInQuietManagement($($p[0]))) || (GetAppMainWindow($($p[0])) == GetAppMainWindow(GetFocus()) && GfjMuteDeleteFeedback($($p[2]))) return endIf" } },
        @{ Kind = 'Function'; Name = 'UIANotificationEvent'; Position = 'Start'; Factory = { param($p) "if GfjObserveSendStatus($($p[2]), `"uia`") return endIf`nif (!GfjSendStatusPending() && GfjInQuietManagement(GetFocus())) || GfjMuteDeleteFeedback($($p[2])) return endIf" } }
    )
    foreach ($hookSpec in $vendorHooks) {
        if (Test-JslHasDefinition $vendor $hookSpec.Kind $hookSpec.Name) {
            # Avoid double-hooking AutoFinishEvent or RestoreConversationMessageRestriction when GmailCompat.jss was already merged.
            if ($hookSpec.Name -eq 'AutoFinishEvent' -and $vendor -match '(?im)\bGfjOnAutoFinish\s*\(') {
                continue
            }
            if ($hookSpec.Name -eq 'RestoreConversationMessageRestriction' -and $vendor -match '(?im)\bGfjRestoreKnownReaderBody\s*\(') {
                continue
            }
            if ($hookSpec.Name -eq 'VirtualizeConversationMessage' -and $vendor -match '(?im)\bGfjDeferShellVirtualize\s*\(') {
                continue
            }
            if ($hookSpec.Name -eq 'VirtualizeConversationMessage' -and $vendor -match '(?im)^[ \t]*void\s+function\s+VirtualizeConversationMessage\b') {
                $hookSpec = @{ Kind = 'Function'; Name = 'VirtualizeConversationMessage'; Position = 'Start'; Factory = { param($p) "if GfjDeferShellVirtualize($($p[0])) return endIf" } }
            }
            $updatedVendor = Inject-JslHookIntoVendor $vendor $hookSpec.Kind $hookSpec.Name $hookSpec.Position $hookSpec.Factory
            if ($null -ne $updatedVendor) {
                $vendor = $updatedVendor
                $prototype = Remove-JslDefinition $prototype $hookSpec.Kind $hookSpec.Name
            }
        }
    }

    # Emit forward prototypes for any Gfj* helpers invoked from the vendor section (which precedes $prototype).
    $gfjForwardProtos = New-Object System.Collections.Generic.List[string]
    $seenGfjProtos = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($cm in [regex]::Matches($vendor, '\b(Gfj[A-Za-z0-9_]+)\s*\(')) {
        $fnName = $cm.Groups[1].Value
        if ($seenGfjProtos.Contains($fnName)) { continue }
        $null = $seenGfjProtos.Add($fnName)
        if ($vendor -match "(?im)^[ \t]*prototype\b[^\r\n]*\b$([regex]::Escape($fnName))\s*\(") { continue }
        $protoLine = Get-JslPrototypeFromSource $prototype $fnName
        if ($protoLine) { $gfjForwardProtos.Add($protoLine) }
    }
    if ($gfjForwardProtos.Count -gt 0) {
        $fwdBlock = ($gfjForwardProtos -join "`n") + "`n"
        $dirMatches = [regex]::Matches($vendor, '(?im)^[ \t]*(?:include|import|use)\s+"[^"]+"\s*\n')
        if ($dirMatches.Count -gt 0) {
            $lastD = $dirMatches[$dirMatches.Count - 1]
            $vendor = $vendor.Insert($lastD.Index + $lastD.Length, $fwdBlock)
        } else {
            $vendor = $fwdBlock + $vendor
        }
    }

    return ($vendor + "`r`n" + $prototype)
}

function Merge-MyExtensionsJss([string] $ExistingContent) {
    $incLine = 'include "GfjRvShared.jss"'
    if ([string]::IsNullOrWhiteSpace($ExistingContent)) {
        return ($incLine + "`r`n")
    }
    if ($ExistingContent -match '(?im)^\s*include\s+"GfjRvShared\.jss"\s*$') {
        return $ExistingContent
    }
    return ($incLine + "`r`n" + $ExistingContent)
}

function Merge-ResultsViewerJkm([string] $ExistingContent, [string] $PackageJkmPath) {
    $pkgText = [IO.File]::ReadAllText($PackageJkmPath)
    if ([string]::IsNullOrWhiteSpace($ExistingContent)) {
        return $pkgText
    }
    $pkgLines = @($pkgText -split "`r?`n" | Where-Object { $_ -match '^[^;\[\s][^=]*=.+' })
    $existingKeys = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($line in ($ExistingContent -split "`r?`n")) {
        if ($line -match '^\s*([^;\[\s][^=]*?)\s*=') {
            $null = $existingKeys.Add($Matches[1].Trim())
        }
    }
    $toAdd = New-Object System.Collections.Generic.List[string]
    foreach ($line in $pkgLines) {
        if ($line -match '^\s*([^=]+?)\s*=') {
            $k = $Matches[1].Trim()
            if (!$existingKeys.Contains($k)) {
                $toAdd.Add($line.Trim())
            }
        }
    }
    if ($toAdd.Count -eq 0) {
        return $ExistingContent
    }
    $lines = New-Object System.Collections.Generic.List[string]
    $inVirtual = $false
    $inserted = $false
    foreach ($line in ($ExistingContent -split "`r?`n")) {
        if ($line -match '^\s*\[([^\]]+)\]\s*$') {
            if ($inVirtual -and !$inserted) {
                foreach ($add in $toAdd) { $lines.Add($add) }
                $inserted = $true
            }
            $inVirtual = ($Matches[1].Trim() -ieq 'virtual keys')
        }
        $lines.Add($line)
    }
    if ($inVirtual -and !$inserted) {
        foreach ($add in $toAdd) { $lines.Add($add) }
        $inserted = $true
    }
    if (!$inserted) {
        if ($lines.Count -gt 0 -and $lines[$lines.Count - 1] -ne '') { $lines.Add('') }
        $lines.Add('[virtual keys]')
        foreach ($add in $toAdd) { $lines.Add($add) }
    }
    return (($lines -join "`r`n").TrimEnd() + "`r`n")
}

function Invoke-InstallOrBuildTarget([string] $TargetMode, [string] $Version, [string] $Lang) {
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $jawsDir = Get-JawsProgramDir $Version
    $compiler = if ($jawsDir) { Join-Path $jawsDir 'scompile.exe' } else { Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$Version\scompile.exe" }
    if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
        throw "JAWS $Version script compiler not found: $compiler"
    }
    $vendorSource = Get-VendorGmailSource $Version $Lang
    $receipt = Get-ReceiptPath $Version $Lang

    $effectiveMode = $TargetMode
    if ($TargetMode -eq 'InstallOrUpdate') {
        $effectiveMode = if (Test-Path -LiteralPath $receipt -PathType Leaf) { 'Update' } else { 'Install' }
    }

    if ($effectiveMode -in 'Install', 'Update') {
        foreach ($app in 'Chrome', 'msedge', 'Gmail', 'calendar.google.com', 'contacts.google.com', 'chat.google.com') {
            $config = Join-Path $settings "$app.jcf"
            if ((Test-Path -LiteralPath $config) -and (Select-String -LiteralPath $config -Pattern '^\s*AppSettingsEnabled\s*=\s*0\s*$' -Quiet)) {
                Write-Warning "JAWS $Version ($Lang) has customized settings disabled for $app. Check Manage Application Settings before testing shortcuts."
            }
        }
    }

    if ($effectiveMode -eq 'Install' -and (Test-Path -LiteralPath $receipt -PathType Leaf)) {
        throw "Gmail for JAWS is already installed for JAWS $Version ($Lang). Use -Mode Update or -Mode InstallOrUpdate."
    }

    $previous = $null
    if ($effectiveMode -eq 'Update') {
        if (!(Test-Path -LiteralPath $receipt -PathType Leaf)) {
            throw "Install Gmail for JAWS for JAWS $Version ($Lang) before updating it."
        }
        $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
        if (!$Force) {
            foreach ($file in $previous.Files) {
                Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
                if ($file.OriginalHash) {
                    $original = Join-Path $previous.Backup $file.Name
                    # Repair earlier receipts only when the active file is exactly the recorded original.
                    if (!(Test-Path -LiteralPath $original) -and $file.StandaloneHash -ceq $file.OriginalHash) {
                        Copy-Item -LiteralPath (Join-Path $settings $file.Name) -Destination $original
                    }
                    Assert-FileHash $original $file.OriginalHash
                }
            }
        }
    }

    $scriptingFiles = 'GmailCompat.jss', 'GmailStandalone.jss', 'GmailActions.jss', 'GmailList.jss', 'GmailReaderRv.jss', 'GmailHelp.jss', 'GmailLearn.jss', 'GfjBugReport.jss', 'GmailStandalone.jkm'
    foreach ($file in @($scriptingFiles | ForEach-Object { Join-Path $PSScriptRoot $_ })) {
        if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Required build file missing: $file" }
    }

    New-Item -ItemType Directory -Path $compilerSettings -Force | Out-Null
    $id = [Guid]::NewGuid().ToString('N')
    $source = Join-Path $compilerSettings "GfjStandalone$id.jss"
    $binary = Join-Path $compilerSettings "GfjStandalone$id.jsb"
    $keymap = Join-Path $PSScriptRoot 'GmailStandalone.jkm'
    $merged = Build-MergedSource $vendorSource $Version $Lang

    try {
        [IO.File]::WriteAllText($source, $merged, [Text.UTF8Encoding]::new($false))
        & $compiler $source
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
            throw "JAWS $Version could not compile Gmail for JAWS."
        }

        $build = Join-Path $PSScriptRoot "build"
        New-Item -ItemType Directory -Path $build -Force | Out-Null
        Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'Gmail.jsb') -Force
        Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'Gmail.jkm') -Force
        if ($IncludeResultsViewer) {
            $rvSharedSrc = Join-Path $PSScriptRoot 'GfjRvShared.jss'
            $rvJkmSrc = Join-Path $PSScriptRoot 'ResultsViewer.jkm'
            if (!(Test-Path -LiteralPath $rvSharedSrc -PathType Leaf) -or !(Test-Path -LiteralPath $rvJkmSrc -PathType Leaf)) {
                throw "Required Results Viewer files missing (GfjRvShared.jss / ResultsViewer.jkm)."
            }
            Copy-Item -LiteralPath $rvSharedSrc -Destination (Join-Path $build 'GfjRvShared.jss') -Force
            Copy-Item -LiteralPath $rvJkmSrc -Destination (Join-Path $build 'ResultsViewer.jkm') -Force
            $buildMyExt = Join-Path $build 'myExtensions.jss'
            [IO.File]::WriteAllText($buildMyExt, 'include "GfjRvShared.jss"' + "`r`n", [Text.UTF8Encoding]::new($false))
            & $compiler $buildMyExt
            if ($LASTEXITCODE -or !(Test-Path -LiteralPath (Join-Path $build 'myExtensions.jsb') -PathType Leaf)) {
                throw "JAWS $Version could not compile cooperative myExtensions.jss."
            }
        }
        if ($effectiveMode -eq 'Build') {
            Write-Output "Built Gmail for JAWS $scriptVersion for JAWS $Version ($Lang) in $build. Active JAWS scripts were left in place."
            return
        }

        New-Item -ItemType Directory -Path $settings -Force | Out-Null
        $snapshot = Join-Path $stateDirectory $id
        New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
        $backup = $snapshot
        if ($previous) { $backup = $previous.Backup }
        $outputs = @{ 'Gmail.jss' = $source; 'Gmail.jsb' = $binary; 'Gmail.jkm' = $keymap }
        $installNames = New-Object System.Collections.Generic.List[string]
        foreach ($n in $names) { $installNames.Add($n) }
        $rvTempDir = $null
        if ($IncludeResultsViewer) {
            $rvSharedSrc = Join-Path $PSScriptRoot 'GfjRvShared.jss'
            $rvJkmSrc = Join-Path $PSScriptRoot 'ResultsViewer.jkm'
            $rvTempDir = Join-Path $env:TEMP ("gfj-rv-stage-" + $id)
            New-Item -ItemType Directory -Path $rvTempDir -Force | Out-Null
            $stagedShared = Join-Path $rvTempDir 'GfjRvShared.jss'
            Copy-Item -LiteralPath $rvSharedSrc -Destination $stagedShared -Force
            $rvSharedText = [IO.File]::ReadAllText($rvSharedSrc)
            $existingMyExtPath = Join-Path $settings 'myExtensions.jss'
            $existingMyExt = if (Test-Path -LiteralPath $existingMyExtPath -PathType Leaf) { [IO.File]::ReadAllText($existingMyExtPath) } else { '' }
            $mergedMyExt = Merge-MyExtensionsJss $existingMyExt
            $stagedMyExt = Join-Path $rvTempDir 'myExtensions.jss'
            # Inline GfjRvShared.jss for out-of-profile staging compilation so scompile.exe always
            # compiles the exact packaged shared module (not a stale copy in Settings\enu or an empty include),
            # then restore the clean cooperative include "GfjRvShared.jss" in myExtensions.jss.
            $compileMyExt = $mergedMyExt.Replace('include "GfjRvShared.jss"', $rvSharedText)
            [IO.File]::WriteAllText($stagedMyExt, $compileMyExt, [Text.UTF8Encoding]::new($false))
            & $compiler $stagedMyExt
            $stagedMyExtB = Join-Path $rvTempDir 'myExtensions.jsb'
            if ($LASTEXITCODE -or !(Test-Path -LiteralPath $stagedMyExtB -PathType Leaf) -or (Get-Item -LiteralPath $stagedMyExtB).Length -lt 4000) {
                throw "JAWS $Version could not compile cooperative myExtensions.jss (missing or empty myExtensions.jsb)."
            }
            [IO.File]::WriteAllText($stagedMyExt, $mergedMyExt, [Text.UTF8Encoding]::new($false))
            $existingRvJkmPath = Join-Path $settings 'ResultsViewer.jkm'
            $existingRvJkm = if (Test-Path -LiteralPath $existingRvJkmPath -PathType Leaf) { [IO.File]::ReadAllText($existingRvJkmPath) } else { '' }
            $mergedRvJkm = Merge-ResultsViewerJkm $existingRvJkm $rvJkmSrc
            $stagedRvJkm = Join-Path $rvTempDir 'ResultsViewer.jkm'
            [IO.File]::WriteAllText($stagedRvJkm, $mergedRvJkm, [Text.UTF8Encoding]::new($false))
            $outputs['GfjRvShared.jss'] = $stagedShared
            $outputs['myExtensions.jss'] = $stagedMyExt
            $outputs['myExtensions.jsb'] = $stagedMyExtB
            $outputs['ResultsViewer.jkm'] = $stagedRvJkm
            foreach ($rn in @('GfjRvShared.jss', 'myExtensions.jss', 'myExtensions.jsb', 'ResultsViewer.jkm')) {
                $installNames.Add($rn)
            }
        }
        $files = foreach ($name in $installNames) {
            $priorHash = $null
            $active = Join-Path $settings $name
            if (Test-Path -LiteralPath $active -PathType Leaf) {
                $copy = Join-Path $snapshot $name
                Copy-Item -LiteralPath $active -Destination $copy
                $priorHash = (Get-FileHash -LiteralPath $copy).Hash
                Assert-FileHash $active $priorHash
            }
            $originalHash = $priorHash
            $previousStandaloneHash = $null
            if ($previous) {
                $priorEntry = $previous.Files | Where-Object { $_.Name -eq $name } | Select-Object -First 1
                if ($priorEntry) {
                    $originalHash = $priorEntry.OriginalHash
                    $previousStandaloneHash = $priorEntry.StandaloneHash
                } elseif ($priorHash) {
                    # An update can start managing an existing optional viewer file.
                    # Keep its pre-update bytes in the original backup before discarding the snapshot.
                    $original = Join-Path $backup $name
                    if (!(Test-Path -LiteralPath $original)) {
                        Copy-Item -LiteralPath $copy -Destination $original
                    }
                    Assert-FileHash $original $priorHash
                }
            }
            Copy-Item -LiteralPath $outputs[$name] -Destination $active -Force
            [ordered]@{
                Name = $name
                OriginalHash = $originalHash
                PreviousStandaloneHash = $previousStandaloneHash
                StandaloneHash = (Get-FileHash -LiteralPath $active).Hash
            }
        }
        if ($previous) {
            $files = @($files) + @($previous.Files | Where-Object { $_.Name -notin $installNames })
        }
        if ($rvTempDir -and (Test-Path -LiteralPath $rvTempDir)) {
            Remove-Item -LiteralPath $rvTempDir -Recurse -Force -ErrorAction SilentlyContinue
        }
        $confirmHelperSrc = Join-Path $PSScriptRoot 'GmailConfirmSend.ps1'
        if (Test-Path -LiteralPath $confirmHelperSrc -PathType Leaf) {
            Copy-Item -LiteralPath $confirmHelperSrc -Destination (Join-Path $settings 'GmailConfirmSend.ps1') -Force
        }
        $record = [ordered]@{
            Version = $scriptVersion
            JawsVersion = $Version
            Language = $Lang
            Backup = $backup
            InstalledAt = (Get-Date).ToString('o')
            Files = $files
        }
        Set-Content -LiteralPath $receipt -Value ($record | ConvertTo-Json -Depth 4) -Encoding UTF8
        if ($previous -and (Test-Path -LiteralPath $snapshot)) {
            Remove-Item -LiteralPath $snapshot -Recurse -Force
        }
        Write-Output "Installed Gmail for JAWS $scriptVersion for JAWS $Version ($Lang). Previous files are backed up in $backup."
        Write-Output "Restart JAWS $Version to load the scripts."
    } finally {
        foreach ($temp in $source, $binary) {
            if (Test-Path -LiteralPath $temp -PathType Leaf) { Remove-Item -LiteralPath $temp -Force }
        }
    }
}

function Build-ContactsSource([string] $Version, [string] $Lang) {
    $conDir = Join-Path $PSScriptRoot 'contacts'
    $corePath = Join-Path $conDir 'GconCore.jss'
    $actionsPath = Join-Path $conDir 'GconActions.jss'
    $helpPath = Join-Path $conDir 'GconHelp.jss'
    $learnPath = Join-Path $conDir 'GconLearn.jss'
    foreach ($p in $corePath, $actionsPath, $helpPath, $learnPath) {
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Required Contacts build file missing: $p" }
    }
    $core = (Get-Content -LiteralPath $corePath -Raw).Replace("`r`n", "`n")
    $actions = (Get-Content -LiteralPath $actionsPath -Raw).Replace("`r`n", "`n")
    $help = (Get-Content -LiteralPath $helpPath -Raw).Replace("`r`n", "`n")
    $learn = (Get-Content -LiteralPath $learnPath -Raw).Replace("`r`n", "`n")
    $shims = ""
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetFSXMLDomDocUnrestricted')) {
        $shims += "`nobject function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)`nreturn GetFSXMLDomDoc(XMLString)`nEndFunction`n"
    }
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetObjectIA2Attribute')) {
        $shims += "`nstring function GetObjectIA2Attribute(string attributeName, optional int level)`nreturn cscNull`nEndFunction`n"
    }
    $bugReport = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjBugReport.jss') -Raw).Replace("`r`n", "`n")
    return ($core.TrimEnd() + $shims + "`r`n`r`n" + $actions.TrimStart().TrimEnd() + "`r`n`r`n" + $help.TrimStart().TrimEnd() + "`r`n`r`n" + $learn.TrimStart().TrimEnd() + "`r`n`r`n" + $bugReport.TrimStart())
}

function Invoke-ContactsInstallOrBuildTarget([string] $TargetMode, [string] $Version, [string] $Lang) {
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $jawsDir = Get-JawsProgramDir $Version
    $compiler = if ($jawsDir) { Join-Path $jawsDir 'scompile.exe' } else { Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$Version\scompile.exe" }
    if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
        throw "JAWS $Version script compiler not found: $compiler"
    }
    $receipt = Get-ReceiptPath $Version $Lang 'Contacts'
    $effectiveMode = $TargetMode
    if ($TargetMode -eq 'InstallOrUpdate') {
        $effectiveMode = if (Test-Path -LiteralPath $receipt -PathType Leaf) { 'Update' } else { 'Install' }
    }
    if ($effectiveMode -eq 'Install' -and (Test-Path -LiteralPath $receipt -PathType Leaf)) {
        throw "Google Contacts for JAWS is already installed for JAWS $Version ($Lang). Use -Mode Update or -Mode InstallOrUpdate."
    }
    $previous = $null
    if ($effectiveMode -eq 'Update') {
        if (!(Test-Path -LiteralPath $receipt -PathType Leaf)) {
            throw "Install Google Contacts for JAWS for JAWS $Version ($Lang) before updating it."
        }
        $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
        if (!$Force) {
            foreach ($file in $previous.Files) {
                Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
                if ($file.OriginalHash) {
                    Assert-FileHash (Join-Path $previous.Backup $file.Name) $file.OriginalHash
                }
            }
        }
    }
    $conDir = Join-Path $PSScriptRoot 'contacts'
    $keymap = Join-Path $conDir 'contacts.google.com.jkm'
    if (!(Test-Path -LiteralPath $keymap -PathType Leaf)) { throw "Required Contacts keymap missing: $keymap" }

    New-Item -ItemType Directory -Path $compilerSettings -Force | Out-Null
    $id = [Guid]::NewGuid().ToString('N')
    $source = Join-Path $compilerSettings "GconStandalone$id.jss"
    $binary = Join-Path $compilerSettings "GconStandalone$id.jsb"
    $merged = Build-ContactsSource $Version $Lang

    try {
        [IO.File]::WriteAllText($source, $merged, [Text.UTF8Encoding]::new($false))
        & $compiler $source
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
            throw "JAWS $Version could not compile Google Contacts for JAWS."
        }

        $build = Join-Path $PSScriptRoot 'build'
        New-Item -ItemType Directory -Path $build -Force | Out-Null
        Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'contacts.google.com.jsb') -Force
        Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'contacts.google.com.jkm') -Force
        if ($effectiveMode -eq 'Build') {
            Write-Output "Built Google Contacts for JAWS $scriptVersion for JAWS $Version ($Lang) in $build. Active JAWS scripts were left in place."
            return
        }

        New-Item -ItemType Directory -Path $settings -Force | Out-Null
        $snapshot = Join-Path $stateDirectory ("con-" + $id)
        New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
        $backup = $snapshot
        if ($previous) { $backup = $previous.Backup }
        $outputs = @{
            'contacts.google.com.jss' = $source
            'contacts.google.com.jsb' = $binary
            'contacts.google.com.jkm' = $keymap
        }
        $files = foreach ($name in $contactsNames) {
            $priorHash = $null
            $active = Join-Path $settings $name
            if (Test-Path -LiteralPath $active -PathType Leaf) {
                $copy = Join-Path $snapshot $name
                Copy-Item -LiteralPath $active -Destination $copy
                $priorHash = (Get-FileHash -LiteralPath $copy).Hash
                Assert-FileHash $active $priorHash
            }
            $originalHash = $priorHash
            $previousStandaloneHash = $null
            if ($previous) {
                $priorEntry = $previous.Files | Where-Object { $_.Name -eq $name } | Select-Object -First 1
                $originalHash = $priorEntry.OriginalHash
                $previousStandaloneHash = $priorEntry.StandaloneHash
            }
            Copy-Item -LiteralPath $outputs[$name] -Destination $active -Force
            [ordered]@{
                Name = $name
                OriginalHash = $originalHash
                PreviousStandaloneHash = $previousStandaloneHash
                StandaloneHash = (Get-FileHash -LiteralPath $active).Hash
            }
        }
        $record = [ordered]@{
            Component = 'Contacts'
            Version = $scriptVersion
            JawsVersion = $Version
            Language = $Lang
            Backup = $backup
            InstalledAt = (Get-Date).ToString('o')
            Files = $files
        }
        Set-Content -LiteralPath $receipt -Value ($record | ConvertTo-Json -Depth 4) -Encoding UTF8
        if ($previous -and (Test-Path -LiteralPath $snapshot)) {
            Remove-Item -LiteralPath $snapshot -Recurse -Force
        }
        Write-Output "Installed Google Contacts for JAWS $scriptVersion for JAWS $Version ($Lang). Previous files are backed up in $backup."
        Write-Output "Restart JAWS $Version to load the scripts."
    } finally {
        foreach ($temp in $source, $binary) {
            if (Test-Path -LiteralPath $temp -PathType Leaf) { Remove-Item -LiteralPath $temp -Force }
        }
    }
}

function Build-CalendarSource([string] $Version, [string] $Lang) {
    $calDir = Join-Path $PSScriptRoot 'calendar'
    $corePath = Join-Path $calDir 'GcalCore.jss'
    $actionsPath = Join-Path $calDir 'GcalActions.jss'
    $helpPath = Join-Path $calDir 'GcalHelp.jss'
    $learnPath = Join-Path $calDir 'GcalLearn.jss'
    foreach ($p in $corePath, $actionsPath, $helpPath, $learnPath) {
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Required Calendar build file missing: $p" }
    }
    $core = (Get-Content -LiteralPath $corePath -Raw).Replace("`r`n", "`n")
    $actions = (Get-Content -LiteralPath $actionsPath -Raw).Replace("`r`n", "`n")
    $help = (Get-Content -LiteralPath $helpPath -Raw).Replace("`r`n", "`n")
    $learn = (Get-Content -LiteralPath $learnPath -Raw).Replace("`r`n", "`n")
    $shims = ""
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetFSXMLDomDocUnrestricted')) {
        $shims += @"

object function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)
return GetFSXMLDomDoc(XMLString)
EndFunction
"@
    }
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetObjectIA2Attribute')) {
        $shims += @"

string function GetObjectIA2Attribute(string attributeName, optional int level)
return cscNull
EndFunction
"@
    }
    $bugReport = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjBugReport.jss') -Raw).Replace("`r`n", "`n")
    return ($core.TrimEnd() + $shims + "`r`n`r`n" + $actions.TrimStart().TrimEnd() + "`r`n`r`n" + $help.TrimStart().TrimEnd() + "`r`n`r`n" + $learn.TrimStart().TrimEnd() + "`r`n`r`n" + $bugReport.TrimStart())
}

function Invoke-CalendarInstallOrBuildTarget([string] $TargetMode, [string] $Version, [string] $Lang) {
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $jawsDir = Get-JawsProgramDir $Version
    $compiler = if ($jawsDir) { Join-Path $jawsDir 'scompile.exe' } else { Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$Version\scompile.exe" }
    if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
        throw "JAWS $Version script compiler not found: $compiler"
    }
    $receipt = Get-ReceiptPath $Version $Lang 'Calendar'
    $effectiveMode = $TargetMode
    if ($TargetMode -eq 'InstallOrUpdate') {
        $effectiveMode = if (Test-Path -LiteralPath $receipt -PathType Leaf) { 'Update' } else { 'Install' }
    }
    if ($effectiveMode -eq 'Install' -and (Test-Path -LiteralPath $receipt -PathType Leaf)) {
        throw "Google Calendar for JAWS is already installed for JAWS $Version ($Lang). Use -Mode Update or -Mode InstallOrUpdate."
    }
    $previous = $null
    if ($effectiveMode -eq 'Update') {
        if (!(Test-Path -LiteralPath $receipt -PathType Leaf)) {
            throw "Install Google Calendar for JAWS for JAWS $Version ($Lang) before updating it."
        }
        $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
        if (!$Force) {
            foreach ($file in $previous.Files) {
                Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
                if ($file.OriginalHash) {
                    Assert-FileHash (Join-Path $previous.Backup $file.Name) $file.OriginalHash
                }
            }
        }
    }
    $calDir = Join-Path $PSScriptRoot 'calendar'
    $keymap = Join-Path $calDir 'calendar.google.com.jkm'
    if (!(Test-Path -LiteralPath $keymap -PathType Leaf)) { throw "Required Calendar keymap missing: $keymap" }

    New-Item -ItemType Directory -Path $compilerSettings -Force | Out-Null
    $id = [Guid]::NewGuid().ToString('N')
    $source = Join-Path $compilerSettings "GcalStandalone$id.jss"
    $binary = Join-Path $compilerSettings "GcalStandalone$id.jsb"
    $merged = Build-CalendarSource $Version $Lang

    try {
        [IO.File]::WriteAllText($source, $merged, [Text.UTF8Encoding]::new($false))
        & $compiler $source
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
            throw "JAWS $Version could not compile Google Calendar for JAWS."
        }

        $build = Join-Path $PSScriptRoot 'build'
        New-Item -ItemType Directory -Path $build -Force | Out-Null
        Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'calendar.google.com.jsb') -Force
        Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'calendar.google.com.jkm') -Force
        if ($effectiveMode -eq 'Build') {
            Write-Output "Built Google Calendar for JAWS $scriptVersion for JAWS $Version ($Lang) in $build. Active JAWS scripts were left in place."
            return
        }

        New-Item -ItemType Directory -Path $settings -Force | Out-Null
        $snapshot = Join-Path $stateDirectory ("cal-" + $id)
        New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
        $backup = $snapshot
        if ($previous) { $backup = $previous.Backup }
        $outputs = @{
            'calendar.google.com.jss' = $source
            'calendar.google.com.jsb' = $binary
            'calendar.google.com.jkm' = $keymap
        }
        $files = foreach ($name in $calendarNames) {
            $priorHash = $null
            $active = Join-Path $settings $name
            if (Test-Path -LiteralPath $active -PathType Leaf) {
                $copy = Join-Path $snapshot $name
                Copy-Item -LiteralPath $active -Destination $copy
                $priorHash = (Get-FileHash -LiteralPath $copy).Hash
                Assert-FileHash $active $priorHash
            }
            $originalHash = $priorHash
            $previousStandaloneHash = $null
            if ($previous) {
                $priorEntry = $previous.Files | Where-Object { $_.Name -eq $name } | Select-Object -First 1
                $originalHash = $priorEntry.OriginalHash
                $previousStandaloneHash = $priorEntry.StandaloneHash
            }
            Copy-Item -LiteralPath $outputs[$name] -Destination $active -Force
            [ordered]@{
                Name = $name
                OriginalHash = $originalHash
                PreviousStandaloneHash = $previousStandaloneHash
                StandaloneHash = (Get-FileHash -LiteralPath $active).Hash
            }
        }
        $record = [ordered]@{
            Component = 'Calendar'
            Version = $scriptVersion
            JawsVersion = $Version
            Language = $Lang
            Backup = $backup
            InstalledAt = (Get-Date).ToString('o')
            Files = $files
        }
        Set-Content -LiteralPath $receipt -Value ($record | ConvertTo-Json -Depth 4) -Encoding UTF8
        if ($previous -and (Test-Path -LiteralPath $snapshot)) {
            Remove-Item -LiteralPath $snapshot -Recurse -Force
        }
        Write-Output "Installed Google Calendar for JAWS $scriptVersion for JAWS $Version ($Lang). Previous files are backed up in $backup."
        Write-Output "Restart JAWS $Version to load the scripts."
    } finally {
        foreach ($temp in $source, $binary) {
            if (Test-Path -LiteralPath $temp -PathType Leaf) { Remove-Item -LiteralPath $temp -Force }
        }
    }
}

function Build-ContactsSource([string] $Version, [string] $Lang) {
    $conDir = Join-Path $PSScriptRoot 'contacts'
    $corePath = Join-Path $conDir 'GconCore.jss'
    $actionsPath = Join-Path $conDir 'GconActions.jss'
    $helpPath = Join-Path $conDir 'GconHelp.jss'
    $learnPath = Join-Path $conDir 'GconLearn.jss'
    foreach ($p in $corePath, $actionsPath, $helpPath, $learnPath) {
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Required Contacts build file missing: $p" }
    }
    $core = (Get-Content -LiteralPath $corePath -Raw).Replace("`r`n", "`n")
    $actions = (Get-Content -LiteralPath $actionsPath -Raw).Replace("`r`n", "`n")
    $help = (Get-Content -LiteralPath $helpPath -Raw).Replace("`r`n", "`n")
    $learn = (Get-Content -LiteralPath $learnPath -Raw).Replace("`r`n", "`n")
    $shims = ""
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetFSXMLDomDocUnrestricted')) {
        $shims += "`nobject function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)`nreturn GetFSXMLDomDoc(XMLString)`nEndFunction`n"
    }
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetObjectIA2Attribute')) {
        $shims += "`nstring function GetObjectIA2Attribute(string attributeName, optional int level)`nreturn cscNull`nEndFunction`n"
    }
    $bugReport = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjBugReport.jss') -Raw).Replace("`r`n", "`n")
    return ($core.TrimEnd() + $shims + "`r`n`r`n" + $actions.TrimStart().TrimEnd() + "`r`n`r`n" + $help.TrimStart().TrimEnd() + "`r`n`r`n" + $learn.TrimStart().TrimEnd() + "`r`n`r`n" + $bugReport.TrimStart())
}

function Invoke-ContactsInstallOrBuildTarget([string] $TargetMode, [string] $Version, [string] $Lang) {
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $jawsDir = Get-JawsProgramDir $Version
    $compiler = if ($jawsDir) { Join-Path $jawsDir 'scompile.exe' } else { Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$Version\scompile.exe" }
    if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
        throw "JAWS $Version script compiler not found: $compiler"
    }
    $receipt = Get-ReceiptPath $Version $Lang 'Contacts'
    $effectiveMode = $TargetMode
    if ($TargetMode -eq 'InstallOrUpdate') {
        $effectiveMode = if (Test-Path -LiteralPath $receipt -PathType Leaf) { 'Update' } else { 'Install' }
    }
    if ($effectiveMode -eq 'Install' -and (Test-Path -LiteralPath $receipt -PathType Leaf)) {
        throw "Google Contacts for JAWS is already installed for JAWS $Version ($Lang). Use -Mode Update or -Mode InstallOrUpdate."
    }
    $previous = $null
    if ($effectiveMode -eq 'Update') {
        if (!(Test-Path -LiteralPath $receipt -PathType Leaf)) {
            throw "Install Google Contacts for JAWS for JAWS $Version ($Lang) before updating it."
        }
        $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
        if (!$Force) {
            foreach ($file in $previous.Files) {
                Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
                if ($file.OriginalHash) {
                    Assert-FileHash (Join-Path $previous.Backup $file.Name) $file.OriginalHash
                }
            }
        }
    }
    $conDir = Join-Path $PSScriptRoot 'contacts'
    $keymap = Join-Path $conDir 'contacts.google.com.jkm'
    if (!(Test-Path -LiteralPath $keymap -PathType Leaf)) { throw "Required Contacts keymap missing: $keymap" }

    New-Item -ItemType Directory -Path $compilerSettings -Force | Out-Null
    $id = [Guid]::NewGuid().ToString('N')
    $source = Join-Path $compilerSettings "GconStandalone$id.jss"
    $binary = Join-Path $compilerSettings "GconStandalone$id.jsb"
    $merged = Build-ContactsSource $Version $Lang

    try {
        [IO.File]::WriteAllText($source, $merged, [Text.UTF8Encoding]::new($false))
        & $compiler $source
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
            throw "JAWS $Version could not compile Google Contacts for JAWS."
        }

        $build = Join-Path $PSScriptRoot 'build'
        New-Item -ItemType Directory -Path $build -Force | Out-Null
        Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'contacts.google.com.jsb') -Force
        Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'contacts.google.com.jkm') -Force
        if ($effectiveMode -eq 'Build') {
            Write-Output "Built Google Contacts for JAWS $scriptVersion for JAWS $Version ($Lang) in $build. Active JAWS scripts were left in place."
            return
        }

        New-Item -ItemType Directory -Path $settings -Force | Out-Null
        $snapshot = Join-Path $stateDirectory ("con-" + $id)
        New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
        $backup = $snapshot
        if ($previous) { $backup = $previous.Backup }
        $outputs = @{
            'contacts.google.com.jss' = $source
            'contacts.google.com.jsb' = $binary
            'contacts.google.com.jkm' = $keymap
        }
        $files = foreach ($name in $contactsNames) {
            $priorHash = $null
            $active = Join-Path $settings $name
            if (Test-Path -LiteralPath $active -PathType Leaf) {
                $copy = Join-Path $snapshot $name
                Copy-Item -LiteralPath $active -Destination $copy
                $priorHash = (Get-FileHash -LiteralPath $copy).Hash
                Assert-FileHash $active $priorHash
            }
            $originalHash = $priorHash
            $previousStandaloneHash = $null
            if ($previous) {
                $priorEntry = $previous.Files | Where-Object { $_.Name -eq $name } | Select-Object -First 1
                $originalHash = $priorEntry.OriginalHash
                $previousStandaloneHash = $priorEntry.StandaloneHash
            }
            Copy-Item -LiteralPath $outputs[$name] -Destination $active -Force
            [ordered]@{
                Name = $name
                OriginalHash = $originalHash
                PreviousStandaloneHash = $previousStandaloneHash
                StandaloneHash = (Get-FileHash -LiteralPath $active).Hash
            }
        }
        $record = [ordered]@{
            Component = 'Contacts'
            Version = $scriptVersion
            JawsVersion = $Version
            Language = $Lang
            Backup = $backup
            InstalledAt = (Get-Date).ToString('o')
            Files = $files
        }
        Set-Content -LiteralPath $receipt -Value ($record | ConvertTo-Json -Depth 4) -Encoding UTF8
        if ($previous -and (Test-Path -LiteralPath $snapshot)) {
            Remove-Item -LiteralPath $snapshot -Recurse -Force
        }
        Write-Output "Installed Google Contacts for JAWS $scriptVersion for JAWS $Version ($Lang). Previous files are backed up in $backup."
        Write-Output "Restart JAWS $Version to load the scripts."
    } finally {
        foreach ($temp in $source, $binary) {
            if (Test-Path -LiteralPath $temp -PathType Leaf) { Remove-Item -LiteralPath $temp -Force }
        }
    }
}

function Build-ChatSource([string] $Version, [string] $Lang) {
    $chatDir = Join-Path $PSScriptRoot 'chat'
    $corePath = Join-Path $chatDir 'GchatCore.jss'
    $actionsPath = Join-Path $chatDir 'GchatActions.jss'
    $helpPath = Join-Path $chatDir 'GchatHelp.jss'
    foreach ($p in $corePath, $actionsPath, $helpPath) {
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Required Chat build file missing: $p" }
    }
    $core = (Get-Content -LiteralPath $corePath -Raw).Replace("`r`n", "`n")
    $actions = (Get-Content -LiteralPath $actionsPath -Raw).Replace("`r`n", "`n")
    $help = (Get-Content -LiteralPath $helpPath -Raw).Replace("`r`n", "`n")
    $shims = ""
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetFSXMLDomDocUnrestricted')) {
        $shims += "`nobject function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)`nreturn GetFSXMLDomDoc(XMLString)`nEndFunction`n"
    }
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetObjectIA2Attribute')) {
        $shims += "`nstring function GetObjectIA2Attribute(string attributeName, optional int level)`nreturn cscNull`nEndFunction`n"
    }
    $bugReport = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjBugReport.jss') -Raw).Replace("`r`n", "`n")
    return ($core.TrimEnd() + $shims + "`r`n`r`n" + $actions.TrimStart().TrimEnd() + "`r`n`r`n" + $help.TrimStart().TrimEnd() + "`r`n`r`n" + $bugReport.TrimStart())
}

function Invoke-ChatInstallOrBuildTarget([string] $TargetMode, [string] $Version, [string] $Lang) {
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $jawsDir = Get-JawsProgramDir $Version
    $compiler = if ($jawsDir) { Join-Path $jawsDir 'scompile.exe' } else { Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$Version\scompile.exe" }
    if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
        throw "JAWS $Version script compiler not found: $compiler"
    }
    $receipt = Get-ReceiptPath $Version $Lang 'Chat'
    $effectiveMode = $TargetMode
    if ($TargetMode -eq 'InstallOrUpdate') {
        $effectiveMode = if (Test-Path -LiteralPath $receipt -PathType Leaf) { 'Update' } else { 'Install' }
    }
    if ($effectiveMode -eq 'Install' -and (Test-Path -LiteralPath $receipt -PathType Leaf)) {
        throw "Google Chat for JAWS is already installed for JAWS $Version ($Lang). Use -Mode Update or -Mode InstallOrUpdate."
    }
    $previous = $null
    if ($effectiveMode -eq 'Update') {
        if (!(Test-Path -LiteralPath $receipt -PathType Leaf)) {
            throw "Install Google Chat for JAWS for JAWS $Version ($Lang) before updating it."
        }
        $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
        if (!$Force) {
            foreach ($file in $previous.Files) {
                Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
                if ($file.OriginalHash) {
                    Assert-FileHash (Join-Path $previous.Backup $file.Name) $file.OriginalHash
                }
            }
        }
    }
    $chatDir = Join-Path $PSScriptRoot 'chat'
    $keymap = Join-Path $chatDir 'chat.google.com.jkm'
    if (!(Test-Path -LiteralPath $keymap -PathType Leaf)) { throw "Required Chat keymap missing: $keymap" }

    New-Item -ItemType Directory -Path $compilerSettings -Force | Out-Null
    $id = [Guid]::NewGuid().ToString('N')
    $source = Join-Path $compilerSettings "GchatStandalone$id.jss"
    $binary = Join-Path $compilerSettings "GchatStandalone$id.jsb"
    $merged = Build-ChatSource $Version $Lang

    try {
        [IO.File]::WriteAllText($source, $merged, [Text.UTF8Encoding]::new($false))
        & $compiler $source
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
            throw "JAWS $Version could not compile Google Chat for JAWS."
        }

        $build = Join-Path $PSScriptRoot 'build'
        New-Item -ItemType Directory -Path $build -Force | Out-Null
        Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'chat.google.com.jsb') -Force
        Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'chat.google.com.jkm') -Force
        if ($effectiveMode -eq 'Build') {
            Write-Output "Built Google Chat for JAWS $scriptVersion for JAWS $Version ($Lang) in $build. Active JAWS scripts were left in place."
            return
        }

        New-Item -ItemType Directory -Path $settings -Force | Out-Null
        $snapshot = Join-Path $stateDirectory ("chat-" + $id)
        New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
        $backup = $snapshot
        if ($previous) { $backup = $previous.Backup }
        $outputs = @{
            'chat.google.com.jss' = $source
            'chat.google.com.jsb' = $binary
            'chat.google.com.jkm' = $keymap
        }
        $files = foreach ($name in $chatNames) {
            $priorHash = $null
            $active = Join-Path $settings $name
            if (Test-Path -LiteralPath $active -PathType Leaf) {
                $copy = Join-Path $snapshot $name
                Copy-Item -LiteralPath $active -Destination $copy
                $priorHash = (Get-FileHash -LiteralPath $copy).Hash
                Assert-FileHash $active $priorHash
            }
            $originalHash = $priorHash
            $previousStandaloneHash = $null
            if ($previous) {
                $priorEntry = $previous.Files | Where-Object { $_.Name -eq $name } | Select-Object -First 1
                $originalHash = $priorEntry.OriginalHash
                $previousStandaloneHash = $priorEntry.StandaloneHash
            }
            Copy-Item -LiteralPath $outputs[$name] -Destination $active -Force
            [ordered]@{
                Name = $name
                OriginalHash = $originalHash
                PreviousStandaloneHash = $previousStandaloneHash
                StandaloneHash = (Get-FileHash -LiteralPath $active).Hash
            }
        }
        $record = [ordered]@{
            Component = 'Chat'
            Version = $scriptVersion
            JawsVersion = $Version
            Language = $Lang
            Backup = $backup
            InstalledAt = (Get-Date).ToString('o')
            Files = $files
        }
        Set-Content -LiteralPath $receipt -Value ($record | ConvertTo-Json -Depth 4) -Encoding UTF8
        if ($previous -and (Test-Path -LiteralPath $snapshot)) {
            Remove-Item -LiteralPath $snapshot -Recurse -Force
        }
        Write-Output "Installed Google Chat for JAWS $scriptVersion for JAWS $Version ($Lang). Previous files are backed up in $backup."
        Write-Output "Restart JAWS $Version to load the scripts."
    } finally {
        foreach ($temp in $source, $binary) {
            if (Test-Path -LiteralPath $temp -PathType Leaf) { Remove-Item -LiteralPath $temp -Force }
        }
    }
}

function Build-DriveSource([string] $Version, [string] $Lang) {
    $driveDir = Join-Path $PSScriptRoot 'drive'
    $corePath = Join-Path $driveDir 'GdriveCore.jss'
    $actionsPath = Join-Path $driveDir 'GdriveActions.jss'
    $helpPath = Join-Path $driveDir 'GdriveHelp.jss'
    foreach ($p in $corePath, $actionsPath, $helpPath) {
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Required Drive build file missing: $p" }
    }
    $core = (Get-Content -LiteralPath $corePath -Raw).Replace("`r`n", "`n")
    $actions = (Get-Content -LiteralPath $actionsPath -Raw).Replace("`r`n", "`n")
    $help = (Get-Content -LiteralPath $helpPath -Raw).Replace("`r`n", "`n")
    $shims = ""
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetFSXMLDomDocUnrestricted')) {
        $shims += "`nobject function GetFSXMLDomDocUnrestricted(optional string byRef XMLString)`nreturn GetFSXMLDomDoc(XMLString)`nEndFunction`n"
    }
    if (!(Test-JawsDefaultJsdHas $Version $Lang 'GetObjectIA2Attribute')) {
        $shims += "`nstring function GetObjectIA2Attribute(string attributeName, optional int level)`nreturn cscNull`nEndFunction`n"
    }
    $bugReport = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'GfjBugReport.jss') -Raw).Replace("`r`n", "`n")
    return ($core.TrimEnd() + $shims + "`r`n`r`n" + $actions.TrimStart().TrimEnd() + "`r`n`r`n" + $help.TrimStart().TrimEnd() + "`r`n`r`n" + $bugReport.TrimStart())
}

function Invoke-DriveInstallOrBuildTarget([string] $TargetMode, [string] $Version, [string] $Lang) {
    $settings = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $compilerSettings = Join-Path ([Environment]::GetFolderPath('ApplicationData')) "Freedom Scientific\JAWS\$Version\Settings\$Lang"
    $jawsDir = Get-JawsProgramDir $Version
    $compiler = if ($jawsDir) { Join-Path $jawsDir 'scompile.exe' } else { Join-Path $env:ProgramFiles "Freedom Scientific\JAWS\$Version\scompile.exe" }
    if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
        throw "JAWS $Version script compiler not found: $compiler"
    }
    $receipt = Get-ReceiptPath $Version $Lang 'Drive'
    $effectiveMode = $TargetMode
    if ($TargetMode -eq 'InstallOrUpdate') {
        $effectiveMode = if (Test-Path -LiteralPath $receipt -PathType Leaf) { 'Update' } else { 'Install' }
    }
    if ($effectiveMode -eq 'Install' -and (Test-Path -LiteralPath $receipt -PathType Leaf)) {
        throw "Google Drive for JAWS is already installed for JAWS $Version ($Lang). Use -Mode Update or -Mode InstallOrUpdate."
    }
    $previous = $null
    if ($effectiveMode -eq 'Update') {
        if (!(Test-Path -LiteralPath $receipt -PathType Leaf)) {
            throw "Install Google Drive for JAWS for JAWS $Version ($Lang) before updating it."
        }
        $previous = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json
        if (!$Force) {
            foreach ($file in $previous.Files) {
                Assert-FileHash (Join-Path $settings $file.Name) $file.StandaloneHash
                if ($file.OriginalHash) {
                    Assert-FileHash (Join-Path $previous.Backup $file.Name) $file.OriginalHash
                }
            }
        }
    }
    $driveDir = Join-Path $PSScriptRoot 'drive'
    $keymap = Join-Path $driveDir 'drive.google.com.jkm'
    if (!(Test-Path -LiteralPath $keymap -PathType Leaf)) { throw "Required Drive keymap missing: $keymap" }

    New-Item -ItemType Directory -Path $compilerSettings -Force | Out-Null
    $id = [Guid]::NewGuid().ToString('N')
    $source = Join-Path $compilerSettings "GdriveStandalone$id.jss"
    $binary = Join-Path $compilerSettings "GdriveStandalone$id.jsb"
    $merged = Build-DriveSource $Version $Lang

    try {
        [IO.File]::WriteAllText($source, $merged, [Text.UTF8Encoding]::new($false))
        & $compiler $source
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary -PathType Leaf)) {
            throw "JAWS $Version could not compile Google Drive for JAWS."
        }

        $build = Join-Path $PSScriptRoot 'build'
        New-Item -ItemType Directory -Path $build -Force | Out-Null
        Copy-Item -LiteralPath $binary -Destination (Join-Path $build 'drive.google.com.jsb') -Force
        Copy-Item -LiteralPath $keymap -Destination (Join-Path $build 'drive.google.com.jkm') -Force
        if ($effectiveMode -eq 'Build') {
            Write-Output "Built Google Drive for JAWS $scriptVersion for JAWS $Version ($Lang) in $build. Active JAWS scripts were left in place."
            return
        }

        New-Item -ItemType Directory -Path $settings -Force | Out-Null
        $snapshot = Join-Path $stateDirectory ("drive-" + $id)
        New-Item -ItemType Directory -Path $snapshot -Force | Out-Null
        $backup = $snapshot
        if ($previous) { $backup = $previous.Backup }
        $outputs = @{
            'drive.google.com.jss' = $source
            'drive.google.com.jsb' = $binary
            'drive.google.com.jkm' = $keymap
        }
        $files = foreach ($name in $driveNames) {
            $priorHash = $null
            $active = Join-Path $settings $name
            if (Test-Path -LiteralPath $active -PathType Leaf) {
                $copy = Join-Path $snapshot $name
                Copy-Item -LiteralPath $active -Destination $copy
                $priorHash = (Get-FileHash -LiteralPath $copy).Hash
                Assert-FileHash $active $priorHash
            }
            $originalHash = $priorHash
            $previousStandaloneHash = $null
            if ($previous) {
                $priorEntry = $previous.Files | Where-Object { $_.Name -eq $name } | Select-Object -First 1
                $originalHash = $priorEntry.OriginalHash
                $previousStandaloneHash = $priorEntry.StandaloneHash
            }
            Copy-Item -LiteralPath $outputs[$name] -Destination $active -Force
            [ordered]@{
                Name = $name
                OriginalHash = $originalHash
                PreviousStandaloneHash = $previousStandaloneHash
                StandaloneHash = (Get-FileHash -LiteralPath $active).Hash
            }
        }
        $priorCfgState = if ($previous -and $previous.PSObject.Properties['ConfigNamesState'] -and $previous.ConfigNamesState) { $previous.ConfigNamesState } else { $null }
        $cfgIniCheck = Join-Path $settings 'ConfigNames.ini'
        $capturedCfgState = $priorCfgState
        if (!$capturedCfgState) {
            if (!(Test-Path -LiteralPath $cfgIniCheck -PathType Leaf)) {
                $capturedCfgState = [ordered]@{ Existed = $false; HadEntry = $false; PriorValue = $null; OwnedValue = 'drive.google.com' }
            } else {
                $encCheck = Get-FileEncodingSafe $cfgIniCheck
                $curCheck = Get-IniDomainsDriveValue ([IO.File]::ReadAllText($cfgIniCheck, $encCheck))
                $capturedCfgState = [ordered]@{ Existed = $true; HadEntry = [bool]$curCheck.Found; PriorValue = $curCheck.Value; OwnedValue = 'drive.google.com' }
            }
        }
        $record = [ordered]@{
            Component = 'Drive'
            Version = $scriptVersion
            JawsVersion = $Version
            Language = $Lang
            Backup = $backup
            InstalledAt = (Get-Date).ToString('o')
            ConfigNamesState = $capturedCfgState
            Files = $files
        }
        # Persist receipt BEFORE mutating ConfigNames.ini so rollback state is never lost if interrupted.
        Set-Content -LiteralPath $receipt -Value ($record | ConvertTo-Json -Depth 5) -Encoding UTF8
        [void](Set-DriveConfigNamesMapping $settings $capturedCfgState)
        if ($previous -and (Test-Path -LiteralPath $snapshot)) {
            Remove-Item -LiteralPath $snapshot -Recurse -Force
        }
        Write-Output "Installed Google Drive for JAWS $scriptVersion for JAWS $Version ($Lang). Previous files are backed up in $backup."
        Write-Output "Restart JAWS $Version to load the scripts."
    } finally {
        foreach ($temp in $source, $binary) {
            if (Test-Path -LiteralPath $temp -PathType Leaf) { Remove-Item -LiteralPath $temp -Force }
        }
    }
}

if ($Mode -eq 'ListVersions') {
    $installed = Get-InstalledJawsVersions
    if ($installed.Count -eq 0) {
        Write-Output 'NONE'
    } else {
        Write-Output ($installed -join ',')
    }
    return
}

if ($Mode -eq 'Restore' -and $All) {
    $restoredAny = $false
    if (Test-Path -LiteralPath $stateDirectory -PathType Container) {
        if ($Component -in 'Gmail', 'All') {
            $receipts = @(Get-ChildItem -LiteralPath $stateDirectory -Filter 'active*.json' -File -ErrorAction SilentlyContinue)
            foreach ($rFile in $receipts) {
                $rec = Get-Content -LiteralPath $rFile.FullName -Raw | ConvertFrom-Json
                $ver = if ($rec.PSObject.Properties['JawsVersion'] -and $rec.JawsVersion) { [string]$rec.JawsVersion } else { '2027' }
                $lang = if ($rec.PSObject.Properties['Language'] -and $rec.Language) { [string]$rec.Language } else { 'enu' }
                Invoke-RestoreTarget $ver $lang $rFile.FullName 'Gmail'
                $restoredAny = $true
            }
        }
        if ($Component -in 'Calendar', 'All') {
            $calReceipts = @(Get-ChildItem -LiteralPath $stateDirectory -Filter 'calendar-active*.json' -File -ErrorAction SilentlyContinue)
            foreach ($rFile in $calReceipts) {
                $rec = Get-Content -LiteralPath $rFile.FullName -Raw | ConvertFrom-Json
                $ver = if ($rec.PSObject.Properties['JawsVersion'] -and $rec.JawsVersion) { [string]$rec.JawsVersion } else { '2027' }
                $lang = if ($rec.PSObject.Properties['Language'] -and $rec.Language) { [string]$rec.Language } else { 'enu' }
                Invoke-RestoreTarget $ver $lang $rFile.FullName 'Calendar'
                $restoredAny = $true
            }
        }
        if ($Component -in 'Contacts', 'All') {
            $conReceipts = @(Get-ChildItem -LiteralPath $stateDirectory -Filter 'contacts-active*.json' -File -ErrorAction SilentlyContinue)
            foreach ($rFile in $conReceipts) {
                $rec = Get-Content -LiteralPath $rFile.FullName -Raw | ConvertFrom-Json
                $ver = if ($rec.PSObject.Properties['JawsVersion'] -and $rec.JawsVersion) { [string]$rec.JawsVersion } else { '2027' }
                $lang = if ($rec.PSObject.Properties['Language'] -and $rec.Language) { [string]$rec.Language } else { 'enu' }
                Invoke-RestoreTarget $ver $lang $rFile.FullName 'Contacts'
                $restoredAny = $true
            }
        }
        if ($Component -in 'Chat', 'All') {
            $chatReceipts = @(Get-ChildItem -LiteralPath $stateDirectory -Filter 'chat-active*.json' -File -ErrorAction SilentlyContinue)
            foreach ($rFile in $chatReceipts) {
                $rec = Get-Content -LiteralPath $rFile.FullName -Raw | ConvertFrom-Json
                $ver = if ($rec.PSObject.Properties['JawsVersion'] -and $rec.JawsVersion) { [string]$rec.JawsVersion } else { '2027' }
                $lang = if ($rec.PSObject.Properties['Language'] -and $rec.Language) { [string]$rec.Language } else { 'enu' }
                Invoke-RestoreTarget $ver $lang $rFile.FullName 'Chat'
                $restoredAny = $true
            }
        }
        if ($Component -in 'Drive', 'All') {
            $driveReceipts = @(Get-ChildItem -LiteralPath $stateDirectory -Filter 'drive-active*.json' -File -ErrorAction SilentlyContinue)
            foreach ($rFile in $driveReceipts) {
                $rec = Get-Content -LiteralPath $rFile.FullName -Raw | ConvertFrom-Json
                $ver = if ($rec.PSObject.Properties['JawsVersion'] -and $rec.JawsVersion) { [string]$rec.JawsVersion } else { '2027' }
                $lang = if ($rec.PSObject.Properties['Language'] -and $rec.Language) { [string]$rec.Language } else { 'enu' }
                Invoke-RestoreTarget $ver $lang $rFile.FullName 'Drive'
                $restoredAny = $true
            }
        }
    }
    if (!$restoredAny) {
        Write-Output "No active $Component for JAWS installations were found to restore."
    }
    return
}

# Resolve target JAWS versions.
$targetVersions = @()
if ($JawsVersion.Count -gt 0) {
    foreach ($entry in $JawsVersion) {
        foreach ($part in ($entry -split '[,;\s]+' | Where-Object { $_ })) {
            if ($supportedVersions -notcontains $part) {
                throw "Unsupported JAWS version '$part'. Supported versions: $($supportedVersions -join ', ')."
            }
            if ($targetVersions -notcontains $part) { $targetVersions += $part }
        }
    }
} elseif ($All) {
    $targetVersions = Get-InstalledJawsVersions
    if ($targetVersions.Count -eq 0) {
        throw "No supported JAWS installation ($($supportedVersions -join ', ')) with scompile.exe was found."
    }
} else {
    $installed = Get-InstalledJawsVersions
    if ($installed -contains '2027') {
        $targetVersions = @('2027')
    } elseif ($installed.Count -gt 0) {
        $targetVersions = @($installed[0])
    } else {
        throw "No supported JAWS installation ($($supportedVersions -join ', ')) with scompile.exe was found."
    }
}

$targetComponents = if ($Component -eq 'All') { @('Gmail', 'Calendar', 'Contacts', 'Chat', 'Drive') } else { @($Component) }
foreach ($ver in $targetVersions) {
    $langs = Get-JawsLanguages $ver $Language
    foreach ($lang in $langs) {
        foreach ($comp in $targetComponents) {
            if ($Mode -eq 'Restore') {
                $rPath = Get-ReceiptPath $ver $lang $comp
                Invoke-RestoreTarget $ver $lang $rPath $comp
            } elseif ($comp -eq 'Calendar') {
                Invoke-CalendarInstallOrBuildTarget $Mode $ver $lang
            } elseif ($comp -eq 'Contacts') {
                Invoke-ContactsInstallOrBuildTarget $Mode $ver $lang
            } elseif ($comp -eq 'Chat') {
                Invoke-ChatInstallOrBuildTarget $Mode $ver $lang
            } elseif ($comp -eq 'Drive') {
                Invoke-DriveInstallOrBuildTarget $Mode $ver $lang
            } else {
                Invoke-InstallOrBuildTarget $Mode $ver $lang
            }
        }
    }
}
