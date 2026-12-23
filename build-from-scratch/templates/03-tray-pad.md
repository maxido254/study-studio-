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

<!--file:projects/tray-pad/TrayPad.csproj|xml-->

## Step 4: Program.cs, the entry point

Replace the contents. The `Mutex` is a name that only one copy of the program can own, which is how we stop two copies running. `Application.Run(new TrayContext())` starts the app with no window, only our tray logic.

<!--file:projects/tray-pad/Program.cs|csharp-->

## Step 5: Add each class

For every file below: right-click the project > **Add** > **Class**, give it the exact file name, and replace its contents.

### Config.cs: saving settings as JSON

`System.Text.Json` turns an object into text and back. The file lives in `%LOCALAPPDATA%\TrayPad`, which is the right place for per-user app data. `Clamp` stops a hand-edited file from holding silly values.

<!--file:projects/tray-pad/Config.cs|csharp-->

### Deadzone.cs: the maths

This is the Python function from the deadzone lesson, now in C#. A raw stick value runs from -32768 to 32767. We divide by 32768 to get -1 to 1, ignore small movements, and rescale the rest so a full push still reaches 1.

<!--file:projects/tray-pad/Deadzone.cs|csharp-->

### XInput.cs: talking to Windows

Windows ships a library called `xinput1_4.dll` that reads Xbox controllers. `[DllImport]` lets C# call a function inside it (this is called **P/Invoke**). The `struct`s must match the layout Windows expects, byte for byte, which is what `[StructLayout]` guarantees. `XInputGetState` returns `0` when a controller is present in that slot.

<!--file:projects/tray-pad/XInput.cs|csharp-->

> PlayStation controllers are not XInput devices, which is exactly why your MaxiDodPS3 app exists: it reads the PlayStation pad and presents it to Windows as a virtual Xbox pad.

### StickView.cs: drawing your own control

A custom control draws itself in `OnPaint`. We draw the outer ring, the deadzone circle in orange, the raw stick position as a white dot and the processed position as a blue dot. `DoubleBuffered = true` stops flicker.

<!--file:projects/tray-pad/StickView.cs|csharp-->

### Startup.cs: start with Windows

Windows starts every program listed under a registry key named `Run`. Adding or removing our value there turns "start with Windows" on or off. It is the current user's key, so no administrator rights are needed.

<!--file:projects/tray-pad/Startup.cs|csharp-->

### SettingsForm.cs: the settings window

The window is built entirely in code, so there is no designer file to maintain. A `Timer` fires about 60 times per second, reads the controller, and updates both sticks. Closing the window only **hides** it (`OnFormClosing` cancels the close); the tray menu's Exit is the real way out.

<!--file:projects/tray-pad/SettingsForm.cs|csharp-->

### TrayContext.cs: the tray icon

An `ApplicationContext` runs an app that has no main form. The `NotifyIcon` is the icon near the clock; the `ContextMenuStrip` is its right-click menu. The icon is drawn in code with `Graphics`, so the project needs no image files.

<!--file:projects/tray-pad/TrayContext.cs|csharp-->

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
