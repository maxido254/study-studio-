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
