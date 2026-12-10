param(
    [string] $ObservationPath,
    [switch] $SelfTest
)
$ErrorActionPreference = 'Stop'

function Test-Observation($Expected, $Actual) {
    foreach ($field in 'account','view','row','message','line','vpc','restricted','forms','nextAction','escapeTarget') {
        if (!$Expected.PSObject.Properties[$field] -or !$Actual.PSObject.Properties[$field]) {
            throw "Missing observation field $field."
        }
        if (![object]::Equals($Expected.$field, $Actual.$field)) {
            throw "Post-send mismatch in $field."
        }
    }
    if ($Actual.verifiedSend -isnot [bool] -or !$Actual.verifiedSend) {
        throw 'Delivery was not independently verified.'
    }
    if ($Actual.sentAnnouncements -isnot [ValueType] -or $Actual.sentAnnouncements -is [bool] -or $Actual.sentAnnouncements -ne 1) {
        throw 'Expected exactly one Message sent announcement.'
    }
}

if ($SelfTest) {
    $expected = [pscustomobject]@{
        account='disposable'; view='reader'; row='conversation'; message='older'
        line='line-2'; vpc=$true; restricted=$true; forms=$false
        nextAction='line-3'; escapeTarget='chooser'
    }
    $actual = $expected.PSObject.Copy()
    Add-Member -InputObject $actual -NotePropertyName verifiedSend -NotePropertyValue $true
    Add-Member -InputObject $actual -NotePropertyName sentAnnouncements -NotePropertyValue 1
    Test-Observation $expected $actual
    $mutations = @{
        message='newest'; line='line-1'; vpc=$false; forms=$true; restricted=$false
        nextAction='page top'; escapeTarget='inbox'; verifiedSend=$false; sentAnnouncements=0
    }
    foreach ($field in $mutations.Keys) {
        $mutant = $actual.PSObject.Copy()
        $mutant.$field = $mutations[$field]
        $rejected = $false
        try { Test-Observation $expected $mutant } catch { $rejected = $true }
        if (!$rejected) { throw "Observation checker accepted mutation $field." }
    }
    Write-Output "PASS: one matching observation and $($mutations.Count) rejected synthetic mutations."
} else {
    if (!$ObservationPath) { throw 'Provide an observation file or -SelfTest.' }
    $result = Get-Content -LiteralPath $ObservationPath -Raw | ConvertFrom-Json
    Test-Observation $result.expected $result.actual
    Write-Output 'PASS: the supplied observation matches the post-send contract.'
}
