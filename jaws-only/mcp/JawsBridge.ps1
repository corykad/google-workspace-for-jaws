param(
    [switch] $OncePreflight
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName Microsoft.VisualBasic

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class GfjWin32 {
    [DllImport("user32.dll")] public static extern IntPtr GetProcessWindowStation();
    [DllImport("user32.dll")] public static extern IntPtr GetThreadDesktop(uint dwThreadId);
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern bool GetUserObjectInformation(IntPtr hObj, int nIndex, StringBuilder pvInfo, int nLength, out int lpnLengthNeeded);
    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern IntPtr FindWindow(string cls, string title);
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowTextW(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassNameW(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int vKey);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern bool SwitchToThisWindow(IntPtr hWnd, bool fAltTab);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool AllowSetForegroundWindow(int dwProcessId);

    public class WinInfo {
        public long Hwnd;
        public uint Pid;
        public string Title;
        public string ClassName;
    }

    public static WinInfo[] ListVisibleWindows() {
        var list = new System.Collections.Generic.List<WinInfo>();
        EnumWindows((h, lp) => {
            if (!IsWindowVisible(h)) return true;
            var sb = new StringBuilder(512);
            int len = GetWindowTextW(h, sb, sb.Capacity);
            if (len <= 0) return true;
            var cb = new StringBuilder(256);
            GetClassNameW(h, cb, cb.Capacity);
            uint pid;
            GetWindowThreadProcessId(h, out pid);
            list.Add(new WinInfo { Hwnd = h.ToInt64(), Pid = pid, Title = sb.ToString(), ClassName = cb.ToString() });
            return true;
        }, IntPtr.Zero);
        return list.ToArray();
    }

    public static bool ForceForeground(IntPtr targetHwnd) {
        if (targetHwnd == IntPtr.Zero) return false;
        if (IsIconic(targetHwnd)) ShowWindowAsync(targetHwnd, SW_RESTORE);
        if (GetForegroundWindow() == targetHwnd) return true;
        AllowSetForegroundWindow(-1);
        if (SetForegroundWindow(targetHwnd)) return true;
        SwitchToThisWindow(targetHwnd, false);
        BringWindowToTop(targetHwnd);
        return GetForegroundWindow() == targetHwnd;
    }
    [DllImport("user32.dll")] public static extern uint MapVirtualKey(uint uCode, uint uMapType);
    [DllImport("user32.dll", SetLastError = true)]
    public static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);

    public const int INPUT_KEYBOARD = 1;
    public const uint KEYEVENTF_EXTENDEDKEY = 0x0001;
    public const uint KEYEVENTF_KEYUP = 0x0002;
    public const int SW_RESTORE = 9;

    [StructLayout(LayoutKind.Sequential)]
    public struct INPUT {
        public uint type;
        public InputUnion U;
    }

    [StructLayout(LayoutKind.Explicit)]
    public struct InputUnion {
        [FieldOffset(0)] public MOUSEINPUT mi;
        [FieldOffset(0)] public KEYBDINPUT ki;
        [FieldOffset(0)] public HARDWAREINPUT hi;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct MOUSEINPUT {
        public int dx;
        public int dy;
        public uint mouseData;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct KEYBDINPUT {
        public ushort wVk;
        public ushort wScan;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct HARDWAREINPUT {
        public uint uMsg;
        public ushort wParamL;
        public ushort wParamH;
    }

    public static string GetObjectName(IntPtr h) {
        if (h == IntPtr.Zero) return "";
        var sb = new StringBuilder(256);
        int need;
        if (GetUserObjectInformation(h, 2, sb, sb.Capacity, out need)) return sb.ToString();
        return "ERR:" + Marshal.GetLastWin32Error();
    }

    private static bool IsExtendedKey(ushort vk) {
        switch (vk) {
            case 0x21: // PageUp
            case 0x22: // PageDown
            case 0x23: // End
            case 0x24: // Home
            case 0x25: // Left
            case 0x26: // Up
            case 0x27: // Right
            case 0x28: // Down
            case 0x2D: // Insert
            case 0x2E: // Delete
            case 0x5B: // LWin
            case 0x5C: // RWin
            case 0x5D: // Apps
            case 0xA3: // RCtrl
            case 0xA5: // RAlt
                return true;
            default:
                return false;
        }
    }

    public static uint SendKeyChordAtomic(ushort[] vks) {
        if (vks == null || vks.Length == 0) return 0;
        var list = new System.Collections.Generic.List<INPUT>();
        for (int i = 0; i < vks.Length; i++) {
            var inp = new INPUT();
            inp.type = INPUT_KEYBOARD;
            inp.U.ki.wVk = vks[i];
            inp.U.ki.wScan = (ushort)MapVirtualKey(vks[i], 0);
            inp.U.ki.dwFlags = IsExtendedKey(vks[i]) ? KEYEVENTF_EXTENDEDKEY : 0u;
            list.Add(inp);
        }
        for (int i = vks.Length - 1; i >= 0; i--) {
            var inp = new INPUT();
            inp.type = INPUT_KEYBOARD;
            inp.U.ki.wVk = vks[i];
            inp.U.ki.wScan = (ushort)MapVirtualKey(vks[i], 0);
            inp.U.ki.dwFlags = (IsExtendedKey(vks[i]) ? KEYEVENTF_EXTENDEDKEY : 0u) | KEYEVENTF_KEYUP;
            list.Add(inp);
        }
        var arr = list.ToArray();
        return SendInput((uint)arr.Length, arr, Marshal.SizeOf(typeof(INPUT)));
    }
}
'@

$scriptRoot = Split-Path -Parent $PSScriptRoot
$auditScript = Join-Path $scriptRoot 'Run-GmailAudit.ps1'
$latestLog = Join-Path $scriptRoot 'logs\audit-latest.txt'

$jawsApi = $null
try { $jawsApi = New-Object -ComObject FreedomSci.JawsApi } catch { $jawsApi = $null }

function Get-TopWindowElement($Elem) {
    if ($null -eq $Elem) { return $null }
    try {
        $walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
        $cur = $Elem
        $last = $Elem
        for ($i = 0; $i -lt 35; $i++) {
            try {
                if ($cur.Current.ControlType -eq [System.Windows.Automation.ControlType]::Window) {
                    return $cur
                }
            } catch {}
            $parent = $walker.GetParent($cur)
            if ($null -eq $parent -or $parent.Equals([System.Windows.Automation.AutomationElement]::RootElement)) {
                return $cur
            }
            $last = $cur
            $cur = $parent
        }
        return $last
    } catch { return $null }
}

function Get-FocusInfo([switch] $IncludeElement) {
    try {
        $el = [System.Windows.Automation.AutomationElement]::FocusedElement
        if ($null -eq $el) {
            return [ordered]@{
                title = ''; controlType = ''; localizedControlType = ''; name = ''; shortName = ''
                automationId = ''; className = ''; toggleState = ''; ancestors = @(); summary = '<null>'
                isGmailWindow = $false; element = $null; topWin = $null
            }
        }
        $top = Get-TopWindowElement $el
        $fg = ''
        if ($null -ne $top) { try { $fg = $top.Current.Name } catch {} }
        $c = $el.Current
        $ct = $c.ControlType.ProgrammaticName -replace '^ControlType\.', ''
        $name = ($c.Name -replace '[\r\n]+', ' ')
        $shortName = if ($name.Length -gt 160) { $name.Substring(0, 160) + '...' } else { $name }
        $toggle = ''
        try {
            $tp = $el.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern)
            if ($tp) { $toggle = "$($tp.Current.ToggleState)" }
        } catch {}
        $anc = New-Object System.Collections.Generic.List[string]
        try {
            $w = [System.Windows.Automation.TreeWalker]::ControlViewWalker
            $cur = $w.GetParent($el)
            for ($i = 0; $i -lt 5 -and $null -ne $cur; $i++) {
                if ($cur.Equals([System.Windows.Automation.AutomationElement]::RootElement)) { break }
                $act = $cur.Current.ControlType.ProgrammaticName -replace '^ControlType\.', ''
                $an = ($cur.Current.Name -replace '[\r\n]+', ' ')
                if ($an.Length -gt 40) { $an = $an.Substring(0, 40) + '...' }
                $anc.Add("$act(`"$an`")")
                $cur = $w.GetParent($cur)
            }
        } catch {}
        $togglePart = if ($toggle) { " Toggle=$toggle" } else { '' }
        $summary = "$ct($($c.LocalizedControlType)) Name=`"$shortName`" AutoId=`"$($c.AutomationId)`" Class=`"$($c.ClassName)`"$togglePart"
        $res = [ordered]@{
            title = $fg
            controlType = $ct
            localizedControlType = $c.LocalizedControlType
            name = $name
            shortName = $shortName
            automationId = $c.AutomationId
            className = $c.ClassName
            toggleState = $toggle
            ancestors = @($anc)
            summary = $summary
            isGmailWindow = ($fg -like '*Gmail*Google Chrome*' -or $fg -like '*Mail - Google Chrome*')
        }
        if ($IncludeElement) {
            $res.element = $el
            $res.topWin = $top
        }
        return $res
    } catch {
        return [ordered]@{
            title = ''; controlType = ''; localizedControlType = ''; name = ''; shortName = ''
            automationId = ''; className = ''; toggleState = ''; ancestors = @()
            summary = "<error: $($_.Exception.Message)>"; isGmailWindow = $false
        }
    }
}

function Strip-FocusObjects($Info) {
    $copy = [ordered]@{}
    foreach ($k in $Info.Keys) {
        if ($k -notin 'element', 'topWin') { $copy[$k] = $Info[$k] }
    }
    return $copy
}

function Clear-JawsSpeech {
    if ($null -eq $jawsApi) { return $false }
    try {
        $ok = [bool]$jawsApi.RunFunction('ClearSpeechHistory')
        Start-Sleep -Milliseconds 160
        return $ok
    } catch { return $false }
}

function Get-JawsSpeech {
    if ($null -eq $jawsApi) { return '<JawsApi unavailable>' }
    $savedClip = $null
    try { $savedClip = Get-Clipboard -Raw -ErrorAction SilentlyContinue } catch {}
    try {
        for ($attempt = 0; $attempt -lt 3; $attempt++) {
            try {
                Set-Clipboard -Value 'GFJ_EMPTY_CLIP'
                $ok = [bool]$jawsApi.RunScript('CopySpeechHistoryToClipboard')
                if (!$ok) { return '<CopySpeechHistoryToClipboard returned False>' }
                Start-Sleep -Milliseconds 300
                $h = Get-Clipboard -Raw -ErrorAction Stop
                if ([string]::IsNullOrWhiteSpace($h) -or $h.Trim() -eq 'GFJ_EMPTY_CLIP') {
                    if ($attempt -lt 2) { Start-Sleep -Milliseconds 150; continue }
                    return '<no speech captured>'
                }
                return ($h.Trim() -replace '\r?\n', ' | ')
            } catch {
                if ($attempt -eq 2) { return "<history error: $($_.Exception.Message)>" }
                Start-Sleep -Milliseconds 150
            }
        }
        return '<no speech captured>'
    } finally {
        if ($null -ne $savedClip) { try { Set-Clipboard -Value $savedClip } catch {} }
    }
}

function Get-ChromeTopWindows {
    $wins = @()
    try {
        foreach ($w in [GfjWin32]::ListVisibleWindows()) {
            $cls = $w.ClassName
            $nm = $w.Title
            if ($w.Hwnd -ne 0 -and $nm -and ($cls -eq 'Chrome_WidgetWin_1' -or $nm -like '*Google Chrome*' -or $nm -like '*Microsoft*Edge*')) {
                $wins += [ordered]@{
                    pid = $w.Pid
                    hwnd = $w.Hwnd
                    title = $nm
                    className = $cls
                    isGmail = ($nm -like '*Gmail*' -or $nm -like '*Mail - Google Chrome*' -or $nm -like '*Mail - Microsoft*Edge*')
                    isCalendar = ($nm -like '*Google Calendar*')
                    isContacts = ($nm -like '*Google Contacts*')
                }
            }
        }
    } catch {}
    return $wins
}

function Invoke-Preflight {
    $winsta = [GfjWin32]::GetObjectName([GfjWin32]::GetProcessWindowStation())
    $desk = [GfjWin32]::GetObjectName([GfjWin32]::GetThreadDesktop([GfjWin32]::GetCurrentThreadId()))
    $uiaCount = 0
    try {
        $uiaCount = [System.Windows.Automation.AutomationElement]::RootElement.FindAll(
            [System.Windows.Automation.TreeScope]::Children,
            [System.Windows.Automation.Condition]::TrueCondition
        ).Count
    } catch {}
    $jfwHwnd = [int64][GfjWin32]::FindWindow('JFWUI2', $null)
    $chromeHwnd = [int64][GfjWin32]::FindWindow('Chrome_WidgetWin_1', $null)
    $fgHwnd = [int64][GfjWin32]::GetForegroundWindow()
    $jawsClearOk = $false
    if ($null -ne $jawsApi) {
        try { $jawsClearOk = [bool]$jawsApi.RunFunction('ClearSpeechHistory') } catch {}
    }
    $jfwProc = @(Get-Process -Name jfw -ErrorAction SilentlyContinue | ForEach-Object {
        [ordered]@{ pid = $_.Id; startTime = $_.StartTime.ToString('o') }
    })
    $chromeWins = Get-ChromeTopWindows

    $activeJawsVer = '2027'
    $jawsSettingsRoot = Join-Path $env:APPDATA 'Freedom Scientific\JAWS'
    foreach ($v in @('2027', '2026', '2025', '2024')) {
        if (Test-Path -LiteralPath (Join-Path $jawsSettingsRoot "$v\Settings\enu") -PathType Container) {
            if (Test-Path -LiteralPath "C:\Program Files\Freedom Scientific\JAWS\$v\scompile.exe" -PathType Leaf) {
                $activeJawsVer = $v
                break
            }
        }
    }
    $settingsDir = Join-Path $jawsSettingsRoot "$activeJawsVer\Settings\enu"
    $installedJss = Join-Path $settingsDir 'Gmail.jss'
    $installedVer = '<missing>'
    if (Test-Path -LiteralPath $installedJss) {
        $m = Select-String -LiteralPath $installedJss -Pattern 'Gmail standalone [0-9.]+' | Select-Object -First 1
        if ($m) { $installedVer = $m.Matches[0].Value }
    }
    $contactsJss = Join-Path $settingsDir 'contacts.google.com.jss'
    $contactsVer = '<missing>'
    if (Test-Path -LiteralPath $contactsJss) {
        $cm = Select-String -LiteralPath $contactsJss -Pattern 'gconVersion\s*=\s*"([0-9.]+)"' | Select-Object -First 1
        if ($cm) { $contactsVer = "Google Contacts standalone $($cm.Matches[0].Groups[1].Value)" }
    }
    $calendarJss = Join-Path $settingsDir 'calendar.google.com.jss'
    $calendarVer = '<missing>'
    if (Test-Path -LiteralPath $calendarJss) {
        $lm = Select-String -LiteralPath $calendarJss -Pattern 'gcalVersion\s*=\s*"([0-9.]+)"' | Select-Object -First 1
        if ($lm) { $calendarVer = "Google Calendar standalone $($lm.Matches[0].Groups[1].Value)" }
    }
    $jcfStatus = [ordered]@{}
    foreach ($jcf in 'Gmail.JCF', 'Chrome.JCF') {
        $p = Join-Path $settingsDir $jcf
        if (Test-Path -LiteralPath $p) {
            $jcfStatus[$jcf] = [ordered]@{
                exists = $true
                appSettingsDisabled = [bool](Select-String -LiteralPath $p -Pattern '^\s*AppSettingsEnabled\s*=\s*0\s*$' -Quiet)
            }
        } else {
            $jcfStatus[$jcf] = [ordered]@{ exists = $false; appSettingsDisabled = $false }
        }
    }

    $isDefault = ($desk -eq 'Default')
    return [ordered]@{
        ready = ($isDefault -and $uiaCount -gt 0 -and $jawsClearOk)
        winSta = $winsta
        desktop = $desk
        isDefaultDesktop = $isDefault
        uiaTopLevelWindows = $uiaCount
        jfwHwnd = $jfwHwnd
        chromeHwnd = $chromeHwnd
        foregroundHwnd = $fgHwnd
        jawsApiAvailable = ($null -ne $jawsApi)
        jawsApiClearSpeechOk = $jawsClearOk
        jawsProcesses = $jfwProc
        chromeWindows = $chromeWins
        activeJawsVersion = $activeJawsVer
        settingsDir = $settingsDir
        installedScript = $installedVer
        installedCalendarScript = $calendarVer
        installedContactsScript = $contactsVer
        jcf = $jcfStatus
        currentFocus = (Get-FocusInfo)
    }
}

function Invoke-ActivateWindow([string] $TitlePattern, [int] $WaitMs = 600, [long] $WindowHandle = 0) {
    if ([string]::IsNullOrWhiteSpace($TitlePattern) -and !$WindowHandle) {
        return (Invoke-ActivateGmail $WaitMs)
    }
    $targetHwnd = [IntPtr]::Zero
    $targetPid = 0
    $targetTitle = ''
    foreach ($w in [GfjWin32]::ListVisibleWindows()) {
        if ((!$WindowHandle -or $w.Hwnd -eq $WindowHandle) -and $w.Title -like "*$TitlePattern*") {
            $targetHwnd = [IntPtr]$w.Hwnd
            $targetPid = $w.Pid
            $targetTitle = $w.Title
            break
        }
    }
    if ($targetHwnd -eq [IntPtr]::Zero) {
        return [ordered]@{ ok = $false; error = "No visible window matching '*$TitlePattern*' found on this desktop." }
    }
    $activated = [GfjWin32]::ForceForeground($targetHwnd)
    if ($WaitMs -gt 0) { Start-Sleep -Milliseconds $WaitMs }
    return [ordered]@{
        ok = ($activated -or ([GfjWin32]::GetForegroundWindow() -eq $targetHwnd))
        pid = $targetPid
        hwnd = [int64]$targetHwnd
        title = $targetTitle
        focus = (Get-FocusInfo)
    }
}

function Invoke-ActivateGmail([int] $WaitMs = 600) {
    $res = Invoke-ActivateWindow 'Gmail' $WaitMs
    if (!$res.ok) { $res = Invoke-ActivateWindow 'Mail - Google Chrome' $WaitMs }
    if (!$res.ok) { $res = Invoke-ActivateWindow 'Google Chrome' $WaitMs }
    return $res
}

function Watch-FocusTimeline([int] $WaitMs, $Before) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $lastSig = "$($Before.title)||$($Before.summary)"
    $changes = New-Object System.Collections.Generic.List[string]
    while ($sw.ElapsedMilliseconds -lt $WaitMs) {
        Start-Sleep -Milliseconds 100
        $cur = Get-FocusInfo
        $sig = "$($cur.title)||$($cur.summary)"
        if ($sig -cne $lastSig) {
            $changes.Add("+$($sw.ElapsedMilliseconds)ms WIN=`"$($cur.title)`" | $($cur.summary)")
            $lastSig = $sig
        }
    }
    $sw.Stop()
    return @($changes)
}

function Invoke-RunScript($ArgsObj) {
    $scriptName = [string]$ArgsObj.scriptName
    if ([string]::IsNullOrWhiteSpace($scriptName)) { throw 'scriptName is required.' }
    $waitMs = if ($null -ne $ArgsObj.waitMs) { [Math]::Max(200, [Math]::Min(15000, [int]$ArgsObj.waitMs)) } else { 1000 }
    $captureSpeech = if ($null -ne $ArgsObj.captureSpeech) { [bool]$ArgsObj.captureSpeech } else { $true }
    $activateFirst = if ($null -ne $ArgsObj.activateGmail) { [bool]$ArgsObj.activateGmail } else { $false }
    if ($activateFirst) { [void](Invoke-ActivateGmail 500) }
    if ($null -eq $jawsApi) { throw 'FreedomSci.JawsApi is unavailable.' }

    $before = Get-FocusInfo
    if ($captureSpeech) { [void](Clear-JawsSpeech) }
    $ok = [bool]$jawsApi.RunScript($scriptName)
    $timeline = Watch-FocusTimeline $waitMs $before
    $after = Get-FocusInfo
    $speech = if ($captureSpeech) { Get-JawsSpeech } else { '<skipped>' }
    return [ordered]@{
        ok = $ok
        scriptName = $scriptName
        before = $before
        after = $after
        timeline = $timeline
        speech = $speech
    }
}

$vkMap = @{
    'CTRL' = 0x11; 'CONTROL' = 0x11
    'SHIFT' = 0x10
    'ALT' = 0x12
    'INSERT' = 0x2D; 'INS' = 0x2D; 'JAWS' = 0x2D
    'ENTER' = 0x0D; 'RETURN' = 0x0D
    'ESC' = 0x1B; 'ESCAPE' = 0x1B
    'TAB' = 0x09
    'SPACE' = 0x20
    'BACKSPACE' = 0x08; 'BS' = 0x08
    'DELETE' = 0x2E; 'DEL' = 0x2E
    'HOME' = 0x24; 'END' = 0x23
    'PAGEUP' = 0x21; 'PGUP' = 0x21
    'PAGEDOWN' = 0x22; 'PGDN' = 0x22
    'LEFT' = 0x25; 'LEFTARROW' = 0x25
    'UP' = 0x26; 'UPARROW' = 0x26
    'RIGHT' = 0x27; 'RIGHTARROW' = 0x27
    'DOWN' = 0x28; 'DOWNARROW' = 0x28
    'F1' = 0x70; 'F2' = 0x71; 'F3' = 0x72; 'F4' = 0x73
    'F5' = 0x74; 'F6' = 0x75; 'F7' = 0x76; 'F8' = 0x77
    'F9' = 0x78; 'F10' = 0x79; 'F11' = 0x7A; 'F12' = 0x7B
    '0' = 0x30; '1' = 0x31; '2' = 0x32; '3' = 0x33; '4' = 0x34
    '5' = 0x35; '6' = 0x36; '7' = 0x37; '8' = 0x38; '9' = 0x39
    'A' = 0x41; 'B' = 0x42; 'C' = 0x43; 'D' = 0x44; 'E' = 0x45
    'F' = 0x46; 'G' = 0x47; 'H' = 0x48; 'I' = 0x49; 'J' = 0x4A
    'K' = 0x4B; 'L' = 0x4C; 'M' = 0x4D; 'N' = 0x4E; 'O' = 0x4F
    'P' = 0x50; 'Q' = 0x51; 'R' = 0x52; 'S' = 0x53; 'T' = 0x54
    'U' = 0x55; 'V' = 0x56; 'W' = 0x57; 'X' = 0x58; 'Y' = 0x59; 'Z' = 0x5A
    'PERIOD' = 0xBE; 'DOT' = 0xBE; 'COMMA' = 0xBC; 'MINUS' = 0xBD; 'SLASH' = 0xBF
    'SEMICOLON' = 0xBA; 'EQUALS' = 0xBB; 'APOSTROPHE' = 0xDE
}

function Send-KeyChord([string] $Chord) {
    $parts = @($Chord -split '\+' | ForEach-Object { $_.Trim().ToUpperInvariant() } | Where-Object { $_ })
    if ($parts.Count -eq 0) { throw "Empty key chord: '$Chord'" }
    $vks = New-Object System.Collections.Generic.List[uint16]
    foreach ($p in $parts) {
        if (!$vkMap.ContainsKey($p)) { throw "Unsupported key token '$p' in '$Chord'." }
        $vks.Add([uint16]$vkMap[$p])
    }
    return [GfjWin32]::SendKeyChordAtomic($vks.ToArray())
}

function Invoke-SendKeys($ArgsObj) {
    $keys = [string]$ArgsObj.keys
    if ([string]::IsNullOrWhiteSpace($keys)) { throw 'keys is required (e.g. "Down", "Ctrl+Shift+I", "Alt+2", "Enter", "Escape").' }
    $waitMs = if ($null -ne $ArgsObj.waitMs) { [Math]::Max(200, [Math]::Min(15000, [int]$ArgsObj.waitMs)) } else { 1000 }
    $captureSpeech = if ($null -ne $ArgsObj.captureSpeech) { [bool]$ArgsObj.captureSpeech } else { $true }
    $activateFirst = if ($null -ne $ArgsObj.activateGmail) { [bool]$ArgsObj.activateGmail } else { $false }
    if ($activateFirst) { [void](Invoke-ActivateGmail 500) }

    $before = Get-FocusInfo
    if ($captureSpeech) { [void](Clear-JawsSpeech) }
    if ($ArgsObj.expectedTitlePattern -and (Get-FocusInfo).title -notmatch [string]$ArgsObj.expectedTitlePattern) {
        throw 'Focused application title changed before key dispatch. No keys sent.'
    }
    if ($ArgsObj.expectedWindowHandle) {
        if ([int64][GfjWin32]::GetForegroundWindow() -ne [int64]$ArgsObj.expectedWindowHandle) {
            throw 'Foreground window changed before key dispatch. No keys sent.'
        }
        foreach ($modifier in @(0x10, 0x11, 0x12, 0x5B, 0x5C)) {
            if ([GfjWin32]::GetAsyncKeyState($modifier) -band 0x8000) {
                throw 'A keyboard modifier is already pressed. No keys sent.'
            }
        }
    }
    $sent = Send-KeyChord $keys
    $timeline = Watch-FocusTimeline $waitMs $before
    $after = Get-FocusInfo
    $speech = if ($captureSpeech) { Get-JawsSpeech } else { '<skipped>' }
    return [ordered]@{
        ok = ($sent -gt 0)
        keys = $keys
        eventsSent = $sent
        before = $before
        after = $after
        timeline = $timeline
        speech = $speech
    }
}

function Invoke-SelectJawsDialog($ArgsObj) {
    $itemPattern = if ($null -ne $ArgsObj.itemPattern) { [string]$ArgsObj.itemPattern } else { '' }
    $action = if ($null -ne $ArgsObj.action) { [string]$ArgsObj.action } else { 'OK' }
    $waitMs = if ($null -ne $ArgsObj.waitMs) { [Math]::Max(300, [Math]::Min(15000, [int]$ArgsObj.waitMs)) } else { 1200 }
    if ($null -eq $jawsApi) { throw 'FreedomSci.JawsApi is unavailable.' }

    $focus = Get-FocusInfo -IncludeElement
    $dialogWin = $focus.topWin
    if ($null -eq $dialogWin) { throw 'No focused dialog window found.' }

    $condList = New-Object System.Windows.Automation.PropertyCondition(
        [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
        [System.Windows.Automation.ControlType]::ListItem
    )
    $condData = New-Object System.Windows.Automation.PropertyCondition(
        [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
        [System.Windows.Automation.ControlType]::DataItem
    )
    $itemCond = New-Object System.Windows.Automation.OrCondition($condList, $condData)
    $items = $dialogWin.FindAll([System.Windows.Automation.TreeScope]::Descendants, $itemCond)
    $allNames = New-Object System.Collections.Generic.List[string]
    $target = $null
    foreach ($it in $items) {
        try {
            $n = $it.Current.Name
            $allNames.Add($n)
            if ($itemPattern -and $n -match $itemPattern -and $null -eq $target) { $target = $it }
        } catch {}
    }

    [void](Clear-JawsSpeech)
    $ok = $false
    if ($action -eq 'Cancel') {
        $ok = [bool]$jawsApi.RunScript('UpALevel')
    } elseif ($action -eq 'OK') {
        if ($null -ne $target) {
            $sp = $target.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern)
            $sp.Select()
            Start-Sleep -Milliseconds 150
            if ($sp.Current.IsSelected) {
                $ok = [bool]$jawsApi.RunScript('Enter')
            }
        } elseif (!$itemPattern) {
            $ok = [bool]$jawsApi.RunScript('Enter')
        } elseif ($allNames.Count -eq 0) {
            $steps = switch ($itemPattern) {
                'Save draft' { 1 }
                'Permanently discard' { 1 }
                'Discard draft' { 2 }
                default { -1 }
            }
            if ($steps -ge 0) {
                $moved = $true
                for ($i = 0; $i -lt $steps; $i++) {
                    if (!$jawsApi.RunScript('SayNextLine')) { $moved = $false; break }
                    Start-Sleep -Milliseconds 250
                }
                if ($moved) { $ok = [bool]$jawsApi.RunScript('Enter') }
            }
        }
    }
    $timeline = Watch-FocusTimeline $waitMs $focus
    $after = Get-FocusInfo
    $speech = Get-JawsSpeech
    return [ordered]@{
        ok = $ok
        dialogTitle = $focus.title
        items = @($allNames)
        after = $after
        timeline = $timeline
        speech = $speech
    }
}

function Invoke-GetInboxRows($ArgsObj) {
    $maxRows = if ($null -ne $ArgsObj.maxRows) { [Math]::Max(1, [Math]::Min(50, [int]$ArgsObj.maxRows)) } else { 15 }
    $el = [System.Windows.Automation.AutomationElement]::FocusedElement
    if ($null -eq $el) {
        return [ordered]@{ ok = $false; error = 'No focused UIA element.' }
    }
    $ct = $el.Current.ControlType.ProgrammaticName -replace '^ControlType\.', ''
    if ($ct -ne 'DataItem') {
        return [ordered]@{ ok = $false; error = "Focused element is '$ct', not a Gmail DataItem row."; focus = (Get-FocusInfo) }
    }
    $walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
    $grid = $walker.GetParent($el)
    if ($null -eq $grid) {
        return [ordered]@{ ok = $false; error = 'Parent DataGrid not found.' }
    }
    $list = New-Object System.Collections.Generic.List[object]
    $total = 0
    $cur = $walker.GetFirstChild($grid)
    while ($null -ne $cur) {
        try {
            $c = $cur.Current
            $rct = $c.ControlType.ProgrammaticName -replace '^ControlType\.', ''
            if ($rct -eq 'DataItem') {
                $total++
                if ($list.Count -lt $maxRows) {
                    $cls = $c.ClassName
                    $nm = ($c.Name -replace '[\r\n]+', ' ')
                    $short = if ($nm.Length -gt 120) { $nm.Substring(0, 120) + '...' } else { $nm }
                    $list.Add([ordered]@{
                        index = $total
                        automationId = $c.AutomationId
                        className = $cls
                        isSelected = ($cls -match '\bx7\b')
                        isUnread = ($cls -match '\bzE\b')
                        isBtb = ($cls -match '\bbtb\b')
                        isDraft = ($nm -match '\bDrafts?\b')
                        shortName = $short
                    })
                }
            }
        } catch {}
        $cur = $walker.GetNextSibling($cur)
    }
    return [ordered]@{ ok = $true; totalVisible = $total; rows = @($list) }
}

function Invoke-RunAudit($ArgsObj) {
    $targetAudit = $auditScript
    if (!(Test-Path -LiteralPath $targetAudit -PathType Leaf)) {
        if ($ArgsObj.auditScriptPath -and (Test-Path -LiteralPath ([string]$ArgsObj.auditScriptPath) -PathType Leaf)) {
            $targetAudit = [string]$ArgsObj.auditScriptPath
        } elseif ($env:GFJ_AUDIT_SCRIPT -and (Test-Path -LiteralPath $env:GFJ_AUDIT_SCRIPT -PathType Leaf)) {
            $targetAudit = $env:GFJ_AUDIT_SCRIPT
        }
    }
    if (!(Test-Path -LiteralPath $targetAudit -PathType Leaf)) {
        throw "Audit script not found: $targetAudit"
    }
    $targetLog = Join-Path (Split-Path -Parent $targetAudit) 'logs\audit-latest.txt'
    $psArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$targetAudit`"")
    if ($ArgsObj.skipDraftTest) { $psArgs += '-SkipDraftTest' }
    if ($ArgsObj.skipReversibleListActions) { $psArgs += '-SkipReversibleListActions' }
    $tmpOut = [System.IO.Path]::GetTempFileName()
    $tmpErr = [System.IO.Path]::GetTempFileName()
    try {
        $proc = Start-Process -FilePath 'powershell.exe' -ArgumentList $psArgs -Wait -PassThru -WindowStyle Hidden -RedirectStandardOutput $tmpOut -RedirectStandardError $tmpErr
        $exitCode = $proc.ExitCode
    } finally {
        Remove-Item -LiteralPath $tmpOut, $tmpErr -Force -ErrorAction SilentlyContinue
    }
    $summary = @()
    if (Test-Path -LiteralPath $targetLog -PathType Leaf) {
        $summary = @(Get-Content -LiteralPath $targetLog | Where-Object {
            $_ -match 'INSTALLED_SCRIPT:|STEP:|AFTER:|JAWS_SPEECH:|VERIFIED:|FAIL|FATAL|45b_|47b_|48b_|31c_|32c_|33c_|36b_|22_FolderPicker|29b_|30b_'
        } | ForEach-Object {
            if ($_.Length -gt 220) { $_.Substring(0, 220) + '...' } else { $_ }
        })
    }
    return [ordered]@{
        ok = ($exitCode -eq 0)
        exitCode = $exitCode
        logPath = $targetLog
        summaryLineCount = $summary.Count
        summary = $summary
    }
}

function Invoke-ReadSpeech($ArgsObj) {
    $speech = Get-JawsSpeech
    if ($ArgsObj.clearAfter) { [void](Clear-JawsSpeech) }
    return [ordered]@{ ok = $true; speech = $speech }
}

if ($OncePreflight) {
    (Invoke-Preflight) | ConvertTo-Json -Depth 6 -Compress
    return
}

# Persistent JSON-lines bridge loop on stdin/stdout
$stdin = [Console]::In
while ($true) {
    $line = $stdin.ReadLine()
    if ($null -eq $line) { break }
    if ([string]::IsNullOrWhiteSpace($line)) { continue }
    $id = $null
    try {
        $req = $line | ConvertFrom-Json
        $id = $req.id
        $cmd = [string]$req.cmd
        $a = if ($null -ne $req.args) { $req.args } else { [pscustomobject]@{} }
        $result = switch ($cmd) {
            'preflight' { Invoke-Preflight }
            'activate_gmail' {
                $w = if ($null -ne $a.waitMs) { [int]$a.waitMs } else { 600 }
                Invoke-ActivateGmail $w
            }
            'activate_window' {
                $tp = if ($null -ne $a.titlePattern) { [string]$a.titlePattern } else { '' }
                $w = if ($null -ne $a.waitMs) { [int]$a.waitMs } else { 600 }
                Invoke-ActivateWindow $tp $w ([long]$a.windowHandle)
            }
            'get_focus' { Get-FocusInfo }
            'run_script' { Invoke-RunScript $a }
            'send_keys' { Invoke-SendKeys $a }
            'select_jaws_dialog' { Invoke-SelectJawsDialog $a }
            'get_inbox_rows' { Invoke-GetInboxRows $a }
            'run_audit' { Invoke-RunAudit $a }
            'read_speech_history' { Invoke-ReadSpeech $a }
            default { throw "Unknown bridge command: $cmd" }
        }
        $resp = [ordered]@{ id = $id; ok = $true; result = $result }
    } catch {
        $resp = [ordered]@{ id = $id; ok = $false; error = $_.Exception.Message }
    }
    [Console]::Out.WriteLine(($resp | ConvertTo-Json -Depth 8 -Compress))
    [Console]::Out.Flush()
}
