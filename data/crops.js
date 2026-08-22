/**
 * GoBARDHAN NPK — Crop Reference Dataset
 * ─────────────────────────────────────────────────────────────────────────────
 * IMPORTANT NOTES:
 *   - Values represent crop-fertilizer dosage recommendations (kg/ha), NOT
 *     absolute soil/slurry concentration targets.
 *   - Slurry NPK (mg/kg) is compared proportionally to identify relative
 *     deficiency, adequacy, or excess.
 *   - Sources: TNAU Crop Production Guide, ICAR publications.
 *   - Always consult a qualified agronomist before field application.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CROPS = [
    {
        id: "rice",
        name: "Rice",
        localName: "நெல்",
        scientificName: "Oryza sativa",
        icon: "🌾",
        region: "Tamil Nadu / South India",
        referenceType: "TNAU Crop Production Guide — Blanket Recommendation",
        soilTypes: ["loamy", "clay", "alluvial"],
        growthStages: ["nursery", "vegetative", "tillering", "reproductive", "maturity"],

        // Fertilizer recommendation (kg/ha) — N : P₂O₅ : K₂O
        // Context: Irrigated rice, blanket recommendation where soil test unavailable
        recommendation_kg_ha: {
            N: 120, P2O5: 60, K2O: 60,
            note: "Blanket recommendation. Adjust based on soil test."
        },

        // Relative thresholds used for slurry comparison
        // Low / Adequate / High breakpoints in mg/kg slurry concentration
        // Derived proportionally from TNAU recommendations for indicative purposes
        slurryThresholds: {
            nitrogen: { low: 80, high: 160 },
            phosphorus: { low: 25, high: 80 },
            potassium: { low: 40, high: 100 }
        },

        fertilizerReferences: [
            { nutrient: "N", sources: ["Urea", "Ammonium sulphate", "Neem-coated urea", "Azolla biofertilizer (supplementary)"] },
            { nutrient: "P", sources: ["Single super phosphate (SSP)", "Di-ammonium phosphate (DAP)", "Rock phosphate (acidic soils)"] },
            { nutrient: "K", sources: ["Muriate of potash (MOP)", "Sulphate of potash (SOP)", "Greensand (organic supplement)"] }
        ],

        sources: [
            { title: "TNAU Crop Production Guide — Rice", url: "https://agritech.tnau.ac.in/agriculture/agri_nutrientmgt_rice.html", accessed: "2026" },
            { title: "ICAR Nutrient Management in Rice", url: "https://www.icar.org.in", accessed: "2026" }
        ]
    },

    {
        id: "sugarcane",
        name: "Sugarcane",
        localName: "கரும்பு",
        scientificName: "Saccharum officinarum",
        icon: "🎋",
        region: "Tamil Nadu / South India",
        referenceType: "TNAU Expert System — Plant Crop Recommendation",
        soilTypes: ["loamy", "sandy-loam", "red"],
        growthStages: ["germination", "tillering", "grand_growth", "maturation"],

        // TNAU references include: 275:62.5:112.5 kg/ha for specific plant-crop context
        // Another TNAU set: 300:100:200 kg/ha for certain conditions
        recommendation_kg_ha: {
            N: 275, P2O5: 62.5, K2O: 112.5,
            note: "Plant-crop context. Refer TNAU Expert System for ratoon recommendations."
        },

        slurryThresholds: {
            nitrogen: { low: 170, high: 320 },
            phosphorus: { low: 30, high: 90 },
            potassium: { low: 70, high: 160 }
        },

        fertilizerReferences: [
            { nutrient: "N", sources: ["Urea", "Ammonium sulphate", "Neem-coated urea", "Press mud compost (organic N supplement)"] },
            { nutrient: "P", sources: ["Single super phosphate (SSP)", "Di-ammonium phosphate (DAP)"] },
            { nutrient: "K", sources: ["Muriate of potash (MOP)", "Sulphate of potash", "Filter cake (organic K supplement)"] }
        ],

        sources: [
            { title: "TNAU Expert System — Sugarcane Nutrient Management", url: "https://agritech.tnau.ac.in/agriculture/agri_nutrientmgt_sugarcane.html", accessed: "2026" },
            { title: "TNAU Crop Production Guide — Sugarcane", url: "https://agritech.tnau.ac.in", accessed: "2026" }
        ]
    },

    {
        id: "maize",
        name: "Maize",
        localName: "மக்காச்சோளம்",
        scientificName: "Zea mays",
        icon: "🌽",
        region: "Tamil Nadu / South India",
        referenceType: "TNAU Recommendation — Irrigated Hybrid Maize",
        soilTypes: ["loamy", "sandy-loam", "red", "alluvial"],
        growthStages: ["germination", "vegetative", "tasseling", "silking", "maturity"],

        recommendation_kg_ha: {
            N: 150, P2O5: 75, K2O: 75,
            note: "Irrigated hybrid maize. Adjust for rainfed/local variety conditions."
        },

        slurryThresholds: {
            nitrogen: { low: 100, high: 200 },
            phosphorus: { low: 35, high: 100 },
            potassium: { low: 50, high: 110 }
        },

        fertilizerReferences: [
            { nutrient: "N", sources: ["Urea", "Neem-coated urea", "Ammonium nitrate", "Azospirillum biofertilizer (supplementary)"] },
            { nutrient: "P", sources: ["Single super phosphate (SSP)", "Di-ammonium phosphate (DAP)", "Phosphobacteria biofertilizer (supplementary)"] },
            { nutrient: "K", sources: ["Muriate of potash (MOP)", "Sulphate of potash"] }
        ],

        sources: [
            { title: "TNAU Crop Production Guide — Maize", url: "https://agritech.tnau.ac.in/agriculture/agri_nutrientmgt_maize.html", accessed: "2026" }
        ]
    },

    {
        id: "sorghum",
        name: "Sorghum",
        localName: "சோளம்",
        scientificName: "Sorghum bicolor",
        icon: "🌿",
        region: "Tamil Nadu / South India",
        referenceType: "TNAU Blanket Recommendation — Soil Test Unavailable",
        soilTypes: ["red", "sandy-loam", "loamy", "black"],
        growthStages: ["germination", "vegetative", "flowering", "grain_filling", "maturity"],

        // TNAU blanket: ~90:45:45 kg/ha N:P₂O₅:K₂O
        recommendation_kg_ha: {
            N: 90, P2O5: 45, K2O: 45,
            note: "Blanket recommendation where soil test is unavailable. Adjust accordingly."
        },

        slurryThresholds: {
            nitrogen: { low: 60, high: 130 },
            phosphorus: { low: 20, high: 70 },
            potassium: { low: 30, high: 75 }
        },

        fertilizerReferences: [
            { nutrient: "N", sources: ["Urea", "Ammonium sulphate", "Azospirillum biofertilizer (supplementary)"] },
            { nutrient: "P", sources: ["Single super phosphate (SSP)", "Rock phosphate", "Phosphobacteria biofertilizer (supplementary)"] },
            { nutrient: "K", sources: ["Muriate of potash (MOP)"] }
        ],

        sources: [
            { title: "TNAU Crop Production Guide — Sorghum", url: "https://agritech.tnau.ac.in/agriculture/agri_nutrientmgt_sorghum.html", accessed: "2026" }
        ]
    },

    {
        id: "wheat",
        name: "Wheat",
        localName: "கோதுமை",
        scientificName: "Triticum aestivum",
        icon: "🌾",
        region: "India (general)",
        referenceType: "TNAU Blanket Recommendation — Soil Test Unavailable",
        soilTypes: ["loamy", "alluvial", "clay"],
        growthStages: ["germination", "vegetative", "jointing", "heading", "maturity"],

        // TNAU blanket: ~80:40:40 kg/ha N:P₂O₅:K₂O
        recommendation_kg_ha: {
            N: 80, P2O5: 40, K2O: 40,
            note: "Blanket recommendation where soil test is unavailable."
        },

        slurryThresholds: {
            nitrogen: { low: 55, high: 115 },
            phosphorus: { low: 18, high: 60 },
            potassium: { low: 28, high: 65 }
        },

        fertilizerReferences: [
            { nutrient: "N", sources: ["Urea", "Ammonium nitrate", "Neem-coated urea"] },
            { nutrient: "P", sources: ["Single super phosphate (SSP)", "Di-ammonium phosphate (DAP)"] },
            { nutrient: "K", sources: ["Muriate of potash (MOP)", "Sulphate of potash"] }
        ],

        sources: [
            { title: "TNAU Crop Production Guide — Wheat", url: "https://agritech.tnau.ac.in/agriculture/agri_nutrientmgt_wheat.html", accessed: "2026" }
        ]
    }
];

// ─── Soil Types Reference ─────────────────────────────────────────────────────
const SOIL_TYPES = [
    { id: "loamy", name: "Loamy", localName: "களிமண் கலந்த மண்" },
    { id: "clay", name: "Clay", localName: "களிமண்" },
    { id: "sandy", name: "Sandy", localName: "மணல் மண்" },
    { id: "sandy-loam", name: "Sandy Loam", localName: "மணல் களிமண்" },
    { id: "red", name: "Red Soil", localName: "சிவப்பு மண்" },
    { id: "black", name: "Black Soil", localName: "கருப்பு மண்" },
    { id: "alluvial", name: "Alluvial", localName: "வண்டல் மண்" }
];

// ─── Growth Stages Reference ──────────────────────────────────────────────────
const GROWTH_STAGES = [
    { id: "germination", name: "Germination / Seedling" },
    { id: "vegetative", name: "Vegetative" },
    { id: "tillering", name: "Tillering" },
    { id: "reproductive", name: "Reproductive / Flowering" },
    { id: "maturity", name: "Maturity / Harvest" }
];

// ─── Utilities ────────────────────────────────────────────────────────────────
function getCropById(id) {
    return CROPS.find(c => c.id === id) || null;
}

function getCropByName(name) {
    return CROPS.find(c => c.name.toLowerCase() === name.toLowerCase()) || null;
}

// Make globally available
window.CROPS = CROPS;
window.SOIL_TYPES = SOIL_TYPES;
window.GROWTH_STAGES = GROWTH_STAGES;
window.getCropById = getCropById;
window.getCropByName = getCropByName;
