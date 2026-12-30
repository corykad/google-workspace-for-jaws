<#
.SYNOPSIS
    Portable development environment bootstrap & preflight for Google Workspace for JAWS.
.DESCRIPTION
    Discovers installed JAWS compilers, user settings directories, browsers, Python/Node/Git,
    configures Gemini Antigravity MCP (`~/.gemini/config/mcp_config.json`) for `jaws-live-test`
    on 127.0.0.1:8765 without overwriting unrelated MCP entries, and optionally verifies or
    starts the local MCP server and runs offline compilation checks.
#>
param(
    [switch] $ConfigureGeminiMcp,
    [switch] $CheckMcpHealth,
    [switch] $RunOfflineTests,
    [int] $McpPort = 8765
)

$ErrorActionPreference = 'Stop'
$jawsOnlyRoot = $PSScriptRoot
$repoRoot = Split-Path -Parent $jawsOnlyRoot
$mcpUrl = "http://127.0.0.1:$McpPort/mcp"
$healthUrl = "http://127.0.0.1:$McpPort/health"

function Find-JawsInstalls {
    $results = @()
    foreach ($ver in @('2027', '2026', '2025', '2024')) {
        $progDir = $null
        foreach ($root in @($env:ProgramW6432, $env:ProgramFiles, ${env:ProgramFiles(x86)}) | Where-Object { $_ } | Select-Object -Unique) {
            $cand = Join-Path $root "Freedom Scientific\JAWS\$ver"
            if (Test-Path -LiteralPath (Join-Path $cand 'scompile.exe') -PathType Leaf) {
                $progDir = $cand
                break
            }
        }
        $settingsRoot = Join-Path $env:APPDATA "Freedom Scientific\JAWS\$ver\Settings"
        $langs = @()
        if (Test-Path -LiteralPath $settingsRoot -PathType Container) {
            $langs = @(Get-ChildItem -LiteralPath $settingsRoot -Directory -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -match '^[a-zA-Z]{3}$' } |
                Select-Object -ExpandProperty Name)
        }
        if ($progDir -or $langs.Count -gt 0) {
            $results += [ordered]@{
                version = $ver
                programDir = $progDir
                compiler = if ($progDir) { Join-Path $progDir 'scompile.exe' } else { $null }
                settingsRoot = if (Test-Path -LiteralPath $settingsRoot) { $settingsRoot } else { $null }
                languages = $langs
            }
        }
    }
    return $results
}

$jawsInstalls = Find-JawsInstalls
$jfwProcs = @(Get-Process -Name jfw -ErrorAction SilentlyContinue | ForEach-Object {
    [ordered]@{ pid = $_.Id; responding = $_.Responding; startTime = $_.StartTime.ToString('o') }
})

$browsers = [ordered]@{}
foreach ($pair in @(
    @('chrome', 'C:\Program Files\Google\Chrome\Application\chrome.exe'),
    @('chrome_x86', 'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe'),
    @('edge', 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'),
    @('edge_x64', 'C:\Program Files\Microsoft\Edge\Application\msedge.exe')
)) {
    if (Test-Path -LiteralPath $pair[1] -PathType Leaf) {
        $browsers[$pair[0]] = [ordered]@{
            path = $pair[1]
            version = (Get-Item -LiteralPath $pair[1]).VersionInfo.ProductVersion
        }
    }
}

$tools = [ordered]@{}
foreach ($t in @('git', 'python', 'node', 'npm', 'powershell')) {
    $cmd = Get-Command $t -ErrorAction SilentlyContinue
    $tools[$t] = if ($cmd) { $cmd.Source } else { $null }
}

$report = [ordered]@{
    computerName = $env:COMPUTERNAME
    userName = $env:USERNAME
    osVersion = [System.Environment]::OSVersion.VersionString
    repoRoot = $repoRoot
    jawsOnlyRoot = $jawsOnlyRoot
    jawsInstalls = $jawsInstalls
    activeJaws = $jfwProcs
    browsers = $browsers
    devTools = $tools
    mcpEndpoint = $mcpUrl
}

if ($ConfigureGeminiMcp) {
    $geminiCfgDir = Join-Path $env:USERPROFILE '.gemini\config'
    $geminiMcpPath = Join-Path $geminiCfgDir 'mcp_config.json'
    if (!(Test-Path -LiteralPath $geminiCfgDir -PathType Container)) {
        New-Item -ItemType Directory -Path $geminiCfgDir -Force | Out-Null
    }
    $cfgObj = $null
    if (Test-Path -LiteralPath $geminiMcpPath -PathType Leaf) {
        $raw = Get-Content -LiteralPath $geminiMcpPath -Raw -ErrorAction SilentlyContinue
        if (![string]::IsNullOrWhiteSpace($raw)) {
            $cfgObj = $raw | ConvertFrom-Json
        }
    }
    if ($null -eq $cfgObj) {
        $cfgObj = [pscustomobject]@{ mcpServers = [pscustomobject]@{} }
    }
    if ($null -eq $cfgObj.mcpServers) {
        $cfgObj | Add-Member -NotePropertyName mcpServers -NotePropertyValue ([pscustomobject]@{}) -Force
    }
    $entry = [pscustomobject]@{ url = $mcpUrl }
    $cfgObj.mcpServers | Add-Member -NotePropertyName 'jaws-live-test' -NotePropertyValue $entry -Force
    $cfgObj | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $geminiMcpPath -Encoding UTF8
    $report.geminiMcpConfigured = $geminiMcpPath
}

if ($CheckMcpHealth) {
    try {
        $resp = Invoke-RestMethod -Uri $healthUrl -Method Get -TimeoutSec 10
        $report.mcpHealth = $resp
    } catch {
        $report.mcpHealth = [ordered]@{ ok = $false; error = $_.Exception.Message }
    }
}

if ($RunOfflineTests) {
    $testScript = Join-Path $jawsOnlyRoot 'Test-Standalone.ps1'
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $testScript
    $report.offlineTestsExitCode = $LASTEXITCODE
}

$report | ConvertTo-Json -Depth 6
