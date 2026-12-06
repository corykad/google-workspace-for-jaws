param(
    [switch] $Listen,
    [switch] $StopListener,
    [switch] $DryRun,
    [string] $DryRunLog = '',
    [switch] $Mail,
    [switch] $Calendar
)

$ErrorActionPreference = 'Stop'

$gmailUrl = 'https://mail.google.com'
$calendarUrl = 'https://calendar.google.com'
$stopEventName = 'Local\GoogleWorkspaceForJAWS_StopListener'

function Invoke-LaunchTarget([string] $Url) {
    if ($DryRunLog) {
        [System.IO.File]::WriteAllText($DryRunLog, $Url)
    }
    if (-not $DryRun) {
        Start-Process -FilePath $Url
    }
}

if ($StopListener) {
    try {
        $ev = [System.Threading.EventWaitHandle]::OpenExisting($stopEventName)
        [void]$ev.Set()
        $ev.Dispose()
    } catch {}
    return
}

if ($Mail) {
    Invoke-LaunchTarget $gmailUrl
    return
}
if ($Calendar) {
    Invoke-LaunchTarget $calendarUrl
    return
}

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

if (-not ('GwlNative' -as [type])) {
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public static class GwlNative {
    public const int WM_HOTKEY = 0x0312;
    public const uint MOD_ALT = 0x0001;
    public const uint MOD_CONTROL = 0x0002;
    public const uint MOD_NOREPEAT = 0x4000;
    public const uint VK_G = 0x47;

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);

    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool UnregisterHotKey(IntPtr hWnd, int id);

    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
}

public sealed class GwlHotkeyWindow : NativeWindow {
    public event EventHandler HotkeyPressed;
    private readonly int _id;
    private bool _registered;

    public GwlHotkeyWindow(int id) {
        _id = id;
        CreateHandle(new CreateParams());
    }

    public bool RegisterCtrlAltG() {
        _registered = GwlNative.RegisterHotKey(Handle, _id, GwlNative.MOD_CONTROL | GwlNative.MOD_ALT | GwlNative.MOD_NOREPEAT, GwlNative.VK_G);
        return _registered;
    }

    public void Unregister() {
        if (_registered && Handle != IntPtr.Zero) {
            GwlNative.UnregisterHotKey(Handle, _id);
            _registered = false;
        }
    }

    protected override void WndProc(ref Message m) {
        if (m.Msg == GwlNative.WM_HOTKEY && m.WParam.ToInt32() == _id) {
            var handler = HotkeyPressed;
            if (handler != null) {
                handler(this, EventArgs.Empty);
            }
            return;
        }
        base.WndProc(ref m);
    }
}
"@ -ReferencedAssemblies System.Windows.Forms
}

function Show-LauncherHelp([System.Windows.Forms.IWin32Window] $Owner) {
    $helpForm = New-Object System.Windows.Forms.Form
    $helpForm.Text = 'Google Workspace for JAWS — Help'
    $helpForm.AccessibleName = 'Google Workspace for JAWS Help'
    $helpForm.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $helpForm.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterParent
    $helpForm.MaximizeBox = $false
    $helpForm.MinimizeBox = $false
    $helpForm.TopMost = $true
    $helpForm.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $helpForm.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $helpForm.ClientSize = New-Object System.Drawing.Size(560, 420)

    $helpText = @"
GOOGLE WORKSPACE FOR JAWS 1.0.0 — QUICK HELP
============================================

GOOGLE WORKSPACE LAUNCHER (Ctrl+Alt+G from anywhere in Windows)
  M, G, or 1       Open Gmail (https://mail.google.com) in your default browser
  C or 2           Open Google Calendar (https://calendar.google.com) in your default browser
  Up/Down + Enter  Choose app from the list and press Enter
  F1               Open this Help window
  Escape           Close the launcher without opening a browser tab

IN-APP JAWS HELP (INSIDE GMAIL OR GOOGLE CALENDAR)
  JAWSKey + H      Open the complete Hot Key Help list in JAWS Virtual Viewer
  JAWSKey + F1     Open context-sensitive help for the current view
  Alt + Shift + L  Temporarily suspend or re-enable standalone scripts
  Ctrl + Shift + F12  Speak version and live diagnostic status

KEY GMAIL SHORTCUTS (mail.google.com)
  Up / Down / Home / End / Page Up / Page Down   Navigate messages (Virtual PC Cursor turns off automatically)
  Enter            Read message starting on body line 1 (Escape returns to exact row)
  Right Arrow / Alt+Shift+T   Open Thread Chooser
  Delete / Ctrl+D / Ctrl+Shift+A   Delete or Archive; Alt+Shift+U to Undo
  Ctrl+N / Ctrl+R / Ctrl+Shift+R / Ctrl+F   Compose, Reply, Reply All, Forward
  Ctrl+Enter       Confirm and Send draft; Escape in draft to Save or Discard
  Alt+2 / Ctrl+Shift+I / Ctrl+E   Folders & Labels, Inbox, Search

KEY GOOGLE CALENDAR SHORTCUTS (calendar.google.com)
  Alt+1 / Alt+2 / Alt+3 / Alt+4 / Alt+5   Day, Week, Month, 4-Day, Schedule views
  Page Up / Page Down / Ctrl+Shift+T      Previous period, Next period, Today
  Up / Down / Home / End / Right Arrow    Navigate events or open Event Chooser
  Enter            Read Event Details (Escape closes and returns to event)
  Ctrl+N / Ctrl+Shift+E / Ctrl+S          New event, Edit event, Save event
  Delete / Ctrl+D / Alt+Shift+U           Delete event / Undo
  Ctrl+G / Ctrl+E                         Go to Date / Search events
  Alt+Shift+R / Alt+Shift+J / Alt+Shift+C RSVP, Join Meeting, Calendars visibility
"@

    $box = New-Object System.Windows.Forms.TextBox
    $box.Multiline = $true
    $box.ReadOnly = $true
    $box.ScrollBars = [System.Windows.Forms.ScrollBars]::Vertical
    $box.WordWrap = $true
    $box.Location = New-Object System.Drawing.Point(14, 14)
    $box.Size = New-Object System.Drawing.Size(532, 348)
    $box.Text = $helpText
    $box.SelectionStart = 0
    $box.SelectionLength = 0
    $box.TabIndex = 0
    $box.AccessibleName = 'Google Workspace for JAWS Help text'

    $appDir = Split-Path -Parent $PSCommandPath
    $gmailGuide = Join-Path $appDir 'SHORTCUTS.txt'
    $calGuide = Join-Path $appDir 'CALENDAR_SHORTCUTS.txt'

    $btnGmailGuide = New-Object System.Windows.Forms.Button
    $btnGmailGuide.Text = '&Gmail Guide'
    $btnGmailGuide.Location = New-Object System.Drawing.Point(14, 372)
    $btnGmailGuide.Size = New-Object System.Drawing.Size(130, 34)
    $btnGmailGuide.TabIndex = 1
    $btnGmailGuide.Enabled = (Test-Path -LiteralPath $gmailGuide -PathType Leaf)
    $btnGmailGuide.Add_Click({ Start-Process -FilePath $gmailGuide })

    $btnCalGuide = New-Object System.Windows.Forms.Button
    $btnCalGuide.Text = '&Calendar Guide'
    $btnCalGuide.Location = New-Object System.Drawing.Point(152, 372)
    $btnCalGuide.Size = New-Object System.Drawing.Size(140, 34)
    $btnCalGuide.TabIndex = 2
    $btnCalGuide.Enabled = (Test-Path -LiteralPath $calGuide -PathType Leaf)
    $btnCalGuide.Add_Click({ Start-Process -FilePath $calGuide })

    $btnClose = New-Object System.Windows.Forms.Button
    $btnClose.Text = 'Close'
    $btnClose.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $btnClose.Location = New-Object System.Drawing.Point(430, 372)
    $btnClose.Size = New-Object System.Drawing.Size(116, 34)
    $btnClose.TabIndex = 3
    $btnClose.Add_Click({ $helpForm.Close() })

    $helpForm.CancelButton = $btnClose
    $helpForm.Controls.Add($box)
    $helpForm.Controls.Add($btnGmailGuide)
    $helpForm.Controls.Add($btnCalGuide)
    $helpForm.Controls.Add($btnClose)
    $helpForm.ActiveControl = $box
    $helpForm.Add_Shown({
        $helpForm.BringToFront()
        $helpForm.Activate()
        [void]$box.Focus()
        $box.SelectionStart = 0
        $box.SelectionLength = 0
    })

    [void]$helpForm.ShowDialog($Owner)
    $helpForm.Dispose()
}

function Show-LauncherDialog {
    $existing = [GwlNative]::FindWindow($null, 'Google Workspace Launcher')
    if ($existing -ne [IntPtr]::Zero) {
        [void][GwlNative]::ShowWindow($existing, 9)
        [void][GwlNative]::SetForegroundWindow($existing)
        return
    }

    $form = New-Object System.Windows.Forms.Form
    $form.Text = 'Google Workspace Launcher'
    $form.AccessibleName = 'Google Workspace Launcher'
    $form.AccessibleDescription = 'Choose Gmail or Google Calendar to open in your default browser.'
    $form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $form.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterScreen
    $form.MaximizeBox = $false
    $form.MinimizeBox = $false
    $form.ShowInTaskbar = $true
    $form.TopMost = $true
    $form.KeyPreview = $true
    $form.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $form.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $form.ClientSize = New-Object System.Drawing.Size(486, 214)

    $promptLabel = New-Object System.Windows.Forms.Label
    $promptLabel.Text = "Choose a Google Workspace app to open in your default browser.`r`nPress M for Gmail, C for Google Calendar, F1 for Help, or Escape to cancel:"
    $promptLabel.Location = New-Object System.Drawing.Point(16, 14)
    $promptLabel.Size = New-Object System.Drawing.Size(454, 36)
    $promptLabel.TabIndex = 0

    $appList = New-Object System.Windows.Forms.ListBox
    $appList.Location = New-Object System.Drawing.Point(16, 56)
    $appList.Size = New-Object System.Drawing.Size(454, 94)
    $appList.IntegralHeight = $false
    $appList.TabIndex = 1
    $appList.AccessibleName = 'Google Workspace apps'
    $appList.AccessibleDescription = 'Use Up and Down Arrow then Enter, or press M for Gmail, C for Google Calendar, or F1 for Help.'
    [void]$appList.Items.Add('Gmail (Mail) - M')
    [void]$appList.Items.Add('Google Calendar - C')
    $appList.SelectedIndex = 0

    $script:launched = $false
    $launchUrl = {
        param([string] $Url)
        if ($script:launched) { return }
        $script:launched = $true
        try {
            Invoke-LaunchTarget $Url
            $form.Close()
        } catch {
            $script:launched = $false
            [System.Windows.Forms.MessageBox]::Show(
                $form,
                "Could not open $Url in your default browser.`r`n`r`n$($_.Exception.Message)",
                'Google Workspace Launcher',
                [System.Windows.Forms.MessageBoxButtons]::OK,
                [System.Windows.Forms.MessageBoxIcon]::Error
            ) | Out-Null
        }
    }

    $launchSelected = {
        if ($appList.SelectedIndex -eq 1) {
            & $launchUrl $calendarUrl
        } else {
            & $launchUrl $gmailUrl
        }
    }

    $appList.Add_DoubleClick({ & $launchSelected })

    $mailButton = New-Object System.Windows.Forms.Button
    $mailButton.Text = 'Open &Mail'
    $mailButton.AccessibleName = 'Open Mail (Gmail)'
    $mailButton.Location = New-Object System.Drawing.Point(16, 162)
    $mailButton.Size = New-Object System.Drawing.Size(112, 34)
    $mailButton.TabIndex = 2
    $mailButton.Add_Click({ & $launchUrl $gmailUrl })

    $calendarButton = New-Object System.Windows.Forms.Button
    $calendarButton.Text = 'Open &Calendar'
    $calendarButton.AccessibleName = 'Open Calendar (Google Calendar)'
    $calendarButton.Location = New-Object System.Drawing.Point(136, 162)
    $calendarButton.Size = New-Object System.Drawing.Size(124, 34)
    $calendarButton.TabIndex = 3
    $calendarButton.Add_Click({ & $launchUrl $calendarUrl })

    $helpButton = New-Object System.Windows.Forms.Button
    $helpButton.Text = '&Help (F1)'
    $helpButton.AccessibleName = 'Help'
    $helpButton.Location = New-Object System.Drawing.Point(268, 162)
    $helpButton.Size = New-Object System.Drawing.Size(96, 34)
    $helpButton.TabIndex = 4
    $helpButton.Add_Click({ Show-LauncherHelp $form })

    $cancelButton = New-Object System.Windows.Forms.Button
    $cancelButton.Text = 'Cancel'
    $cancelButton.AccessibleName = 'Cancel'
    $cancelButton.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $cancelButton.Location = New-Object System.Drawing.Point(372, 162)
    $cancelButton.Size = New-Object System.Drawing.Size(98, 34)
    $cancelButton.TabIndex = 5
    $cancelButton.Add_Click({ $form.Close() })

    $form.CancelButton = $cancelButton
    $form.Controls.Add($promptLabel)
    $form.Controls.Add($appList)
    $form.Controls.Add($mailButton)
    $form.Controls.Add($calendarButton)
    $form.Controls.Add($helpButton)
    $form.Controls.Add($cancelButton)
    $form.ActiveControl = $appList

    $form.Add_KeyDown({
        param($sender, $e)
        if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Escape) {
            $e.Handled = $true
            $e.SuppressKeyPress = $true
            $form.Close()
            return
        }
        if ($e.KeyCode -eq [System.Windows.Forms.Keys]::F1) {
            $e.Handled = $true
            $e.SuppressKeyPress = $true
            Show-LauncherHelp $form
            return
        }
        if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Return) {
            if ($form.ActiveControl -eq $appList) {
                $e.Handled = $true
                $e.SuppressKeyPress = $true
                & $launchSelected
            }
            return
        }
        if ($e.Control -or $e.Alt) { return }
        if ($e.KeyCode -in [System.Windows.Forms.Keys]::M, [System.Windows.Forms.Keys]::G, [System.Windows.Forms.Keys]::D1, [System.Windows.Forms.Keys]::NumPad1) {
            $e.Handled = $true
            $e.SuppressKeyPress = $true
            & $launchUrl $gmailUrl
        } elseif ($e.KeyCode -in [System.Windows.Forms.Keys]::C, [System.Windows.Forms.Keys]::D2, [System.Windows.Forms.Keys]::NumPad2) {
            $e.Handled = $true
            $e.SuppressKeyPress = $true
            & $launchUrl $calendarUrl
        }
    })

    $form.Add_Shown({
        $form.BringToFront()
        $form.Activate()
        [void][GwlNative]::SetForegroundWindow($form.Handle)
        [void]$appList.Focus()
    })

    [void]$form.ShowDialog()
    $form.Dispose()
}

[System.Windows.Forms.Application]::EnableVisualStyles()

if ($Listen) {
    $createdListener = $false
    $listenerMutex = New-Object System.Threading.Mutex($true, 'Local\GoogleWorkspaceForJAWS_HotkeyListener', [ref]$createdListener)
    if (-not $createdListener) {
        $listenerMutex.Dispose()
        return
    }
    $stopEvent = New-Object System.Threading.EventWaitHandle($false, [System.Threading.EventResetMode]::ManualReset, $stopEventName)
    [void]$stopEvent.Reset()
    $hkWindow = New-Object GwlHotkeyWindow(1)
    $ctx = New-Object System.Windows.Forms.ApplicationContext
    $stopTimer = New-Object System.Windows.Forms.Timer
    $stopTimer.Interval = 500
    $stopTimer.Add_Tick({
        if ($stopEvent.WaitOne(0)) {
            $stopTimer.Stop()
            $ctx.ExitThread()
        }
    })
    $script:dialogOpen = $false
    $hkWindow.Add_HotkeyPressed({
        if ($script:dialogOpen) {
            $existing = [GwlNative]::FindWindow($null, 'Google Workspace Launcher')
            if ($existing -ne [IntPtr]::Zero) {
                [void][GwlNative]::ShowWindow($existing, 9)
                [void][GwlNative]::SetForegroundWindow($existing)
            }
            return
        }
        $script:dialogOpen = $true
        try {
            Show-LauncherDialog
        } finally {
            $script:dialogOpen = $false
        }
    })
    try {
        if (-not $hkWindow.RegisterCtrlAltG()) {
            return
        }
        $stopTimer.Start()
        [System.Windows.Forms.Application]::Run($ctx)
    } finally {
        $stopTimer.Stop()
        $stopTimer.Dispose()
        $hkWindow.Unregister()
        $hkWindow.DestroyHandle()
        $stopEvent.Dispose()
        try { $listenerMutex.ReleaseMutex() } catch {}
        $listenerMutex.Dispose()
    }
    return
}

$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\GoogleWorkspaceForJAWS_Launcher_SingleInstance', [ref]$createdNew)
if (-not $createdNew) {
    $existing = [GwlNative]::FindWindow($null, 'Google Workspace Launcher')
    if ($existing -ne [IntPtr]::Zero) {
        [void][GwlNative]::ShowWindow($existing, 9)
        [void][GwlNative]::SetForegroundWindow($existing)
    }
    $mutex.Dispose()
    return
}

try {
    Show-LauncherDialog
} finally {
    try { $mutex.ReleaseMutex() } catch {}
    $mutex.Dispose()
}
