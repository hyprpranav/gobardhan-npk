/**
 * GoBARDHAN NPK Slurry Intelligence Platform
 * Central Configuration File
 * ─────────────────────────────────────────
 * Modify settings here. Do NOT scatter config values across files.
 */

const CONFIG = {

  // ─── Application Info ────────────────────────────────────────────
  APP_NAME: "GoBARDHAN NPK",
  APP_SUBTITLE: "Smart Slurry Nutrient Intelligence",
  APP_VERSION: "1.0.0",
  BUILD_DATE: "2026-08-19",

  // ─── Authentication (prototype only — replace with Firebase Auth) ──
  AUTH: {
    username: "admin",
    password: "admin123",
    role: "Administrator",
    deviceName: "GoBARDHAN-NPK-01"
  },

  // ─── ESP32 / Sensor Settings ──────────────────────────────────────
  ESP32: {
    IP: "192.168.1.100",           // Change to your ESP32's IP address
    PORT: 80,
    POLL_INTERVAL_MS: 3000,        // How often to poll ESP32 (ms)
    TIMEOUT_MS: 5000,              // Request timeout (ms)
    NPK_ENDPOINT: "/api/npk",
    STATUS_ENDPOINT: "/api/status",
    AUTO_RECONNECT: true,
    MAX_RETRY_DELAY_MS: 30000      // Max reconnect backoff
  },

  // ─── Firebase (set USE_FIREBASE: true and fill credentials to enable) ──
  USE_FIREBASE: false,
  FIREBASE: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },

  // ─── Demo Mode ────────────────────────────────────────────────────
  DEMO_MODE: false,
  DEMO_DATA: {
    nitrogen: 120,
    phosphorus: 42,
    potassium: 78,
    sensorConnected: true,
    wifiConnected: true,
    ip: "192.168.1.100",
    timestamp: Date.now()
  },

  // ─── Application Defaults ─────────────────────────────────────────
  DEFAULT_LANGUAGE: "en",
  DEFAULT_CROP: "Rice",
  DEFAULT_SOIL: "loamy",
  DEFAULT_GROWTH_STAGE: "vegetative",

  // ─── NPK Validation Limits (mg/kg) ───────────────────────────────
  NPK_LIMITS: {
    min: 0,
    max: 9999
  },

  // ─── History ──────────────────────────────────────────────────────
  MAX_LOCAL_HISTORY: 200,          // Max readings stored in localStorage
  HISTORY_EXPORT_FILENAME: "gobardhan-npk-history.csv",

  // ─── Recommendation Engine ────────────────────────────────────────
  ENGINE: {
    mode: "rule-based",            // "rule-based" | "ml-model" (future)
    modelVersion: null,            // Set when ML model is available
    confidenceBaseline: 0.85
  },

  // ─── AI Service (prototype abstraction) ─────────────────────────────
  AI: {
    provider: "google-gemini",
    enabled: true,
    apiKey: "",
    model: "gemini-1.5-flash",
    endpoint: "",
    note: "Keep API keys off the frontend; place production credentials in a secure backend proxy."
  }
};

// Make globally available
window.CONFIG = CONFIG;
