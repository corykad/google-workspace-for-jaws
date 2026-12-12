param([switch]$SelfTest)

# Use the registered-format bytes and independently observed body text in memory.
# This checks the two clipboard formats. It does not sanitize HTML or identify Gmail objects.
function Read-ClipboardHtmlFragment {
    param([Parameter(Mandatory)][byte[]]$HtmlBytes)

    $utf8 = [Text.UTF8Encoding]::new($false, $true)
    $header = [Text.Encoding]::ASCII.GetString($HtmlBytes, 0, [Math]::Min(8192, $HtmlBytes.Length))
    $offsets = @{}
    foreach ($name in 'StartHTML', 'EndHTML', 'StartFragment', 'EndFragment') {
        $pattern = '(?m)^' + $name + ':([0-9]{1,10})\r?$'
        $match = [regex]::Match($header, $pattern)
        if (!$match.Success) { throw "Missing clipboard offset $name." }
        $offsets[$name] = [long]$match.Groups[1].Value
    }
    if ($offsets.StartHTML -ge $offsets.StartFragment -or
        $offsets.StartFragment -ge $offsets.EndFragment -or
        $offsets.EndFragment -ge $offsets.EndHTML -or
        $offsets.EndHTML -gt $HtmlBytes.Length) {
        throw 'Clipboard fragment byte offsets are invalid.'
    }
    $prefix = $utf8.GetString($HtmlBytes, $offsets.StartHTML, $offsets.StartFragment - $offsets.StartHTML)
    $suffix = $utf8.GetString($HtmlBytes, $offsets.EndFragment, $offsets.EndHTML - $offsets.EndFragment)
    if (!$prefix.EndsWith('<!--StartFragment-->') -or !$suffix.StartsWith('<!--EndFragment-->')) {
        throw 'Clipboard fragment markers do not match the byte offsets.'
    }
    $utf8.GetString($HtmlBytes, $offsets.StartFragment, $offsets.EndFragment - $offsets.StartFragment)
}

function Read-VerifiedClipboardFragment {
    param(
        [Parameter(Mandatory)][byte[]]$HtmlBytes,
        [Parameter(Mandatory)][string]$ClipboardText,
        [Parameter(Mandatory)][string]$ExpectedBodyText
    )

    if (($ClipboardText -replace '\r\n?', "`n") -cne ($ExpectedBodyText -replace '\r\n?', "`n")) {
        throw 'Clipboard text differs from the independently verified body.'
    }
    Read-ClipboardHtmlFragment $HtmlBytes
}

if ($SelfTest) {
    $utf8 = [Text.UTF8Encoding]::new($false, $true)
    $format = "Version:1.0`nStartHTML:{0:D10}`nEndHTML:{1:D10}`nStartFragment:{2:D10}`nEndFragment:{3:D10}`n"
    $prefix = '<html><body><!--StartFragment-->'
    $suffix = '<!--EndFragment--></body></html>'
    $body = 'Leading text. Café ✉. Trailing text.'
    $fragment = "<p>$body</p>"
    $startHtml = ($format -f 0, 0, 0, 0).Length
    $startFragment = $startHtml + $utf8.GetByteCount($prefix)
    $endFragment = $startFragment + $utf8.GetByteCount($fragment)
    $endHtml = $endFragment + $utf8.GetByteCount($suffix)
    $header = $format -f $startHtml, $endHtml, $startFragment, $endFragment
    $bytes = $utf8.GetBytes($header + $prefix + $fragment + $suffix)
    if ((Read-VerifiedClipboardFragment $bytes $body $body) -cne $fragment) { throw 'Valid control failed.' }

    $badHeader = $format -f $startHtml, $endHtml, $startFragment, ($endFragment - 2)
    $runs = @(
        @{ Bytes = $bytes; Text = 'Café ✉. Trailing text.' },
        @{ Bytes = $bytes; Text = 'Leading text. Café ✉.' },
        @{ Bytes = $bytes; Text = 'Another message.' },
        @{ Bytes = $utf8.GetBytes($badHeader + $prefix + $fragment + $suffix); Text = $body }
    )
    foreach ($run in $runs) {
        $rejected = $false
        try { $null = Read-VerifiedClipboardFragment $run.Bytes $run.Text $body } catch { $rejected = $true }
        if (!$rejected) { throw 'An invalid clipboard observation passed.' }
    }
    'PASS: UTF-8 byte offsets and exact body text. Rejected missing leading text, missing trailing text, wrong body and shifted byte endpoint.'
}
