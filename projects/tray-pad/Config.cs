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
