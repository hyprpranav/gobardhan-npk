/**
 * GoBARDHAN NPK — Training Data Structure
 * ─────────────────────────────────────────────────────────────────────────────
 * PURPOSE: This file defines the data schema for future ML model training.
 * Current status: No model trained. Rule-based engine is active.
 *
 * When sufficient real-world readings are collected, this dataset can be used
 * to train a classification or regression model for nutrient recommendations.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Schema definition ────────────────────────────────────────────────────────
/**
 * Training record schema:
 * {
 *   id:              String   — unique record ID
 *   timestamp:       Number   — Unix ms timestamp
 *   crop:            String   — crop name (e.g., "Rice")
 *   soilType:        String   — soil classification
 *   location:        String   — field/region identifier
 *   growthStage:     String   — crop growth stage
 *   nitrogen:        Number   — measured N in mg/kg
 *   phosphorus:      Number   — measured P in mg/kg
 *   potassium:       Number   — measured K in mg/kg
 *   nutrientStatus:  Object   — { N: "low"|"optimal"|"high", P: ..., K: ... }
 *   fertilizerInput: Object   — what was applied (if known)
 *   expectedResponse:String   — observed crop response (if available)
 *   source:          String   — "sensor" | "manual" | "lab"
 *   confidence:      Number   — 0–1, data quality indicator
 *   notes:           String   — optional field notes
 * }
 */

// ─── Example entry (for reference) ───────────────────────────────────────────
const TRAINING_DATA_EXAMPLE = [
    {
        id: "TRN-001",
        timestamp: 1755648000000,
        crop: "Rice",
        soilType: "loamy",
        location: "Tamil Nadu, India",
        growthStage: "vegetative",
        nitrogen: 115,
        phosphorus: 38,
        potassium: 72,
        nutrientStatus: { N: "optimal", P: "optimal", K: "optimal" },
        fertilizerInput: { N_added: 0, P_added: 0, K_added: 0 },
        expectedResponse: "Good vegetative growth, no deficiency symptoms observed.",
        source: "sensor",
        confidence: 0.85,
        notes: "Reference record — GoBARDHAN Plot A"
    }
];

// ─── Training data store (populated from localStorage or Firebase) ─────────────
const TrainingData = {
    _store: [],

    /**
     * Add a new training record.
     * @param {Object} record - Following the schema above.
     */
    add(record) {
        const entry = {
            id: record.id || `TRN-${Date.now()}`,
            timestamp: record.timestamp || Date.now(),
            crop: record.crop || "",
            soilType: record.soilType || "",
            location: record.location || "",
            growthStage: record.growthStage || "",
            nitrogen: Number(record.nitrogen) || 0,
            phosphorus: Number(record.phosphorus) || 0,
            potassium: Number(record.potassium) || 0,
            nutrientStatus: record.nutrientStatus || {},
            fertilizerInput: record.fertilizerInput || {},
            expectedResponse: record.expectedResponse || "",
            source: record.source || "manual",
            confidence: record.confidence || 0.5,
            notes: record.notes || ""
        };
        this._store.push(entry);
        this._save();
        return entry;
    },

    getAll() { return [...this._store]; },
    count() { return this._store.length; },

    _save() {
        try {
            localStorage.setItem("gobardhan_training_data", JSON.stringify(this._store));
        } catch (e) {
            console.warn("TrainingData: Could not save to localStorage", e);
        }
    },

    _load() {
        try {
            const raw = localStorage.getItem("gobardhan_training_data");
            if (raw) this._store = JSON.parse(raw);
        } catch (e) {
            console.warn("TrainingData: Could not load from localStorage", e);
        }
    },

    exportJSON() {
        return JSON.stringify(this._store, null, 2);
    }
};

TrainingData._load();

window.TrainingData = TrainingData;
window.TRAINING_DATA_EXAMPLE = TRAINING_DATA_EXAMPLE;
