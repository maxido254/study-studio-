# Build apps from scratch

Three complete apps, built step by step with the code on the page. GitHub compiles every project in `projects/` on each push, so the code in these guides is known to build.

| Guide | IDE | You build | Language |
|---|---|---|---|
| [1. Mini Browser](01-mini-browser.md) | Android Studio | A web browser with address bar, progress bar, downloads and a small ad blocker (same ideas as your Comet browser) | Kotlin |
| [2. Mini Player](02-mini-player.md) | Android Studio | An audio and video player with a file picker and speed control (same ideas as K-night Media Player) | Kotlin |
| [3. TrayPad](03-tray-pad.md) | Visual Studio | A Windows tray app that reads a controller, applies a deadzone and starts with Windows (same ideas as MaxiDodPS3) | C# |

Do them in order. Each one adds new ideas to the one before.

## What to install first

**For Android apps**

1. Install [Android Studio](https://developer.android.com/studio). It includes Java and the Android SDK, so you need nothing else.
2. Run it once and let it download the SDK components.
3. To test, use **a real phone** (Settings > About phone > tap *Build number* seven times, then Settings > Developer options > turn on *USB debugging*, and plug it in) **or an emulator** (Tools > Device Manager > Create device). A real phone is faster on most laptops.

**For the Windows app**

1. Install [Visual Studio 2022 Community](https://visualstudio.microsoft.com/vs/community/) (free).
2. In the installer, tick the workload **.NET desktop development**.
3. Optional: an Xbox-style controller (or any pad that Windows sees as an Xbox 360 controller) to test with.

**For all of them:** a free GitHub account and Git, so you can push your project and let GitHub Actions build it.

## Two ways to follow each guide

- **Build from scratch (recommended):** create a new project in the IDE, then replace or add each file shown in the guide. You will understand every line because you typed it.
- **Open the finished project:** `File > Open` the folder under `projects/` to see the complete working app, then compare it with yours.

## When something goes wrong

- Read the **first red error** in the Build window. Later errors are often just follow-ups.
- Android: `File > Sync Project with Gradle Files`, then `Build > Clean Project`.
- Compare your file with the one in this repo, character by character. Missing braces and wrong package names cause most errors.
- Paste the exact error to Claude and ask what it means.

## How the guides stay correct

The code blocks are copied by `scripts/make-guides.js` from the real files in `projects/`, which GitHub builds. To change a guide's text, edit the files in `build-from-scratch/templates/` and run `node scripts/make-guides.js`.
