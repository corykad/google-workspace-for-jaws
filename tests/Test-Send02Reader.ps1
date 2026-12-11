param(
    [Parameter(Mandatory)][string]$ObservationPath,
    [switch]$ReaderOnly
)
$ErrorActionPreference = 'Stop'
$run = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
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
if ($run.afterLine -ne 'BRAVO MIDDLE') { throw 'Actual virtual line was not restored.' }
if ((Assert-Reader $run.settled 'After Down Arrow') -ne $origin -or $run.settledLine -ne 'CHARLIE LAST') {
    throw 'Settled reader did not remain on CHARLIE LAST after Down Arrow.'
}
if (!$run.down -or $run.down -like '<*') { throw 'Inconclusive: missing physical Down Arrow speech.' }
if ($run.down -ne 'CHARLIE LAST') { throw 'First physical Down Arrow failed.' }
if (!$run.feedback -or $run.feedback -like '<*') { throw 'Inconclusive: missing Send feedback.' }
if ([regex]::Matches([string]$run.feedback, '(?i)\bMessage sent\b').Count -ne 1) {
    throw 'Expected one success announcement.'
}
if ($ReaderOnly) {
    Write-Output 'PARTIAL: reader observations match. No full SEND-02 verdict.'
    return
}
if ($run.status -ne 'complete') { throw 'Incomplete: no completed observation.' }
foreach ($field in 'deliveryVerified','noManualCursorToggle','noUnexpectedFocusChange','compiledBuildVerified') {
    if ($run.$field -isnot [bool] -or !$run.$field) { throw "Missing live verification for $field." }
}
if ($run.confirmation -notin 'external','builtin','disabled') { throw 'Missing confirmation path.' }
if ($run.up -ne 'BRAVO MIDDLE' -or $run.afterUpWaitLine -ne 'BRAVO MIDDLE') {
    throw 'Physical Up Arrow did not return to BRAVO MIDDLE and stay there.'
}
foreach ($pair in @(@('chooserBefore','chooserAfter'), @('rowBefore','rowAfter'))) {
    $before = $run.($pair[0])
    $after = $run.($pair[1])
    if ($before -isnot [string] -or !$before.Trim() -or $before -cne $after) {
        throw "Missing or mismatched Escape target $($pair[1])."
    }
}
Write-Output 'PASS: one completed instrumented SEND-02 trial. Repeat across confirmation paths and run unprobed trials for release acceptance.'
