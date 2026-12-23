<p align="center"><img src="icon-512.png" alt="Study Studio logo" width="160"></p>

# Study Studio

Learn software development by doing: audio lessons, diagrams you can save as images, and Python practicals that run right in the page. It works in a browser and as an Android app (APK). No server, no accounts, no API keys.

- **Audio:** every lesson can be read aloud. The Sound Lab turns any text into speech and plays tones with a live waveform.
- **Images:** every lesson has a diagram you can save as a PNG. The Picture Lab lets you draw and save pictures.
- **Practicals:** write real Python, run it, and get checked. Progress is saved on your device.

## Lessons

| # | Lesson | Idea |
|---|---|---|
| 1-6 | Variables, decisions, loops, functions, lists and dictionaries, errors | Python foundations |
| 7 | Installable web apps | manifest + service worker (`holy-bible`, `kenya-history`) |
| 8 | Working offline | cache-first pattern |
| 9 | Controllers and deadzones | input scaling (`maxidods4`) |
| 10 | Signing requests with HMAC | security and secrets (`knight-music`) |
| 11 | Streaming in packets | UDP and chunking (`phone-cast`) |
| 12 | State machines | download manager (`comet-browser`) |
| 13 | Releases and version numbers | GitHub Actions builds |
| 14 | Fitting settings to the machine | decisions in a real product (`lean-droid`) |
| 15 | Finding games and apps | grouping files (`PC-STATION-`, `phonepad`) |

## Build real apps from scratch

The `build-from-scratch/` folder has full step-by-step guides with complete code. GitHub compiles every project on each push, so the code is known to build.

| Guide | Tool | You build |
|---|---|---|
| [1. Mini Browser](build-from-scratch/01-mini-browser.md) | Android Studio, Kotlin | A browser with downloads and a small ad blocker |
| [2. Mini Player](build-from-scratch/02-mini-player.md) | Android Studio, Kotlin | An audio and video player |
| [3. TrayPad](build-from-scratch/03-tray-pad.md) | Visual Studio, C# | A Windows tray app that reads a controller |

Start with [the setup page](build-from-scratch/README.md). The finished projects are in `projects/`.

## Get the Android app (APK)

1. Push to `main` (this repo already does that). The **Build Android APK** workflow runs by itself. You can also start it from the **Actions** tab with **Run workflow**.
2. When it is green, open **Releases** and download `StudyStudio.apk` on your phone, then install it (allow installs from this source if asked). The same file is also under the run's **Artifacts**.

The APK is a debug build: fine for installing on your own phone. For the Play Store you would add a signing key later.

## Use it as a website (GitHub Pages)

**Settings > Pages > Deploy from a branch > `main` > `/ (root)`**. Then open the page in Chrome and choose **Add to Home screen** or **Install app**. It also works offline after the first visit.

To run it on your own computer: `python -m http.server 8000`, then open http://localhost:8000.

## Add your own lessons

Copy one lesson object in `lessons.js` or `lessons-repos.js` and change it:

```js
{
  id: 'my-lesson',
  title: '16. My topic',
  text: ['First paragraph (also read aloud).', 'Second paragraph.'],
  diagram: () => defs + box(30, 30, 120, 40, 'Hello'),
  practical: { task: 'What to do.', starter: 'print("edit me")\n', solution: 'print("done")\n', expected: 'done' }
}
```

A practical passes when the printed output equals `expected` (spaces at the start or end are ignored).

## Files

| File | Purpose |
|---|---|
| `index.html`, `style.css`, `app.js` | the app |
| `lessons.js`, `lessons-repos.js` | lesson content |
| `manifest.webmanifest`, `sw.js` | installable and offline |
| `icon.svg`, `icon-192.png`, `icon-512.png`, `assets/` | logo and Android icon layers |
| `package.json`, `capacitor.config.json`, `scripts/` | Android wrapper (Capacitor) |
| `.github/workflows/build-apk.yml` | builds the Study Studio APK |
| `projects/`, `build-from-scratch/` | the three example apps and their guides |
| `.github/workflows/build-projects.yml` | builds the example apps |

## Notes

- Speech uses your device's voices. In the Android app it uses the phone's own speech engine; Pause there stops the reading.
- Python runs with [Pyodide](https://pyodide.org), downloaded from a CDN the first time (needs internet once).
- Add a licence file (for example MIT) when you publish.
