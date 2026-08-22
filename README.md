# GoBARDHAN NPK — Smart Slurry Nutrient Intelligence Platform

> **Module 2 of the GoBARDHAN Biogas Project** · Analyse · Understand · Enrich

[![Status](https://img.shields.io/badge/Status-Production%20Ready-27ae60)]()
[![Module](https://img.shields.io/badge/Module-2%20%E2%80%94%20Slurry%20Analysis-1a6b3a)]()
[![Firebase](https://img.shields.io/badge/Firebase-Optional-f0a500)]()
[![ESP32](https://img.shields.io/badge/Hardware-ESP32%20%2B%20NPK%20Sensor-2196f3)]()

---

## Overview

GoBARDHAN NPK is a **mobile-first agricultural IoT platform** that analyses the nutrient content (N, P, K) of output slurry from a biogas digester. It connects to an **ESP32 hardware unit** via Wi-Fi, provides live readings, and gives crop-specific nutrient guidance based on **TNAU / ICAR agronomic references**.

The platform is designed to be usable by **farmers and field workers** without technical knowledge, while being technically structured for future Firebase cloud storage and ML model integration.

---

## Features

| Feature | Status |
|---------|--------|
| Live ESP32 NPK sensor reading | ✅ Ready |
| Manual NPK entry | ✅ Ready |
| 5-crop nutrient reference database | ✅ Ready |
| Rule-based recommendation engine | ✅ Ready |
| Before/After enrichment comparison | ✅ Ready |
| Crop suitability ranking | ✅ Ready |
| Reading history (with CSV export) | ✅ Ready |
| Firebase / Firestore integration | ✅ Ready (optional) |
| English + Tamil language support | ✅ Ready |
| Mobile-first responsive design | ✅ Ready |
| ML model adapter (future) | 🔵 Architecture prepared |
| Firebase Authentication | 🔵 Architecture prepared |

---

## Project Structure

```
gobardhan-npk/
│
├── index.html                  ← Splash / auto-redirect
├── login.html                  ← Login page
├── dashboard.html              ← Main dashboard (NPK cards, chart, analysis)
├── recommendations.html        ← Crop recommendation engine
├── sensors.html                ← ESP32 & sensor status
├── history.html                ← Reading history & export
├── profile.html                ← User profile & preferences
├── settings.html               ← Configuration (IP, Firebase, language)
│
├── css/
│   ├── style.css               ← Core design system & components
│   ├── dashboard.css           ← Dashboard layout (sidebar, cards, charts)
│   ├── mobile.css              ← Mobile-intentional layout rules
│   └── responsive.css          ← Breakpoints & bottom navigation
│
├── js/
│   ├── config.js               ← ALL configuration (single source of truth)
│   ├── auth.js                 ← Session auth (prototype — replace with Firebase Auth)
│   ├── app.js                  ← Shared shell: navigation, toasts, utilities
│   ├── sensor.js               ← ESP32 polling, validation, demo mode
│   ├── firebase.js             ← Firebase isolation module
│   ├── history.js              ← Reading storage (local + Firebase)
│   └── language.js             ← i18n: English + Tamil translations
│
├── data/
│   ├── crops.js                ← 5-crop TNAU/ICAR reference dataset
│   ├── fertilizers.js          ← Nutrient source catalogue
│   ├── nutrient-reference.js   ← General slurry NPK interpretation ranges
│   ├── recommendation-rules.js ← Rule-based engine + ML adapter
│   └── training-data.js        ← Future ML training data schema & store
│
├── ESP/
│   ├── README.md
│   └── ESP32/
│       ├── gobardhan_npk_esp32.ino   ← Arduino sketch
│       ├── config.h                   ← Wi-Fi, pins, timing configuration
│       └── README.md                  ← Complete firmware documentation
│
└── README.md                   ← This file
```

---

## Quick Start

### 1. Run Locally

Simply open `index.html` in a browser.

No build tool, no npm, no server required.

For ESP32 connectivity, you **must** serve the frontend via a local HTTP server (not `file://`) to avoid CORS issues:

```powershell
# Python 3
cd "d:\Project Works\Gobardhan_NPK"
python -m http.server 8080
# Then open http://localhost:8080
```

Or use VS Code **Live Server** extension.

### 2. Default Login

```
Username: admin
Password: admin123
```

> This is a prototype credential. Replace with Firebase Authentication for production.

### 3. Demo Mode (No hardware needed)

In `js/config.js`, set:
```js
DEMO_MODE: true
```

The dashboard will show realistic sample data without requiring an ESP32.

---

## ESP32 Setup

### Step 1 — Configure Wi-Fi and Pins

Edit `ESP/ESP32/config.h`:
```cpp
#define WIFI_SSID     "Your_WiFi_Name"
#define WIFI_PASSWORD "Your_WiFi_Password"
```

Pin defaults are already correct for the GoBARDHAN wiring:
```
RO_PIN  = 4   (RS485 Receive Output)
DI_PIN  = 5   (RS485 Data Input)
DE_PIN  = 16  (RS485 Drive Enable)
RE_PIN  = 17  (RS485 Receive Enable)
SDA_PIN = 25  (OLED)
SCL_PIN = 26  (OLED)
```

### Step 2 — Install Libraries (Arduino IDE)

- `Adafruit SSD1306`
- `Adafruit GFX Library`

Built-in (no install): `WiFi.h`, `WebServer.h`, `Wire.h`

### Step 3 — Upload

1. Open `gobardhan_npk_esp32.ino` in Arduino IDE
2. Select **Tools → Board → ESP32 Dev Module**
3. Set the correct COM port
4. Upload the sketch

### Step 4 — Set ESP32 IP in Dashboard

In the web dashboard:
- Go to **Settings**
- Enter the IP shown on the OLED display
- Save

---

## Hardware Wiring

### NPK Sensor

| Wire Colour | Connect To |
|-------------|------------|
| 🟤 Brown | 12V supply (positive) |
| ⚫ Black | GND (common ground) |
| 🟡 Yellow | RS485 Converter — A |
| 🔵 Blue | RS485 Converter — B |

> ⚡ **The NPK sensor requires a 12V supply separate from the ESP32. This is the most common issue.**

### RS485 Converter → ESP32

| Converter | ESP32 GPIO |
|-----------|------------|
| RO | GPIO 4 |
| RE | GPIO 17 |
| DE | GPIO 16 |
| DI | GPIO 5 |

### OLED (I²C)

| OLED Pin | ESP32 GPIO |
|----------|------------|
| SDA | GPIO 25 |
| SCL | GPIO 26 |

---

## Firebase Setup

Firebase is **completely optional**. The website works fully without it.

### To enable Firebase:

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Firestore Database**
3. Copy your project credentials
4. In `js/config.js`, set:
   ```js
   USE_FIREBASE: true,
   FIREBASE: {
     apiKey:            "your-api-key",
     authDomain:        "your-project.firebaseapp.com",
     projectId:         "your-project-id",
     storageBucket:     "your-project.appspot.com",
     messagingSenderId: "your-sender-id",
     appId:             "your-app-id"
   }
   ```
5. Add the Firebase SDK scripts to each HTML page's `<head>` before `firebase.js`:
   ```html
   <script src="https://www.gstatic.com/firebasejs/9.x.x/firebase-app-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/9.x.x/firebase-firestore-compat.js"></script>
   ```

### Firestore Structure

```
npk_readings/
  {readingId}/
    nitrogen, phosphorus, potassium
    crop, soilType, growthStage
    source, timestamp, deviceId

devices/
  {deviceId}/
    name, status, ip, lastSeen

users/
  {userId}/
    username, role, language
```

---

## Deployment

The application is a **static website** — deploy anywhere that serves HTML files:

### Vercel
```bash
vercel --prod
```

### Netlify
Drag and drop the project folder at [netlify.com/drop](https://netlify.com/drop)

### GitHub Pages
Push to a repo and enable Pages from the main branch.

> **Note:** ESP32 HTTP API calls may fail if your deployed site is on HTTPS but the ESP32 serves HTTP. In production, consider a local intranet deployment or use an HTTPS proxy.

---

## Adding New Crops

Edit `data/crops.js` and add a new object to the `CROPS` array:

```js
{
  id:            "cotton",
  name:          "Cotton",
  localName:     "பருத்தி",
  scientificName:"Gossypium hirsutum",
  icon:          "🌸",
  region:        "Tamil Nadu",
  referenceType: "TNAU / Source",
  slurryThresholds: {
    nitrogen:    { low: 80,  high: 160 },
    phosphorus:  { low: 25,  high: 70  },
    potassium:   { low: 50,  high: 130 }
  },
  recommendation_kg_ha: { N: 100, P2O5: 50, K2O: 50, note: "Source" },
  fertilizerReferences: [...],
  sources: [...]
}
```

---

## Adding a New Language

1. Open `js/language.js`
2. Add a new language block to the `TRANSLATIONS` object:
   ```js
   hi: {
     "app.name": "गोबर्धन NPK",
     // ... all keys
   }
   ```
3. Add the language option to the selector in `login.html`, `settings.html`, and the topbar

---

## Integrating an ML Model (Future)

The recommendation engine is already structured for a model upgrade.

In `data/recommendation-rules.js`:
```js
function aiRecommendationEngine(input) {
  // Replace this with your trained model call:
  // const prediction = await myModel.predict(featureVector(input));
  // return formatPrediction(prediction);

  // Current fallback:
  return ruleBasedRecommendation(input);
}
```

When your model is ready:
1. Set `CONFIG.ENGINE.mode = "ml-model"` and `CONFIG.ENGINE.modelVersion = "1.0"`
2. Replace the `aiRecommendationEngine` body with your model inference code
3. Update confidence display to show actual model metrics (accuracy, F1, etc.)

Training data is collected automatically in `data/training-data.js` via `TrainingData.add()`.

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Charts | Chart.js 4 |
| Fonts | Google Fonts (Inter + Space Grotesk) |
| Database | Firebase Firestore (optional) |
| Auth | Session storage → Firebase Auth (future) |
| Hardware | ESP32, RS485 NPK Sensor, SSD1306 OLED |
| Protocol | Modbus RTU over RS485 |
| Hosting | Vercel / Netlify / GitHub Pages |

---

## Data Sources

- **TNAU Crop Production Guide** — Tamil Nadu Agricultural University
- **ICAR Nutrient Management Recommendations** — Indian Council of Agricultural Research
- **State Agriculture Department references**

All reference values are stored with their source, context, and access date.

---

## Important Disclaimer

> This platform is a **decision-support and educational tool**.
> Recommendations are based on reference NPK data and published crop fertilizer requirements.
> **They are not substitutes for soil testing and advice from a qualified agronomist.**
> Always verify nutrient requirements with a local soil test before field application.

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-08-19 | Initial release — complete platform |

---

*GoBARDHAN Biogas Project · Module 2 · NPK Slurry Intelligence*
