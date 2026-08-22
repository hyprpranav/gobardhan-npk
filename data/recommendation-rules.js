/**
 * GoBARDHAN NPK — Recommendation Engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Architecture:
 *   NPK Input → Crop Dataset → Difference Analysis → Classification
 *   → Nutrient Source Suggestion → Confidence Score → Explanation
 *
 * This is a rule-based engine. An ML model adapter is prepared at the bottom.
 *
 * DISCLAIMER: This is a decision-support tool. Not a field application prescription.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Status Classification ────────────────────────────────────────────────────
function classifyNutrient(value, thresholds) {
    if (value === null || value === undefined || isNaN(value)) return "nodata";
    if (value < thresholds.low) return "low";
    if (value > thresholds.high) return "high";
    return "optimal";
}

// ─── Confidence Calculator ────────────────────────────────────────────────────
function calcConfidence({ crop, soilType, growthStage, hasAllNPK }) {
    let score = 0.50; // base
    if (crop) score += 0.20;
    if (hasAllNPK) score += 0.15;
    if (soilType) score += 0.10;
    if (growthStage) score += 0.05;
    return Math.min(score, 0.95); // cap at 95%
}

function confidenceLabel(score) {
    if (score >= 0.80) return "High";
    if (score >= 0.60) return "Medium";
    return "Low";
}

// ─── Simple Explanation Builder ───────────────────────────────────────────────
function buildExplanation(nutrientName, status, cropName) {
    const n = nutrientName;
    const c = cropName;
    switch (status) {
        case "low": return `${n} appears low for the ${c} reference. Consider evaluating a ${n.toLowerCase()} source.`;
        case "high": return `${n} appears high compared to the ${c} reference. No additional ${n.toLowerCase()} source is indicated.`;
        case "optimal": return `${n} is at an adequate level for ${c}.`;
        case "nodata": return `${n} data is not available.`;
        default: return "";
    }
}

// ─── Enrichment Suggestion ────────────────────────────────────────────────────
function enrichmentSuggestion(status, nutrientKey, cropData) {
    if (status !== "low") return null;
    const ref = cropData.fertilizerReferences.find(f => f.nutrient === nutrientKey);
    return ref ? ref.sources : [];
}

// ─── Crop Comparison (rank crops by slurry suitability) ──────────────────────
function compareCropSuitability(npk, crops) {
    return crops.map(crop => {
        const nStatus = classifyNutrient(npk.nitrogen, crop.slurryThresholds.nitrogen);
        const pStatus = classifyNutrient(npk.phosphorus, crop.slurryThresholds.phosphorus);
        const kStatus = classifyNutrient(npk.potassium, crop.slurryThresholds.potassium);

        const deficient = [nStatus, pStatus, kStatus].filter(s => s === "low").length;
        const optimal = [nStatus, pStatus, kStatus].filter(s => s === "optimal").length;
        const excess = [nStatus, pStatus, kStatus].filter(s => s === "high").length;

        let suitability;
        if (optimal === 3) suitability = "Best Match";
        else if (deficient === 0) suitability = "Good Match";
        else if (deficient === 1) suitability = "Needs Minor Enrichment";
        else if (deficient === 2) suitability = "Needs Enrichment";
        else suitability = "High Enrichment Needed";

        return {
            crop: crop.name,
            cropId: crop.id,
            icon: crop.icon,
            nStatus, pStatus, kStatus,
            optimal, deficient, excess,
            suitability,
            score: optimal * 3 - deficient * 2 - excess
        };
    }).sort((a, b) => b.score - a.score);
}

// ─── Main Rule-Based Recommendation Engine ────────────────────────────────────
function ruleBasedRecommendation(input) {
    /*
     * input = {
     *   nitrogen:    Number,
     *   phosphorus:  Number,
     *   potassium:   Number,
     *   cropId:      String,
     *   soilType:    String | null,
     *   growthStage: String | null
     * }
     */

    const crop = getCropById(input.cropId);
    if (!crop) {
        return { error: "Crop not found. Please select a valid crop." };
    }

    const npk = {
        nitrogen: Number(input.nitrogen),
        phosphorus: Number(input.phosphorus),
        potassium: Number(input.potassium)
    };

    const hasAllNPK = !isNaN(npk.nitrogen) && !isNaN(npk.phosphorus) && !isNaN(npk.potassium);

    const nStatus = classifyNutrient(npk.nitrogen, crop.slurryThresholds.nitrogen);
    const pStatus = classifyNutrient(npk.phosphorus, crop.slurryThresholds.phosphorus);
    const kStatus = classifyNutrient(npk.potassium, crop.slurryThresholds.potassium);

    const confidence = calcConfidence({
        crop: crop.id,
        soilType: input.soilType,
        growthStage: input.growthStage,
        hasAllNPK
    });

    // Enrichment suggestions
    const enrichment = [];
    if (nStatus === "low") {
        enrichment.push({
            nutrient: "Nitrogen (N)",
            nutrientKey: "N",
            reason: buildExplanation("Nitrogen", nStatus, crop.name),
            sources: enrichmentSuggestion(nStatus, "N", crop)
        });
    }
    if (pStatus === "low") {
        enrichment.push({
            nutrient: "Phosphorus (P)",
            nutrientKey: "P",
            reason: buildExplanation("Phosphorus", pStatus, crop.name),
            sources: enrichmentSuggestion(pStatus, "P", crop)
        });
    }
    if (kStatus === "low") {
        enrichment.push({
            nutrient: "Potassium (K)",
            nutrientKey: "K",
            reason: buildExplanation("Potassium", kStatus, crop.name),
            sources: enrichmentSuggestion(kStatus, "K", crop)
        });
    }

    // Overall summary
    const deficients = [
        nStatus === "low" ? "Nitrogen" : null,
        pStatus === "low" ? "Phosphorus" : null,
        kStatus === "low" ? "Potassium" : null
    ].filter(Boolean);

    let summary;
    if (deficients.length === 0) {
        summary = `Slurry nutrient levels appear adequate or above for ${crop.name}. No immediate enrichment indicated based on reference data.`;
    } else {
        summary = `${deficients.join(" and ")} ${deficients.length > 1 ? "appear" : "appears"} low for ${crop.name}. Enrichment may be considered after validating soil requirements.`;
    }

    return {
        engine: "rule-based",
        engineLabel: "Reference-Based Rule Analysis",
        aiStatus: "AI Model: Not Yet Trained",
        crop: crop.name,
        cropId: crop.id,
        timestamp: Date.now(),
        npk: { ...npk },
        nutrientStatus: { N: nStatus, P: pStatus, K: kStatus },
        enrichment,
        summary,
        confidence: Math.round(confidence * 100),
        confidenceLabel: confidenceLabel(confidence),
        cropReference: crop.recommendation_kg_ha,
        sources: crop.sources,
        disclaimer: "Recommendation is based on available NPK readings and reference crop nutrient requirements. Soil-test-based recommendations should be preferred before field application.",
        validate: "Validate fertilizer compatibility, dose and soil requirement with a qualified agricultural expert or soil test before application."
    };
}

// ─── AI Model Adapter (future) ────────────────────────────────────────────────
// When an ML model is available, replace the body below.
// Do NOT rewrite the rest of the application.
function aiRecommendationEngine(input) {
    // Placeholder: route to rule engine until model is trained
    const result = ruleBasedRecommendation(input);
    result.engine = "rule-based-adapter";
    result.aiStatus = "AI Model: Not Yet Trained — using rule-based fallback.";
    return result;
}

// ─── Main export ──────────────────────────────────────────────────────────────
function recommendationEngine(input) {
    const cfg = window.CONFIG?.ENGINE;
    if (cfg && cfg.mode === "ml-model" && cfg.modelVersion) {
        return aiRecommendationEngine(input);
    }
    return ruleBasedRecommendation(input);
}

window.recommendationEngine = recommendationEngine;
window.ruleBasedRecommendation = ruleBasedRecommendation;
window.compareCropSuitability = compareCropSuitability;
window.classifyNutrient = classifyNutrient;
window.confidenceLabel = confidenceLabel;
