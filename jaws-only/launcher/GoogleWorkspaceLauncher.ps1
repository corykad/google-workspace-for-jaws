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

function Get-WorkspaceAssetPath([string] $RelativePath) {
    $here = Split-Path -Parent $PSCommandPath
    $parent = Split-Path -Parent $here
    foreach ($base in @($here, $parent)) {
        if (-not $base) { continue }
        $candidate = Join-Path $base $RelativePath
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            return $candidate
        }
    }
    return $null
}

function Test-AutomaticUpdatesEnabled {
    try {
        $taskName = 'GoogleWorkspaceForJAWS-Update-' + [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
        $task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
        return ($null -ne $task)
    } catch {
        return $false
    }
}

function Invoke-UpdaterAction([string] $Mode) {
    $updaterPath = Get-WorkspaceAssetPath 'Update-GoogleWorkspace.ps1'
    if (-not $updaterPath) {
        return [pscustomobject]@{
            ExitCode = 1
            Output   = 'Update-GoogleWorkspace.ps1 was not found in this installation. Download the latest release from GitHub.'
        }
    }
    $psExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $psExe
    $psi.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$updaterPath`" -Mode $Mode"
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $proc = [System.Diagnostics.Process]::Start($psi)
    $stdout = $proc.StandardOutput.ReadToEnd()
    $stderr = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    $combined = (@($stdout, $stderr) | Where-Object { $_ -and $_.Trim() }) -join "`r`n"
    if (-not $combined.Trim()) {
        $combined = if ($proc.ExitCode -eq 0) { 'Completed successfully.' } else { "Updater returned exit code $($proc.ExitCode)." }
    }
    return [pscustomobject]@{
        ExitCode = $proc.ExitCode
        Output   = $combined.Trim()
    }
}

function Show-UpdateDialog([System.Windows.Forms.IWin32Window] $Owner) {
    $dlg = New-Object System.Windows.Forms.Form
    $dlg.Text = 'Google Workspace for JAWS - Check for Updates'
    $dlg.AccessibleName = 'Check for Updates'
    $dlg.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $dlg.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterParent
    $dlg.MaximizeBox = $false
    $dlg.MinimizeBox = $false
    $dlg.TopMost = $true
    $dlg.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $dlg.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $dlg.ClientSize = New-Object System.Drawing.Size(560, 290)

    $lbl = New-Object System.Windows.Forms.Label
    $lbl.Text = 'Check GitHub for verified stable updates or manage daily automatic updates:'
    $lbl.Location = New-Object System.Drawing.Point(14, 14)
    $lbl.Size = New-Object System.Drawing.Size(532, 22)
    $lbl.TabIndex = 0

    $statusBox = New-Object System.Windows.Forms.TextBox
    $statusBox.Multiline = $true
    $statusBox.ReadOnly = $true
    $statusBox.ScrollBars = [System.Windows.Forms.ScrollBars]::Vertical
    $statusBox.WordWrap = $true
    $statusBox.Location = New-Object System.Drawing.Point(14, 42)
    $statusBox.Size = New-Object System.Drawing.Size(532, 178)
    $statusBox.TabIndex = 1
    $statusBox.AccessibleName = 'Update status'

    $btnCheck = New-Object System.Windows.Forms.Button
    $btnCheck.Text = '&Check Now'
    $btnCheck.Location = New-Object System.Drawing.Point(14, 236)
    $btnCheck.Size = New-Object System.Drawing.Size(110, 34)
    $btnCheck.TabIndex = 2

    $btnInstall = New-Object System.Windows.Forms.Button
    $btnInstall.Text = '&Install Update'
    $btnInstall.Location = New-Object System.Drawing.Point(132, 236)
    $btnInstall.Size = New-Object System.Drawing.Size(118, 34)
    $btnInstall.TabIndex = 3
    $btnInstall.Enabled = $false

    $btnToggleAuto = New-Object System.Windows.Forms.Button
    $btnToggleAuto.Location = New-Object System.Drawing.Point(258, 236)
    $btnToggleAuto.Size = New-Object System.Drawing.Size(188, 34)
    $btnToggleAuto.TabIndex = 4

    $btnClose = New-Object System.Windows.Forms.Button
    $btnClose.Text = 'Close'
    $btnClose.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $btnClose.Location = New-Object System.Drawing.Point(454, 236)
    $btnClose.Size = New-Object System.Drawing.Size(92, 34)
    $btnClose.TabIndex = 5

    $setStatus = {
        param([string] $Message)
        $autoState = if (Test-AutomaticUpdatesEnabled) { 'Enabled (checks at logon and daily at 10:00 AM)' } else { 'Disabled' }
        $btnToggleAuto.Text = if (Test-AutomaticUpdatesEnabled) { 'Disable &Auto Updates' } else { 'Enable &Auto Updates' }
        $statusBox.Text = @(
            'Google Workspace for JAWS 1.4.11-dev.3'
            "Automatic updates: $autoState"
            ''
            $Message
        ) -join "`r`n"
        $statusBox.SelectionStart = 0
        $statusBox.SelectionLength = 0
    }

    & $setStatus 'Press Check Now to check GitHub for a newer verified release.'

    $btnCheck.Add_Click({
        $dlg.UseWaitCursor = $true
        $btnCheck.Enabled = $false
        & $setStatus 'Checking GitHub for the latest verified stable release...'
        [System.Windows.Forms.Application]::DoEvents()
        try {
            $res = Invoke-UpdaterAction 'Check'
            $btnInstall.Enabled = ($res.ExitCode -eq 0 -and $res.Output -match 'is available')
            & $setStatus $res.Output
        } finally {
            $dlg.UseWaitCursor = $false
            $btnCheck.Enabled = $true
            [void]$statusBox.Focus()
        }
    })

    $btnInstall.Add_Click({
        $dlg.UseWaitCursor = $true
        $btnCheck.Enabled = $false
        $btnInstall.Enabled = $false
        & $setStatus 'Downloading, verifying SHA-256 checksum, and installing the update...'
        [System.Windows.Forms.Application]::DoEvents()
        try {
            $res = Invoke-UpdaterAction 'Install'
            & $setStatus $res.Output
        } finally {
            $dlg.UseWaitCursor = $false
            $btnCheck.Enabled = $true
            [void]$statusBox.Focus()
        }
    })

    $btnToggleAuto.Add_Click({
        $mode = if (Test-AutomaticUpdatesEnabled) { 'Disable' } else { 'Enable' }
        $dlg.UseWaitCursor = $true
        $btnToggleAuto.Enabled = $false
        try {
            $res = Invoke-UpdaterAction $mode
            & $setStatus $res.Output
        } finally {
            $dlg.UseWaitCursor = $false
            $btnToggleAuto.Enabled = $true
            [void]$statusBox.Focus()
        }
    })

    $dlg.AcceptButton = $btnCheck
    $dlg.CancelButton = $btnClose
    $dlg.Controls.Add($lbl)
    $dlg.Controls.Add($statusBox)
    $dlg.Controls.Add($btnCheck)
    $dlg.Controls.Add($btnInstall)
    $dlg.Controls.Add($btnToggleAuto)
    $dlg.Controls.Add($btnClose)
    $dlg.ActiveControl = $btnCheck
    $dlg.Add_Shown({
        $dlg.BringToFront()
        $dlg.Activate()
        [void]$btnCheck.Focus()
    })

    [void]$dlg.ShowDialog($Owner)
    $dlg.Dispose()
}

function Show-LauncherHelp([System.Windows.Forms.IWin32Window] $Owner) {
    $helpForm = New-Object System.Windows.Forms.Form
    $helpForm.Text = 'Google Workspace for JAWS 1.4.11-dev.3 - Help'
    $helpForm.AccessibleName = 'Google Workspace for JAWS Help'
    $helpForm.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
    $helpForm.StartPosition = [System.Windows.Forms.FormStartPosition]::CenterParent
    $helpForm.MaximizeBox = $false
    $helpForm.MinimizeBox = $false
    $helpForm.TopMost = $true
    $helpForm.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::Font
    $helpForm.Font = [System.Drawing.SystemFonts]::MessageBoxFont
    $helpForm.ClientSize = New-Object System.Drawing.Size(780, 490)

    $topics = @(
        [pscustomobject]@{
            Title = '1. Welcome and Getting Started'
            Body  = @"
GOOGLE WORKSPACE FOR JAWS 1.4.11-dev.3 - WELCOME

Google Workspace for JAWS brings a familiar, Outlook-style desktop experience to Gmail, Google Calendar, and Google Contacts in Chrome and Microsoft Edge.

How to read this Help window comfortably:
- Use Up and Down Arrow in the Help Topics list on the left to choose a subject.
- Press Enter or Tab to move into this reading area and read one line at a time.
- Press Shift+Tab to return to the Help Topics list.
- Press Escape at any time to close Help and return to the Launcher.

Want full web-style heading navigation?
Use the Open Full User Guide button below to open the complete HTML User Guide in your browser, where you can jump by headings with H or JAWSKey+F6.

Recommended first step:
Open Gmail, Calendar, or Contacts and press Alt+Shift+F2 to try the Interactive Learning Center. Safe Practice Mode lets you practice real shortcuts without ever touching your real messages, events, or contacts.
"@
        },
        [pscustomobject]@{
            Title = '2. Launcher and Checking for Updates'
            Body  = @"
GOOGLE WORKSPACE LAUNCHER

Press Ctrl+Alt+Shift+G from anywhere in Windows to open the Launcher.
If a tab for that app is already open in Chrome or Edge, the Launcher switches straight to it instead of opening a duplicate.

Launcher keys:
- M, G, or 1: Open or switch to Gmail.
- C or 2: Open or switch to Google Calendar.
- D or 3: Open or switch to Google Drive.
- O or 4: Open or switch to Google Contacts.
- T or 5: Open or switch to Google Tasks.
- U: Open Check for Updates.
- P: Choose your preferred Chrome Profile and tab-reuse setting.
- F1: Open this Help window.
- Escape: Close the Launcher.

Checking for Updates:
Press U in the Launcher (or select Check for Updates from the app list) to check GitHub for verified stable releases, install an available update, or turn daily automatic updates on or off.
"@
        },
        [pscustomobject]@{
            Title = '3. In-App Help and Safe Practice Training'
            Body  = @"
IN-APP JAWS HELP (WORKS IN GMAIL, CALENDAR, AND CONTACTS)

Inside Gmail, Google Calendar, or Google Contacts, you always have four built-in help and safety commands:

- JAWSKey+F1: Context-sensitive help explaining the exact screen or control you are on right now.
- JAWSKey+H: Structured Hot Key Help with real headings (press H or Shift+H to jump sections, or Escape to return right where you were).
- Alt+Shift+F1: Full Help Center organized by topic.
- Alt+Shift+F2: Interactive Learning Center with Safe Practice Mode (10 Gmail & Calendar lessons plus 7 Contacts lessons).

Helpful diagnostics and safety toggles:
- Alt+Shift+L: Temporarily suspend or re-enable the standalone scripts.
- Ctrl+Shift+F12: Speak the loaded script version and live diagnostic status.
"@
        },
        [pscustomobject]@{
            Title = '4. Gmail: Reading and Navigating Email'
            Body  = @"
GMAIL - READING AND NAVIGATING EMAIL (mail.google.com)

Navigating your message list:
- Up and Down Arrow: Move through messages one row at a time.
- Home and End: Jump to the top or bottom of the current list.
- Page Up and Page Down: Move by page.
- Ctrl+Shift+U: Jump to the next unread message.
- Alt+Shift+S: Hear your current folder and selection status.

Reading messages (Improved Native Reader):
- Enter: Open the focused conversation cleanly at line 1 of the message body.
- Escape: Close the message and return to your exact inbox row.
- Alt+1: Read From header (double-tap to copy).
- Alt+2: Read Date header (double-tap to copy).
- Alt+3: Read To header (double-tap to copy).
- Alt+4: Read CC header (double-tap to copy).
- Alt+5: Read Subject header (double-tap to copy).
- Alt+Shift+R: Switch between the default Improved Native Reader and Results Viewer mode.

Multi-message conversations and attachments:
- Right Arrow (from list) or Alt+Shift+T (while reading): Open the Thread Chooser.
- Alt+Up and Alt+Down: Move to the previous or next message in the conversation.
- Ctrl+Period and Ctrl+Comma: Move to the next or previous conversation.
- Alt+Shift+H: List and open attachments.
"@
        },
        [pscustomobject]@{
            Title = '5. Gmail: Writing, Replying and Organizing'
            Body  = @"
GMAIL - WRITING, REPLYING, AND ORGANIZING

Composing and replying (works from both the list and an open email):
- Ctrl+N: Compose a new message (focus lands directly in To).
- Ctrl+R: Reply to sender.
- Ctrl+Shift+R: Reply All.
- Ctrl+F: Forward message.
- Alt+1 through Alt+5 (in Compose): Jump directly to To, CC, BCC, Subject, or Message Body.
- Alt+Shift+A: Attach files to your draft.
- Ctrl+Enter: Send message (with optional confirmation).
- Escape: On an edited draft, asks whether to Keep editing, Save draft, or Discard draft.

Folders, search, and organizing:
- Ctrl+Shift+I: Go straight to Inbox.
- Alt+2 (from list): Open the Folders and Labels picker.
- Ctrl+E: Quick Search (press Alt+Shift+E in results to change sort order).
- Alt+Shift+O: Open Advanced Search.
- Ctrl+Space: Select or unselect a conversation.
- Delete or Ctrl+D: Move to Trash.
- Ctrl+Shift+A: Archive conversation.
- Ctrl+Shift+J: Report Spam.
- Ctrl+Q: Mark as Read.
- Ctrl+U: Mark as Unread.
- Ctrl+Shift+S: Toggle Star.
- Ctrl+Shift+V: Move to folder or label.
- Ctrl+Shift+L: Apply or remove labels.
- Alt+Shift+U: Undo last action.
"@
        },
        [pscustomobject]@{
            Title = '6. Google Calendar: Views and Events'
            Body  = @"
GOOGLE CALENDAR - VIEWS, NAVIGATION, AND EVENTS (calendar.google.com)

Switching calendar views:
- Alt+1: Day view.
- Alt+2: Week view.
- Alt+3: Month view.
- Alt+4: 4-Day view.
- Alt+5: Schedule view.

Navigating dates and events:
- Up and Down Arrow: Move through events.
- Enter: Open the clutter-free Event Details reader (Escape returns to your place).
- Page Up and Page Down: Move to the previous or next time period.
- Ctrl+Shift+T: Jump to Today.
- Ctrl+G: Go to a specific date.
- Ctrl+E: Search calendar events.
- Alt+Shift+D: Hear a Schedule briefing.
- Alt+Shift+N: Jump to your next upcoming event.
- Alt+Shift+Y: Copy the meeting link or event details.

Creating and editing appointments:
- Ctrl+N: Create a new event (focus lands cleanly in Title).
- Ctrl+Shift+E: Edit the focused event.
- Tab and Shift+Tab: Move smoothly through Title, Start date/time, End date/time, All day, Location, Guests, Description, and Save.
- Alt+1 through Alt+9 (in Editor): Jump directly to fields.
- Alt+Shift+T: Toggle between streamlined Tab order and full native Google Calendar order.
- Ctrl+S: Save event with positive confirmation.
- Escape: Closes immediately if untouched, or prompts Keep / Save / Discard if modified.
- Delete: Delete event.
- Alt+Shift+R: RSVP to an invitation.
- Alt+Shift+J: Join the online meeting link.
- Alt+Shift+C: Choose which calendars are visible.
- Alt+Shift+U: Undo last action.
"@
        },
        [pscustomobject]@{
            Title = '7. Google Contacts: Reading, Editing and Labels'
            Body  = @"
GOOGLE CONTACTS - READING, EDITING, AND LABELS (contacts.google.com)

Browsing and searching contacts:
- Up, Down, Home, End, Page Up, Page Down: Navigate your contact list with clean single-spoken summaries.
- Ctrl+Space: Select or unselect contacts.
- Alt+Shift+S: Hear current view and selection status.
- Ctrl+E: Quick Search for a contact.

Reading contact details:
- Enter: Open the dedicated Contact Details reader (Escape returns to your exact row).
- Alt+1 through Alt+9: Read Name, Email, Phone, Company/Title, Address, Birthday, Notes, Labels, and Website.
- Double-tap any Alt+1 through Alt+9 key to copy that field to your clipboard.

Creating, editing, and organizing:
- Ctrl+N: Create a new contact (focus lands directly in First name).
- Ctrl+Shift+E: Edit the selected contact.
- Tab and Shift+Tab: Streamlined field order through First name, Last name, Company, Job title, Email, Phone, Address, Birthday, Notes, and Save.
- Ctrl+S: Save contact with confirmation.
- Escape: Closes immediately if untouched, or prompts Keep / Save / Discard if edited.
- Delete or Ctrl+D: Delete contact (with confirmation).
- Alt+Shift+V: Open Views and Labels (Contacts, Frequent, Other contacts, Merge & fix, Trash, and custom labels).
- Alt+Shift+M: Open native Merge & fix duplicate review (never merges automatically).
- Alt+Shift+W: Start a confirmed Gmail draft to the selected contact.
- Alt+Shift+K: Start a confirmed Calendar meeting draft with the selected contact.
- Alt+Shift+U: Undo last action.
"@
        },
        [pscustomobject]@{
            Title = '8. Tips and Troubleshooting'
            Body  = @"
TIPS AND TROUBLESHOOTING

Gmail Keyboard Shortcuts:
For the smoothest experience in Gmail, open Gmail Settings -> See all settings -> General -> set Keyboard shortcuts to ON, then save changes.

Chrome and Microsoft Edge:
Both Google Chrome and Microsoft Edge are supported out of the box. If a shortcut does not respond in Edge or Chrome, press JAWSKey+Q to confirm that Gmail, Google Calendar, Google Contacts, or Google Chat standalone 1.4.11-dev.3 settings are loaded.

Restarting JAWS after an update:
After installing an update, restart JAWS (JAWSKey+F4, then start JAWS again) so the newly compiled scripts load cleanly.

Need full command tables?
Use the buttons at the bottom of this window to open the Full User Guide in your browser, or the individual Gmail, Calendar, and Contacts shortcut files.
"@
        }
    )

    $lblTopics = New-Object System.Windows.Forms.Label
    $lblTopics.Text = '&Help topics (Up/Down to pick, Enter or Tab to read):'
    $lblTopics.Location = New-Object System.Drawing.Point(14, 12)
    $lblTopics.Size = New-Object System.Drawing.Size(260, 22)
    $lblTopics.TabIndex = 0

    $topicList = New-Object System.Windows.Forms.ListBox
    $topicList.Location = New-Object System.Drawing.Point(14, 38)
    $topicList.Size = New-Object System.Drawing.Size(260, 392)
    $topicList.IntegralHeight = $false
    $topicList.TabIndex = 1
    $topicList.AccessibleName = 'Help topics'
    $topicList.AccessibleDescription = 'Choose a topic with Up and Down Arrow, then press Enter or Tab to read it.'
    foreach ($t in $topics) {
        [void]$topicList.Items.Add($t.Title)
    }

    $lblBody = New-Object System.Windows.Forms.Label
    $lblBody.Text = 'Topic &details:'
    $lblBody.Location = New-Object System.Drawing.Point(286, 12)
    $lblBody.Size = New-Object System.Drawing.Size(480, 22)
    $lblBody.TabIndex = 2

    $box = New-Object System.Windows.Forms.TextBox
    $box.Multiline = $true
    $box.ReadOnly = $true
    $box.ScrollBars = [System.Windows.Forms.ScrollBars]::Vertical
    $box.WordWrap = $true
    $box.Location = New-Object System.Drawing.Point(286, 38)
    $box.Size = New-Object System.Drawing.Size(480, 392)
    $box.TabIndex = 3
    $box.AccessibleName = 'Topic details'

    $showTopic = {
        $idx = $topicList.SelectedIndex
        if ($idx -lt 0 -or $idx -ge $topics.Count) { $idx = 0 }
        $box.Text = $topics[$idx].Body
        $box.SelectionStart = 0
        $box.SelectionLength = 0
    }
    $topicList.Add_SelectedIndexChanged($showTopic)
    $topicList.Add_KeyDown({
        param($sender, $e)
        if ($e.KeyCode -eq [System.Windows.Forms.Keys]::Return) {
            $e.Handled = $true
            $e.SuppressKeyPress = $true
            [void]$box.Focus()
            $box.SelectionStart = 0
            $box.SelectionLength = 0
        }
    })
    $topicList.SelectedIndex = 0

    $userGuide = Get-WorkspaceAssetPath 'docs\USER_GUIDE.html'
    $gmailGuide = Get-WorkspaceAssetPath 'SHORTCUTS.txt'
    $calGuide = Get-WorkspaceAssetPath 'CALENDAR_SHORTCUTS.txt'
    $conGuide = Get-WorkspaceAssetPath 'CONTACTS_SHORTCUTS.txt'

    $btnUserGuide = New-Object System.Windows.Forms.Button
    $btnUserGuide.Text = 'Open Full &User Guide'
    $btnUserGuide.Location = New-Object System.Drawing.Point(14, 442)
    $btnUserGuide.Size = New-Object System.Drawing.Size(166, 34)
    $btnUserGuide.TabIndex = 4
    $btnUserGuide.Enabled = ($null -ne $userGuide)
    $btnUserGuide.Add_Click({ if ($userGuide) { Start-Process -FilePath $userGuide } })

    $btnGmailGuide = New-Object System.Windows.Forms.Button
    $btnGmailGuide.Text = '&Gmail Guide'
    $btnGmailGuide.Location = New-Object System.Drawing.Point(188, 442)
    $btnGmailGuide.Size = New-Object System.Drawing.Size(112, 34)
    $btnGmailGuide.TabIndex = 5
    $btnGmailGuide.Enabled = ($null -ne $gmailGuide)
    $btnGmailGuide.Add_Click({ if ($gmailGuide) { Start-Process -FilePath $gmailGuide } })

    $btnCalGuide = New-Object System.Windows.Forms.Button
    $btnCalGuide.Text = '&Calendar Guide'
    $btnCalGuide.Location = New-Object System.Drawing.Point(308, 442)
    $btnCalGuide.Size = New-Object System.Drawing.Size(124, 34)
    $btnCalGuide.TabIndex = 6
    $btnCalGuide.Enabled = ($null -ne $calGuide)
    $btnCalGuide.Add_Click({ if ($calGuide) { Start-Process -FilePath $calGuide } })

    $btnConGuide = New-Object System.Windows.Forms.Button
    $btnConGuide.Text = 'C&ontacts Guide'
    $btnConGuide.Location = New-Object System.Drawing.Point(440, 442)
    $btnConGuide.Size = New-Object System.Drawing.Size(124, 34)
    $btnConGuide.TabIndex = 7
    $btnConGuide.Enabled = ($null -ne $conGuide)
    $btnConGuide.Add_Click({ if ($conGuide) { Start-Process -FilePath $conGuide } })

    $btnClose = New-Object System.Windows.Forms.Button
    $btnClose.Text = 'Close'
    $btnClose.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $btnClose.Location = New-Object System.Drawing.Point(650, 442)
    $btnClose.Size = New-Object System.Drawing.Size(116, 34)
    $btnClose.TabIndex = 8
    $btnClose.Add_Click({ $helpForm.Close() })

    $helpForm.CancelButton = $btnClose
    $helpForm.Controls.Add($lblTopics)
    $helpForm.Controls.Add($topicList)
    $helpForm.Controls.Add($lblBody)
    $helpForm.Controls.Add($box)
    $helpForm.Controls.Add($btnUserGuide)
    $helpForm.Controls.Add($btnGmailGuide)
    $helpForm.Controls.Add($btnCalGuide)
    $helpForm.Controls.Add($btnConGuide)
    $helpForm.Controls.Add($btnClose)
    $helpForm.ActiveControl = $topicList
    $helpForm.Add_Shown({
        $helpForm.BringToFront()
        $helpForm.Activate()
        [void]$topicList.Focus()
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
    $form.ClientSize = New-Object System.Drawing.Size(616, 286)

    $promptLabel = New-Object System.Windows.Forms.Label
    $promptLabel.Text = "Choose a Google Workspace app (switches to an open tab if found).`r`nM=Mail, C=Calendar, D=Drive, O=Contacts, T=Tasks, U=Updates, P=Profile, F1=Help:"
    $promptLabel.Location = New-Object System.Drawing.Point(16, 14)
    $promptLabel.Size = New-Object System.Drawing.Size(584, 36)
    $promptLabel.TabIndex = 0

    $appList = New-Object System.Windows.Forms.ListBox
    $appList.Location = New-Object System.Drawing.Point(16, 56)
    $appList.Size = New-Object System.Drawing.Size(584, 162)
    $appList.IntegralHeight = $false
    $appList.TabIndex = 1
    $appList.AccessibleName = 'Google Workspace apps'
    $appList.AccessibleDescription = 'Use Up and Down Arrow then Enter, or press M, C, D, O, T, U for Updates, P for Profile, or F1 for Help.'
    foreach ($entry in $appEntries) {
        [void]$appList.Items.Add($entry.Label)
    }
    [void]$appList.Items.Add('Check for Updates - U')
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
        if ($idx -eq $appEntries.Count) {
            Show-UpdateDialog $form
            return
        }
        if ($idx -lt 0 -or $idx -ge $appEntries.Count) { $idx = 0 }
        & $launchEntry $appEntries[$idx]
    }

    $appList.Add_DoubleClick({ & $launchSelected })

    $mailButton = New-Object System.Windows.Forms.Button
    $mailButton.Text = 'Open &Mail'
    $mailButton.AccessibleName = 'Open Mail (Gmail)'
    $mailButton.Location = New-Object System.Drawing.Point(16, 232)
    $mailButton.Size = New-Object System.Drawing.Size(92, 34)
    $mailButton.TabIndex = 2
    $mailButton.Add_Click({ & $launchEntry $appEntries[0] })

    $calendarButton = New-Object System.Windows.Forms.Button
    $calendarButton.Text = 'Open &Calendar'
    $calendarButton.AccessibleName = 'Open Calendar (Google Calendar)'
    $calendarButton.Location = New-Object System.Drawing.Point(114, 232)
    $calendarButton.Size = New-Object System.Drawing.Size(110, 34)
    $calendarButton.TabIndex = 3
    $calendarButton.Add_Click({ & $launchEntry $appEntries[1] })

    $updatesButton = New-Object System.Windows.Forms.Button
    $updatesButton.Text = '&Updates...'
    $updatesButton.AccessibleName = 'Check for Updates'
    $updatesButton.Location = New-Object System.Drawing.Point(230, 232)
    $updatesButton.Size = New-Object System.Drawing.Size(96, 34)
    $updatesButton.TabIndex = 4
    $updatesButton.Add_Click({ Show-UpdateDialog $form })

    $profileButton = New-Object System.Windows.Forms.Button
    $profileButton.Text = '&Profile...'
    $profileButton.AccessibleName = 'Browser and Chrome Profile Options'
    $profileButton.Location = New-Object System.Drawing.Point(332, 232)
    $profileButton.Size = New-Object System.Drawing.Size(86, 34)
    $profileButton.TabIndex = 5
    $profileButton.Add_Click({ Show-ProfileOptionsDialog $form })

    $helpButton = New-Object System.Windows.Forms.Button
    $helpButton.Text = '&Help (F1)'
    $helpButton.AccessibleName = 'Help'
    $helpButton.Location = New-Object System.Drawing.Point(424, 232)
    $helpButton.Size = New-Object System.Drawing.Size(86, 34)
    $helpButton.TabIndex = 6
    $helpButton.Add_Click({ Show-LauncherHelp $form })

    $cancelButton = New-Object System.Windows.Forms.Button
    $cancelButton.Text = 'Cancel'
    $cancelButton.AccessibleName = 'Cancel'
    $cancelButton.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $cancelButton.Location = New-Object System.Drawing.Point(516, 232)
    $cancelButton.Size = New-Object System.Drawing.Size(84, 34)
    $cancelButton.TabIndex = 7
    $cancelButton.Add_Click({ $form.Close() })

    $form.CancelButton = $cancelButton
    $form.Controls.Add($promptLabel)
    $form.Controls.Add($appList)
    $form.Controls.Add($mailButton)
    $form.Controls.Add($calendarButton)
    $form.Controls.Add($updatesButton)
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
        } elseif ($e.KeyCode -eq [System.Windows.Forms.Keys]::U) {
            $e.Handled = $true; $e.SuppressKeyPress = $true; Show-UpdateDialog $form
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
