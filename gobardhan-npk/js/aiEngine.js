/**
 * aiEngine.js - Rule-Based Recommendation Engine
 * Structured to be replaced by a trained ML model later.
 */

class AIEngine {
    constructor() {
        this.modelType = "Rule-Based Engine";
    }

    /**
     * Input structure for future model support:
     * {
     *   mode: "soil" | "slurry",
     *   crop: "rice",
     *   nitrogen: 125,
     *   phosphorus: 42,
     *   potassium: 87
     * }
     */
    analyzeNPK(features) {
        const { mode, crop, nitrogen: n, phosphorus: p, potassium: k } = features;

        let targetCrop = cropDataset.find(c => c.key === crop);
        if (!targetCrop) return null;

        // Perform basic rule-based analysis comparing measured vs reference
        let nGap, pGap, kGap;
        let suitability = "Moderate";
        let deficiencies = [];

        if (mode === 'soil') {
            const currentN = soilReferenceData.evaluateN(n);
            const currentP = soilReferenceData.evaluateP(p);
            const currentK = soilReferenceData.evaluateK(k);

            nGap = this._compareLevels(currentN, targetCrop.soilRef.n);
            pGap = this._compareLevels(currentP, targetCrop.soilRef.p);
            kGap = this._compareLevels(currentK, targetCrop.soilRef.k);

            if (nGap === "Low") deficiencies.push("Nitrogen");
            if (pGap === "Low") deficiencies.push("Phosphorus");
            if (kGap === "Low") deficiencies.push("Potassium");

            if (deficiencies.length === 0) suitability = "Suitable";
            else if (deficiencies.length === 3) suitability = "Needs Nutrient Improvement";
            else suitability = "Moderate";

        } else {
            // Slurry comparison
            const ref = targetCrop.slurryRef;
            nGap = n >= ref.n ? "Adequate" : "Low";
            pGap = p >= ref.p ? "Adequate" : "Low";
            kGap = k >= ref.k ? "Adequate" : "Low";

            if (nGap === "Low") deficiencies.push("Nitrogen");
            if (pGap === "Low") deficiencies.push("Phosphorus");
            if (kGap === "Low") deficiencies.push("Potassium");

            if (deficiencies.length === 0) suitability = "Good Match";
            else if (deficiencies.length === 3) suitability = "Needs Enrichment";
            else suitability = "Moderate";
        }

        return {
            crop: targetCrop.name,
            suitability: suitability,
            deficiencies: deficiencies,
            gaps: { n: nGap, p: pGap, k: kGap },
            confidence: this.calculateConfidence(),
            explanation: `Current NPK values show a ${suitability.toLowerCase()} match with the selected crop reference.`
        };
    }

    _compareLevels(measured, required) {
        const levels = { "Low": 1, "Moderate": 2, "High": 3 };
        let m = levels[measured] || 1;
        let r = levels[required] || 2;
        if (m >= r) return "Adequate";
        return "Low";
    }

    recommendCrop(features) {
        // Future ML implementation to predict the best crop based on NPK
    }

    recommendEnrichment(features, analysisResult) {
        let text = "";
        if (analysisResult.deficiencies.length === 0) {
            text = "Nutrient levels are adequate for this crop reference.";
        } else {
            text = `${analysisResult.deficiencies.join(", ")} appears to be the primary nutrient gap for this crop reference.`;
        }
        return text;
    }

    calculateConfidence() {
        // Mock confidence score for rule-based engine
        return 0.82;
    }
}

const aiModel = new AIEngine();
