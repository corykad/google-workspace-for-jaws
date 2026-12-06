param(
    [switch] $DryRun,
    [string] $DryRunLog = '',
    [switch] $Mail,
    [switch] $Calendar
)

$ErrorActionPreference = 'Stop'

$gmailUrl = 'https://mail.google.com'
$calendarUrl = 'https://calendar.google.com'

function Invoke-LaunchTarget([string] $Url) {
    if ($DryRunLog) {
        [System.IO.File]::WriteAllText($DryRunLog, $Url)
    }
    if (-not $DryRun) {
        Start-Process -FilePath $Url
    }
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

$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\GoogleWorkspaceForJAWS_Launcher_SingleInstance', [ref]$createdNew)
if (-not $createdNew) {
    try {
        $ws = New-Object -ComObject WScript.Shell
        [void]$ws.AppActivate('Google Workspace Launcher')
    } catch {}
    $mutex.Dispose()
    return
}

try {
    [System.Windows.Forms.Application]::EnableVisualStyles()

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
    $form.ClientSize = New-Object System.Drawing.Size(448, 214)

    $promptLabel = New-Object System.Windows.Forms.Label
    $promptLabel.Text = "Choose a Google Workspace app to open in your default browser.`r`nPress M for Gmail, C for Google Calendar, or Escape to cancel:"
    $promptLabel.Location = New-Object System.Drawing.Point(16, 14)
    $promptLabel.Size = New-Object System.Drawing.Size(416, 36)
    $promptLabel.TabIndex = 0

    $appList = New-Object System.Windows.Forms.ListBox
    $appList.Location = New-Object System.Drawing.Point(16, 56)
    $appList.Size = New-Object System.Drawing.Size(416, 94)
    $appList.IntegralHeight = $false
    $appList.TabIndex = 1
    $appList.AccessibleName = 'Google Workspace apps'
    $appList.AccessibleDescription = 'Use Up and Down Arrow then Enter, or press M for Gmail or C for Google Calendar.'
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
    $mailButton.Text = 'Open &Mail (Gmail)'
    $mailButton.AccessibleName = 'Open Mail (Gmail)'
    $mailButton.Location = New-Object System.Drawing.Point(16, 162)
    $mailButton.Size = New-Object System.Drawing.Size(142, 34)
    $mailButton.TabIndex = 2
    $mailButton.Add_Click({ & $launchUrl $gmailUrl })

    $calendarButton = New-Object System.Windows.Forms.Button
    $calendarButton.Text = 'Open &Calendar'
    $calendarButton.AccessibleName = 'Open Calendar (Google Calendar)'
    $calendarButton.Location = New-Object System.Drawing.Point(166, 162)
    $calendarButton.Size = New-Object System.Drawing.Size(142, 34)
    $calendarButton.TabIndex = 3
    $calendarButton.Add_Click({ & $launchUrl $calendarUrl })

    $cancelButton = New-Object System.Windows.Forms.Button
    $cancelButton.Text = 'Cancel'
    $cancelButton.AccessibleName = 'Cancel'
    $cancelButton.DialogResult = [System.Windows.Forms.DialogResult]::Cancel
    $cancelButton.Location = New-Object System.Drawing.Point(316, 162)
    $cancelButton.Size = New-Object System.Drawing.Size(116, 34)
    $cancelButton.TabIndex = 4
    $cancelButton.Add_Click({ $form.Close() })

    $form.CancelButton = $cancelButton
    $form.Controls.Add($promptLabel)
    $form.Controls.Add($appList)
    $form.Controls.Add($mailButton)
    $form.Controls.Add($calendarButton)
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
        [void]$appList.Focus()
    })

    [void]$form.ShowDialog()
    $form.Dispose()
} finally {
    try { $mutex.ReleaseMutex() } catch {}
    $mutex.Dispose()
}
