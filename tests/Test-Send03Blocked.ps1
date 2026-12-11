param(
    [Parameter(Mandatory)][string]$ObservationPath,
    [ValidateSet('MissingRecipient','EmptyContent')]
    [string]$Scenario = 'MissingRecipient'
)

$ErrorActionPreference = 'Stop'
$observation = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
$expectedTitle = if ($Scenario -eq 'EmptyContent') { 'mail.google.com says' } else { 'Error' }
if ($observation.before.name -ne 'Message Body' -or $observation.after.title -ne $expectedTitle) {
    throw 'Inconclusive: expected the disposable compose editor and Gmail error dialog.'
}
if ($observation.speech -match '(?i)\bMessage sent\b') {
    throw 'SEND-03: JAWS announced successful sending while Gmail showed an error.'
}
if (!$observation.speech -or $observation.speech -like '<*') {
    throw 'Inconclusive: missing JAWS speech.'
}
$warning = if ($Scenario -eq 'EmptyContent') { 'without a subject or text in the body' } else { '(?i)\b(error|recipient|address|verify)\b' }
if ($observation.speech -notmatch $warning) {
    throw 'SEND-03: the expected warning was absent from JAWS speech.'
}
Write-Output "PASS: $Scenario showed its dialog and warning without a success announcement."
