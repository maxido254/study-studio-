# Guide 1: Build a Mini Browser (Android Studio, Kotlin)

**You will build:** a browser with an address bar, back, forward and reload buttons, a loading bar, download support through Android's download manager, a tiny ad blocker, and it remembers the last page.

**You will learn:** what an Android project is made of, activities and layouts, the `WebView`, listening to events, `SharedPreferences`, and building an APK.

**Time:** about 1 to 2 hours.

## How an Android app is organised

| Part | Job |
|---|---|
| `AndroidManifest.xml` | The app's ID card: name, icon, permissions, which screen opens first |
| `MainActivity.kt` | The code for one screen (an *Activity*) |
| `res/layout/activity_main.xml` | What that screen looks like (buttons, text boxes) |
| `res/values/` | Text and themes, kept out of the code |
| `build.gradle.kts` files | Tell the build system which libraries and Android versions to use |

## Step 1: Create the project

1. Open Android Studio and choose **New Project**.
2. Choose **Empty Views Activity** (not "Empty Activity", which is the newer Compose style) and click Next.
3. Fill in:
   - **Name:** `Mini Browser`
   - **Package name:** `com.maxido.minibrowser`
   - **Language:** Kotlin
   - **Minimum SDK:** API 24
   - **Build configuration language:** Kotlin DSL
4. Click **Finish** and wait for the first Gradle sync (a few minutes, needs internet).

The package name matters: it appears at the top of the Kotlin file and in the `namespace` line below. If you choose a different one, change it in both places.

## Step 2: Clean up the starter files

Android Studio makes sample files we are replacing. In the **Project** panel (switch the view to *Project*, not *Android*, to see real folders):

- Delete `app/src/test` and `app/src/androidTest`.
- Delete `app/src/main/res/values-night/themes.xml`.
- Delete the `app/src/main/res/xml` folder (backup rules).

## Step 3: Gradle files (the build recipe)

Replace the contents of these files with the code below.

`settings.gradle.kts` lists where libraries come from:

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
rootProject.name = "MiniBrowser"
include(":app")
```

The top-level `build.gradle.kts` says which versions of the Android and Kotlin build plugins to use:

**File: `build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
```

`gradle.properties` holds build settings:

**File: `gradle.properties`**

```properties
org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
```

The app module's build file is the important one. It sets the app's ID, Android versions and libraries:

**File: `app/build.gradle.kts`**

```kotlin
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.maxido.minibrowser"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.maxido.minibrowser"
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
}
```

Click **Sync Now** in the yellow bar. If Android Studio says the Gradle version is too old, click its **Upgrade** suggestion, accept, and sync again.

## Step 4: The manifest

Replace `app/src/main/AndroidManifest.xml`. Two things to notice: the `INTERNET` permission (without it a browser shows nothing), and the `intent-filter` that marks `MainActivity` as the screen that opens when you tap the app icon.

**File: `app/src/main/AndroidManifest.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.MiniBrowser">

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

## Step 5: Text, theme and icon

`res/values/strings.xml`:

**File: `app/src/main/res/values/strings.xml`**

```xml
<resources>
    <string name="app_name">Mini Browser</string>
</resources>
```

`res/values/themes.xml` (the screen's colours and style):

**File: `app/src/main/res/values/themes.xml`**

```xml
<resources>
    <style name="Theme.MiniBrowser" parent="Theme.MaterialComponents.DayNight.NoActionBar" />
</resources>
```

Create the file `res/drawable/ic_launcher.xml` (right-click `drawable` > New > File). It draws the app icon with vector shapes, so no image files are needed:

**File: `app/src/main/res/drawable/ic_launcher.xml`**

```xml
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="96dp"
    android:height="96dp"
    android:viewportWidth="96"
    android:viewportHeight="96">
    <path
        android:fillColor="#1B2A5C"
        android:pathData="M20,0h56a20,20 0 0 1 20,20v56a20,20 0 0 1 -20,20h-56a20,20 0 0 1 -20,-20v-56a20,20 0 0 1 20,-20z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#5EE0FF"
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

## Step 6: The layout

Open `res/layout/activity_main.xml`, switch to the **Code** view, and replace everything. The structure is a vertical `LinearLayout`: a top row (back, forward, address box, reload), a thin progress bar, and the `WebView` taking all the remaining space (`layout_height="0dp"` with `layout_weight="1"`).

**File: `app/src/main/res/layout/activity_main.xml`**

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:padding="4dp">

        <Button
            android:id="@+id/backButton"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:minWidth="0dp"
            android:text="◀" />

        <Button
            android:id="@+id/forwardButton"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:minWidth="0dp"
            android:text="▶" />

        <EditText
            android:id="@+id/urlBox"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:hint="Search or type a web address"
            android:imeOptions="actionGo"
            android:importantForAutofill="no"
            android:inputType="textUri"
            android:maxLines="1" />

        <Button
            android:id="@+id/reloadButton"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:minWidth="0dp"
            android:text="⟳" />
    </LinearLayout>

    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="3dp"
        android:visibility="gone" />

    <WebView
        android:id="@+id/webView"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1" />
</LinearLayout>
```

Every view that the code needs has an `android:id`. That is how Kotlin finds it.

## Step 7: The code

Replace `MainActivity.kt` (keep the `package` line matching your package name).

**File: `app/src/main/java/com/maxido/minibrowser/MainActivity.kt`**

```kotlin
package com.maxido.minibrowser

import android.annotation.SuppressLint
import android.app.DownloadManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.ProgressBar
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayInputStream

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var urlBox: EditText
    private lateinit var progressBar: ProgressBar

    // Hosts we refuse to load: a tiny ad blocker.
    private val blockedHosts = setOf(
        "doubleclick.net",
        "googlesyndication.com",
        "adservice.google.com",
        "taboola.com",
        "outbrain.com"
    )

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        urlBox = findViewById(R.id.urlBox)
        progressBar = findViewById(R.id.progressBar)

        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                val host = request.url.host ?: return null
                val blocked = blockedHosts.any { host == it || host.endsWith(".$it") }
                return if (blocked) {
                    WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                } else {
                    null
                }
            }

            override fun onPageStarted(view: WebView, url: String, favicon: Bitmap?) {
                urlBox.setText(url)
            }

            override fun onPageFinished(view: WebView, url: String) {
                getSharedPreferences("browser", MODE_PRIVATE).edit().putString("last_url", url).apply()
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView, newProgress: Int) {
                progressBar.progress = newProgress
                progressBar.visibility = if (newProgress < 100) View.VISIBLE else View.GONE
            }
        }

        webView.setDownloadListener { link, userAgent, contentDisposition, mimeType, _ ->
            startDownload(link, userAgent, contentDisposition, mimeType)
        }

        findViewById<Button>(R.id.backButton).setOnClickListener { if (webView.canGoBack()) webView.goBack() }
        findViewById<Button>(R.id.forwardButton).setOnClickListener { if (webView.canGoForward()) webView.goForward() }
        findViewById<Button>(R.id.reloadButton).setOnClickListener { webView.reload() }

        urlBox.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_GO) {
                webView.loadUrl(toUrl(urlBox.text.toString()))
                true
            } else {
                false
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        val last = getSharedPreferences("browser", MODE_PRIVATE).getString("last_url", null)
        webView.loadUrl(last ?: "https://duckduckgo.com")
    }

    // Turns what the user typed into a real address or a search.
    private fun toUrl(input: String): String {
        val text = input.trim()
        return when {
            text.startsWith("http://") || text.startsWith("https://") -> text
            text.contains(" ") || !text.contains(".") ->
                "https://duckduckgo.com/?q=" + Uri.encode(text)
            else -> "https://$text"
        }
    }

    private fun startDownload(link: String, userAgent: String, disposition: String, mimeType: String) {
        val fileName = URLUtil.guessFileName(link, disposition, mimeType)
        val request = DownloadManager.Request(Uri.parse(link))
            .setMimeType(mimeType)
            .addRequestHeader("User-Agent", userAgent)
            .addRequestHeader("Cookie", CookieManager.getInstance().getCookie(link) ?: "")
            .setTitle(fileName)
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
        val manager = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
        manager.enqueue(request)
        Toast.makeText(this, "Downloading $fileName", Toast.LENGTH_SHORT).show()
    }
}
```

### Walk through it

- **`onCreate`** runs when the screen is created. We load the layout, then find each view with `findViewById`.
- **`WebViewClient`** lets us react to browser events. `shouldInterceptRequest` runs for every file the page wants to load; if the host is on our blocked list we return an empty response, which is the whole ad blocker. `onPageStarted` updates the address box, and `onPageFinished` saves the address.
- **`WebChromeClient`** reports loading progress, which drives the progress bar.
- **`setDownloadListener`** is called when a page serves a file instead of a web page. We hand the link to Android's `DownloadManager`, which downloads in the background and shows a notification.
- **`toUrl`** decides whether what you typed is a web address or a search. This is the same decision-making you practised in the app's lessons.
- **`SharedPreferences`** is a small key-value store on the phone. We save `last_url` and read it back on the next start.
- **`OnBackPressedCallback`** makes the phone's back button go to the previous web page, and only leaves the app when there is no history.

## Step 8: Run it

1. Plug in your phone with USB debugging on, or start an emulator.
2. Pick it in the device list at the top and press the green **Run** button.
3. Try: type `kenya history` (search), type `wikipedia.org` (address), and open a page with a downloadable PDF to see the download notification.

## Step 9: Build an APK to share

**Build > Build Bundle(s) / APK(s) > Build APK(s)**. When it finishes, click **locate**. The file is `app/build/outputs/apk/debug/app-debug.apk`. Send it to a phone and install it.

Or let GitHub build it: push the project to a repo and the workflow in `.github/workflows/build-projects.yml` produces the APK under **Actions > the run > Artifacts**.

## Challenges

1. Add a **Home** button that loads your favourite page.
2. Show the page title instead of the address when the box is not being edited.
3. Add a list of blocked hosts that you can edit and save in `SharedPreferences`.
4. Add tabs: keep a list of `WebView`s and switch between them.
5. Add a **Share** button using `Intent.ACTION_SEND`.

Next: [Guide 2: Mini Player](02-mini-player.md)
