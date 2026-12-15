param([Parameter(Mandatory)][string]$ObservationPath)

$ErrorActionPreference = 'Stop'
$reader = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
$fromStart = $reader.scenario -in 'open', 'reopen'
$startingLine = if ($fromStart) { 'ALPHA FIRST' } else { 'BRAVO MIDDLE' }
if ($reader.before -cne $startingLine) { throw "Inconclusive: the trial did not start on $startingLine." }
$idleReader = 'virtual 1, forms 0, vpcOpt 1, restricted 1, reader [^,]+, job 0, message (-?[1-9]\d*),'
if ($reader.beforeProfile -notmatch $idleReader) { throw 'Inconclusive: the initial reader state was not established.' }
$origin = $Matches[1]
if ($reader.scenario -eq 'app' -and $reader.switched -ne $true) {
    throw 'Inconclusive: application switch was not established.'
}
if ($reader.afterOriginal -ne $true) { throw 'The original fixture message was not focused after navigation.' }
if (!$reader.speech -or $reader.speech -like '<*') { throw 'Inconclusive: missing physical key speech.' }
$history = @($reader.speech -split '\s+\|\s+|\r?\n' | ForEach-Object { $_.Trim() })
$expected = if ($fromStart) {
    'BRAVO MIDDLE', 'CHARLIE LAST', 'BRAVO MIDDLE', 'ALPHA FIRST'
} else {
    'CHARLIE LAST', 'BRAVO MIDDLE', 'ALPHA FIRST', 'BRAVO MIDDLE'
}
$actual = @($history | Select-Object -Last $expected.Count)
if (($actual -join '|') -cne ($expected -join '|')) {
    throw 'Physical arrow keys did not traverse the expected message lines.'
}
if ($reader.finalLine -cne $startingLine) { throw "The settled virtual line was not $startingLine." }
if ($reader.afterProfile -notmatch $idleReader) {
    throw 'JAWS did not report an idle restricted reader with Forms Mode off.'
}
if ($Matches[1] -ne $origin) { throw 'The native message ID changed during this reader-only trial.' }
Write-Output "PASS: $($reader.scenario) preserved the fixture and virtual reading position."
