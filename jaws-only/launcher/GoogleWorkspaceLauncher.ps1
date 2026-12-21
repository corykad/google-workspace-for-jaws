param(
    [switch] $Listen,
    [switch] $StopListener,
    [switch] $RestartListener,
    [switch] $DryRun,
    [string] $DryRunLog = '',
    [switch] $Mail,
    [switch] $Calendar,
    [switch] $Drive,
    [switch] $Contacts,
    [switch] $Tasks
)

$ErrorActionPreference = 'Stop'

$gmailUrl    = 'https://mail.google.com'
$calendarUrl = 'https://calendar.google.com'
$driveUrl    = 'https://drive.google.com'
$contactsUrl = 'https://contacts.google.com'
$tasksUrl    = 'https://tasks.google.com'
$stopEventName = 'Local\GoogleWorkspaceForJAWS_StopListener'
$listenerMutexName = 'Local\GoogleWorkspaceForJAWS_HotkeyListener'
$settingsPath  = Join-Path $env:LOCALAPPDATA 'GoogleWorkspaceForJAWS\launcher-settings.json'

$appEntries = @(
    [pscustomobject]@{ Key = 'Mail';     Label = 'Gmail (Mail) - M';       Url = $gmailUrl;    TabPatterns = @('- Gmail', 'Gmail - Google Chrome', 'Gmail - Microsoft') },
    [pscustomobject]@{ Key = 'Calendar'; Label = 'Google Calendar - C';    Url = $calendarUrl; TabPatterns = @('Google Calendar') },
    [pscustomobject]@{ Key = 'Drive';    Label = 'Google Drive - D';       Url = $driveUrl;    TabPatterns = @('Google Drive') },
    [pscustomobject]@{ Key = 'Contacts'; Label = 'Google Contacts - O';    Url = $contactsUrl; TabPatterns = @('Google Contacts') },
    [pscustomobject]@{ Key = 'Tasks';    Label = 'Google Tasks - T';       Url = $tasksUrl;    TabPatterns = @('Google Tasks') }
)

function Get-LauncherSettings {
    $defaults = [pscustomobject]@{
        ChromeProfileDirectory = ''
        FocusExistingTab       = $true
    }
    if (Test-Path -LiteralPath $settingsPath -PathType Leaf) {
        try {
            $raw = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
            if ($null -ne $raw.ChromeProfileDirectory) { $defaults.ChromeProfileDirectory = [string]$raw.ChromeProfileDirectory }
            if ($null -ne $raw.FocusExistingTab) { $defaults.FocusExistingTab = [bool]$raw.FocusExistingTab }
        } catch {}
    }
    return $defaults
}

function Save-LauncherSettings([string] $ChromeProfileDirectory, [bool] $FocusExistingTab) {
    $dir = Split-Path -Parent $settingsPath
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    [pscustomobject]@{
        ChromeProfileDirectory = $ChromeProfileDirectory
        FocusExistingTab       = $FocusExistingTab
    } | ConvertTo-Json | Set-Content -LiteralPath $settingsPath -Encoding UTF8
}

function Get-ChromeProfiles {
    $list = New-Object System.Collections.Generic.List[object]
    $list.Add([pscustomobject]@{ Directory = ''; Display = 'Default browser (Automatic)' })
    $localState = Join-Path $env:LOCALAPPDATA 'Google\Chrome\User Data\Local State'
    if (Test-Path -LiteralPath $localState -PathType Leaf) {
        try {
            $json = Get-Content -LiteralPath $localState -Raw | ConvertFrom-Json
            $cache = $json.profile.info_cache
            if ($cache) {
                foreach ($prop in ($cache.PSObject.Properties | Sort-Object Name)) {
                    $dir = [string]$prop.Name
                    $info = $prop.Value
                    $name = if ($info.name) { [string]$info.name } else { $dir }
                    $email = if ($info.user_name) { [string]$info.user_name } else { '' }
                    $display = if ($email) { "Chrome: $name ($email) [$dir]" } else { "Chrome: $name [$dir]" }
                    $list.Add([pscustomobject]@{ Directory = $dir; Display = $display })
                }
            }
        } catch {}
    }
    return $list
}

function Get-ChromeExePath {
    foreach ($candidate in @(
        (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
        (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
        (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')
    )) {
        if ($candidate -and (Test-Path -LiteralPath $candidate -PathType Leaf)) {
            return $candidate
        }
    }
    return $null
}

function Try-FocusExistingBrowserTab([string[]] $Patterns) {
    if (-not $Patterns -or $Patterns.Count -eq 0) { return $false }
    try {
        Add-Type -AssemblyName UIAutomationClient -ErrorAction Stop
        Add-Type -AssemblyName UIAutomationTypes -ErrorAction Stop
        $root = [System.Windows.Automation.AutomationElement]::RootElement
        $winCond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::Window
        )
        $tabCond = New-Object System.Windows.Automation.PropertyCondition(
            [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
            [System.Windows.Automation.ControlType]::TabItem
        )
        $windows = $root.FindAll([System.Windows.Automation.TreeScope]::Children, $winCond)
        foreach ($win in $windows) {
            $cls = $win.Current.ClassName
            if ($cls -ne 'Chrome_WidgetWin_1') { continue }
            $hwnd = [IntPtr]$win.Current.NativeWindowHandle
            if ($hwnd -eq [IntPtr]::Zero) { continue }
            $wName = [string]$win.Current.Name
            foreach ($pat in $Patterns) {
                if ($wName.IndexOf($pat, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
                    [void][GwlNative]::ShowWindow($hwnd, 9)
                    [void][GwlNative]::SetForegroundWindow($hwnd)
                    return $true
                }
            }
            $tabs = $win.FindAll([System.Windows.Automation.TreeScope]::Descendants, $tabCond)
            foreach ($tab in $tabs) {
                $tName = [string]$tab.Current.Name
                foreach ($pat in $Patterns) {
                    if ($tName.IndexOf($pat, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
                        $sel = $null
                        if ($tab.TryGetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern, [ref]$sel)) {
                            $sel.Select()
                        } else {
                            $inv = $null
                            if ($tab.TryGetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern, [ref]$inv)) {
                                $inv.Invoke()
                            }
                        }
                        [void][GwlNative]::ShowWindow($hwnd, 9)
                        [void][GwlNative]::SetForegroundWindow($hwnd)
                        return $true
                    }
                }
            }
        }
    } catch {}
    return $false
}

function Invoke-LaunchTarget([string] $Url, [string[]] $TabPatterns = @()) {
    if ($DryRunLog) {
        [System.IO.File]::WriteAllText($DryRunLog, $Url)
    }
    if ($DryRun) { return }
    $settings = Get-LauncherSettings
    if ($settings.FocusExistingTab -and $TabPatterns.Count -gt 0) {
        if (Try-FocusExistingBrowserTab $TabPatterns) {
            return
        }
    }
    if ($settings.ChromeProfileDirectory) {
        $chrome = Get-ChromeExePath
        if ($chrome) {
            Start-Process -FilePath $chrome -ArgumentList @("--profile-directory=$($settings.ChromeProfileDirectory)", $Url)
            return
        }
    }
    Start-Process -FilePath $Url
}

function Stop-ExistingLauncherListener {
    try {
        $mutex = [System.Threading.Mutex]::OpenExisting($listenerMutexName)
    } catch [System.Threading.WaitHandleCannotBeOpenedException] {
        return
    }
    try {
        $deadline = [DateTime]::UtcNow.AddSeconds(5)
        do {
            try {
                $ev = [System.Threading.EventWaitHandle]::OpenExisting($stopEventName)
                try { [void]$ev.Set() } finally { $ev.Dispose() }
            } catch [System.Threading.WaitHandleCannotBeOpenedException] {}
            try {
                $released = $mutex.WaitOne(100)
            } catch [System.Threading.AbandonedMutexException] {
                $released = $true
            }
            if ($released) {
                $mutex.ReleaseMutex()
                return
            }
        } while ([DateTime]::UtcNow -lt $deadline)
        throw 'The previous Google Workspace Launcher listener did not stop. Close any open launcher dialog and try again.'
    } finally {
        $mutex.Dispose()
    }
}

if ($StopListener) {
    Stop-ExistingLauncherListener
    return
}
if ($Listen -and $RestartListener) {
    Stop-ExistingLauncherListener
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
    public const uint MOD_SHIFT = 0x0004;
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

    public bool RegisterLauncherHotkey() {
        _registered = GwlNative.RegisterHotKey(Handle, _id, GwlNative.MOD_CONTROL | GwlNative.MOD_ALT | GwlNative.MOD_SHIFT | GwlNative.MOD_NOREPEAT, GwlNative.VK_G);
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

if ($Mail)     { Invoke-LaunchTarget $gmailUrl    $appEntries[0].TabPatterns; return }
if ($Calendar) { Invoke-LaunchTarget $calendarUrl $appEntries[1].TabPatterns; return }
if ($Drive)    { Invoke-LaunchTarget $driveUrl    $appEntries[2].TabPatterns; return }
if ($Contacts) { Invoke-LaunchTarget $contactsUrl $appEntries[3].TabPatterns; return }
if ($Tasks)    { Invoke-LaunchTarget $tasksUrl    $appEntries[4].TabPatterns; return }

function Show-ProfileOptionsDialog([System.Windows.Forms.IWin32Window] $Owner) {
    $profiles = Get-ChromeProfiles
    $settings = Get-LauncherSettings

    $dlg = New-Object System.Windows.Forms.Form
    $dlg.Text = 'Google Workspace Launcher - Browser & Profile Options'
    $dlg.AccessibleName = 'Browser and Profile Options'
    $dlg.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $dlg.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterParent
    $dlg.MaximizeBox = $false
    $dlg.MinimizeBox = $false
    $dlg.TopMost = $true
    $dlg.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $dlg.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $dlg.ClientSize = New-Object System.Drawing.Size(470, 260)

    $lbl = New-Object System.Windows.Forms.Label
    $lbl.Text = 'Choose which browser profile opens new Google Workspace tabs:'
    $lbl.Location = New-Object System.Drawing.Point(14, 14)
    $lbl.Size = New-Object System.Drawing.Size(442, 22)
    $lbl.TabIndex = 0

    $lb = New-Object System.Windows.Forms.ListBox
    $lb.Location = New-Object System.Drawing.Point(14, 40)
    $lb.Size = New-Object System.Drawing.Size(442, 128)
    $lb.IntegralHeight = $false
    $lb.TabIndex = 1
    $lb.AccessibleName = 'Browser profiles'
    $selIdx = 0
    for ($i = 0; $i -lt $profiles.Count; $i++) {
        [void]$lb.Items.Add($profiles[$i].Display)
        if ($profiles[$i].Directory -eq $settings.ChromeProfileDirectory) {
            $selIdx = $i
        }
    }
    $lb.SelectedIndex = $selIdx

    $chkReuse = New-Object System.Windows.Forms.CheckBox
    $chkReuse.Text = '&Switch to existing open tab instead of opening a duplicate'
    $chkReuse.Checked = $settings.FocusExistingTab
    $chkReuse.Location = New-Object System.Drawing.Point(14, 178)
    $chkReuse.Size = New-Object System.Drawing.Size(442, 24)
    $chkReuse.TabIndex = 2

    $btnSave = New-Object System.Windows.Forms.Button
    $btnSave.Text = '&Save'
    $btnSave.DialogResult = [System.Windows.Forms.DialogResult]::OK
    $btnSave.Location = New-Object System.Drawing.Point(258, 214)
    $btnSave.Size = New-Object System.Drawing.Size(96, 32)
    $btnSave.TabIndex = 3

    $btnCancel = New-Object System.Windows.Forms.Button
    $btnCancel.Text = 'Cancel'
    $btnCancel.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $btnCancel.Location = New-Object System.Drawing.Point(360, 214)
    $btnCancel.Size = New-Object System.Drawing.Size(96, 32)
    $btnCancel.TabIndex = 4

    $dlg.AcceptButton = $btnSave
    $dlg.CancelButton = $btnCancel
    $dlg.Controls.Add($lbl)
    $dlg.Controls.Add($lb)
    $dlg.Controls.Add($chkReuse)
    $dlg.Controls.Add($btnSave)
    $dlg.Controls.Add($btnCancel)
    $dlg.ActiveControl = $lb
    $dlg.Add_Shown({
        $dlg.BringToFront()
        $dlg.Activate()
        [void]$lb.Focus()
    })

    if ($dlg.ShowDialog($Owner) -eq [System.Windows.Forms.DialogResult]::OK) {
        $chosenDir = if ($lb.SelectedIndex -ge 0 -and $lb.SelectedIndex -lt $profiles.Count) {
            $profiles[$lb.SelectedIndex].Directory
        } else { '' }
        Save-LauncherSettings $chosenDir $chkReuse.Checked
    }
    $dlg.Dispose()
}

function Show-LauncherHelp([System.Windows.Forms.IWin32Window] $Owner) {
    $helpForm = New-Object System.Windows.Forms.Form
    $helpForm.Text = 'Google Workspace for JAWS - Help'
    $helpForm.AccessibleName = 'Google Workspace for JAWS Help'
    $helpForm.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $helpForm.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterParent
    $helpForm.MaximizeBox = $false
    $helpForm.MinimizeBox = $false
    $helpForm.TopMost = $true
    $helpForm.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $helpForm.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $helpForm.ClientSize = New-Object System.Drawing.Size(580, 440)

    $helpText = @"
GOOGLE WORKSPACE FOR JAWS 2.0.2 - QUICK HELP
============================================

GOOGLE WORKSPACE LAUNCHER (Ctrl+Alt+Shift+G from anywhere in Windows)
  M, G, or 1       Focus existing Gmail tab or open Gmail
  C or 2           Focus existing Calendar tab or open Google Calendar
  D or 3           Focus existing Drive tab or open Google Drive
  O or 4           Focus existing Contacts tab or open Google Contacts
  T or 5           Focus existing Tasks tab or open Google Tasks
  P                Choose default Chrome Profile & tab-reuse option
  Up/Down + Enter  Choose app from the list and press Enter
  F1               Open this Help window
  Escape           Close the launcher

IN-APP JAWS HELP (INSIDE GMAIL OR GOOGLE CALENDAR)
  JAWSKey + H      Open the complete Hot Key Help list in JAWS Virtual Viewer
  JAWSKey + F1     Open context-sensitive help for the current view
  Alt + Shift + L  Temporarily suspend or re-enable standalone scripts
  Ctrl + Shift + F12  Speak version and live diagnostic status

KEY GMAIL SHORTCUTS (mail.google.com)
  Up / Down / Home / End / Page Up / Page Down   Navigate messages
  Ctrl+Shift+U / Alt+Shift+S   Jump to next unread / Folder & selection status
  Enter            Read message on body line 1 (Escape returns to exact row)
  Alt+1..Alt+5     Read From, Date, To, CC, Subject in open email (double-tap copies)
  Alt+Up / Down    Previous / Next message in thread; Ctrl+, / . adjacent conversation
  Right Arrow / Alt+Shift+T / Alt+Shift+H   Thread Chooser / Attachments
  Delete / Ctrl+D / Ctrl+Shift+A / Ctrl+Shift+J   Delete, Archive, Report Spam
  Ctrl+Shift+S / Ctrl+Q / Ctrl+U / Ctrl+Shift+V / Ctrl+Shift+L   Star, Read/Unread, Move, Labels
  Ctrl+N / Ctrl+R / Ctrl+Shift+R / Ctrl+F   Compose, Reply, Reply All, Forward (works in list too)
  Alt+Shift+A / Ctrl+Enter / Escape   Attach files, Send draft, Save/Discard draft
  Alt+2 (in list) / Ctrl+Shift+I / Ctrl+E / Alt+Shift+U   Folders, Inbox, Search, Undo

KEY GOOGLE CALENDAR SHORTCUTS (calendar.google.com)
  Alt+1..Alt+5     Day, Week, Month, 4-Day, Schedule views (in Event Editor: Alt+1..Alt+7 jump fields)
  Alt+Shift+D / Alt+Shift+N   Schedule briefing / Jump to next upcoming event
  Page Up / Page Down / Ctrl+Shift+T / Ctrl+G / Ctrl+E   Period, Today, Go to Date, Search
  Up / Down / Home / End / Right Arrow   Navigate events or open Event Chooser
  Enter / Alt+Shift+Y   Read Event Details / Copy meeting link or event details
  Ctrl+N / Ctrl+Shift+E / Ctrl+S / Delete / Alt+Shift+U   New, Edit, Save, Delete, Undo
  Alt+Shift+R / Alt+Shift+J / Alt+Shift+C   RSVP, Join Meeting, Calendars visibility
"@

    $box = New-Object System.Windows.Forms.TextBox
    $box.Multiline = $true
    $box.ReadOnly = $true
    $box.ScrollBars = [System.Windows.Forms.ScrollBars]::Vertical
    $box.WordWrap = $true
    $box.Location = New-Object System.Drawing.Point(14, 14)
    $box.Size = New-Object System.Drawing.Size(552, 368)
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
    $btnGmailGuide.Location = New-Object System.Drawing.Point(14, 392)
    $btnGmailGuide.Size = New-Object System.Drawing.Size(130, 34)
    $btnGmailGuide.TabIndex = 1
    $btnGmailGuide.Enabled = (Test-Path -LiteralPath $gmailGuide -PathType Leaf)
    $btnGmailGuide.Add_Click({ Start-Process -FilePath $gmailGuide })

    $btnCalGuide = New-Object System.Windows.Forms.Button
    $btnCalGuide.Text = '&Calendar Guide'
    $btnCalGuide.Location = New-Object System.Drawing.Point(152, 392)
    $btnCalGuide.Size = New-Object System.Drawing.Size(140, 34)
    $btnCalGuide.TabIndex = 2
    $btnCalGuide.Enabled = (Test-Path -LiteralPath $calGuide -PathType Leaf)
    $btnCalGuide.Add_Click({ Start-Process -FilePath $calGuide })

    $btnClose = New-Object System.Windows.Forms.Button
    $btnClose.Text = 'Close'
    $btnClose.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $btnClose.Location = New-Object System.Drawing.Point(450, 392)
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
    $form.AccessibleDescription = 'Choose Gmail, Google Calendar, Drive, Contacts, or Tasks.'
    $form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $form.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterScreen
    $form.MaximizeBox = $false
    $form.MinimizeBox = $false
    $form.ShowInTaskbar = $true
    $form.TopMost = $true
    $form.KeyPreview = $true
    $form.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $form.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $form.ClientSize = New-Object System.Drawing.Size(520, 266)

    $promptLabel = New-Object System.Windows.Forms.Label
    $promptLabel.Text = "Choose a Google Workspace app (switches to an open tab if found).`r`nM=Mail, C=Calendar, D=Drive, O=Contacts, T=Tasks, P=Profile, F1=Help:"
    $promptLabel.Location = New-Object System.Drawing.Point(16, 14)
    $promptLabel.Size = New-Object System.Drawing.Size(488, 36)
    $promptLabel.TabIndex = 0

    $appList = New-Object System.Windows.Forms.ListBox
    $appList.Location = New-Object System.Drawing.Point(16, 56)
    $appList.Size = New-Object System.Drawing.Size(488, 144)
    $appList.IntegralHeight = $false
    $appList.TabIndex = 1
    $appList.AccessibleName = 'Google Workspace apps'
    $appList.AccessibleDescription = 'Use Up and Down Arrow then Enter, or press M, C, D, O, T, P for Profile, or F1 for Help.'
    foreach ($entry in $appEntries) {
        [void]$appList.Items.Add($entry.Label)
    }
    $appList.SelectedIndex = 0

    $script:launched = $false
    $launchEntry = {
        param($Entry)
        if ($script:launched) { return }
        $script:launched = $true
        try {
            Invoke-LaunchTarget $Entry.Url $Entry.TabPatterns
            $form.Close()
        } catch {
            $script:launched = $false
            [System.Windows.Forms.MessageBox]::Show(
                $form,
                "Could not open $($Entry.Url).`r`n`r`n$($_.Exception.Message)",
                'Google Workspace Launcher',
                [System.Windows.Forms.MessageBoxButtons]::OK,
                [System.Windows.Forms.MessageBoxIcon]::Error
            ) | Out-Null
        }
    }

    $launchSelected = {
        $idx = $appList.SelectedIndex
        if ($idx -lt 0 -or $idx -ge $appEntries.Count) { $idx = 0 }
        & $launchEntry $appEntries[$idx]
    }

    $appList.Add_DoubleClick({ & $launchSelected })

    $mailButton = New-Object System.Windows.Forms.Button
    $mailButton.Text = 'Open &Mail'
    $mailButton.AccessibleName = 'Open Mail (Gmail)'
    $mailButton.Location = New-Object System.Drawing.Point(16, 214)
    $mailButton.Size = New-Object System.Drawing.Size(96, 34)
    $mailButton.TabIndex = 2
    $mailButton.Add_Click({ & $launchEntry $appEntries[0] })

    $calendarButton = New-Object System.Windows.Forms.Button
    $calendarButton.Text = 'Open &Calendar'
    $calendarButton.AccessibleName = 'Open Calendar (Google Calendar)'
    $calendarButton.Location = New-Object System.Drawing.Point(118, 214)
    $calendarButton.Size = New-Object System.Drawing.Size(112, 34)
    $calendarButton.TabIndex = 3
    $calendarButton.Add_Click({ & $launchEntry $appEntries[1] })

    $profileButton = New-Object System.Windows.Forms.Button
    $profileButton.Text = '&Profile...'
    $profileButton.AccessibleName = 'Browser and Chrome Profile Options'
    $profileButton.Location = New-Object System.Drawing.Point(236, 214)
    $profileButton.Size = New-Object System.Drawing.Size(88, 34)
    $profileButton.TabIndex = 4
    $profileButton.Add_Click({ Show-ProfileOptionsDialog $form })

    $helpButton = New-Object System.Windows.Forms.Button
    $helpButton.Text = '&Help (F1)'
    $helpButton.AccessibleName = 'Help'
    $helpButton.Location = New-Object System.Drawing.Point(330, 214)
    $helpButton.Size = New-Object System.Drawing.Size(84, 34)
    $helpButton.TabIndex = 5
    $helpButton.Add_Click({ Show-LauncherHelp $form })

    $cancelButton = New-Object System.Windows.Forms.Button
    $cancelButton.Text = 'Cancel'
    $cancelButton.AccessibleName = 'Cancel'
    $cancelButton.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $cancelButton.Location = New-Object System.Drawing.Point(420, 214)
    $cancelButton.Size = New-Object System.Drawing.Size(84, 34)
    $cancelButton.TabIndex = 6
    $cancelButton.Add_Click({ $form.Close() })

    $form.CancelButton = $cancelButton
    $form.Controls.Add($promptLabel)
    $form.Controls.Add($appList)
    $form.Controls.Add($mailButton)
    $form.Controls.Add($calendarButton)
    $form.Controls.Add($profileButton)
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
            $e.Handled = $true; $e.SuppressKeyPress = $true; & $launchEntry $appEntries[0]
        } elseif ($e.KeyCode -in [System.Windows.Forms.Keys]::C, [System.Windows.Forms.Keys]::D2, [System.Windows.Forms.Keys]::NumPad2) {
            $e.Handled = $true; $e.SuppressKeyPress = $true; & $launchEntry $appEntries[1]
        } elseif ($e.KeyCode -in [System.Windows.Forms.Keys]::D, [System.Windows.Forms.Keys]::D3, [System.Windows.Forms.Keys]::NumPad3) {
            $e.Handled = $true; $e.SuppressKeyPress = $true; & $launchEntry $appEntries[2]
        } elseif ($e.KeyCode -in [System.Windows.Forms.Keys]::O, [System.Windows.Forms.Keys]::D4, [System.Windows.Forms.Keys]::NumPad4) {
            $e.Handled = $true; $e.SuppressKeyPress = $true; & $launchEntry $appEntries[3]
        } elseif ($e.KeyCode -in [System.Windows.Forms.Keys]::T, [System.Windows.Forms.Keys]::D5, [System.Windows.Forms.Keys]::NumPad5) {
            $e.Handled = $true; $e.SuppressKeyPress = $true; & $launchEntry $appEntries[4]
        } elseif ($e.KeyCode -eq [System.Windows.Forms.Keys]::P) {
            $e.Handled = $true; $e.SuppressKeyPress = $true; Show-ProfileOptionsDialog $form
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
    $listenerMutex = New-Object System.Threading.Mutex($true, $listenerMutexName, [ref]$createdListener)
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
        if (-not $hkWindow.RegisterLauncherHotkey()) {
            throw 'Could not register Ctrl+Alt+Shift+G. Open Google Workspace Launcher from the Start menu.'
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
