# Ludo Spider — Native Android APK & AAB Build Guide

This workspace includes a pre-configured native Capacitor Android project in `/android` (`applicationId: com.ludospider.offline`) with portrait orientation locked, custom Ludo Spider launcher icons, and `INTERNET` permission removed for strict 100% offline operation.

> **Why binaries aren't pre-compiled here:** This sandbox runs Node.js without Java JDK or the Android SDK (`sdkmanager` / `build-tools`). Follow the steps below on a machine with Android Studio or the Android SDK installed to generate the installable `.apk` and Play Store `.aab` files.

## Prerequisites

1. **Node.js** 20+
2. **Java JDK** 17 or 21
3. **Android Studio** (with Android SDK Platform 35+ & Build Tools installed)

## 1. Sync Offline Game Bundle to Android

```bash
npm install
npm run android:sync
```

This builds the 100% offline bundle into `dist/` and copies all assets, fonts, artwork, and game logic into `android/app/src/main/assets/public/`.

## 2. Build Installable APK (Debug or Release)

### Debug APK (instant sideload onto any Android phone)

```bash
npm run android:apk
```

Output path:
`android/app/build/outputs/apk/debug/app-debug.apk`

### Signed Release APK

1. Generate a release keystore (once):
   ```bash
   keytool -genkey -v -keystore ludo-spider-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ludospider
   ```
2. Add signing configuration in `android/app/build.gradle` or use Android Studio (**Build > Generate Signed Bundle / APK...**).
3. Run:
   ```bash
   cd android && ./gradlew assembleRelease
   ```
   Output: `android/app/build/outputs/apk/release/app-release.apk`

## 3. Build Android App Bundle (.aab) for Google Play Store

```bash
npm run android:aab
```

Or open `/android` in **Android Studio** and select **Build > Generate Signed Bundle / APK > Android App Bundle**.
Output: `android/app/build/outputs/bundle/release/app-release.aab`

## 4. Offline & Airplane Mode Verification Checklist

- [ ] Install `app-debug.apk` on Android device (`adb install android/app/build/outputs/apk/debug/app-debug.apk`)
- [ ] Enable **Airplane Mode** (Wi-Fi off, Mobile Data off)
- [ ] Launch Ludo Spider from the home screen
- [ ] Test 1v1, 1v2, 1v3 Computer Mode (Easy, Medium, Hard AI)
- [ ] Test 2P, 3P, 4P Local Multiplayer
- [ ] Verify 3D dice rolls, 6-to-release, safe star squares, captures, exact home entry, and winner celebration
- [ ] Force-close and reopen app to verify saved unfinished match resume, statistics, daily rewards, and settings
