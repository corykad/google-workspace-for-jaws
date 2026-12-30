@echo off
title Gmail for JAWS - Live Test MCP Server (127.0.0.1:8765)
echo Starting jaws-live-test MCP server on http://127.0.0.1:8765/mcp ...
echo Keep this window open while Antigravity or Codex runs live JAWS tests.
echo Press Ctrl+C or close this window to stop the server.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $j = New-Object -ComObject FreedomSci.JawsApi; [void]$j.SayString('JAWS live test server starting.', $false) } catch {}"
node "%~dp0server.mjs"
if errorlevel 1 (
    echo.
    echo Server exited with an error. Press any key to close.
    pause
)
