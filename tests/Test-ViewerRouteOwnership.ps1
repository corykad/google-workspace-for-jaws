[CmdletBinding(DefaultParameterSetName = 'Route')]
param(
    [Parameter(Mandatory, ParameterSetName = 'Route')][string]$ActivatedTrace,
    [Parameter(Mandatory, ParameterSetName = 'Route')][string]$DismissedTrace,
    [Parameter(Mandatory, ParameterSetName = 'Route')][string]$ReplayTrace,
    [Parameter(Mandatory, ParameterSetName = 'Controls')][switch]$ControlsOnly,
    [string]$PendingGrantTrace,
    [string]$ForeignViewerTrace
)

$ErrorActionPreference = 'Stop'
$failures = [Collections.Generic.List[string]]::new()
if (!$ControlsOnly) {
    $activated = Get-Content -LiteralPath $ActivatedTrace -Raw
    $dismissed = Get-Content -LiteralPath $DismissedTrace -Raw
    $replayed = Get-Content -LiteralPath $ReplayTrace -Raw
    foreach ($trace in $dismissed, $replayed) {
        if ($trace -match 'viewer-route-origin-verified|viewer-selected|receipt-claimed') {
            $failures.Add('A dismissed or replayed action was accepted.')
        }
        if ($trace -notmatch 'viewer-metadata-unavailable|no-grant') {
            $failures.Add('Missing rejection of the negative callback.')
        }
    }
    $verified = 'viewer-route-origin-verified/0\b'
    if ([regex]::Matches($activated, $verified).Count -ne 1 -or
        [regex]::Matches($activated, '\bviewer-selected\b').Count -ne 1 -or
        [regex]::Matches($activated, '\breceipt-claimed\b').Count -ne 1 -or
        $activated -notmatch "viewer-selected[\s\S]*receipt-claimed[\s\S]*$verified") {
        $failures.Add('Missing one viewer selection, one claim and one subsequent original-message verification.')
    }
}

if (!$PendingGrantTrace -or !$ForeignViewerTrace) {
    $failures.Add('The held-grant and foreign-viewer controls are required for an ownership result.')
} else {
    $pending = Get-Content -LiteralPath $PendingGrantTrace -Raw
    # The control returns without calling the real receiver. Inject the old receiver
    # only after control-returned. End the capture before releasing the new delivery.
    if ($pending -match 'receipt-claimed|viewer-route-origin-verified' -or
        $pending -notmatch 'opened-\d+\s+no-matching-session\s+no-grant\s+viewer-selected\s+control-returned\s+old-delivery-rejected\s*$') {
        $failures.Add('The old delivery was accepted, or its rejection with a new grant outstanding was not observed.')
    }
    $foreign = Get-Content -LiteralPath $ForeignViewerTrace -Raw
    # First exercise ordinary dismissal in Gmail, then invoke the same selector in Speech History.
    if ($foreign -match 'viewer-selected|receipt-claimed|viewer-route-origin-verified' -or
        $foreign -notmatch 'opened-\d+\s+viewer-rejected-chrome\.jsb-\S+\s+no-grant\s+viewer-rejected-resultsviewer\.jsb-\S+\s*$') {
        $failures.Add('The replacement viewer passed action-time checks, or its rejection was not observed.')
    }
}
if ($failures.Count) { throw ($failures -join [Environment]::NewLine) }
if ($ControlsOnly) { 'PASS: negative interleaving and replacement trace controls only.' }
else { 'PASS: ownership traces. Verify independent message identity and captured date speech separately.' }
