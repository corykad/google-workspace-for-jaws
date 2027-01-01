<#
.SYNOPSIS
    Safely cleans allowlisted build artifact directories (preview-only by default).

.DESCRIPTION
    Originally inspired by PR #1 by Zuhair Mahmoud (@zuhairmahd).
    Hardened for safety:
    - Preview-only by default; pass -Execute to actually delete files.
    - Supports -WhatIf / -Confirm via SupportsShouldProcess.
    - Strictly allowlisted targets: jaws-only\build and jaws-only\installer\Prebuilt.
    - Protects jaws-only\dist release packages unless -IncludeDist is explicitly passed.
    - Rejects reparse points / symlinks / junctions, path escapes outside jaws-only\,
      and any directory containing git-tracked files.
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [switch] $Execute,
    [switch] $IncludeDist,
    [string] $BaseDir = ''
)

$ErrorActionPreference = 'Stop'
$jawsOnlyDir = if ($BaseDir) { [IO.Path]::GetFullPath($BaseDir) } else { [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot)) }
$installerDir = Join-Path $jawsOnlyDir 'installer'
$rootPrefix = $jawsOnlyDir.TrimEnd('\') + '\'

$targets = [System.Collections.Generic.List[string]]::new()
$targets.Add((Join-Path $jawsOnlyDir 'build'))
$targets.Add((Join-Path $installerDir 'Prebuilt'))
if ($IncludeDist) {
    $targets.Add((Join-Path $jawsOnlyDir 'dist'))
}

function Test-HasReparsePoint([string] $Path, [string] $StopAtAncestor) {
    # Check ancestor directories from Path up to StopAtAncestor
    $walk = $Path
    $stopNorm = $StopAtAncestor.TrimEnd('\')
    while ($walk -and $walk.Length -ge $stopNorm.Length) {
        if (Test-Path -LiteralPath $walk) {
            $anc = Get-Item -LiteralPath $walk -Force -ErrorAction Stop
            if (($anc.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { return $true }
        }
        if ($walk.TrimEnd('\') -ieq $stopNorm) { break }
        $parent = Split-Path -Parent $walk
        if (!$parent -or $parent -eq $walk) { break }
        $walk = $parent
    }
    $item = Get-Item -LiteralPath $Path -Force -ErrorAction Stop
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { return $true }
    if ($item.PSIsContainer) {
        $children = Get-ChildItem -LiteralPath $Path -Recurse -Force -ErrorAction Stop
        foreach ($c in $children) {
            if (($c.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { return $true }
        }
    }
    return $false
}

function Test-ContainsTrackedFiles([string] $Path) {
    # Detect whether $jawsOnlyDir lives inside a git repository
    $inGitRepo = $false
    $probe = $jawsOnlyDir
    while ($probe) {
        if (Test-Path -LiteralPath (Join-Path $probe '.git')) { $inGitRepo = $true; break }
        $p = Split-Path -Parent $probe
        if (!$p -or $p -eq $probe) { break }
        $probe = $p
    }
    if (!$inGitRepo) { return $false }
    $gitCmd = Get-Command git -ErrorAction SilentlyContinue
    if (!$gitCmd) {
        throw "Repository has .git metadata but git.exe is unavailable; refusing deletion to protect tracked files."
    }
    $tracked = & git -C $jawsOnlyDir ls-files -- $Path 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "git ls-files failed (exit $LASTEXITCODE) while checking $Path; refusing deletion to protect tracked files."
    }
    return (@($tracked | Where-Object { $_ -and $_.Trim() -ne '' }).Count -gt 0)
}

$found = 0
$removed = 0
foreach ($dir in $targets) {
    $full = [IO.Path]::GetFullPath($dir)
    if (!$full.StartsWith($rootPrefix, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Refusing path outside allowlisted root: $full"
    }
    if (!(Test-Path -LiteralPath $full)) { continue }
    $found++
    if (Test-HasReparsePoint $full $jawsOnlyDir) {
        throw "Refusing to delete reparse point / symlink / junction: $full"
    }
    if (Test-ContainsTrackedFiles $full) {
        throw "Refusing to delete directory containing git-tracked files: $full"
    }
    if (!$Execute) {
        Write-Output "[PREVIEW] Would remove: $full (re-run with -Execute to delete)"
        continue
    }
    if ($PSCmdlet.ShouldProcess($full, 'Remove build artifact directory')) {
        Remove-Item -LiteralPath $full -Recurse -Force
        Write-Output "Removed: $full"
        $removed++
    }
}

if ($found -eq 0) {
    Write-Output 'No build artifact directories found to clean.'
} elseif (!$Execute) {
    Write-Output "Preview complete ($found directory(ies) matched; 0 deleted). Pass -Execute to clean (and -IncludeDist to include dist/)."
}
