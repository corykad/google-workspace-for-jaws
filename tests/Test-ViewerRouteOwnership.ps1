param(
    [Parameter(Mandatory)][string]$ActivatedTrace,
    [Parameter(Mandatory)][string]$DismissedTrace,
    [Parameter(Mandatory)][string]$ReplayTrace
)

$ErrorActionPreference = 'Stop'
$activated = Get-Content -LiteralPath $ActivatedTrace -Raw
$dismissed = Get-Content -LiteralPath $DismissedTrace -Raw
$replayed = Get-Content -LiteralPath $ReplayTrace -Raw
$verified = 'viewer-route-origin-verified/0'
foreach ($trace in $dismissed, $replayed) {
    if ($trace -match 'viewer-route-origin-verified') {
        throw 'A dismissed or replayed viewer action authorized a Gmail command.'
    }
    if ($trace -notmatch 'viewer-metadata-unavailable') {
        throw 'The negative trace does not show the ownership gate being exercised.'
    }
}
if ([regex]::Matches($activated, [regex]::Escape($verified)).Count -ne 1 -or
    $activated -notmatch 'viewer-metadata-matched[\s\S]*viewer-route-origin-verified/0') {
    throw 'The valid viewer action did not authorize exactly one original-message command.'
}
'PASS: ownership trace gate. Verify actual speech, message identity and keyboard behavior separately.'
