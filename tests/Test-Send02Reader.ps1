param(
    [Parameter(Mandatory)][string]$ObservationPath,
    [switch]$ReaderOnly
)
$ErrorActionPreference = 'Stop'
$run = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
$restoredLine = 'BRAVO MIDDLE'
$nextLine = 'CHARLIE LAST'
if (!$ReaderOnly) {
    if ($run.status -ne 'complete') { throw 'Incomplete: no completed observation.' }
    switch -CaseSensitive ($run.outcome) {
        'A' {}
        'B' {
            if ($run.fallbackReason -isnot [string] -or !$run.fallbackReason.Trim()) {
                throw 'Body-start fallback requires evidence explaining why exact recovery was unavailable.'
            }
            if ($run.ordinaryCommandsVerified -isnot [bool] -or !$run.ordinaryCommandsVerified) {
                throw 'Body-start fallback requires live verification of ordinary JAWS reading commands.'
            }
            $restoredLine = 'ALPHA FIRST'
            $nextLine = 'BRAVO MIDDLE'
        }
        'C' { throw 'Restoration failed or returned to unrelated content.' }
        default { throw 'Missing restoration outcome.' }
    }
}
# Consume actual speech, not script flags or a caller-provided expected result.
function Assert-Reader([string]$diagnostic, [string]$phase) {
    if ($diagnostic -notmatch 'virtual 1, forms 0, vpcOpt 1, restricted 1, reader [^,]+, job 0, message (-?[1-9]\d*),') {
        throw "$phase requires an idle restricted virtual reader with Forms Mode off."
    }
    return $Matches[1]
}
$origin = Assert-Reader $run.before 'Before Reply'
if ($run.beforeLine -ne 'BRAVO MIDDLE') { throw 'Invalid fixture position.' }
if ((Assert-Reader $run.after 'After Send') -ne $origin) { throw 'Focused message changed.' }
if ($run.afterLine -cne $restoredLine) { throw "Restoration did not reach $restoredLine." }
if ((Assert-Reader $run.settled 'After Down Arrow') -ne $origin -or $run.settledLine -cne $nextLine) {
    throw "Settled reader did not remain on $nextLine after Down Arrow."
}
if (!$run.down -or $run.down -like '<*') { throw 'Inconclusive: missing physical Down Arrow speech.' }
if ($run.down -cne $nextLine) { throw 'First physical Down Arrow failed.' }
if (!$run.feedback -or $run.feedback -like '<*') { throw 'Inconclusive: missing Send feedback.' }
if ([regex]::Matches([string]$run.feedback, '(?i)\bMessage sent\b').Count -ne 1) {
    throw 'Expected one success announcement.'
}
if ($ReaderOnly) {
    Write-Output 'PARTIAL: reader observations match. No full SEND-02 verdict.'
    return
}
foreach ($field in 'deliveryVerified','noManualCursorToggle','noUnexpectedFocusChange','compiledBuildVerified','bothEscapesPhysical') {
    if ($run.$field -isnot [bool] -or !$run.$field) { throw "Missing live verification for $field." }
}
if ($run.confirmation -notin 'external','builtin','disabled') { throw 'Missing confirmation path.' }
$expectedConfirmationEvidence = @{
    external = 'WindowsDialog'
    builtin = 'JawsList'
    disabled = 'DisabledPreferenceAndNoPrompt'
}
if ($run.confirmationEvidence -cne $expectedConfirmationEvidence[$run.confirmation]) {
    throw 'Missing independent confirmation path evidence.'
}
if ($run.up -cne $restoredLine -or $run.afterUpWaitLine -cne $restoredLine -or $run.delayedDown -cne $nextLine) {
    throw 'The physical Up Arrow, settled position or delayed Down Arrow did not match.'
}
foreach ($pair in @(@('chooserBefore','chooserAfter'), @('rowBefore','rowAfter'))) {
    $before = $run.($pair[0])
    $after = $run.($pair[1])
    if ($before -isnot [string] -or !$before.Trim() -or $before -cne $after) {
        throw "Missing or mismatched Escape target $($pair[1])."
    }
}
Write-Output "PASS: one completed SEND-02 trial with outcome $($run.outcome)."
