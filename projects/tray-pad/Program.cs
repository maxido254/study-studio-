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
