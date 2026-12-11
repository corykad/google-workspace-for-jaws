param([Parameter(Mandatory)][string]$ObservationPath)

$ErrorActionPreference = 'Stop'
$observation = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
if (!$observation.speech -or $observation.speech -like '<*') {
    throw 'Inconclusive: no isolated JAWS speech was captured.'
}
# Match whole speech-history entries so a warning or message body containing
# the phrase does not count as a success status. Older capture scripts can
# replace Gmail's trailing nonbreaking space with the Unicode replacement character.
$announcements = @($observation.speech -split '\s+\|\s+|\r?\n' |
    Where-Object { ($_ -replace '[\s\uFFFD]+$', '').TrimStart() -match '^Message sent\.?$' })
if ($announcements.Count -ne 1) {
    throw "Expected one completion announcement. Captured $($announcements.Count)."
}
Write-Output 'PASS: this speech capture contains one completion announcement. Check delivery and reader behavior separately.'
