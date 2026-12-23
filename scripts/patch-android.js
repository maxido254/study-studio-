// Runs automatically after `npx cap sync` (npm script hook "capacitor:sync:after").
// 1) lets the app find the phone's speech engine (needed on Android 11+)
// 2) builds the launcher icons from assets/icon-*.png
// It never fails the build: any problem is just printed.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = process.cwd();
const sh = c => cp.execSync(c, { stdio: "inherit", cwd: root });

try {
  const man = path.join(root, "android/app/src/main/AndroidManifest.xml");
  let x = fs.readFileSync(man, "utf8");
  if (!x.includes("android.intent.action.TTS_SERVICE")) {
    x = x.replace(/<\/manifest>/, `    <queries><intent><action android:name="android.intent.action.TTS_SERVICE" /></intent></queries>\n</manifest>`);
    fs.writeFileSync(man, x);
    console.log("patch-android: added speech engine visibility");
  }
} catch (e) { console.log("patch-android: manifest step skipped:", e.message); }

try {
  if (!fs.existsSync(path.join(root, "android/app/src/main/res"))) throw new Error("no android project yet");
  sh("npx capacitor-assets generate --android --iconBackgroundColor '#0b1020' --iconBackgroundColorDark '#0b1020'");
  console.log("patch-android: Study Studio icon created");
} catch (e) { console.log("patch-android: icon step skipped:", e.message); }
