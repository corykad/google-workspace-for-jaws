param([Parameter(Mandatory)][string]$ObservationPath)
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
Write-Output 'PASS: instrumented SEND-02 reader, speech, Down Arrow and settled position. Run unprobed trials and verify Up, delivery and both Escape levels separately.'
