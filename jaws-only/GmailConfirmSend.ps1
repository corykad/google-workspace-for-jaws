param(
    [Parameter(Mandatory = $true)]
    [string] $ResultFile,
    [long] $OwnerHwnd = 0,
    [switch] $DryRun
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing

if (!('GfjConfirmWin32' -as [type])) {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class GfjConfirmWin32 {
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
}
'@
}

[System.Windows.Forms.Application]::EnableVisualStyles()

$form = New-Object System.Windows.Forms.Form
$form.Text = 'Send this Gmail draft?'
$form.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterScreen
$form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.ShowInTaskbar = $true
$form.TopMost = $true
$form.ClientSize = New-Object System.Drawing.Size(430, 165)
$form.Font = New-Object System.Drawing.Font('Segoe UI', 10)
$form.AccessibleName = 'Send this Gmail draft?'

$lbl = New-Object System.Windows.Forms.Label
$lbl.Text = 'Are you sure you want to send this Gmail message?'
$lbl.Location = New-Object System.Drawing.Point(18, 18)
$lbl.Size = New-Object System.Drawing.Size(394, 28)
$lbl.AccessibleName = $lbl.Text
$form.Controls.Add($lbl)

$btnCancel = New-Object System.Windows.Forms.Button
$btnCancel.Text = '&Cancel'
$btnCancel.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
$btnCancel.Location = New-Object System.Drawing.Point(18, 56)
$btnCancel.Size = New-Object System.Drawing.Size(110, 32)
$btnCancel.TabIndex = 0
$btnCancel.AccessibleName = 'Cancel'
$form.Controls.Add($btnCancel)

$btnSend = New-Object System.Windows.Forms.Button
$btnSend.Text = '&Send'
$btnSend.DialogResult = [System.Windows.Forms.DialogResult]::OK
$btnSend.Location = New-Object System.Drawing.Point(140, 56)
$btnSend.Size = New-Object System.Drawing.Size(120, 32)
$btnSend.TabIndex = 1
$btnSend.AccessibleName = 'Send'
$form.Controls.Add($btnSend)

$chkDontShow = New-Object System.Windows.Forms.CheckBox
$chkDontShow.Text = '&Do not show this dialog again'
$chkDontShow.Location = New-Object System.Drawing.Point(18, 108)
$chkDontShow.Size = New-Object System.Drawing.Size(394, 32)
$chkDontShow.TabIndex = 2
$chkDontShow.Checked = $false
$chkDontShow.AccessibleName = 'Do not show this dialog again'
$chkDontShow.AccessibleDescription = 'Press Alt+Shift+C in Gmail anytime to turn send confirmation back on.'
$form.Controls.Add($chkDontShow)

$form.CancelButton = $btnCancel
$form.AcceptButton = $btnSend

$form.Add_Shown({
    $form.Activate()
    $form.BringToFront()
    [GfjConfirmWin32]::BringWindowToTop($form.Handle) | Out-Null
    [GfjConfirmWin32]::SetForegroundWindow($form.Handle) | Out-Null
    $btnCancel.Focus() | Out-Null
})

$send = 0
$dontShow = 0

if ($DryRun) {
    $send = 0
    $dontShow = 0
} else {
    $res = $form.ShowDialog()
    if ($res -eq [System.Windows.Forms.DialogResult]::OK) {
        $send = 1
        if ($chkDontShow.Checked) {
            $dontShow = 1
        }
    }
}

$form.Dispose()

$dir = Split-Path -Parent $ResultFile
if ($dir -and !(Test-Path -LiteralPath $dir -PathType Container)) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
}
$tmp = "$ResultFile.tmp"
$ini = "[Result]`r`nSend=$send`r`nDontShowAgain=$dontShow`r`n"
[System.IO.File]::WriteAllText($tmp, $ini, (New-Object System.Text.UTF8Encoding($false)))
Move-Item -LiteralPath $tmp -Destination $ResultFile -Force

if (!$DryRun -and $OwnerHwnd -ne 0) {
    try {
        [GfjConfirmWin32]::SetForegroundWindow([IntPtr]$OwnerHwnd) | Out-Null
    } catch {}
}
