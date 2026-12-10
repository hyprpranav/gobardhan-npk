/**
 * GoBARDHAN — Central Configuration File
 * ─────────────────────────────────────────────────────────────────────────────
 * Live Firebase configuration for project: gobardhan-npk
 * All user data, sensor telemetry, history, scans, and preferences are stored
 * exclusively in Firebase Realtime Database (zero localStorage data storage).
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CONFIG = {
  APP_NAME: "GoBARDHAN",
  APP_SUBTITLE: "Smart Slurry & Soil Nutrient Intelligence",
  APP_VERSION: "2.2.0",
  BUILD_DATE: "2026-12-10",

  // ─── Admin Identity (Verified UID & Email in Firebase Auth) ──────
  ADMIN: {
    uid: "0g4uBPa6h9dVaRQLdU5KQd9VHoC3",
    name: "Sheik Davood K",
    email: "sheikdavood@gmail.com",
    username: "sheikdavood"
  },

  // ─── Live Firebase Configuration (gobardhan-npk) ──────────────────
  USE_FIREBASE: true,
  FIREBASE: {
    apiKey: "AIzaSyBS2PtBq0nHNkyMdqx_Jqpj11XkFIB_wds",
    authDomain: "gobardhan-npk.firebaseapp.com",
    databaseURL: "https://gobardhan-npk-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "gobardhan-npk",
    storageBucket: "gobardhan-npk.firebasestorage.app",
    messagingSenderId: "528372014496",
    appId: "1:528372014496:web:4ba5ed905794b894f8d8c5"
  },

  // ─── Cloudinary Image Storage (Free Tier — Unsigned Preset) ───────
  // Can be set here OR configured live inside Admin Panel -> System Settings
  CLOUDINARY: {
    cloudName: "",
    uploadPreset: "",
    folder: "gobardhan_npk"
  },

  SENSOR: {
    OFFLINE_TIMEOUT_MS: 45000
  },

  DEFAULT_LANGUAGE: "en",
  DEFAULT_THEME: "light",
  DEFAULT_CROP: "rice",
  DEFAULT_SOIL: "loamy",
  DEFAULT_GROWTH_STAGE: "vegetative",
  DEFAULT_LOCATION: {
    name: "Coimbatore, Tamil Nadu",
    zone: "Western Zone",
    lat: 11.0168,
    lon: 76.9558
  },

  NPK_LIMITS: {
    min: 0,
    max: 9999
  },

  MAX_SCAN_IMAGES: 5,
  MAX_HISTORY_RECORDS: 300,
  HISTORY_EXPORT_FILENAME: "gobardhan-npk-history.csv",

  ENGINE: {
    mode: "rule-based",
    modelVersion: null
  },

  AI: {
    provider: "google-gemini",
    enabled: true,
    model: "gemini-1.5-flash",
    functionName: "analyzeWithGemini"
  }
};

window.CONFIG = CONFIG;
