# GoBARDHAN — Cloudinary Image Storage, Free AI & Full Connectivity Guide

---

## PART 1: Free Cloudinary Image Storage Setup (Profile Photos + Up to 5 Crop/Sample Photos)

Cloudinary's **Free Tier** includes 25 monthly credits (~25 GB storage + bandwidth) with **no credit card required** and works seamlessly with Vercel + Firebase Realtime Database.

### Step 1: Create Free Cloudinary Account
1. Visit [https://cloudinary.com/users/register_free](https://cloudinary.com/users/register_free) and sign up.
2. Open the **Programmable Media → Dashboard**.
3. Copy your **Cloud Name** (e.g., `dxyz123abc`).

### Step 2: Create an Unsigned Upload Preset
1. Click the **Settings (⚙️)** icon in the bottom-left → **Upload** tab.
2. Scroll to **Upload presets** → click **Add upload preset**.
3. Set:
   - **Upload preset name:** `gobardhan_unsigned`
   - **Signing mode:** Select **`Unsigned`** *(important — allows browser camera/gallery uploads without exposing API secrets)*
   - **Folder:** `gobardhan_npk`
   - *(Optional)* Enable **Unique filename** = ON.
4. Click **Save**.

### Step 3: Connect Cloudinary to GoBARDHAN (Zero Code Edits Needed!)
1. Sign in to GoBARDHAN as Admin (`sheikdavood@gmail.com` / `sheikdavood`).
2. Open **Admin Panel → System Settings**.
3. Enter:
   - **Cloudinary Cloud Name:** `your-cloud-name`
   - **Cloudinary Unsigned Preset:** `gobardhan_unsigned`
   - **Cloudinary Folder:** `gobardhan_npk`
4. Click **Save System Settings**.
5. **Test:**
   - Go to **Profile** → tap **Camera Photo** or **Upload Photo** → your face photo appears in the Profile, Sidebar, Topbar, and Admin Panel!
   - Go to **Dashboard** → tap **Open Camera** or **Upload from Gallery (Up to 5)** → select 1–5 plant/soil/slurry photos → click **Analyse All Photos + NPK**. All image URLs save in Cloudinary + Firebase RTDB under your user account!

---

## PART 2: Best Free & Worthwhile AI Recommendation

| AI Provider | Free Tier | Multi-Image (5 Photos) | Tamil & Hindi Quality | Verdict |
|---|---|---|---|---|
| **Google Gemini (`gemini-1.5-flash` / `gemini-2.5-flash`)** | Free tier via Google AI Studio | **Yes (accepts up to 5+ images + NPK + weather in one prompt)** | **Excellent Tamil & Hindi** | **Best & Recommended (already wired in `firebase/functions/index.js`)** |
| **Groq (`llama-4-scout` / `llama-3.2-vision`)** | Free rate-limited tier | Limited | Moderate Tamil | Good text backup only |
| **Plant.id / Kindwise** | 100 free IDs/month | Single plant ID only | English-first | Not suitable for Soil/Slurry NPK reasoning |

### How to Enable Live Gemini AI (Free Google AI Studio Key)
1. Visit [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) → click **Create API key** (free).
2. Set the secret securely in Firebase Cloud Functions (requires Firebase Blaze pay-as-you-go with generous free monthly invocations):
   ```powershell
   cd "d:\Project Works\Gobardhan_NPK\firebase"
   firebase login
   firebase use gobardhan-npk
   firebase functions:secrets:set GEMINI_API_KEY
   firebase deploy --only functions,database
   ```
3. Until Cloud Functions are deployed, GoBARDHAN automatically uses its built-in **Tamil Nadu Rule-Based Agronomic Advisory** so no errors occur.

---

## PART 3: Complete End-to-End Connectivity Checklist (`gobardhan-npk`)

1. **Firebase Authentication (`Console → Build → Authentication`):**
   - **Sign-in method:** **Email/Password** = Enabled, **Anonymous** = Enabled (used by ESP32).
   - **Users:** Confirm `sheikdavood@gmail.com` exists with UID `0g4uBPa6h9dVaRQLdU5KQd9VHoC3`.
   - **Settings → Authorized domains:** Add your Vercel domain (e.g., `gobardhan-npk.vercel.app`).
2. **Firebase Realtime Database (`Console → Build → Realtime Database`):**
   - Click **Rules** tab → paste [`firebase/database.rules.json`](./firebase/database.rules.json) → click **Publish**.
3. **ESP32 Hardware (`ESP/GoBARDHAN_ESP32/GoBARDHAN_ESP32.ino`):**
   - Firebase API Key and RTDB URL (`https://gobardhan-npk-default-rtdb.asia-southeast1.firebasedatabase.app`) are already pre-filled.
   - Edit `WIFI_SSID` and `WIFI_PASSWORD` in lines 35–36, install `LovyanGFX` + `DHT sensor library` + `Adafruit Unified Sensor`, and flash to ESP32.
4. **Live Flow Test:**
   - Sign in on your Vercel site → click **📡 Connect Kit to My Account** on Dashboard or Sensor Data.
   - Power the ESP32 → tap **START** on TFT → header shows your username → tap **CAPTURE** on TFT → live NPK, DHT11 Temp/Humidity, and saved readings appear immediately under your account!
