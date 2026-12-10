# GoBARDHAN — Step-by-Step Firebase Setup & Deployment Guide

Follow these **17 sequential steps** to connect your **ESP32-WROOM**, **Web Dashboard**, **Multi-User Authentication**, **Admin Panel**, and **Gemini AI Proxy** to Firebase securely.

> **Security Rule:** Never paste Firebase Service Account JSON files, database secrets, or Gemini API keys into ESP32 firmware (`GoBARDHAN_ESP32.ino`) or frontend browser files (`js/config.js`).

---

## STEP 1: Create or Select Firebase Project
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com) and sign in with your Google account.
2. Click **Add project** (or select your existing GoBARDHAN project).
3. Enter Project Name: `gobardhan-npk` → click **Continue**.
4. Disable or enable Google Analytics (optional) → click **Create project** → **Continue**.
5. **Verify:** You land on the Firebase Project Overview dashboard.
6. **Common Error:** *"Project ID already exists"* — Firebase appends a random suffix (e.g., `gobardhan-npk-a1b2c`). Note your exact Project ID.

---

## STEP 2: Register the Web Application
1. On the Project Overview page, click the **Web (`</>`)** icon under *"Get started by adding Firebase to your app"*.
2. Enter App Nickname: `GoBARDHAN Web Dashboard`.
3. Leave Firebase Hosting unchecked for now (or check it if hosting on Firebase) → click **Register app**.
4. Copy the `firebaseConfig` object (`apiKey`, `authDomain`, `databaseURL`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
5. Click **Continue to console**.
6. **Verify:** Under **Project Settings (gear icon) → General → Your apps**, `GoBARDHAN Web Dashboard` appears with its config keys.

---

## STEP 3: Configure Firebase Authentication
1. In the left sidebar, click **Build → Authentication**.
2. Click **Get started**.
3. **Verify:** You see the **Sign-in method** tab and **Users** tab.

---

## STEP 4: Enable Email/Password Authentication
1. In **Authentication → Sign-in method**, click **Email/Password** under *Native providers*.
2. Toggle **Enable** ON (leave *Email link (passwordless)* OFF).
3. Click **Save**.
4. Go to the **Users** tab → click **Add user** and create:
   - Your **Admin user**: e.g., `admin@gobardhan.in` with a strong password.
   - Your **ESP32 Device user** (or use a dedicated farmer/owner account): e.g., `device01@gobardhan.in` with a strong password.
5. **Verify:** Both accounts appear in the **Users** list with unique **User UIDs**. Copy the UID of the owner/device account for Step 9/10.
6. **Common Error:** *"auth/operation-not-allowed"* — Email/Password toggle was not saved in Sign-in method.

---

## STEP 5: Create Realtime Database
1. In the left sidebar, click **Build → Realtime Database**.
2. Click **Create Database**.
3. **Verify:** The database creation dialog opens asking for location and security mode.

---

## STEP 6: Configure Database Location
1. In the **Realtime Database location** dropdown, select **`asia-southeast1` (Singapore)** (closest low-latency region to India) or `us-central1`. Click **Next**.
2. Select **Start in locked mode** → click **Enable**.
3. Copy the **Database URL** shown at the top of the Data tab (e.g., `https://gobardhan-npk-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app`).
4. **Verify:** Empty database root (`null`) is visible with the URL bar above it.
5. **Common Error:** Missing or wrong `databaseURL` in `js/config.js` or `ESP/GoBARDHAN_ESP32/config.h` causes silent timeout or `PERMISSION_DENIED`.

---

## STEP 7: Create Secure Database Rules
1. In **Realtime Database**, click the **Rules** tab.
2. Open [`firebase/database.rules.json`](./firebase/database.rules.json) from this repository and copy its entire JSON contents.
3. Paste into the Firebase Console Rules editor and click **Publish**.
4. **Verify:** Console shows *"Rules published"*.
5. **What these rules enforce:**
   - Unauthenticated access is completely blocked.
   - Users can read/write **only** under `users/$uid/profile`, `sensorReadings/$uid`, and `analysisHistory/$uid`.
   - `email`, `role`, and `active` fields cannot be altered by regular users.
   - `devices/$deviceId` can only be read/updated by its `ownerId` or an Admin (`auth.token.admin === true`).

---

## STEP 8: Configure Admin Role Management (Custom Claims + Cloud Functions)
1. Install Firebase CLI globally if needed:
   ```powershell
   npm install -g firebase-tools
   firebase login
   ```
2. Navigate to `firebase/functions/` and install dependencies:
   ```powershell
   cd "d:\Project Works\Gobardhan_NPK\firebase\functions"
   npm install
   ```
3. **Grant Admin Custom Claim to your Admin user:**
   - In Firebase Console → **Project Settings (gear) → Service accounts**, click **Generate new private key** and save the JSON **outside the project** (e.g., `C:\temp\gobardhan-sa.json` — never inside git!).
   - Run:
     ```powershell
     $env:GOOGLE_APPLICATION_CREDENTIALS="C:\temp\gobardhan-sa.json"
     node set-admin.js admin@gobardhan.in
     ```
   - Delete `C:\temp\gobardhan-sa.json` immediately afterwards.
4. **Set Gemini API Key Secret & Deploy Cloud Functions** (requires Blaze pay-as-you-go plan with free tier quota):
   ```powershell
   cd "d:\Project Works\Gobardhan_NPK\firebase"
   firebase use --add   # select your Firebase project
   firebase functions:secrets:set GEMINI_API_KEY
   firebase deploy --only functions,database
   ```
5. Also add the Admin profile node in **Realtime Database → Data** (or let the Admin sign in once and run `set-admin.js`):
   - `users/<ADMIN_UID>/profile`: `{ "name": "System Admin", "email": "admin@gobardhan.in", "role": "admin", "active": true }`
6. **Verify:** Admin signs out and signs back in; **Admin Panel** appears in the sidebar.
7. **Common Error:** *"permission-denied"* on Admin Panel — the user must **sign out and sign back in** after `setCustomUserClaims` so their JWT refreshes with `admin: true`.

---

## STEP 9: Configure ESP32 Authentication
1. Use the Email & Password created in Step 4 for the device owner (e.g., `device01@gobardhan.in`).
2. In **Realtime Database → Data**, pre-register the device ownership (or sign in via the web dashboard and assign it in Admin Panel):
   - Path: `devices/GoBARDHAN-NPK-01/ownerId` → Value: `"<DEVICE_OWNER_UID>"`
3. **Why this is secure:** The ESP32 signs in via HTTPS `accounts:signInWithPassword` using `FIREBASE_API_KEY` (public Web API Key) and receives a short-lived `idToken` scoped strictly to `<DEVICE_OWNER_UID>`. It cannot read or write any other user's data.

---

## STEP 10: Connect ESP32 to Firebase
1. Open [`ESP/GoBARDHAN_ESP32/GoBARDHAN_ESP32.ino`](./ESP/GoBARDHAN_ESP32/GoBARDHAN_ESP32.ino) and edit the **USER CONFIGURATION** block at the top.
2. Update:
   ```cpp
   #define DEVICE_ID             "GoBARDHAN-NPK-01"
   #define WIFI_SSID             "YourWiFiName"
   #define WIFI_PASSWORD         "YourWiFiPassword"
   #define FIREBASE_ENABLED      true
   #define FIREBASE_API_KEY      "AIzaSy..."
   #define FIREBASE_DB_URL       "https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app"
   #define FIREBASE_DEVICE_EMAIL "device01@gobardhan.in"
   #define FIREBASE_DEVICE_PASS  "YourDeviceAccountPassword"
   ```
3. Flash `ESP/GoBARDHAN_ESP32/GoBARDHAN_ESP32.ino` via Arduino IDE.
4. **Verify:** On the 2.4" TFT bottom bar, `WIFI` shows `ON` and `CLOUD` shows `READY` / `SYNCED`. Serial Monitor (`115200` baud) shows no `ERR` codes.
5. **Common Error:** `Auth HTTP 400` — incorrect email/password or Email/Password sign-in not enabled. `Device sync HTTP 401/403` — `devices/GoBARDHAN-NPK-01/ownerId` does not match the device account's UID.

---

## STEP 11: Connect Website to Firebase
1. Open [`js/config.js`](./js/config.js).
2. Set `USE_FIREBASE: true` and paste your Step 2 + Step 6 values into `FIREBASE`:
   ```js
   USE_FIREBASE: true,
   FIREBASE: {
     apiKey: "AIzaSy...",
     authDomain: "your-project.firebaseapp.com",
     databaseURL: "https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app",
     projectId: "your-project",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef"
   }
   ```
3. **Verify:** Open `login.html` in a local HTTP server (`npx serve -p 3000 .` or `python -m http.server 8080`). No console errors about missing Firebase config.

---

## STEP 12: Configure Environment Variables (Cloud Functions)
1. Store sensitive keys **only** in Firebase Secrets / Cloud Functions environment:
   ```powershell
   firebase functions:secrets:set GEMINI_API_KEY
   ```
2. Paste your Google AI Studio Gemini API key when prompted, then redeploy functions:
   ```powershell
   firebase deploy --only functions
   ```
3. Confirm `js/config.js` has **no** Gemini API key (`AI.functionName: "analyzeWithGemini"`).
4. **Common Error:** *"Gemini API key secret is not configured"* — run `firebase functions:secrets:set GEMINI_API_KEY` and redeploy `functions`.

---

## STEP 13: Test Sensor Data Upload
1. Power the NPK sensor (12V) and DHT11 (3.3V), and boot the ESP32.
2. Tap **START** on the TFT welcome screen.
3. Confirm live `TEMP`, `HUMIDITY`, and `N / P / K` values appear on the TFT.
4. Tap **SLURRY** (or **SOIL**) then tap **CAPTURE**.
5. **Verify:** TFT shows `CAPTURED & SENT TO CLOUD!`. In Firebase Console → **Realtime Database → Data**, confirm new entries under `devices/GoBARDHAN-NPK-01/latestReading` and `sensorReadings/<UID>/GoBARDHAN-NPK-01/`.

---

## STEP 14: Test Real-Time Website Updates
1. Sign in to the web dashboard using the same user account (`device01@gobardhan.in` or assigned owner).
2. Open **Dashboard** and **Sensor Data** (`sensors.html`).
3. Tap **CAPTURE** on the ESP32 TFT or wait 15s for the heartbeat.
4. **Verify:** Live NPK, Temperature, Humidity, and connection badges update automatically in the browser without refreshing, and the captured reading appears in **History** (`history.html`) under the matching Soil or Slurry tab.

---

## STEP 15: Test Multi-User Access
1. On `login.html`, click **Create Account** and register a second user (e.g., `farmer2@gobardhan.in`).
2. Sign in as `farmer2@gobardhan.in`.
3. **Verify:**
   - `farmer2` sees only their own profile, sensor readings, and analysis history.
   - `farmer2` **does not** see **Admin Panel** in the sidebar.
   - Navigating directly to `admin-panel.html` redirects `farmer2` back to `dashboard.html`.
   - Browser console test attempting `firebase.database().ref('users/<OTHER_UID>/profile').once('value')` fails with `PERMISSION_DENIED`.

---

## STEP 16: Test Admin Access
1. Sign in with your Admin account (`admin@gobardhan.in`).
2. Open **Admin Panel** (`admin-panel.html`).
3. **Verify:**
   - **User Management:** Lists all registered users, allows editing Name/Phone/Location, toggling Active/Inactive, and generating password reset links.
   - **Sensor Management:** Displays connected devices, assigns devices to users (`GoBARDHAN-NPK-01` → user).
   - **Data Management:** Views cross-user sensor readings and analysis history.
   - **System Settings:** Updates weather/AI/device preferences under `admin/settings`.

---

## STEP 17: Deploy and Verify Production Configuration
1. Host the static frontend via Firebase Hosting, Vercel, or Netlify (HTTPS required for Geolocation & production Auth).
   - If using **Firebase Hosting**, add `"hosting": { "public": ".", "ignore": ["firebase/**", "ESP/**", "node_modules/**", "*.py", "*.txt"] }` or deploy from `firebase/`.
2. In **Firebase Console → Authentication → Settings → Authorized domains**, add your production domain (e.g., `your-app.web.app` or `your-site.vercel.app`).
3. **Final Verification Checklist:**
   - HTTPS active on production domain.
   - `USE_FIREBASE: true` in `js/config.js` with production `FIREBASE` values.
   - No API secrets in `js/config.js` or `ESP/GoBARDHAN_ESP32/config.h`.
   - RTDB rules published and verified.
   - ESP32 uploading to assigned `sensorReadings/{uid}/{deviceId}`.
