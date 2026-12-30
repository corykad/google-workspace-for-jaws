[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('Gmail','Calendar','Contacts')][string] $Application,
    [Parameter(Mandatory)][string] $Account,
    [string] $ChromeProfile,
    [long] $WindowHandle,
    [ValidateRange(1,65535)][int] $McpPort = 8765
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient

function Invoke-JawsTool([string] $Name, [hashtable] $Arguments = @{}) {
    $body = @{jsonrpc='2.0'; id=1; method='tools/call'; params=@{name=$Name; arguments=$Arguments}} |
        ConvertTo-Json -Depth 8 -Compress
    $response = Invoke-RestMethod "http://127.0.0.1:$McpPort/mcp" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 20
    if ($response.error -or $response.result.isError -or !$response.result.structuredContent) {
        throw "The local JAWS bridge could not run $Name."
    }
    $response.result.structuredContent
}

function Find-UiType($Root, $Type) {
    $condition = [System.Windows.Automation.PropertyCondition]::new(
        [System.Windows.Automation.AutomationElement]::ControlTypeProperty, $Type)
    $Root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)
}

$applicationTitle = @{
    Gmail = '(?i)(?: - Gmail|School for the Blind Mail)(?:$| - )'
    Calendar = '(?i)\bCalendar\b'
    Contacts = '(?i)Google Contacts'
}[$Application]
$hostName = @{Gmail='mail.google.com'; Calendar='calendar.google.com'; Contacts='contacts.google.com'}[$Application]
$accountPattern = '(?i)(?<![\w.+-])' + [regex]::Escape($Account) + '(?![\w.+-])'
$preflight = Invoke-JawsTool 'jaws_preflight'
if (!$preflight.ready -or !$preflight.isDefaultDesktop) { throw 'The interactive JAWS desktop is unavailable.' }
if ($preflight.chromeWindows.Count -gt 0 -and !$preflight.chromeWindows[0].hwnd) {
    throw 'The local JAWS bridge does not return browser window handles. Start the current repository bridge before selecting application tabs.'
}

$candidates = @(
    foreach ($window in $preflight.chromeWindows) {
        if ($window.title -notlike '* - Google Chrome' -or ($WindowHandle -and $window.hwnd -ne $WindowHandle)) { continue }
        $root = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$window.hwnd)
        if (!$root) { continue }
        $browserPane = Find-UiType $root ([System.Windows.Automation.ControlType]::Pane) |
            Where-Object { $_.Current.ClassName -eq 'BrowserRootView' } | Select-Object -First 1
        $profileTitle = if ($browserPane) { $browserPane.Current.Name.TrimEnd() } else { '' }
        if ($ChromeProfile -and !$profileTitle.EndsWith(" - $ChromeProfile", [StringComparison]::OrdinalIgnoreCase)) { continue }
        $addressBar = Find-UiType $root ([System.Windows.Automation.ControlType]::Edit) |
            Where-Object { $_.Current.Name -eq 'Address and search bar' } | Select-Object -First 1
        $selectedDomainMatches = $false
        if ($addressBar -and $WindowHandle) {
            $address = $addressBar.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value
            if ($address -notmatch '^https?://') { $address = "https://$address" }
            $uri = $null
            $selectedDomainMatches = [Uri]::TryCreate($address, [UriKind]::Absolute, [ref]$uri) -and $uri.Host -eq $hostName
        }
        foreach ($tab in (Find-UiType $root ([System.Windows.Automation.ControlType]::TabItem))) {
            if ($tab.Current.ClassName -ne 'Tab') { continue }
            $isSelected = $tab.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Current.IsSelected
            # A selected application tab may use a generic page title, such as Search.
            if ($tab.Current.Name -notmatch $applicationTitle -and !($isSelected -and $selectedDomainMatches)) { continue }
            if ($Application -eq 'Gmail' -and $tab.Current.Name -notmatch $accountPattern) { continue }
            [pscustomobject]@{ Window=$window; Root=$root; Tab=$tab }
        }
    }
)
if ($candidates.Count -gt 1) {
    $selected = @($candidates | Where-Object {
        ($WindowHandle -or $_.Window.hwnd -eq $preflight.foregroundHwnd) -and
        $_.Tab.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Current.IsSelected
    })
    if ($selected.Count -eq 1) { $candidates = $selected }
}
if ($candidates.Count -ne 1) {
    throw "Found $($candidates.Count) suitable existing $Application tabs. Specify its window handle or Chrome profile, or bring the intended tab to the foreground."
}
$target = $candidates[0]
$before = Invoke-JawsTool 'jaws_activate_window' @{titlePattern=[System.Management.Automation.WildcardPattern]::Escape($target.Window.title); windowHandle=$target.Window.hwnd}
if ($before.hwnd -ne $target.Window.hwnd) { throw 'The activated browser window did not match the selected window.' }
# Select through Chrome's accessibility tree. This never creates a new browser context.
$selection = $target.Tab.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern)
if (!$selection.Current.IsSelected) { $selection.Select() }

for ($attempt = 0; $attempt -lt 8; $attempt++) {
    Start-Sleep -Milliseconds 350
    $state = Invoke-JawsTool 'jaws_preflight'
    if ($state.foregroundHwnd -ne $target.Window.hwnd -or !$selection.Current.IsSelected) { continue }
    $addressBar = Find-UiType $target.Root ([System.Windows.Automation.ControlType]::Edit) |
        Where-Object { $_.Current.Name -eq 'Address and search bar' } | Select-Object -First 1
    if (!$addressBar) { continue }
    $address = $addressBar.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value
    if ($address -notmatch '^https?://') { $address = "https://$address" }
    $uri = $null
    if (![Uri]::TryCreate($address, [UriKind]::Absolute, [ref]$uri) -or $uri.Host -ne $hostName) { continue }
    $accountButton = Find-UiType $target.Root ([System.Windows.Automation.ControlType]::Button) |
        Where-Object { $_.Current.Name -match '^\s*Google Account:' -and $_.Current.Name -match $accountPattern } |
        Select-Object -First 1
    if ($accountButton -or ($Application -eq 'Gmail' -and $state.currentFocus.title -match $accountPattern)) {
        [pscustomobject]@{ Application=$Application; Account=$Account; WindowHandle=$target.Window.hwnd; Title=$state.currentFocus.title }
        return
    }
}
throw 'Unable to verify the selected application, Google account, and foreground window. No keys were dispatched.'
