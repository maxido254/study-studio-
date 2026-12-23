namespace TrayPad;

/// <summary>Runs the app with no main window, only an icon near the clock.</summary>
public class TrayContext : ApplicationContext
{
    private readonly NotifyIcon _tray;
    private readonly SettingsForm _settings;
    private readonly Config _config = Config.Load();

    public TrayContext()
    {
        _settings = new SettingsForm(_config);

        var menu = new ContextMenuStrip();
        menu.Items.Add("Settings", null, (_, _) => ShowSettings());
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Exit", null, (_, _) => ExitApp());

        _tray = new NotifyIcon
        {
            Icon = MakeIcon(),
            Text = "TrayPad",
            Visible = true,
            ContextMenuStrip = menu
        };
        _tray.DoubleClick += (_, _) => ShowSettings();
        _tray.ShowBalloonTip(2000, "TrayPad", "Running in the tray. Double-click for settings.", ToolTipIcon.Info);
    }

    private void ShowSettings()
    {
        _settings.Show();
        _settings.WindowState = FormWindowState.Normal;
        _settings.Activate();
    }

    private void ExitApp()
    {
        _tray.Visible = false;
        _tray.Dispose();
        _settings.Dispose();
        ExitThread();
    }

    // Draws a small </> icon in code, so the project needs no image files.
    private static Icon MakeIcon()
    {
        using var bmp = new Bitmap(32, 32);
        using (var g = Graphics.FromImage(bmp))
        {
            g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
            g.Clear(Color.FromArgb(27, 42, 92));
            using var cyan = new Pen(Color.FromArgb(94, 224, 255), 3);
            using var orange = new Pen(Color.FromArgb(255, 122, 89), 3);
            g.DrawLines(cyan, new[] { new Point(11, 8), new Point(4, 16), new Point(11, 24) });
            g.DrawLines(cyan, new[] { new Point(21, 8), new Point(28, 16), new Point(21, 24) });
            g.DrawLine(orange, 18, 6, 14, 26);
        }
        return Icon.FromHandle(bmp.GetHicon());
    }
}
