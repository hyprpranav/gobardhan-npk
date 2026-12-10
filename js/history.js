/**
 * GoBARDHAN — 100% Firebase-Backed History & Scans Module (Zero localStorage)
 * All sensor readings, analyses, and camera/gallery scans live under users/{uid}/.
 */

const History = (() => {
  let _memReadings = [];
  let _memAnalyses = [];
  let _memScans = [];

  function _uid() {
    return window.Auth?.getSession?.()?.uid || null;
  }

  async function addReading(reading) {
    const uid = _uid();
    if (!uid) throw new Error("Sign in required to save readings.");

    const res = await window.FirebaseDB.saveReading(uid, reading);
    if (!res.success) throw new Error(res.reason || "Failed to save reading to Firebase.");

    const entry = { id: res.id, ...res.data };
    _memReadings.unshift(entry);
    return entry;
  }

  async function getAll(filters = {}) {
    const uid = _uid();
    if (!uid) return [];

    let data = await window.FirebaseDB.loadReadings(uid, window.CONFIG?.MAX_HISTORY_RECORDS || 300);
    _memReadings = data;

    if (filters.mode) data = data.filter((r) => (r.mode || "slurry") === filters.mode);
    if (filters.crop) data = data.filter((r) => r.crop === filters.crop);
    if (filters.source) {
      data = data.filter((r) => {
        const s = r.source === "sensor" ? "esp32" : r.source;
        const t = filters.source === "sensor" ? "esp32" : filters.source;
        return s === t;
      });
    }
    if (filters.dateFrom) data = data.filter((r) => r.timestamp >= filters.dateFrom);
    if (filters.dateTo) data = data.filter((r) => r.timestamp <= filters.dateTo);
    return data;
  }

  async function getLatestByMode(mode) {
    const list = await getAll({ mode });
    return list[0] || null;
  }

  async function deleteReading(id) {
    const uid = _uid();
    if (!uid || !id) return false;
    const ok = await window.FirebaseDB.deleteReading(uid, id);
    if (ok) _memReadings = _memReadings.filter((r) => r.id !== id);
    return ok;
  }

  async function saveAnalysis(analysis) {
    const uid = _uid();
    if (!uid) throw new Error("Sign in required.");
    const res = await window.FirebaseDB.saveAnalysis(uid, analysis);
    if (!res.success) throw new Error(res.reason || "Failed to save analysis.");
    const rec = { id: res.id, ...res.data };
    _memAnalyses.unshift(rec);
    return rec;
  }

  async function getAnalyses(limit = 50) {
    const uid = _uid();
    if (!uid) return [];
    _memAnalyses = await window.FirebaseDB.loadAnalyses(uid, limit);
    return _memAnalyses;
  }

  async function saveCropScan(scan) {
    const uid = _uid();
    if (!uid) throw new Error("Sign in required.");
    const res = await window.FirebaseDB.saveCropScan(uid, scan);
    if (!res.success) throw new Error(res.reason || "Failed to save scan.");
    const rec = { id: res.id, ...res.data };
    _memScans.unshift(rec);
    return rec;
  }

  async function getCropScans(limit = 20) {
    const uid = _uid();
    if (!uid) return [];
    _memScans = await window.FirebaseDB.loadCropScans(uid, limit);
    return _memScans;
  }

  function exportCSV(data) {
    const headers = [
      "Date", "Time", "Sample Type", "N (mg/kg)", "P (mg/kg)", "K (mg/kg)",
      "Temperature (C)", "Humidity (%)", "Crop", "Source"
    ];
    const rows = data.map((r) => {
      const d = new Date(r.timestamp);
      return [
        d.toLocaleDateString("en-IN"),
        d.toLocaleTimeString("en-IN"),
        (r.mode || "slurry").toUpperCase(),
        r.nitrogen,
        r.phosphorus,
        r.potassium,
        r.temperature !== null && r.temperature !== undefined ? r.temperature : "",
        r.humidity !== null && r.humidity !== undefined ? r.humidity : "",
        r.crop || "",
        r.source || "manual"
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = window.CONFIG?.HISTORY_EXPORT_FILENAME || "gobardhan-npk-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function count() {
    return _memReadings.length;
  }

  return {
    addReading,
    getAll,
    getLatestByMode,
    deleteReading,
    saveAnalysis,
    getAnalyses,
    saveCropScan,
    getCropScans,
    exportCSV,
    count
  };
})();

window.History = History;
