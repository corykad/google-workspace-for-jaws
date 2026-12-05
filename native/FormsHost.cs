using System;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Automation;

internal static class FormsHost
{
    [DllImport("user32.dll")]
    private static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out int processId);

    [StructLayout(LayoutKind.Sequential)]
    private struct KeyboardInput
    {
        public ushort virtualKey, scanCode;
        public uint flags, time;
        public UIntPtr extraInfo;
    }

    [StructLayout(LayoutKind.Explicit, Size = 40)]
    private struct Input
    {
        [FieldOffset(0)] public uint type;
        [FieldOffset(8)] public KeyboardInput keyboard;
    }

    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint SendInput(uint count, Input[] inputs, int inputSize);

    [STAThread]
    private static int Main()
    {
        string status;
        try
        {
            string command;
            using (var reader = new BinaryReader(Console.OpenStandardInput()))
            {
                int length = reader.ReadInt32();
                if (length < 1 || length > 128) return 2;
                byte[] bytes = reader.ReadBytes(length);
                if (bytes.Length != length) return 2;
                string request = Encoding.UTF8.GetString(bytes);
                var match = Regex.Match(request, "^\\s*\\{\\s*\"command\"\\s*:\\s*\"(enterFormsMode|activateTrash|invokeTrash|quietTrashFocus|activateDraftDiscard|activatePermanentDelete|activateThreadExpand)\"\\s*\\}\\s*$");
                if (!match.Success) return 2;
                command = match.Groups[1].Value;
            }
            status = command == "invokeTrash" ? InvokeTrash() :
                command == "activateTrash" ? ActivateFocusedButton("^(?:Delete|Move to Trash)$") :
                command == "activateDraftDiscard" ? ActivateFocusedButton("^Discard drafts?(?: \\(.*\\))?$") :
                command == "activatePermanentDelete" ? ActivateFocusedButton("^Delete forever(?: \\(.*\\))?$") :
                command == "activateThreadExpand" ? ActivateFocusedButton("^Expand all(?: messages)?$") :
                command == "quietTrashFocus" ? QuietTrashFocus() : EnterFormsMode();
        }
        catch
        {
            status = "unavailable";
        }

        using (var writer = new BinaryWriter(Console.OpenStandardOutput()))
        {
            byte[] response = Encoding.UTF8.GetBytes("{\"status\":\"" + status + "\"}");
            writer.Write(response.Length);
            writer.Write(response);
        }
        return 0;
    }

    private static string QuietTrashFocus()
    {
        IntPtr window = GetForegroundWindow();
        if (!IsChrome(window)) return "wrong-window";
        var focused = AutomationElement.FocusedElement;
        if (focused == null) return "wrong-focus";
        var type = focused.Current.ControlType;
        if (type != ControlType.DataItem && type != ControlType.ListItem && type != ControlType.CheckBox)
            return "wrong-focus";
        Type jawsType = Type.GetTypeFromProgID("FreedomSci.JawsApi", false);
        if (jawsType == null || Process.GetProcessesByName("jfw").Length == 0) return "jaws-inactive";
        dynamic jaws = Activator.CreateInstance(jawsType);
        try
        {
            if (window != GetForegroundWindow() || !focused.Equals(AutomationElement.FocusedElement))
                return "wrong-focus";
            return jaws.RunFunction("GfjBeginTrashSpeech") ? "requested" : "rejected";
        }
        finally
        {
            Marshal.FinalReleaseComObject(jaws);
        }
    }

    private static string InvokeTrash()
    {
        IntPtr window = GetForegroundWindow();
        if (!IsChrome(window)) return "wrong-window";
        AutomationElement focused = AutomationElement.FocusedElement;
        AutomationElement document = focused;
        while (document != null && document.Current.ControlType != ControlType.Document)
            document = TreeWalker.RawViewWalker.GetParent(document);
        if (document == null) return "wrong-focus";

        var query = new AndCondition(
            new PropertyCondition(AutomationElement.ControlTypeProperty, ControlType.Button),
            new PropertyCondition(AutomationElement.IsEnabledProperty, true),
            new PropertyCondition(AutomationElement.IsOffscreenProperty, false),
            new OrCondition(new PropertyCondition(AutomationElement.NameProperty, "Delete"),
                new PropertyCondition(AutomationElement.NameProperty, "Move to Trash")));
        var matches = document.FindAll(TreeScope.Descendants, query);
        if (matches.Count != 1 || window != GetForegroundWindow() ||
            !focused.Equals(AutomationElement.FocusedElement)) return "wrong-focus";
        object pattern;
        if (!matches[0].TryGetCurrentPattern(InvokePattern.Pattern, out pattern)) return "unavailable";
        ((InvokePattern)pattern).Invoke();
        return "activated";
    }

    private static string ActivateFocusedButton(string pattern)
    {
        IntPtr window = GetForegroundWindow();
        if (!IsChrome(window)) return "wrong-window";
        var focused = AutomationElement.FocusedElement;
        if (focused == null) return "wrong-focus";
        var element = focused.Current;
        string label = Regex.Replace(element.Name ?? "", "[\u200e\u200f\u202a-\u202e\u2066-\u2069]", "").Trim();
        if (!element.HasKeyboardFocus || !element.IsEnabled || element.ControlType != ControlType.Button ||
            !Regex.IsMatch(label, pattern, RegexOptions.IgnoreCase) ||
            window != GetForegroundWindow()) return "wrong-focus";
        var down = new Input { type = 1, keyboard = new KeyboardInput { virtualKey = 0x0D } };
        var up = new Input { type = 1, keyboard = new KeyboardInput { virtualKey = 0x0D, flags = 2 } };
        uint sent = SendInput(2, new[] { down, up }, Marshal.SizeOf(typeof(Input)));
        return sent == 0 ? "unavailable" : "activated";
    }

    private static string EnterFormsMode()
    {
        IntPtr window = GetForegroundWindow();
        if (!IsChrome(window)) return "wrong-window";
        // Give JAWS time to finish Gmail's own focus-change processing.
        Thread.Sleep(140);
        if (window != GetForegroundWindow() || !IsComposeField()) return "wrong-focus";
        Type jawsType = Type.GetTypeFromProgID("FreedomSci.JawsApi", false);
        if (jawsType == null || Process.GetProcessesByName("jfw").Length == 0) return "jaws-inactive";
        dynamic jaws = Activator.CreateInstance(jawsType);
        try
        {
            if (window != GetForegroundWindow() || !IsComposeField()) return "wrong-focus";
            return jaws.RunFunction("TurnOnFormsMode") ? "requested" : "rejected";
        }
        finally
        {
            Marshal.FinalReleaseComObject(jaws);
        }
    }

    private static bool IsChrome(IntPtr window)
    {
        if (window == IntPtr.Zero) return false;
        int processId;
        GetWindowThreadProcessId(window, out processId);
        using (Process process = Process.GetProcessById(processId))
        {
            return string.Equals(process.ProcessName, "chrome", StringComparison.OrdinalIgnoreCase);
        }
    }

    private static bool IsComposeField()
    {
        var focused = AutomationElement.FocusedElement;
        if (focused == null) return false;
        var element = focused.Current;
        string label = element.Name ?? "";
        return element.HasKeyboardFocus && element.IsEnabled &&
            (element.ControlType == ControlType.Edit || element.ControlType == ControlType.ComboBox) &&
            Regex.IsMatch(label, "^(?:Message Body|Reply Body|Forward Body|To|Cc|Bcc|Recipients?|(?:To|Cc|Bcc) Recipients?|Find a Gmail command)$", RegexOptions.IgnoreCase);
    }
}
