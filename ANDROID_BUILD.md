# Android Production Build Guide — ننمو معاً

## What's configured

| Setting | Value |
|---|---|
| App name | ننمو معاً |
| Package name | `com.nanmoo.plants` |
| Version | 1.0.0 (versionCode 1) |
| Min SDK | Android 7.0 (API 24) |
| Target SDK | Android 15 (API 35) |
| Compile SDK | 35 |
| Architecture | New Architecture (Hermes + JSI) |
| Deep link scheme | `nanmoo://` |

---

## Prerequisites (on your local machine, NOT Replit)

1. **Node.js 18+** and **pnpm** installed
2. **EAS CLI** installed globally:
   ```bash
   npm install -g eas-cli
   ```
3. **Expo account** — create one at https://expo.dev if you don't have one
4. **EAS project linked** — run once in `artifacts/mobile/`:
   ```bash
   eas init --id <your-expo-project-id>
   ```

---

## Step 1 — Copy the project

Export the `artifacts/mobile/` folder from Replit to your local machine.

---

## Step 2 — Set your production domain

In `eas.json`, replace the placeholder domain in the `production` env block:

```json
"env": {
  "EXPO_PUBLIC_DOMAIN": "your-app.replit.app"
}
```

Replace `your-app.replit.app` with your actual Replit published domain (found in the Deploy tab).

---

## Step 3 — Build APK (internal testing / sideload)

```bash
cd artifacts/mobile
eas build --platform android --profile preview
```

This produces a standalone `.apk` file you can install directly on any Android device.

---

## Step 4 — Build AAB (Google Play Store)

```bash
cd artifacts/mobile
eas build --platform android --profile production
```

This produces an `.aab` (Android App Bundle) ready for upload to Google Play Console.

---

## Step 5 — Download the build

After EAS finishes, download the APK or AAB from:
- **Terminal link** printed by EAS CLI, or
- **https://expo.dev/accounts/YOUR_ACCOUNT/projects/nanmoo-plants/builds**

---

## Google Play Store checklist

Before uploading to Google Play:

- [ ] Create a Google Play Console account (one-time $25 fee)
- [ ] Create a new app → set package name `com.nanmoo.plants`
- [ ] Upload the `.aab` to the **Internal testing** track first
- [ ] Fill in store listing: title, description, screenshots, icon
- [ ] Set content rating (suitable for all ages)
- [ ] Set target countries (Saudi Arabia, GCC, etc.)
- [ ] Submit for review

---

## Signing (managed by EAS)

EAS automatically manages your Android keystore. On first production build, it will:
1. Generate a keystore and store it securely on Expo's servers
2. Sign the AAB with it for every subsequent build

**Important:** never lose access to your Expo account after the first build — the keystore is tied to it.

---

## What was optimized for production

- RTL forced via `I18nManager.forceRTL(true)` in app root
- All `console.log` calls stripped in production builds via `babel-plugin-transform-remove-console`
- Only necessary Android permissions declared (CAMERA, READ_MEDIA_IMAGES, INTERNET, VIBRATE)
- Dangerous unused permissions explicitly blocked (location, contacts, audio, etc.)
- `android.allowBackup: false` for security
- QueryClient configured with 5-min stale time, exponential retry backoff, reconnect-aware refetch
- Metro bundler configured with production minifier (unicode-safe for Arabic strings)
- Adaptive icon with green background (#2D6A4F) matches app branding
- Splash screen covers full display with dark (#0D1B12) background
- `newArchEnabled: true` — Hermes + New Architecture for best Android performance
