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
