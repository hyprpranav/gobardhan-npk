/**
 * GoBARDHAN — Agronomic Recommendation & Soil/Slurry Comparison Engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Architecture:
 *   Soil + Slurry NPK Input → Crop Dataset → Gap & Ratio Analysis
 *   → Classification → Enrichment References → Plain-Language Summary
 *
 * IMPORTANT:
 *   - No calibrated ML model is trained yet; do NOT fabricate accuracy %.
 *   - Never treat slurry as a complete fertilizer without lab verification.
 *   - Never prescribe chemical fertilizer dosages solely from NPK probe values.
 * ─────────────────────────────────────────────────────────────────────────────
 */

function classifyNutrient(value, thresholds) {
  if (value === null || value === undefined || isNaN(value) || !thresholds) return "nodata";
  if (value < thresholds.low) return "low";
  if (value > thresholds.high) return "high";
  return "optimal";
}

function computeNPKRatio(n, p, k) {
  const vals = [Number(n) || 0, Number(p) || 0, Number(k) || 0];
  const positives = vals.filter((v) => v > 0);
  if (!positives.length) return "— : — : —";
  const base = Math.min(...positives);
  return vals.map((v) => (v === 0 ? "0" : (v / base).toFixed(1).replace(/\.0$/, ""))).join(" : ");
}

function buildExplanation(nutrientName, status, cropName) {
  switch (status) {
    case "low":
      return `${nutrientName} appears below the indicative reference range for ${cropName}.`;
    case "high":
      return `${nutrientName} appears above the indicative reference range for ${cropName}; monitor application carefully.`;
    case "optimal":
      return `${nutrientName} falls within the indicative adequate range for ${cropName}.`;
    default:
      return `${nutrientName} data is not available.`;
  }
}

function enrichmentSuggestion(status, nutrientKey, cropData) {
  if (status !== "low") return null;
  const ref = cropData.fertilizerReferences.find((f) => f.nutrient === nutrientKey);
  return ref ? ref.sources : [];
}

function compareCropSuitability(npk, crops) {
  return crops.map((crop) => {
    const nStatus = classifyNutrient(npk.nitrogen, crop.slurryThresholds.nitrogen);
    const pStatus = classifyNutrient(npk.phosphorus, crop.slurryThresholds.phosphorus);
    const kStatus = classifyNutrient(npk.potassium, crop.slurryThresholds.potassium);

    const deficient = [nStatus, pStatus, kStatus].filter((s) => s === "low").length;
    const optimal = [nStatus, pStatus, kStatus].filter((s) => s === "optimal").length;
    const excess = [nStatus, pStatus, kStatus].filter((s) => s === "high").length;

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
      region: crop.region,
      nStatus, pStatus, kStatus,
      optimal, deficient, excess,
      suitability,
      score: optimal * 3 - deficient * 2 - excess
    };
  }).sort((a, b) => b.score - a.score);
}

function ruleBasedRecommendation(input) {
  const lookupCrop = window.getCropById || getCropById;
  const crop = lookupCrop(input.cropId);
  if (!crop) return { error: "Crop not found. Please select a valid crop." };

  const npk = {
    nitrogen: Number(input.nitrogen),
    phosphorus: Number(input.phosphorus),
    potassium: Number(input.potassium)
  };

  const nStatus = classifyNutrient(npk.nitrogen, crop.slurryThresholds.nitrogen);
  const pStatus = classifyNutrient(npk.phosphorus, crop.slurryThresholds.phosphorus);
  const kStatus = classifyNutrient(npk.potassium, crop.slurryThresholds.potassium);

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

  const deficients = [
    nStatus === "low" ? "Nitrogen" : null,
    pStatus === "low" ? "Phosphorus" : null,
    kStatus === "low" ? "Potassium" : null
  ].filter(Boolean);

  const summary = deficients.length === 0
    ? `Measured nutrient levels fall within or above the indicative slurry reference range for ${crop.name}. Confirm soil status with a laboratory test before field application.`
    : `${deficients.join(" and ")} ${deficients.length > 1 ? "appear" : "appears"} low relative to the ${crop.name} reference. Evaluate enrichment options after laboratory soil verification.`;

  return {
    engine: "rule-based",
    engineLabel: "Reference-Based Rule Analysis",
    aiStatus: "AI Model: Not Yet Trained (Rule Engine Active)",
    confidenceAvailable: false,
    confidence: null,
    confidenceLabel: "Not Calibrated (Rule-Based)",
    crop: crop.name,
    cropId: crop.id,
    timestamp: Date.now(),
    npk: { ...npk },
    ratio: computeNPKRatio(npk.nitrogen, npk.phosphorus, npk.potassium),
    nutrientStatus: { N: nStatus, P: pStatus, K: kStatus },
    enrichment,
    summary,
    cropReference: crop.recommendation_kg_ha,
    sources: crop.sources,
    disclaimer: "Indicative sensor comparison only. Do not treat slurry as a complete fertilizer without laboratory verification, and do not prescribe fertilizer quantities from NPK probe readings alone.",
    validate: "Verify exact fertilizer dosage and soil health via a certified laboratory soil test and agronomist."
  };
}

/**
 * Unified Soil + Slurry Comparison Calculator (for calculate.html)
 */
function compareSoilAndSlurry({ slurry, soil, cropId, soilType, growthStage }) {
  const lookupCrop = window.getCropById || getCropById;
  const crop = lookupCrop(cropId);
  if (!crop) return { error: "Please select a valid crop." };

  const sl = {
    nitrogen: Number(slurry?.nitrogen) || 0,
    phosphorus: Number(slurry?.phosphorus) || 0,
    potassium: Number(slurry?.potassium) || 0
  };
  const so = {
    nitrogen: Number(soil?.nitrogen) || 0,
    phosphorus: Number(soil?.phosphorus) || 0,
    potassium: Number(soil?.potassium) || 0
  };

  const slurryStatus = {
    N: classifyNutrient(sl.nitrogen, crop.slurryThresholds.nitrogen),
    P: classifyNutrient(sl.phosphorus, crop.slurryThresholds.phosphorus),
    K: classifyNutrient(sl.potassium, crop.slurryThresholds.potassium)
  };
  const soilStatus = {
    N: classifyNutrient(so.nitrogen, crop.slurryThresholds.nitrogen),
    P: classifyNutrient(so.phosphorus, crop.slurryThresholds.phosphorus),
    K: classifyNutrient(so.potassium, crop.slurryThresholds.potassium)
  };

  // Indicative gap vs reference low threshold (mg/kg comparison; NOT kg/ha prescription)
  const keys = [
    { key: "nitrogen", sym: "N", label: "Nitrogen" },
    { key: "phosphorus", sym: "P", label: "Phosphorus" },
    { key: "potassium", sym: "K", label: "Potassium" }
  ];

  const comparison = keys.map(({ key, sym, label }) => {
    const targetLow = crop.slurryThresholds[key].low;
    const targetHigh = crop.slurryThresholds[key].high;
    const soilVal = so[key];
    const slurryVal = sl[key];
    const soilDeficit = Math.max(0, targetLow - soilVal);
    // Indicative potential contribution: slurry concentration compared against soil deficit
    const potentialContribution = slurryVal > 0 ? Math.min(soilDeficit, Math.round(slurryVal * 0.5)) : 0;
    const remainingGap = Math.max(0, soilDeficit - potentialContribution);

    return {
      sym,
      label,
      soilVal,
      slurryVal,
      targetRange: `${targetLow}–${targetHigh} mg/kg`,
      soilStatus: soilStatus[sym],
      slurryStatus: slurryStatus[sym],
      soilDeficit,
      potentialContribution,
      remainingGap
    };
  });

  const cropsList = window.CROPS || CROPS;
  const suitList = compareCropSuitability(sl, cropsList);
  const selectedSuit = suitList.find((c) => c.cropId === crop.id);

  const enrichment = comparison
    .filter((c) => c.remainingGap > 0 || c.slurryStatus === "low")
    .map((c) => ({
      nutrient: `${c.label} (${c.sym})`,
      nutrientKey: c.sym,
      gap: c.remainingGap,
      sources: enrichmentSuggestion("low", c.sym, crop) || []
    }));

  return {
    crop,
    soilType: soilType || null,
    growthStage: growthStage || null,
    slurry: sl,
    soil: so,
    slurryRatio: computeNPKRatio(sl.nitrogen, sl.phosphorus, sl.potassium),
    soilRatio: computeNPKRatio(so.nitrogen, so.phosphorus, so.potassium),
    slurryStatus,
    soilStatus,
    comparison,
    suitability: selectedSuit?.suitability || "Evaluated",
    enrichment,
    cropReference: crop.recommendation_kg_ha,
    sources: crop.sources
  };
}

function aiRecommendationEngine(input) {
  const result = ruleBasedRecommendation(input);
  result.engine = "rule-based-adapter";
  return result;
}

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
window.compareSoilAndSlurry = compareSoilAndSlurry;
window.classifyNutrient = classifyNutrient;
window.computeNPKRatio = computeNPKRatio;
