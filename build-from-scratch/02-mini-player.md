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

**File: `settings.gradle.kts`**

```kotlin
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "MiniPlayer"
include(":app")
```

Top-level `build.gradle.kts`:

**File: `build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
```

`gradle.properties`:

**File: `gradle.properties`**

```properties
org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
```

The app module's `build.gradle.kts`. The new part is the two `media3` lines: that is how you add a library in Android. Gradle downloads it for you.

**File: `app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.maxido.miniplayer"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.maxido.miniplayer"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.media3:media3-exoplayer:1.4.1")
    implementation("androidx.media3:media3-ui:1.4.1")
}
```

Press **Sync Now**.

## Step 3: Manifest, text, theme and icon

This app needs **no permissions**: the system file picker gives us temporary access to the file you choose, which is safer than asking for access to all your files.

**File: `app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.MiniPlayer">

        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

**File: `app/src/main/res/values/strings.xml`**

```xml
<resources>
    <string name="app_name">Mini Player</string>
</resources>
```

**File: `app/src/main/res/values/themes.xml`**

```xml
<resources>
    <style name="Theme.MiniPlayer" parent="Theme.MaterialComponents.DayNight.NoActionBar" />
</resources>
```

Create `res/drawable/ic_launcher.xml`:

**File: `app/src/main/res/drawable/ic_launcher.xml`**

```xml
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="96dp"
    android:height="96dp"
    android:viewportWidth="96"
    android:viewportHeight="96">
    <path
        android:fillColor="#2B1B5C"
        android:pathData="M20,0h56a20,20 0 0 1 20,20v56a20,20 0 0 1 -20,20h-56a20,20 0 0 1 -20,-20v-56a20,20 0 0 1 20,-20z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FFD166"
        android:strokeWidth="7"
        android:strokeLineCap="round"
        android:strokeLineJoin="round"
        android:pathData="M34,32 L18,48 L34,64 M62,32 L78,48 L62,64" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#FF7A59"
        android:strokeWidth="7"
        android:strokeLineCap="round"
        android:pathData="M54,28 L42,68" />
</vector>
```

## Step 4: The layout

A row with the **Open file** button, a **Speed** button and the current file name, then a `PlayerView` that fills the rest. `PlayerView` comes with play, pause, seek bar and timers already built in.

**File: `app/src/main/res/layout/activity_main.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:padding="8dp">

        <Button
            android:id="@+id/openButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Open file" />

        <Button
            android:id="@+id/speedButton"
            style="@style/Widget.MaterialComponents.Button.OutlinedButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="8dp"
            android:text="Speed 1.0x" />

        <TextView
            android:id="@+id/nowPlaying"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="12dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Nothing playing" />
    </LinearLayout>

    <androidx.media3.ui.PlayerView
        android:id="@+id/playerView"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        app:show_buffering="when_playing"
        app:use_controller="true" />
</LinearLayout>
```

## Step 5: The code

**File: `app/src/main/java/com/maxido/miniplayer/MainActivity.kt`**

```kotlin
package com.maxido.miniplayer

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackParameters
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView

class MainActivity : AppCompatActivity() {

    private var player: ExoPlayer? = null
    private lateinit var playerView: PlayerView
    private lateinit var nowPlaying: TextView
    private lateinit var speedButton: Button

    private val speeds = floatArrayOf(1.0f, 1.25f, 1.5f, 2.0f, 0.75f)
    private var speedIndex = 0

    // The system file picker. It returns a Uri we are allowed to read.
    private val picker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            try {
                contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
            } catch (e: SecurityException) {
                // Some providers do not allow keeping access. Playing now still works.
            }
            getSharedPreferences("player", MODE_PRIVATE).edit().putString("last_uri", uri.toString()).apply()
            play(uri)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        playerView = findViewById(R.id.playerView)
        nowPlaying = findViewById(R.id.nowPlaying)
        speedButton = findViewById(R.id.speedButton)

        findViewById<Button>(R.id.openButton).setOnClickListener {
            picker.launch(arrayOf("audio/*", "video/*"))
        }

        speedButton.setOnClickListener {
            speedIndex = (speedIndex + 1) % speeds.size
            val speed = speeds[speedIndex]
            player?.playbackParameters = PlaybackParameters(speed)
            speedButton.text = "Speed ${speed}x"
        }
    }

    override fun onStart() {
        super.onStart()
        val exo = ExoPlayer.Builder(this).build()
        player = exo
        playerView.player = exo
        exo.playbackParameters = PlaybackParameters(speeds[speedIndex])

        val last = getSharedPreferences("player", MODE_PRIVATE).getString("last_uri", null)
        if (last != null) {
            exo.setMediaItem(MediaItem.fromUri(Uri.parse(last)))
            exo.prepare()
            nowPlaying.text = Uri.parse(last).lastPathSegment ?: "Last file"
        }
    }

    override fun onStop() {
        super.onStop()
        playerView.player = null
        player?.release()
        player = null
    }

    private fun play(uri: Uri) {
        val exo = player ?: return
        exo.setMediaItem(MediaItem.fromUri(uri))
        exo.prepare()
        exo.playWhenReady = true
        nowPlaying.text = uri.lastPathSegment ?: "Playing"
    }
}
```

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
