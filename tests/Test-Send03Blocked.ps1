param([Parameter(Mandatory)][string]$ObservationPath)

$ErrorActionPreference = 'Stop'
$observation = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
if ($observation.before.name -ne 'Message Body' -or $observation.after.title -ne 'Error') {
    throw 'Inconclusive: expected the disposable compose editor and Gmail error dialog.'
}
if ($observation.speech -match '(?i)\bMessage sent\b') {
    throw 'SEND-03: JAWS announced successful sending while Gmail showed an error.'
}
if (!$observation.speech -or $observation.speech -like '<*') {
    throw 'Inconclusive: missing JAWS speech.'
}
if ($observation.speech -notmatch '(?i)\b(error|recipient|address|verify)\b') {
    throw 'SEND-03: the error was absent from JAWS speech.'
}
Write-Output 'PASS: the blocked send showed an error dialog, gave error feedback, and produced no success announcement.'
