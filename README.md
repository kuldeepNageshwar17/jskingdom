# JS Kingdom

A fantasy coding game built with React, Vite, Phaser, and Capacitor for Android packaging. The app is branded as `jskingdom` and uses the package ID `com.kuldeepnageshwar.jskingdom`.

## Local web development

Install dependencies:

```bash
npm install
```

Run the app locally in dev mode:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Android / Capacitor workflow

The Android native project is in `android/`. Capacitor copies the web build into Android, so whenever web UI or app logic changes, sync the project again.

### Prerequisites

- Android Studio installed
- Android SDK + emulator/device available
- Java 21 from Android Studio JDK

Set the Android Studio JDK for the shell:

```bash
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
```

Open the Android project in Android Studio:

```bash
npm run android:open
```

Sync the web app into the native Android project:

```bash
npm run android:sync
```

Or run the command directly:

```bash
npx cap sync android
```

Build a debug APK:

```bash
npm run android:debug
```

Or direct Gradle build:

```bash
cd android
./gradlew assembleDebug
```

Install/run on an emulator or connected Android device:

```bash
npm run android:run
```

Or run the emulator directly with Gradle:

```bash
cd android
./gradlew installDebug
```

The debug APK is generated here:

```bash
android/app/build/outputs/apk/debug/app-debug.apk
```

### Check/install app on emulator

List attached devices:

```bash
adb devices -l
```

List installed packages or confirm the app ID:

```bash
adb shell pm list packages | grep -i jskingdom
```

Uninstall an older build before reinstalling with a new package name:

```bash
adb uninstall com.kuldeepnageshwar.jskingdom
```

## Release build for Play Store

Build a release AAB bundle:

```bash
npm run android:sync
cd android
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew bundleRelease
```

The release bundle is created here:

```bash
android/app/build/outputs/bundle/release/app-release.aab
```

## Signing and keystore setup

To sign the release APK/AAB for upload to Google Play, create a keystore:

```bash
keytool -genkeypair -v \
  -keystore my-release-key.jks \
  -alias my-release-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Then configure the signing values in `android/app/build.gradle`:

```gradle
signingConfigs {
    release {
        storeFile file('/absolute/path/to/my-release-key.jks')
        storePassword 'your-store-password'
        keyAlias 'my-release-key'
        keyPassword 'your-key-password'
    }
}
```

Important notes:

- `storePassword` is the keystore password.
- `keyPassword` is the alias password for the key inside the keystore.
- They can be the same or different, but they must match what was used when creating the key.
- The `storeFile` path must be an absolute path.

## App identity and package name

Current app name:

```text
jskingdom
```

Current Android package ID:

```text
com.kuldeepnageshwar.jskingdom
```

If you rename the package later, sync the project again:

```bash
npx cap sync android
```

## Assets and branding

The launcher name and display title are defined in the Android resources. The app branding is also reflected in the Capacitor config:

```json
{
  "appId": "com.kuldeepnageshwar.jskingdom",
  "appName": "jskingdom"
}
```

The app includes local fonts and game assets, so it works without requiring a remote server at runtime.

## Run both versions from the same codebase

The web and Android versions use the same shared source in `src/`. Do not keep separate gameplay copies.

### Development branch

Before starting work, use the consolidated `main` branch:

```bash
cd "/Users/nageshwar/Github repos/jskingdom"
git switch main
git pull origin main
npm install
```

For a feature or bug fix:

```bash
git switch -c feature/your-change
```

### Run the web version

Start the Vite development server:

```bash
npm run dev
```

Open the URL shown in the terminal, normally `http://localhost:5173`.

Test or preview the production web build:

```bash
npm run build
npm run preview
```

Stop a running server with `Control+C` before starting another workflow.

### Run the Android version

Set the Android Studio JDK, then sync the latest web build into Android:

```bash
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
npm run android:sync
```

List connected devices or emulators:

```bash
adb devices -l
```

Run on a selected device or emulator:

```bash
npm run android:run
```

Or build and install the debug APK directly:

```bash
cd android
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew assembleDebug
./gradlew installDebug
cd ..
```

Confirm the app package:

```bash
adb shell pm list packages | grep jskingdom
```

If needed, uninstall an older installation first:

```bash
adb uninstall com.kuldeepnageshwar.jskingdom
npm run android:run
```

## Required tests before commit

Run all applicable tests before committing shared web or Android changes.

### 1. Check repository status

```bash
git status
```

Do not commit:

- `node_modules/`
- `dist/`
- Android build output
- `.jks` keystores
- signing passwords or local machine paths

### 2. Lint the source

```bash
npm run lint
```

Fix all lint errors before continuing.

### 3. Test the web app

```bash
npm run build
npm run preview
```

Manually verify:

- the app starts and navigation works;
- intro, welcome, kingdom map, missions, achievements, and profile pages load;
- questions and answer validation work;
- progress and local storage persist after refresh;
- desktop and mobile widths render correctly;
- no browser console errors appear;
- the displayed brand is `jskingdom`.

### 4. Sync and test the Android app

```bash
npm run android:sync
npm run android:run
```

Or build the native project directly:

```bash
cd android
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew assembleDebug
cd ..
```

Manually verify on a device or emulator:

- the app installs under `com.kuldeepnageshwar.jskingdom`;
- the launcher name is `jskingdom`;
- Android back navigation works;
- status bar and splash screen display correctly;
- gameplay, answers, and local progress match the web version;
- phone layouts do not overflow or freeze;
- there are no JavaScript or native crashes.

### 5. Final commit checks

Before creating the commit:

```bash
git diff --stat
git diff --check
git status --short
```

- `git diff --stat` lists changed files and summarizes how many lines were added or removed.
- `git diff --check` finds whitespace errors in unstaged changes.
- `git status --short` shows modified, added, deleted, or untracked files at a glance.

Commit only after the checks pass:

```bash
git add <changed-files>
git diff --cached --stat
git diff --cached --check
git commit -m "Describe the tested change"
git push origin main
```

- `git add <changed-files>` stages only the files you intentionally want to include. Replace `<changed-files>` with paths such as `src README.md` or use `git add .` only after confirming that no build, secret, or local files are present.
- `git diff --cached --stat` summarizes exactly which changes will be included in the next commit.
- `git diff --cached --check` checks the staged changes for whitespace errors.
- `git commit -m "Describe the tested change"` creates a local snapshot with a descriptive message.
- `git push origin main` uploads the commit from local `main` to the GitHub `main` branch.

For release work, build and test a signed bundle:

```bash
cd android
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
./gradlew bundleRelease
cd ..
```

Verify the release bundle exists:

```bash
ls -lh android/app/build/outputs/bundle/release/app-release.aab
```
