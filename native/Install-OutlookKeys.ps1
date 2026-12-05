param([switch] $Uninstall, [switch] $BuildOnly)

$ErrorActionPreference = 'Stop'
$settings = Join-Path $env:APPDATA 'Freedom Scientific\JAWS\2027\Settings\enu'
$shared = Join-Path $env:ProgramData 'Freedom Scientific\JAWS\2027\Scripts'
$compiler = Join-Path $env:ProgramFiles 'Freedom Scientific\JAWS\2027\scompile.exe'
$receiptDir = Join-Path $env:LOCALAPPDATA 'GmailForJAWS\OutlookKeys'
$receipt = Join-Path $receiptDir 'installed.json'
$targets = @('Gmail.jss', 'Gmail.jsb', 'Gmail.jkm')

function Verify-ManagedFiles($record) {
    foreach ($name in $targets) {
        $file = Join-Path $settings $name
        if (!(Test-Path -LiteralPath $file) -or (Get-FileHash -LiteralPath $file).Hash -ne $record[$name]) {
            throw "$name differs from the installed Gmail for JAWS file. Preserve your edits before updating or removing it."
        }
    }
}

if ($Uninstall) {
    if (!(Test-Path -LiteralPath $receipt)) { throw 'No Gmail for JAWS keymap installation was recorded.' }
    $record = Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json -AsHashtable
    Verify-ManagedFiles $record
    foreach ($name in $targets) { Remove-Item -LiteralPath (Join-Path $settings $name) }
    Remove-Item -LiteralPath $receipt
    return
}

if (Test-Path -LiteralPath $receipt) {
    Verify-ManagedFiles (Get-Content -LiteralPath $receipt -Raw | ConvertFrom-Json -AsHashtable)
} else {
    foreach ($name in $targets) {
        if (Test-Path -LiteralPath (Join-Path $settings $name)) {
            throw "Existing user file $name found. It must be merged before installation."
        }
    }
}

$stageName = 'GfjOutlookBuild' + [Guid]::NewGuid().ToString('N')
$stage = Join-Path $settings "$stageName.jss"
$binary = Join-Path $settings "$stageName.jsb"
$source = Get-Content -Raw -LiteralPath (Join-Path $shared 'Gmail.jss')
$extra = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'OutlookKeys.jss')
$source = $source.Replace("`r`n", "`n")
function Update-VendorSource([string] $text, [string] $anchor, [string] $replacement) {
    $index = $text.IndexOf($anchor, [StringComparison]::Ordinal)
    if ($index -lt 0 -or $text.IndexOf($anchor, $index + 1, [StringComparison]::Ordinal) -ge 0) {
        throw 'The installed Gmail script has changed. Review the Trash speech hooks before installing.'
    }
    return $text.Replace($anchor, $replacement)
}
$global = 'int giCollapsedMessageAnnouncement_ScheduleID'
$source = Update-VendorSource $source $global ($global + ",`n`tint giGfjTrashSpeechSchedule,`n`tint gbGfjTrashResultSpoken")
$focusHook = "int nChangeDepth)`nif nChangeDepth == 5"
$source = Update-VendorSource $source $focusHook "int nChangeDepth)`nif GfjFilterTrashSpeech() return true endIf`nif nChangeDepth == 5"
$sayHook = 'void function SayObjectTypeAndText(optional int nLevel, int includeContainerName, int drawHighLight)'
$source = Update-VendorSource $source $sayHook ($sayHook + "`nif GfjFilterTrashSpeech() return endIf")
$keyHook = 'Void Function KeyPressedEvent (int nKey, string strKeyName, int nIsBrailleKey, int nIsScriptKey)'
$source = Update-VendorSource $source $keyHook ($keyHook + "`nGfjTrashSpeechKeyPressed(nKey)")
$keymap = @'
[Common Keys]
Control+N=GfjNewMessage
Control+R=GfjReply
Control+Shift+R=GfjReplyAll
Control+F=GfjForward
Alt+UpArrow=GfjPreviousThreadMessage
Alt+DownArrow=GfjNextThreadMessage
Escape=GfjPassEscape
Control+D=GfjTrash
Delete=GfjDeleteFocusedRow
Control+Shift+A=GfjArchive
Control+Q=GfjMarkRead
Control+U=GfjMarkUnread
Control+Shift+V=GfjMove
Control+E=GfjSearch
Control+Shift+I=GfjInbox
`&Control+Shift+G=GfjCommandLayer
'@
try {
    [IO.File]::WriteAllText($stage, $source + "`r`n" + $extra, [Text.UTF8Encoding]::new($false))
    & $compiler $stage
    if ($LASTEXITCODE -or !(Test-Path -LiteralPath $binary)) { throw 'JAWS could not compile the combined Gmail script.' }
    if ($BuildOnly) { Write-Output 'Gmail Outlook keymap compiled successfully.'; return }
    New-Item -ItemType Directory -Path $receiptDir -Force | Out-Null
    Copy-Item -LiteralPath $stage -Destination (Join-Path $settings 'Gmail.jss')
    Copy-Item -LiteralPath $binary -Destination (Join-Path $settings 'Gmail.jsb')
    Set-Content -LiteralPath (Join-Path $settings 'Gmail.jkm') -Value $keymap -Encoding ASCII
    $hashes = @{}
    foreach ($name in $targets) { $hashes[$name] = (Get-FileHash -LiteralPath (Join-Path $settings $name)).Hash }
    $hashes | ConvertTo-Json | Set-Content -LiteralPath $receipt -Encoding ASCII
    Write-Output 'Installed the Gmail-only Outlook keymap. Restart JAWS to load it.'
} finally {
    foreach ($file in @($stage, $binary)) {
        if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file }
    }
}
