/**
 * GoBARDHAN — Firebase Realtime Database, Auth & Cloud Functions Module
 * ─────────────────────────────────────────────────────────────────────────────
 * 100% Firebase-backed (no localStorage data persistence).
 * All sensor readings, live streams, crop scans, profiles, and analyses are
 * strictly isolated under users/{uid}/...
 * ─────────────────────────────────────────────────────────────────────────────
 */

const FirebaseDB = (() => {
  let _app = null;
  let _auth = null;
  let _db = null;
  let _functions = null;
  let _enabled = false;
  let _available = false;
  let _initPromise = null;

  async function init() {
    if (_initPromise) return _initPromise;
    _initPromise = _doInit();
    return _initPromise;
  }

  async function _doInit() {
    _enabled = window.CONFIG?.USE_FIREBASE === true;
    if (!_enabled) return false;

    const cfg = window.CONFIG?.FIREBASE;
    if (!cfg || !cfg.apiKey || !cfg.databaseURL || typeof firebase === "undefined") {
      console.warn("Firebase: Incomplete configuration or SDK not loaded.");
      return false;
    }

    try {
      _app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
      _auth = firebase.auth();
      _db = firebase.database();
      _functions = typeof firebase.functions === "function" ? firebase.functions() : null;
      _available = true;
      return true;
    } catch (err) {
      console.error("Firebase: Init failed", err);
      _available = false;
      return false;
    }
  }

  function getAuth() { return _auth; }
  function getDB() { return _db; }
  function getFunctions() { return _functions; }
  function isAvailable() { return _available; }

  // ─── Username Resolution (usernames/{username}) ──────────────────────────
  async function resolveUsername(username) {
    if (!_available || !username) return null;
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    if (!clean) return null;
    try {
      const snap = await _db.ref(`usernames/${clean}`).once("value");
      return snap.val();
    } catch {
      return null;
    }
  }

  async function reserveUsername(username, uid, email) {
    if (!_available || !username || !uid) return;
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    if (!clean) return;
    await _db.ref(`usernames/${clean}`).set({ uid, email });
  }

  // ─── User Profile (users/{uid}/profile) ──────────────────────────────────
  async function getUserProfile(uid) {
    if (!_available || !uid) return null;
    try {
      const snap = await _db.ref(`users/${uid}/profile`).once("value");
      return snap.val();
    } catch (err) {
      console.warn("getUserProfile failed:", err.message);
      return null;
    }
  }

  async function createUserProfile(uid, data) {
    if (!_available || !uid) return { success: false, reason: "Firebase unavailable" };
    const isPrimaryAdmin = (data.email || "").toLowerCase() === (window.CONFIG?.ADMIN?.email || "sheikdavood@gmail.com");

    const record = {
      name: data.name || "",
      username: (data.username || "").toLowerCase(),
      email: data.email || "",
      phone: data.phone || "",
      location: data.location || (window.CONFIG?.DEFAULT_LOCATION?.name || "Coimbatore, Tamil Nadu"),
      state: data.state || "",
      district: data.district || "",
      locationCoords: data.locationCoords || {
        lat: window.CONFIG?.DEFAULT_LOCATION?.lat || 11.0168,
        lon: window.CONFIG?.DEFAULT_LOCATION?.lon || 76.9558
      },
      role: isPrimaryAdmin ? "admin" : "user",
      status: isPrimaryAdmin ? "approved" : "pending",
      active: isPrimaryAdmin ? true : false,
      avatarUrl: data.avatarUrl || "",
      defaultCrop: window.CONFIG?.DEFAULT_CROP || "rice",
      language: data.language || window.CONFIG?.DEFAULT_LANGUAGE || "en",
      theme: data.theme || window.CONFIG?.DEFAULT_THEME || "light",
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    try {
      await _db.ref(`users/${uid}/profile`).set(record);
      if (record.username) {
        await reserveUsername(record.username, uid, record.email);
      }
      return { success: true, profile: record };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  async function updateUserProfile(uid, updates) {
    if (!_available || !uid) return { success: false, reason: "Firebase unavailable" };
    try {
      const safe = { updatedAt: Date.now() };
      const allowed = ["name", "phone", "location", "locationCoords", "defaultCrop", "language", "theme", "avatarUrl"];
      allowed.forEach((k) => {
        if (updates[k] !== undefined) safe[k] = updates[k];
      });
      await _db.ref(`users/${uid}/profile`).update(safe);
      return { success: true };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  // ─── User-Bound Hardware Kit Session (NO Device-ID confusion) ────────────
  async function claimHardwareSession(uid, profile) {
    if (!_available || !uid) return false;
    try {
      await _db.ref("activeHardwareSession").set({
        activeUid: uid,
        activeUserName: profile?.username || profile?.name || profile?.email || "user",
        activeEmail: profile?.email || "",
        updatedAt: Date.now()
      });
      return true;
    } catch (err) {
      console.warn("claimHardwareSession failed:", err.message);
      return false;
    }
  }

  function subscribeActiveSession(callback) {
    if (!_available) return () => {};
    const ref = _db.ref("activeHardwareSession");
    const handler = (snap) => callback(snap.val() || null);
    ref.on("value", handler);
    return () => ref.off("value", handler);
  }

  // ─── User-Scoped Live Sensor (users/{uid}/liveSensor) ─────────────────────
  function subscribeUserLiveSensor(uid, callback) {
    if (!_available || !uid) return () => {};
    const ref = _db.ref(`users/${uid}/liveSensor`);
    const handler = (snap) => callback(snap.val() || null);
    ref.on("value", handler, (err) => console.warn("liveSensor subscription error:", err.message));
    return () => ref.off("value", handler);
  }

  // ─── User-Scoped Sensor Readings (users/{uid}/sensorReadings) ─────────────
  async function saveReading(uid, reading) {
    if (!_available || !uid) return { success: false, reason: "Firebase unavailable" };
    try {
      const ref = _db.ref(`users/${uid}/sensorReadings`).push();
      const payload = {
        nitrogen: Number(reading.nitrogen) || 0,
        phosphorus: Number(reading.phosphorus) || 0,
        potassium: Number(reading.potassium) || 0,
        temperature: reading.temperature !== undefined && reading.temperature !== null ? Number(reading.temperature) : null,
        humidity: reading.humidity !== undefined && reading.humidity !== null ? Number(reading.humidity) : null,
        mode: reading.mode === "soil" ? "soil" : "slurry",
        source: (reading.source === "esp32" || reading.source === "sensor") ? "esp32" : "manual",
        crop: reading.crop || "",
        soilType: reading.soilType || "",
        location: reading.location || "",
        timestamp: Number(reading.timestamp) || Date.now()
      };
      await ref.set(payload);
      return { success: true, id: ref.key, data: payload };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  async function loadReadings(uid, limit = 300) {
    if (!_available || !uid) return [];
    try {
      const snap = await _db.ref(`users/${uid}/sensorReadings`).limitToLast(limit).once("value");
      const raw = snap.val() || {};
      const list = Object.entries(raw).map(([id, r]) => ({ id, ...r }));
      list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      return list;
    } catch (err) {
      console.warn("loadReadings failed:", err.message);
      return [];
    }
  }

  async function deleteReading(uid, readingId) {
    if (!_available || !uid || !readingId) return false;
    try {
      await _db.ref(`users/${uid}/sensorReadings/${readingId}`).remove();
      return true;
    } catch {
      return false;
    }
  }

  // ─── Analysis History (users/{uid}/analysisHistory) ──────────────────────
  async function saveAnalysis(uid, analysis) {
    if (!_available || !uid) return { success: false };
    try {
      const ref = _db.ref(`users/${uid}/analysisHistory`).push();
      const payload = { ...analysis, timestamp: analysis.timestamp || Date.now() };
      await ref.set(payload);
      return { success: true, id: ref.key, data: payload };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  async function loadAnalyses(uid, limit = 100) {
    if (!_available || !uid) return [];
    try {
      const snap = await _db.ref(`users/${uid}/analysisHistory`).limitToLast(limit).once("value");
      const raw = snap.val() || {};
      const list = Object.entries(raw).map(([id, a]) => ({ id, ...a }));
      list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      return list;
    } catch {
      return [];
    }
  }

  // ─── Camera / Gallery Crop & Sample Scans (users/{uid}/cropScans) ────────
  async function saveCropScan(uid, scan) {
    if (!_available || !uid) return { success: false };
    try {
      const ref = _db.ref(`users/${uid}/cropScans`).push();
      const payload = {
        imageUrls: Array.isArray(scan.imageUrls) ? scan.imageUrls.slice(0, 5) : (scan.imageDataUrl ? [scan.imageDataUrl] : []),
        imageDataUrl: (Array.isArray(scan.imageUrls) && scan.imageUrls[0]) ? scan.imageUrls[0] : (scan.imageDataUrl || ""),
        sampleType: scan.sampleType || "crop",
        cropId: scan.cropId || "",
        cropName: scan.cropName || "",
        location: scan.location || "",
        npk: scan.npk || null,
        aiSummary: scan.aiSummary || "",
        timestamp: Date.now()
      };
      await ref.set(payload);
      return { success: true, id: ref.key, data: payload };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  async function loadCropScans(uid, limit = 30) {
    if (!_available || !uid) return [];
    try {
      const snap = await _db.ref(`users/${uid}/cropScans`).limitToLast(limit).once("value");
      const raw = snap.val() || {};
      const list = Object.entries(raw).map(([id, s]) => ({ id, ...s }));
      list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      return list;
    } catch {
      return [];
    }
  }

  // ─── Admin RTDB Queries & Direct Approvals ───────────────────────────────
  async function adminGetAllUsersNode() {
    if (!_available) return {};
    try {
      const snap = await _db.ref("users").once("value");
      return snap.val() || {};
    } catch (err) {
      console.warn("adminGetAllUsersNode failed:", err.message);
      return {};
    }
  }

  async function adminSetUserProfileStatus(targetUid, updates) {
    if (!_available || !targetUid) return { success: false };
    try {
      await _db.ref(`users/${targetUid}/profile`).update({
        ...updates,
        updatedAt: Date.now()
      });
      return { success: true };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  async function getSystemSettings() {
    if (!_available) return null;
    try {
      const snap = await _db.ref("admin/settings").once("value");
      return snap.val();
    } catch {
      return null;
    }
  }

  async function saveSystemSettings(settings) {
    if (!_available) return { success: false };
    try {
      await _db.ref("admin/settings").update({ ...settings, updatedAt: Date.now() });
      return { success: true };
    } catch (err) {
      return { success: false, reason: err.message };
    }
  }

  async function callFunction(name, data = {}) {
    if (!_available || !_functions) throw new Error("Cloud Functions unavailable.");
    const fn = _functions.httpsCallable(name);
    const res = await fn(data);
    return res.data;
  }

  return {
    init,
    getAuth,
    getDB,
    getFunctions,
    isAvailable,
    resolveUsername,
    reserveUsername,
    getUserProfile,
    createUserProfile,
    updateUserProfile,
    claimHardwareSession,
    subscribeActiveSession,
    subscribeUserLiveSensor,
    saveReading,
    loadReadings,
    deleteReading,
    saveAnalysis,
    loadAnalyses,
    saveCropScan,
    loadCropScans,
    adminGetAllUsersNode,
    adminSetUserProfileStatus,
    getSystemSettings,
    saveSystemSettings,
    callFunction
  };
})();

window.FirebaseDB = FirebaseDB;
