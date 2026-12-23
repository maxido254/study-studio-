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

<!--file:projects/mini-browser/settings.gradle.kts|kotlin-->

The top-level `build.gradle.kts` says which versions of the Android and Kotlin build plugins to use:

<!--file:projects/mini-browser/build.gradle.kts|kotlin-->

`gradle.properties` holds build settings:

<!--file:projects/mini-browser/gradle.properties|properties-->

The app module's build file is the important one. It sets the app's ID, Android versions and libraries:

<!--file:projects/mini-browser/app/build.gradle.kts|kotlin-->

Click **Sync Now** in the yellow bar. If Android Studio says the Gradle version is too old, click its **Upgrade** suggestion, accept, and sync again.

## Step 4: The manifest

Replace `app/src/main/AndroidManifest.xml`. Two things to notice: the `INTERNET` permission (without it a browser shows nothing), and the `intent-filter` that marks `MainActivity` as the screen that opens when you tap the app icon.

<!--file:projects/mini-browser/app/src/main/AndroidManifest.xml|xml-->

## Step 5: Text, theme and icon

`res/values/strings.xml`:

<!--file:projects/mini-browser/app/src/main/res/values/strings.xml|xml-->

`res/values/themes.xml` (the screen's colours and style):

<!--file:projects/mini-browser/app/src/main/res/values/themes.xml|xml-->

Create the file `res/drawable/ic_launcher.xml` (right-click `drawable` > New > File). It draws the app icon with vector shapes, so no image files are needed:

<!--file:projects/mini-browser/app/src/main/res/drawable/ic_launcher.xml|xml-->

## Step 6: The layout

Open `res/layout/activity_main.xml`, switch to the **Code** view, and replace everything. The structure is a vertical `LinearLayout`: a top row (back, forward, address box, reload), a thin progress bar, and the `WebView` taking all the remaining space (`layout_height="0dp"` with `layout_weight="1"`).

<!--file:projects/mini-browser/app/src/main/res/layout/activity_main.xml|xml-->

Every view that the code needs has an `android:id`. That is how Kotlin finds it.

## Step 7: The code

Replace `MainActivity.kt` (keep the `package` line matching your package name).

<!--file:projects/mini-browser/app/src/main/java/com/maxido/minibrowser/MainActivity.kt|kotlin-->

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
