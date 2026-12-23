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
