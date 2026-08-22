/**
 * GoBARDHAN NPK — Firebase Integration Module
 * ─────────────────────────────────────────────────────────────────────────────
 * This module is the ONLY file that touches Firebase.
 * All Firebase credentials and configuration are isolated here.
 *
 * To enable Firebase:
 *   1. Set CONFIG.USE_FIREBASE = true  in js/config.js
 *   2. Fill in CONFIG.FIREBASE credentials with your project details
 *
 * If Firebase is disabled or fails:
 *   - Website continues to operate normally
 *   - History uses localStorage
 *   - No page will crash
 *   - UI shows "Cloud storage unavailable"
 * ─────────────────────────────────────────────────────────────────────────────
 */

const FirebaseDB = (() => {

    let _db = null;
    let _enabled = false;
    let _available = false;

    // ─── Initialise ────────────────────────────────────────────────────────────
    async function init() {
        _enabled = window.CONFIG?.USE_FIREBASE === true;
        if (!_enabled) {
            console.info("Firebase: Disabled in config. Using local storage.");
            return false;
        }

        const cfg = window.CONFIG?.FIREBASE;
        if (!cfg || !cfg.apiKey) {
            console.warn("Firebase: Configuration incomplete. Falling back to local storage.");
            return false;
        }

        try {
            // Dynamic import — only loads if Firebase is enabled
            // In production, include Firebase SDK via CDN in HTML if needed.
            if (typeof firebase === "undefined") {
                console.warn("Firebase: SDK not loaded. Ensure firebase SDK scripts are included.");
                return false;
            }

            if (!firebase.apps.length) {
                firebase.initializeApp(cfg);
            }

            _db = firebase.firestore();
            _available = true;
            console.info("Firebase: Connected to Firestore.");
            return true;

        } catch (err) {
            console.error("Firebase: Initialization failed", err);
            _available = false;
            return false;
        }
    }

    // ─── Save NPK Reading ─────────────────────────────────────────────────────
    async function saveReading(reading) {
        if (!_available) {
            console.warn("Firebase: Not available — reading not saved to cloud.");
            return { success: false, reason: "Firebase unavailable" };
        }

        try {
            const doc = await _db.collection("npk_readings").add({
                nitrogen: reading.nitrogen,
                phosphorus: reading.phosphorus,
                potassium: reading.potassium,
                crop: reading.crop || "",
                soilType: reading.soilType || "",
                growthStage: reading.growthStage || "",
                source: reading.source || "manual",
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                clientTimestamp: reading.timestamp || Date.now(),
                deviceId: window.CONFIG?.AUTH?.deviceName || "GoBARDHAN-NPK-01",
                recommendationStatus: reading.recommendationStatus || ""
            });
            return { success: true, docId: doc.id };
        } catch (err) {
            console.error("Firebase: Failed to save reading", err);
            return { success: false, reason: err.message };
        }
    }

    // ─── Load History ─────────────────────────────────────────────────────────
    async function loadHistory(limit = 100) {
        if (!_available) return { success: false, data: [] };

        try {
            const snap = await _db.collection("npk_readings")
                .orderBy("timestamp", "desc")
                .limit(limit)
                .get();

            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return { success: true, data };
        } catch (err) {
            console.error("Firebase: Failed to load history", err);
            return { success: false, data: [] };
        }
    }

    // ─── Update Device Status ─────────────────────────────────────────────────
    async function updateDeviceStatus(status) {
        if (!_available) return;
        try {
            await _db.collection("devices")
                .doc(window.CONFIG?.AUTH?.deviceName || "GoBARDHAN-NPK-01")
                .set(status, { merge: true });
        } catch (err) {
            console.error("Firebase: Failed to update device status", err);
        }
    }

    // ─── Public API ───────────────────────────────────────────────────────────
    return {
        init,
        saveReading,
        loadHistory,
        updateDeviceStatus,
        isAvailable: () => _available,
        isEnabled: () => _enabled
    };
})();

window.FirebaseDB = FirebaseDB;

// Auto-init on load
(async () => {
    await FirebaseDB.init();
})();
