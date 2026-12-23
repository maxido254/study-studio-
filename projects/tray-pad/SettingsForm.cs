namespace TrayPad;

public class SettingsForm : Form
{
    private readonly Config _config;
    private readonly StickView _left = new();
    private readonly StickView _right = new();
    private readonly Label _status = new();
    private readonly TrackBar _deadzone = new();
    private readonly Label _deadzoneLabel = new();
    private readonly CheckBox _startup = new();
    private readonly System.Windows.Forms.Timer _timer = new();

    public SettingsForm(Config config)
    {
        _config = config;

        Text = "TrayPad settings";
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(460, 380);

        _status.SetBounds(16, 12, 428, 24);

        _left.Location = new Point(16, 44);
        _right.Location = new Point(244, 44);

        _deadzoneLabel.SetBounds(16, 256, 428, 22);

        _deadzone.SetBounds(16, 280, 428, 40);
        _deadzone.Minimum = 0;
        _deadzone.Maximum = 45;
        _deadzone.TickFrequency = 5;
        _deadzone.Value = (int)Math.Round(_config.StickDeadzone * 100);
        _deadzone.ValueChanged += (_, _) => UpdateDeadzoneLabel();

        _startup.Text = "Start with Windows";
        _startup.Checked = _config.StartWithWindows;
        _startup.SetBounds(16, 326, 200, 24);

        var save = new Button { Text = "Save", Location = new Point(344, 330), Size = new Size(100, 32) };
        save.Click += (_, _) => SaveSettings();

        Controls.AddRange(new Control[] { _status, _left, _right, _deadzoneLabel, _deadzone, _startup, save });

        UpdateDeadzoneLabel();

        _timer.Interval = 16; // about 60 times per second
        _timer.Tick += (_, _) => Poll();
        _timer.Start();
    }

    private void UpdateDeadzoneLabel()
    {
        _deadzoneLabel.Text = $"Stick deadzone: {_deadzone.Value}%   (white = raw, blue = after deadzone)";
        _left.DeadzoneFraction = _deadzone.Value / 100.0;
        _right.DeadzoneFraction = _deadzone.Value / 100.0;
    }

    private void Poll()
    {
        if (!XInput.TryReadFirst(out var pad))
        {
            _status.Text = "No controller found. Connect an Xbox-style controller.";
            return;
        }

        _status.Text = "Controller connected.";
        double dz = _deadzone.Value / 100.0;

        _left.RawX = pad.ThumbLX / 32768.0;
        _left.RawY = pad.ThumbLY / 32768.0;
        _left.OutX = Deadzone.Norm(pad.ThumbLX, dz);
        _left.OutY = Deadzone.Norm(pad.ThumbLY, dz);

        _right.RawX = pad.ThumbRX / 32768.0;
        _right.RawY = pad.ThumbRY / 32768.0;
        _right.OutX = Deadzone.Norm(pad.ThumbRX, dz);
        _right.OutY = Deadzone.Norm(pad.ThumbRY, dz);

        _left.Invalidate();
        _right.Invalidate();
    }

    private void SaveSettings()
    {
        _config.StickDeadzone = _deadzone.Value / 100.0;
        _config.StartWithWindows = _startup.Checked;
        _config.Save();
        Startup.Set(_config.StartWithWindows);
        MessageBox.Show(this, "Saved.", "TrayPad", MessageBoxButtons.OK, MessageBoxIcon.Information);
    }

    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        // Closing the window only hides it. Use the tray menu > Exit to quit.
        if (e.CloseReason == CloseReason.UserClosing)
        {
            e.Cancel = true;
            Hide();
        }
        base.OnFormClosing(e);
    }
}
