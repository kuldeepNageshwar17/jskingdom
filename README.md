# Code Kingdom

A fantasy castle-building game that teaches JavaScript. Built with React 19, Vite, Tailwind CSS 4, Phaser, and Zustand, and shipped to Android with Capacitor.

## Web development

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Android

The native Android project lives in `android/`. The web build is copied into it by Capacitor, so always sync after changing web code.

Prerequisites:

- Android Studio 2025.2.1 or newer (includes JDK 21 and the Android SDK)
- Android SDK API 36

Open the project in Android Studio:

```bash
npm run android:open
```

Build and sync without opening Android Studio:

```bash
npm run android:sync
```

Build a debug APK:

```bash
npm run android:debug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

Run on a connected device or emulator:

```bash
npm run android:run
```

### Release build

Create a signing keystore, configure it in `android/app/build.gradle`, then build a Play Store bundle:

```bash
npm run android:sync
cd android
./gradlew bundleRelease
```

The bundle is written to `android/app/build/outputs/bundle/release/app-release.aab`.

### App identity

- App name: Code Kingdom
- Application ID: `com.codekingdom.app`
- Icons and splash screens are generated from `resources/icon.png` and `resources/splash.png`:

```bash
npx capacitor-assets generate --android
```

The app bundles its fonts and game assets locally, so it runs fully offline.
