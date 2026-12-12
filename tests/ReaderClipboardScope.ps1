# Experimental UI Automation probe. The caller must verify the Gmail account,
# conversation and exact native message shell before calling this function.
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes

function Get-ReaderClipboardScope {
    param([Parameter(Mandatory)][System.Windows.Automation.AutomationElement]$MessageShell)

    $current = $MessageShell.Current
    if ($current.ControlType -ne [System.Windows.Automation.ControlType]::ListItem -or
        $current.ClassName -notmatch '(^|\s)h7(\s|$)') {
        throw 'The selected element is not an expanded Gmail message shell.'
    }

    $walker = [System.Windows.Automation.TreeWalker]::RawViewWalker
    $pending = [Collections.Generic.Queue[System.Windows.Automation.AutomationElement]]::new()
    $pending.Enqueue($MessageShell)
    $body = $null
    $visited = 0
    while ($pending.Count) {
        $item = $pending.Dequeue()
        if (++$visited -gt 1500) { throw 'The message tree exceeds the probe limit.' }
        $current = $item.Current
        if ($current.ClassName -match '(^|\s)a3s(\s|$)') {
            if ($body) { throw 'More than one message body is exposed under the selected shell.' }
            $body = $item
        }
        if ($current.Name -eq 'Show trimmed content' -and $current.ControlType -in
            [System.Windows.Automation.ControlType]::Button, [System.Windows.Automation.ControlType]::Hyperlink) {
            throw 'Gmail exposes a trimmed-content control on this message.'
        }
        $child = $walker.GetFirstChild($item)
        while ($child) {
            if (($visited + $pending.Count) -ge 1500) { throw 'The message tree exceeds the probe limit.' }
            $pending.Enqueue($child)
            $child = $walker.GetNextSibling($child)
        }
    }
    if (!$body) { throw 'No message-body element is exposed under the selected shell.' }

    $document = $walker.GetParent($MessageShell)
    while ($document -and $document.Current.ControlType -ne [System.Windows.Automation.ControlType]::Document) {
        $document = $walker.GetParent($document)
    }
    if (!$document) { throw 'The message has no owning accessible document.' }
    $textPattern = $document.GetCurrentPattern([System.Windows.Automation.TextPattern]::Pattern)
    $range = $textPattern.RangeFromChild($body)
    if (!$range -or [string]::IsNullOrWhiteSpace($range.GetText(4096))) {
        throw 'The message body has no usable accessible text range.'
    }
    [pscustomobject]@{ Body = $body; TextPattern = $textPattern; Range = $range }
}
