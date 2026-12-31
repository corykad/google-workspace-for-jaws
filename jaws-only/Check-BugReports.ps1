param(
    [int] $Limit = 15,
    [string] $SshHost = 'root@homeassistant'
)

$ErrorActionPreference = 'Stop'
$remoteCmd = "ls -t /share/gfj-reports/*.txt 2>/dev/null | head -n $Limit"
$files = & ssh -o BatchMode=yes -o ConnectTimeout=5 $SshHost $remoteCmd
if (!$files) {
    Write-Host "No bug reports found on $SshHost."
    exit 0
}

Write-Host "=== Latest Google Workspace for JAWS Bug Reports ($($files.Count)) ==="
foreach ($f in $files) {
    $name = Split-Path -Leaf $f
    $summaryCmd = "grep -E '^(App:|Script Version:|JAWS Version:|Browser:|Route:|User Note:)' $f; printf 'STALLS='; grep -c '\[STALL\]' $f; printf 'FALLBACKS='; grep -c '\[FALLBACK\]' $f"
    $lines = & ssh -o BatchMode=yes -o ConnectTimeout=5 $SshHost $summaryCmd
    $map = @{}
    foreach ($l in $lines) {
        if ($l -match '^([^:=]+)[:=]\s*(.*)$') {
            $map[$matches[1].Trim()] = $matches[2].Trim()
        }
    }
    Write-Host ("{0} | {1} {2} | JAWS {3} | {4} | {5} | stalls={6} fallbacks={7} | note: {8}" -f `
        $name, $map['App'], $map['Script Version'], $map['JAWS Version'], $map['Browser'], $map['Route'], `
        $map['STALLS'], $map['FALLBACKS'], $map['User Note'])
}
exit 0
