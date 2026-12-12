# Visitor Registration App (React Native CLI)

An offline reception-desk app for registering visitors, capturing their photo with the device camera, and storing everything locally on the device.

## Tech stack and versions

Fill the exact versions from your `package.json` before submitting.

| Item | Choice | Version |
|---|---|---|
| React Native (CLI, not Expo) | TypeScript | `x.y.z` |
| Navigation | `@react-navigation/native`, `native-stack` | `x.y.z` |
| Database | `react-native-sqlite-storage` (SQLite) | `x.y.z` |
| Camera | `react-native-vision-camera` (v4 API) | `x.y.z` |
| File storage | `react-native-fs` | `x.y.z` |

**Tested on:** `<device / emulator model>`, Android `<version>`. iOS: `<tested / not tested>`.

## Why SQLite
SQLite is embedded, persistent across restarts, supports parameterized queries and transactions, and needs no network. Visitor fields are stored in real columns. Photos are stored as files, and only the file name is saved in the database (no Base64).

## Setup and run

```bash
git clone <repo-url> && cd VisitorApp
npm install
cd ios && pod install && cd ..      # macOS only

npx react-native start              # terminal 1
npx react-native run-android        # terminal 2 (device or emulator)
# npx react-native run-ios          # macOS only
```

Requirements: Node LTS, JDK 17, Android Studio with SDK, `minSdkVersion` 26 (Vision Camera v4).
A real device is recommended, since emulators have limited camera support.

## Demo admin access

- **PIN: `1234`** (defined in `src/utils/constants.ts`)
- After 5 wrong attempts the screen locks for 30 seconds.

> **This is a demonstration control only, not production-grade authentication.**
> The PIN is a constant in the app bundle, so anyone who decompiles the app can read it.
> It is not a real company password. A production app would use per-user accounts, a
> hashed secret, secure storage and server-side or OS-level authentication.

Admin screens are only registered in the navigator after login, so they do not exist for a logged-out user.

## Features
- Admin PIN login, dashboard with total visitor count
- Add visitor: validation with field-specific errors, in-app camera capture, preview and retake, duplicate-tap protection, success confirmation
- Visitor list: thumbnail, name, host, purpose, check-in time, debounced search by name or mobile, empty/no-result/error states, pull to refresh
- Visitor details: all fields and the full photo
- Edit (including photo retake) and Delete with confirmation
- Works fully offline

## Decisions and assumptions
- **Check-in time is automatic and read-only.** It is stamped when the form opens, so the audit trail cannot be edited by mistake or on purpose.
- **Purpose** is a quick-pick list plus a free-text field, so it is selectable but still flexible.
- **Mobile validation:** digits only, 10 to 15 digits.
- **Permissions:** only `CAMERA` (Android) and `NSCameraUsageDescription` (iOS). No microphone, storage or location.
- **Photos are saved only on Save.** Abandoning the form leaves no files behind.

## Build an installable Android APK

```bash
# 1. Debug keystore is fine for the demo. Do NOT commit a real release keystore.
cd android
./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

By default the CLI template signs the release build with the debug keystore. For a real release,
create your own keystore, keep it out of Git, and reference it from `~/.gradle/gradle.properties`.

## Uninstall and backup
On uninstall, Android and iOS delete the app sandbox, which removes **both** the SQLite database and all photo files. Data is not recoverable afterwards.
A production system would need an export (CSV/JSON of records plus a zip of photos), and ideally a scheduled or manual backup and/or sync to a secured server. See `ARCHITECTURE.md`.

## Known limitations
- PIN login is local and demo-only.
- SQLite `LIKE` is case-insensitive only for ASCII, so non-Latin names are matched case-sensitively.
- List thumbnails are the full-size photo scaled down. Generating real thumbnails would reduce memory use on very large lists.
- Check-out is not part of the UI (the schema column `check_out_at` exists for it).
- The hardware back button leaves the form without a discard prompt unless the optional `beforeRemove` handler is added.
- No data export or backup is implemented (described only).
- Automated tests are not included.
- iOS was not tested unless stated above.

## Do not commit
`node_modules`, keystores, signing credentials, API secrets, or real visitor data.