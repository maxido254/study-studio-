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
