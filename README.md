# Study Studio

A free study app that runs entirely in the browser. No server, no accounts, no API keys.

- **Audio:** every lesson can be read aloud, and the Sound Lab turns any text you type into speech and lets you generate tones, scales and sirens with a live waveform.
- **Images:** every lesson has a diagram you can save as a PNG, and the Picture Lab lets you draw, make random art and save your picture.
- **Practicals:** write real Python in the page, run it, and get checked against the expected output. Progress is saved in your browser.

## Put it on GitHub (free hosting with GitHub Pages)

1. Create a new repository on github.com, for example `study-studio`, set to **Public**.
2. Upload all the files in this folder (`index.html`, `style.css`, `app.js`, `lessons.js`, `README.md`). Use **Add file > Upload files**, then commit.
3. Open **Settings > Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick the `main` branch and the `/ (root)` folder, then save.
4. After a minute your app is live at `https://YOUR-USERNAME.github.io/study-studio/`.

To try it on your own computer first, open `index.html` in Chrome or Edge. Python needs an internet connection the first time it loads (about 10 MB, then your browser keeps it).

## Add your own lessons

Open `lessons.js`, copy one lesson object inside `LESSONS`, and change it:

```js
{
  id: 'my-lesson',
  title: '7. My topic',
  text: ['First paragraph (also read aloud).', 'Second paragraph.'],
  diagram: () => defs + box(30, 30, 120, 40, 'Hello'),
  practical: {
    task: 'What the student must do.',
    starter: 'print("edit me")\n',
    solution: 'print("done")\n',
    expected: 'done'
  }
}
```

A practical passes when the program's printed output matches `expected` exactly (extra spaces at the start or end are ignored).

## Ideas for your next commits

- Add the rest of the CS101 notes as lessons (strings, files, modules).
- Add a quiz section with multiple-choice questions.
- Add a JavaScript practical type that runs code with `new Function`.
- Record your own voice lessons as `.mp3` files and play them with an `<audio>` tag.

## Notes

- Voices come from your device, so they sound different on Windows, Android, iPhone and Mac. Chrome, Edge and Safari support speech; Firefox has limited voices.
- Python runs with [Pyodide](https://pyodide.org), loaded from a CDN.
- You may use and change this project freely. Add a licence file (for example MIT) when you publish.
