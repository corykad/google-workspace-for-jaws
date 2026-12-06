using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

namespace GoogleWorkspaceLauncher
{
    internal sealed class LauncherForm : Form
    {
        internal const string GmailUrl = "https://mail.google.com";
        internal const string CalendarUrl = "https://calendar.google.com";

        private readonly ListBox _appList;
        private readonly Button _mailButton;
        private readonly Button _calendarButton;
        private readonly Button _cancelButton;
        private readonly bool _dryRun;
        private readonly string _dryRunLogPath;
        private bool _launched;

        [DllImport("user32.dll")]
        private static extern bool SetForegroundWindow(IntPtr hWnd);

        public LauncherForm(bool dryRun, string dryRunLogPath)
        {
            _dryRun = dryRun;
            _dryRunLogPath = dryRunLogPath;

            Text = "Google Workspace Launcher";
            AccessibleName = "Google Workspace Launcher";
            AccessibleDescription = "Choose Gmail or Google Calendar to open in your default browser.";
            FormBorderStyle = FormBorderStyle.FixedDialog;
            StartPosition = FormStartPosition.CenterScreen;
            MaximizeBox = false;
            MinimizeBox = false;
            ShowInTaskbar = true;
            TopMost = true;
            KeyPreview = true;
            AutoScaleMode = AutoScaleMode.Font;
            Font = SystemFonts.MessageBoxFont;
            ClientSize = new Size(448, 214);

            var promptLabel = new Label
            {
                Text = "Choose a Google Workspace app to open in your default browser.\r\nPress M for Gmail, C for Google Calendar, or Escape to cancel:",
                Location = new Point(16, 14),
                Size = new Size(416, 36),
                TabIndex = 0
            };

            _appList = new ListBox
            {
                Location = new Point(16, 56),
                Size = new Size(416, 94),
                IntegralHeight = false,
                TabIndex = 1,
                AccessibleName = "Google Workspace apps",
                AccessibleDescription = "Use Up and Down Arrow then Enter, or press M for Gmail or C for Google Calendar."
            };
            _appList.Items.Add("Gmail (Mail) - M");
            _appList.Items.Add("Google Calendar - C");
            _appList.SelectedIndex = 0;
            _appList.DoubleClick += delegate { LaunchSelected(); };

            _mailButton = new Button
            {
                Text = "Open &Mail (Gmail)",
                AccessibleName = "Open Mail (Gmail)",
                Location = new Point(16, 162),
                Size = new Size(142, 34),
                TabIndex = 2
            };
            _mailButton.Click += delegate { LaunchUrl(GmailUrl); };

            _calendarButton = new Button
            {
                Text = "Open &Calendar",
                AccessibleName = "Open Calendar (Google Calendar)",
                Location = new Point(166, 162),
                Size = new Size(142, 34),
                TabIndex = 3
            };
            _calendarButton.Click += delegate { LaunchUrl(CalendarUrl); };

            _cancelButton = new Button
            {
                Text = "Cancel",
                AccessibleName = "Cancel",
                DialogResult = DialogResult.Cancel,
                Location = new Point(316, 162),
                Size = new Size(116, 34),
                TabIndex = 4
            };
            _cancelButton.Click += delegate { Close(); };

            CancelButton = _cancelButton;

            Controls.Add(promptLabel);
            Controls.Add(_appList);
            Controls.Add(_mailButton);
            Controls.Add(_calendarButton);
            Controls.Add(_cancelButton);

            ActiveControl = _appList;
            KeyDown += OnLauncherKeyDown;
            Shown += delegate
            {
                BringToFront();
                Activate();
                SetForegroundWindow(Handle);
                _appList.Focus();
            };
        }

        private void OnLauncherKeyDown(object sender, KeyEventArgs e)
        {
            if (e.KeyCode == Keys.Escape)
            {
                e.Handled = true;
                e.SuppressKeyPress = true;
                Close();
                return;
            }

            if (e.KeyCode == Keys.Return)
            {
                if (ActiveControl == _appList)
                {
                    e.Handled = true;
                    e.SuppressKeyPress = true;
                    LaunchSelected();
                }
                return;
            }

            if (e.Control || e.Alt)
            {
                return;
            }

            if (e.KeyCode == Keys.M || e.KeyCode == Keys.G || e.KeyCode == Keys.D1 || e.KeyCode == Keys.NumPad1)
            {
                e.Handled = true;
                e.SuppressKeyPress = true;
                LaunchUrl(GmailUrl);
            }
            else if (e.KeyCode == Keys.C || e.KeyCode == Keys.D2 || e.KeyCode == Keys.NumPad2)
            {
                e.Handled = true;
                e.SuppressKeyPress = true;
                LaunchUrl(CalendarUrl);
            }
        }

        private void LaunchSelected()
        {
            if (_appList.SelectedIndex == 1)
            {
                LaunchUrl(CalendarUrl);
            }
            else
            {
                LaunchUrl(GmailUrl);
            }
        }

        private void LaunchUrl(string url)
        {
            if (_launched)
            {
                return;
            }
            _launched = true;
            try
            {
                if (!string.IsNullOrEmpty(_dryRunLogPath))
                {
                    File.WriteAllText(_dryRunLogPath, url);
                }
                if (!_dryRun)
                {
                    Process.Start(new ProcessStartInfo(url)
                    {
                        UseShellExecute = true
                    });
                }
            }
            catch (Exception ex)
            {
                _launched = false;
                MessageBox.Show(
                    this,
                    "Could not open " + url + " in your default browser.\r\n\r\n" + ex.Message,
                    "Google Workspace Launcher",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
                return;
            }
            Close();
        }
    }

    internal static class Program
    {
        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

        [DllImport("user32.dll")]
        private static extern bool SetForegroundWindow(IntPtr hWnd);

        [DllImport("user32.dll")]
        private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

        [STAThread]
        private static void Main(string[] args)
        {
            bool dryRun = false;
            string dryRunLogPath = null;
            string directUrl = null;

            if (args != null)
            {
                foreach (string arg in args)
                {
                    if (string.Equals(arg, "--dry-run", StringComparison.OrdinalIgnoreCase))
                    {
                        dryRun = true;
                    }
                    else if (arg.StartsWith("--dry-run-log=", StringComparison.OrdinalIgnoreCase))
                    {
                        dryRun = true;
                        dryRunLogPath = arg.Substring("--dry-run-log=".Length).Trim('"');
                    }
                    else if (string.Equals(arg, "--mail", StringComparison.OrdinalIgnoreCase))
                    {
                        directUrl = LauncherForm.GmailUrl;
                    }
                    else if (string.Equals(arg, "--calendar", StringComparison.OrdinalIgnoreCase))
                    {
                        directUrl = LauncherForm.CalendarUrl;
                    }
                }
            }

            if (!string.IsNullOrEmpty(directUrl))
            {
                if (!string.IsNullOrEmpty(dryRunLogPath))
                {
                    File.WriteAllText(dryRunLogPath, directUrl);
                }
                if (!dryRun)
                {
                    Process.Start(new ProcessStartInfo(directUrl) { UseShellExecute = true });
                }
                return;
            }

            bool createdNew;
            using (var mutex = new Mutex(true, @"Local\GoogleWorkspaceForJAWS_Launcher_SingleInstance", out createdNew))
            {
                if (!createdNew)
                {
                    IntPtr existing = FindWindow(null, "Google Workspace Launcher");
                    if (existing != IntPtr.Zero)
                    {
                        ShowWindow(existing, 9);
                        SetForegroundWindow(existing);
                    }
                    return;
                }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new LauncherForm(dryRun, dryRunLogPath));
            }
        }
    }
}
