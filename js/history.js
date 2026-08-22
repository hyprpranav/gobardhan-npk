/**
 * GoBARDHAN NPK — History Module
 * Handles local + Firebase reading storage and retrieval.
 */

const History = (() => {

    const LS_KEY = "gobardhan_history";
    const MAX = () => window.CONFIG?.MAX_LOCAL_HISTORY || 200;

    function _loadLocal() {
        try {
            return JSON.parse(localStorage.getItem(LS_KEY) || "[]");
        } catch { return []; }
    }

    function _saveLocal(arr) {
        try {
            localStorage.setItem(LS_KEY, JSON.stringify(arr));
        } catch (e) {
            console.warn("History: localStorage full or unavailable", e);
        }
    }

    async function addReading(reading) {
        const entry = {
            id: `R-${Date.now()}`,
            timestamp: reading.timestamp || Date.now(),
            nitrogen: Number(reading.nitrogen) || 0,
            phosphorus: Number(reading.phosphorus) || 0,
            potassium: Number(reading.potassium) || 0,
            crop: reading.crop || "",
            soilType: reading.soilType || "",
            growthStage: reading.growthStage || "",
            source: reading.source || "manual",  // "sensor" | "manual"
            status: reading.status || ""
        };

        // Local
        const all = _loadLocal();
        all.unshift(entry);
        if (all.length > MAX()) all.splice(MAX());
        _saveLocal(all);

        // Firebase (if available)
        if (window.FirebaseDB?.isAvailable()) {
            const result = await window.FirebaseDB.saveReading(entry);
            if (!result.success) console.warn("History: Firebase save failed", result.reason);
        }

        return entry;
    }

    async function getAll(filters = {}) {
        let data = _loadLocal();

        // Firebase sync if available
        if (window.FirebaseDB?.isAvailable()) {
            const fbResult = await window.FirebaseDB.loadHistory();
            if (fbResult.success && fbResult.data.length) {
                // Merge — deduplicate by id
                const fbIds = new Set(fbResult.data.map(r => r.id));
                const merged = [...fbResult.data, ...data.filter(r => !fbIds.has(r.id))];
                data = merged.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
            }
        }

        // Apply filters
        if (filters.crop) data = data.filter(r => r.crop === filters.crop);
        if (filters.source) data = data.filter(r => r.source === filters.source);
        if (filters.dateFrom) data = data.filter(r => r.timestamp >= filters.dateFrom);
        if (filters.dateTo) data = data.filter(r => r.timestamp <= filters.dateTo);

        return data;
    }

    function deleteReading(id) {
        const all = _loadLocal().filter(r => r.id !== id);
        _saveLocal(all);
    }

    function clearAll() {
        _saveLocal([]);
    }

    function exportCSV(data) {
        const headers = ["Date", "Time", "N (mg/kg)", "P (mg/kg)", "K (mg/kg)", "Crop", "Soil", "Growth Stage", "Method", "Status"];
        const rows = data.map(r => {
            const d = new Date(r.timestamp);
            return [
                d.toLocaleDateString("en-IN"),
                d.toLocaleTimeString("en-IN"),
                r.nitrogen,
                r.phosphorus,
                r.potassium,
                r.crop || "",
                r.soilType || "",
                r.growthStage || "",
                r.source || "",
                r.status || ""
            ].join(",");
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
        return _loadLocal().length;
    }

    return { addReading, getAll, deleteReading, clearAll, exportCSV, count };
})();

window.History = History;
