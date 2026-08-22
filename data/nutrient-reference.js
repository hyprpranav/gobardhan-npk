/**
 * GoBARDHAN NPK — Nutrient Reference Data
 * ─────────────────────────────────────────────────────────────────────────────
 * Provides reference ranges for interpreting slurry NPK measurements.
 *
 * IMPORTANT DISCLAIMER:
 *   - These ranges are indicative only and should NOT be used as definitive
 *     soil-fertility assessments.
 *   - Actual crop requirements depend on soil test results, variety, irrigation,
 *     season, and local conditions.
 *   - Always consult a qualified agronomist before field application.
 *
 * Sources: TNAU, ICAR, published agronomic literature.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const NUTRIENT_REFERENCE = {

    // ─── Slurry Nutrient Interpretation (mg/kg) ─────────────────────────────
    // Indicative interpretation of digested biogas slurry NPK values.
    // These thresholds are for RELATIVE comparison within the platform,
    // not absolute soil fertility categories.

    slurry: {
        nitrogen: {
            low: { max: 80, label: "Low", description: "Slurry may benefit from nitrogen supplementation." },
            adequate: { min: 80, max: 200, label: "Adequate", description: "Typical nitrogen range for digested slurry." },
            high: { min: 200, label: "High", description: "High nitrogen content — assess crop requirement carefully." }
        },
        phosphorus: {
            low: { max: 25, label: "Low", description: "Slurry shows low phosphorus. Consider P supplementation." },
            adequate: { min: 25, max: 80, label: "Adequate", description: "Typical phosphorus range for digested slurry." },
            high: { min: 80, label: "High", description: "High phosphorus — evaluate crop uptake capacity." }
        },
        potassium: {
            low: { max: 40, label: "Low", description: "Low potassium. May need supplementation for K-demanding crops." },
            adequate: { min: 40, max: 120, label: "Adequate", description: "Adequate potassium range for most crops." },
            high: { min: 120, label: "High", description: "High potassium — usually beneficial but monitor salt index." }
        }
    },

    // ─── Units ──────────────────────────────────────────────────────────────
    units: {
        slurry: "mg/kg",
        cropFertilizer: "kg/ha"
    },

    // ─── General Notes ────────────────────────────────────────────────────────
    notes: [
        "Nutrient concentrations in biogas slurry vary with feedstock composition (cattle dung, food waste, etc.).",
        "Digested slurry generally has higher plant-available nitrogen (NH4-N) than raw manure.",
        "Slurry NPK values should not be directly compared to soil test values without conversion.",
        "Application rate must consider soil nutrient status, crop need, and regulatory limits.",
        "Slurry quality improves with longer digestion retention time."
    ],

    // ─── Reference to Crop Comparison ────────────────────────────────────────
    referenceNote: "Crop comparisons use relative thresholds derived from published TNAU/ICAR fertilizer recommendations. They are indicative of nutrient adequacy relative to the selected crop's reference requirement, not absolute soil fertility ratings."
};

// ─── Helper: classify a nutrient value using general slurry reference ──────
function classifySlurryNutrient(nutrient, value) {
    const ref = NUTRIENT_REFERENCE.slurry[nutrient];
    if (!ref || value === null || value === undefined || isNaN(value)) return "nodata";
    if (value < ref.low.max) return "low";
    if (value > ref.high.min) return "high";
    return "optimal";
}

window.NUTRIENT_REFERENCE = NUTRIENT_REFERENCE;
window.classifySlurryNutrient = classifySlurryNutrient;
