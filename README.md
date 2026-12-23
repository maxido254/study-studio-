<p align="center"><img src="icon-512.png" alt="Study Studio logo" width="160"></p>

# Study Studio

Learn software development by doing: audio lessons, diagrams you can save as images, and Python practicals that run right in the page. It works in a browser and as an Android app (APK). No server, no accounts, no API keys.

- **Audio:** every lesson can be read aloud. The Sound Lab turns any text into speech and plays tones with a live waveform.
- **Images:** every lesson has a diagram you can save as a PNG. The Picture Lab lets you draw and save pictures.
- **Practicals:** write real Python, run it, and get checked. Progress is saved on your device.

## The course

| Part | What you do |
|---|---|
| Unit 1: Python foundations (lessons 1-9) | variables, decisions, loops, functions, lists and dictionaries, strings, files and JSON, errors, modules and testing |
| Unit 2: How real apps work (lessons 10-18) | installable web apps, offline caching, controller deadzones, request signing, streaming packets, state machines, versions, presets, file grouping |
| Unit 3: Build real apps | step-by-step Android Studio and Visual Studio guides, with step tracking and copy buttons |
| Review | quiz questions return after 1, 3, 7, 14 and 30 days |
| Final exam | 25 random questions, pass mark 70%, saves a certificate image (a self-study record, not an accredited qualification) |

Each lesson has audio, a diagram, a Python practical with hints, a 4-question quiz and space for notes. A lesson is complete when both the practical and the quiz are passed. The Course screen shows your next lesson, progress, level and day streak, lets you search lessons, and can back up and restore your progress.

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

The APK is a debug build: fine for installing on your own phone. Each build is signed with a new temporary key, so to update, make a backup on the Course screen, uninstall the old app, then install the new one. For the Play Store you would add a signing key later.

## Use it as a website (GitHub Pages)

**Settings > Pages > Deploy from a branch > `main` > `/ (root)`**. Then open the page in Chrome and choose **Add to Home screen** or **Install app**. It also works offline after the first visit.

To run it on your own computer: `python -m http.server 8000`, then open http://localhost:8000.

## Add your own lessons

Copy one lesson object in `lessons.js` or `lessons-repos.js` and change it, then add its id to a unit in `course.js` (and optionally quiz questions and hints):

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
| `lessons.js`, `lessons-repos.js`, `course.js` | lessons, quizzes, hints |
| `features.js` | home, quizzes, review, exam, backup |
| `guides-data.js`, `mdrender.js` | the guides inside the app |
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
