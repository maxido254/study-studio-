# Guide 2: Build a Mini Player (Android Studio, Kotlin)

**You will build:** an app that opens any audio or video file from your phone, plays it with on-screen controls, lets you change the speed, and remembers the last file.

**You will learn:** adding a library (Media3 / ExoPlayer, Google's player engine), the system file picker, the activity life cycle (`onStart` and `onStop`), and `PlayerView`.

**Time:** about 1 hour. Do Guide 1 first, because this one repeats its setup steps with less explanation.

## Step 1: Create the project

Same as Guide 1, with these values:

- **Template:** Empty Views Activity
- **Name:** `Mini Player`
- **Package name:** `com.maxido.miniplayer`
- **Language:** Kotlin, **Minimum SDK:** API 24, **Build configuration language:** Kotlin DSL

Then clean up: delete `app/src/test`, `app/src/androidTest`, `app/src/main/res/values-night/themes.xml` and the `app/src/main/res/xml` folder.

## Step 2: Gradle files

`settings.gradle.kts`:

<!--file:projects/mini-player/settings.gradle.kts|kotlin-->

Top-level `build.gradle.kts`:

<!--file:projects/mini-player/build.gradle.kts|kotlin-->

`gradle.properties`:

<!--file:projects/mini-player/gradle.properties|properties-->

The app module's `build.gradle.kts`. The new part is the two `media3` lines: that is how you add a library in Android. Gradle downloads it for you.

<!--file:projects/mini-player/app/build.gradle.kts|kotlin-->

Press **Sync Now**.

## Step 3: Manifest, text, theme and icon

This app needs **no permissions**: the system file picker gives us temporary access to the file you choose, which is safer than asking for access to all your files.

<!--file:projects/mini-player/app/src/main/AndroidManifest.xml|xml-->

<!--file:projects/mini-player/app/src/main/res/values/strings.xml|xml-->

<!--file:projects/mini-player/app/src/main/res/values/themes.xml|xml-->

Create `res/drawable/ic_launcher.xml`:

<!--file:projects/mini-player/app/src/main/res/drawable/ic_launcher.xml|xml-->

## Step 4: The layout

A row with the **Open file** button, a **Speed** button and the current file name, then a `PlayerView` that fills the rest. `PlayerView` comes with play, pause, seek bar and timers already built in.

<!--file:projects/mini-player/app/src/main/res/layout/activity_main.xml|xml-->

## Step 5: The code

<!--file:projects/mini-player/app/src/main/java/com/maxido/miniplayer/MainActivity.kt|kotlin-->

### Walk through it

- **`registerForActivityResult(OpenDocument())`** is the modern way to ask Android for something, here "let the user pick a file". It calls our code with the chosen `Uri` (an address that can point to a file, a link or a content provider).
- **`takePersistableUriPermission`** asks Android to let us keep reading that file after the app restarts. We wrap it in `try` and `catch` because some sources refuse. This is the error handling you practised in the errors lesson.
- **The life cycle:** we create the player in `onStart` and release it in `onStop`. A player holds the phone's decoder hardware, so it must be given back whenever the screen is not visible. Forgetting `release()` is the classic bug in media apps.
- **`PlaybackParameters(speed)`** changes the speed. The speed button cycles through a list with `(speedIndex + 1) % speeds.size`, the same remainder trick you used for even numbers.
- **`MediaItem.fromUri`** wraps an address so the player can load it, and `prepare()` starts loading. Setting `playWhenReady = true` starts playback as soon as it is ready.

## Step 6: Run it

Put a song or a video on the phone (or drag one onto the emulator), press **Run**, tap **Open file**, choose it, and try the speed button.

## Challenges

1. **Loop:** add a button that toggles `exo.repeatMode = Player.REPEAT_ONE`.
2. **Playlist:** let the picker choose many files (`OpenMultipleDocuments`) and use `addMediaItems`.
3. **Play with the screen off:** move the player into a foreground `Service` with a notification and a `MediaSession`. This is how your K-night Media Player keeps audio going. Look up the Media3 `MediaSessionService`.
4. **Remember the position:** save `exo.currentPosition` in `onStop` and restore it in `onStart`.
5. **Equaliser:** explore `android.media.audiofx.Equalizer` using `exo.audioSessionId`.

Next: [Guide 3: TrayPad](03-tray-pad.md)
