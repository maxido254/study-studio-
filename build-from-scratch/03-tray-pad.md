# Guide 3: Build TrayPad (Visual Studio, C#)

**You will build:** a Windows app that lives in the system tray, reads an Xbox-style controller, applies a stick deadzone you can adjust with a slider, shows the result live, saves settings, and can start with Windows.

**You will learn:** a Windows Forms project, an app with no main window (`ApplicationContext` and `NotifyIcon`), calling Windows functions from C# (P/Invoke), timers, custom drawing, JSON settings and the Windows registry. These are the same building blocks as your MaxiDodPS3 controller app.

**Time:** about 2 hours.

## Step 1: Create the project

1. Open **Visual Studio 2022** and choose **Create a new project**.
2. Pick **Windows Forms App** (C#, the one that says .NET, **not** ".NET Framework") and click Next.
3. **Project name:** `TrayPad`. Choose a folder. Click Next.
4. **Framework:** `.NET 8.0`. Click **Create**.

Visual Studio makes `Program.cs`, `Form1.cs`, `Form1.Designer.cs` and `TrayPad.csproj`.

## Step 2: Remove the sample form

TrayPad has no main window, so in **Solution Explorer** right-click `Form1.cs` and choose **Delete**. That removes `Form1.Designer.cs` too.

## Step 3: The project file

Double-click the project name (or right-click > **Edit Project File**) and replace everything with this. `OutputType` `WinExe` means "a window app with no black console box". `UseWindowsForms` turns on the Windows Forms library.

**File: `TrayPad.csproj`**

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <UseWindowsForms>true</UseWindowsForms>
    <AssemblyName>TrayPad</AssemblyName>
    <RootNamespace>TrayPad</RootNamespace>
  </PropertyGroup>

</Project>
```

## Step 4: Program.cs, the entry point

Replace the contents. The `Mutex` is a name that only one copy of the program can own, which is how we stop two copies running. `Application.Run(new TrayContext())` starts the app with no window, only our tray logic.

**File: `Program.cs`**

```csharp
namespace TrayPad;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        // Only one copy may run. A second start just exits.
        using var mutex = new Mutex(true, "TrayPad-single-instance", out bool isFirst);
        if (!isFirst) return;

        ApplicationConfiguration.Initialize();
        Application.Run(new TrayContext());
    }
}
```

## Step 5: Add each class

For every file below: right-click the project > **Add** > **Class**, give it the exact file name, and replace its contents.

### Config.cs: saving settings as JSON

`System.Text.Json` turns an object into text and back. The file lives in `%LOCALAPPDATA%\TrayPad`, which is the right place for per-user app data. `Clamp` stops a hand-edited file from holding silly values.

**File: `Config.cs`**

```csharp
using System.Text.Json;

namespace TrayPad;

/// <summary>Settings saved as JSON in %LOCALAPPDATA%\TrayPad\config.json.</summary>
public class Config
{
    /// <summary>Stick deadzone as a fraction of full travel (0.0 to 0.45).</summary>
    public double StickDeadzone { get; set; } = 0.10;

    public bool StartWithWindows { get; set; }

    private static string FilePath => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "TrayPad", "config.json");

    public static Config Load()
    {
        try
        {
            if (File.Exists(FilePath))
            {
                var loaded = JsonSerializer.Deserialize<Config>(File.ReadAllText(FilePath));
                if (loaded != null)
                {
                    loaded.Clamp();
                    return loaded;
                }
            }
        }
        catch (Exception)
        {
            // A broken file should never stop the app. Use defaults.
        }
        return new Config();
    }

    public void Save()
    {
        Clamp();
        Directory.CreateDirectory(Path.GetDirectoryName(FilePath)!);
        var json = JsonSerializer.Serialize(this, new JsonSerializerOptions { WriteIndented = true });
        File.WriteAllText(FilePath, json);
    }

    private void Clamp() => StickDeadzone = Math.Clamp(StickDeadzone, 0.0, 0.45);
}
```

### Deadzone.cs: the maths

This is the Python function from the deadzone lesson, now in C#. A raw stick value runs from -32768 to 32767. We divide by 32768 to get -1 to 1, ignore small movements, and rescale the rest so a full push still reaches 1.

**File: `Deadzone.cs`**

```csharp
namespace TrayPad;

public static class Deadzone
{
    /// <summary>
    /// Converts a raw XInput stick value (-32768 to 32767) to -1..1.
    /// Movement inside the deadzone becomes 0, and the rest is rescaled
    /// so a full push still reaches 1.
    /// </summary>
    public static double Norm(short raw, double deadzone)
    {
        double v = raw / 32768.0;
        double a = Math.Abs(v);
        if (a <= deadzone) return 0.0;
        return Math.Sign(v) * (a - deadzone) / (1.0 - deadzone);
    }
}
```

### XInput.cs: talking to Windows

Windows ships a library called `xinput1_4.dll` that reads Xbox controllers. `[DllImport]` lets C# call a function inside it (this is called **P/Invoke**). The `struct`s must match the layout Windows expects, byte for byte, which is what `[StructLayout]` guarantees. `XInputGetState` returns `0` when a controller is present in that slot.

**File: `XInput.cs`**

```csharp
using System.Runtime.InteropServices;

namespace TrayPad;

[StructLayout(LayoutKind.Sequential)]
public struct XInputGamepad
{
    public ushort Buttons;
    public byte LeftTrigger;
    public byte RightTrigger;
    public short ThumbLX;
    public short ThumbLY;
    public short ThumbRX;
    public short ThumbRY;
}

[StructLayout(LayoutKind.Sequential)]
public struct XInputState
{
    public uint PacketNumber;
    public XInputGamepad Gamepad;
}

/// <summary>Reads Xbox-style controllers through Windows' XInput.</summary>
public static class XInput
{
    [DllImport("xinput1_4.dll")]
    private static extern int XInputGetState(int userIndex, out XInputState state);

    /// <summary>Finds the first connected pad (slots 0 to 3). Returns false if none.</summary>
    public static bool TryReadFirst(out XInputGamepad pad)
    {
        for (int i = 0; i < 4; i++)
        {
            try
            {
                if (XInputGetState(i, out var state) == 0) // 0 means success
                {
                    pad = state.Gamepad;
                    return true;
                }
            }
            catch (DllNotFoundException)
            {
                break;
            }
        }
        pad = default;
        return false;
    }
}
```

> PlayStation controllers are not XInput devices, which is exactly why your MaxiDodPS3 app exists: it reads the PlayStation pad and presents it to Windows as a virtual Xbox pad.

### StickView.cs: drawing your own control

A custom control draws itself in `OnPaint`. We draw the outer ring, the deadzone circle in orange, the raw stick position as a white dot and the processed position as a blue dot. `DoubleBuffered = true` stops flicker.

**File: `StickView.cs`**

```csharp
namespace TrayPad;

/// <summary>Draws a stick: the deadzone ring, the raw position and the processed position.</summary>
public class StickView : Control
{
    public double RawX { get; set; }
    public double RawY { get; set; }
    public double OutX { get; set; }
    public double OutY { get; set; }
    public double DeadzoneFraction { get; set; }

    public StickView()
    {
        DoubleBuffered = true;
        Size = new Size(200, 200);
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        var g = e.Graphics;
        g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
        g.Clear(Color.FromArgb(20, 24, 40));

        float cx = Width / 2f, cy = Height / 2f, r = Math.Min(Width, Height) / 2f - 8;

        using var ring = new Pen(Color.FromArgb(90, 110, 170), 2);
        g.DrawEllipse(ring, cx - r, cy - r, r * 2, r * 2);

        float dz = (float)(r * DeadzoneFraction);
        using var dzBrush = new SolidBrush(Color.FromArgb(70, 255, 122, 89));
        g.FillEllipse(dzBrush, cx - dz, cy - dz, dz * 2, dz * 2);

        using var rawBrush = new SolidBrush(Color.FromArgb(140, 255, 255, 255));
        g.FillEllipse(rawBrush, cx + (float)(RawX * r) - 5, cy - (float)(RawY * r) - 5, 10, 10);

        using var outBrush = new SolidBrush(Color.FromArgb(94, 224, 255));
        g.FillEllipse(outBrush, cx + (float)(OutX * r) - 7, cy - (float)(OutY * r) - 7, 14, 14);
    }
}
```

### Startup.cs: start with Windows

Windows starts every program listed under a registry key named `Run`. Adding or removing our value there turns "start with Windows" on or off. It is the current user's key, so no administrator rights are needed.

**File: `Startup.cs`**

```csharp
using Microsoft.Win32;

namespace TrayPad;

/// <summary>Adds or removes TrayPad from the Windows "Run at sign in" list.</summary>
public static class Startup
{
    private const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
    private const string AppName = "TrayPad";

    public static void Set(bool enabled)
    {
        using var key = Registry.CurrentUser.OpenSubKey(RunKey, writable: true);
        if (key == null) return;

        if (enabled)
        {
            string exe = Environment.ProcessPath ?? "";
            if (exe.Length > 0) key.SetValue(AppName, $"\"{exe}\"");
        }
        else
        {
            key.DeleteValue(AppName, throwOnMissingValue: false);
        }
    }
}
```

### SettingsForm.cs: the settings window

The window is built entirely in code, so there is no designer file to maintain. A `Timer` fires about 60 times per second, reads the controller, and updates both sticks. Closing the window only **hides** it (`OnFormClosing` cancels the close); the tray menu's Exit is the real way out.

**File: `SettingsForm.cs`**

```csharp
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
```

### TrayContext.cs: the tray icon

An `ApplicationContext` runs an app that has no main form. The `NotifyIcon` is the icon near the clock; the `ContextMenuStrip` is its right-click menu. The icon is drawn in code with `Graphics`, so the project needs no image files.

**File: `TrayContext.cs`**

```csharp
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
```

## Step 6: Build and run

1. Press **Ctrl+Shift+B** to build. Fix the first error in the **Error List**, if any.
2. Press **F5** to run. A balloon appears and an icon shows near the clock (click the **^** arrow if it is hidden).
3. Double-click the icon. Plug in a controller and move the sticks: the white dot is the raw value, the blue dot is after the deadzone. Drag the slider and watch the orange circle grow.
4. Press **Save**, close the window (it hides), then use the tray icon's right-click > **Exit**.

## Step 7: Make a shareable .exe

Right-click the project > **Publish** > **Folder**, or in a terminal:

```
dotnet publish -c Release -r win-x64 --self-contained false -p:PublishSingleFile=true -o out
```

You get `out/TrayPad.exe`. The PC needs the free .NET 8 Desktop Runtime. GitHub builds the same file for you: **Actions > Build example projects > Artifacts > tray-pad-exe**.

## Challenges

1. **Per-stick deadzone:** one slider for the left stick and one for the right.
2. **Triggers:** show `LeftTrigger` and `RightTrigger` as progress bars.
3. **Button display:** show which buttons are pressed using the `Buttons` bit flags (for example `(pad.Buttons & 0x1000) != 0` is the A button).
4. **Vibration:** call `XInputSetState` with a `XINPUT_VIBRATION` struct to rumble the pad.
5. **Virtual controller:** the real step towards MaxiDodPS3 is to send the processed values into a virtual Xbox 360 pad using the ViGEm library (`Nefarius.ViGEm.Client` from NuGet) and ViGEmBus driver.
6. **Installer:** package it as an MSI with WiX, the way your other projects do.
