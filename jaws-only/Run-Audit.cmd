@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Run-GmailAudit.ps1"
if errorlevel 1 (
    echo Audit exited with an error. Press any key to close.
    pause
)
