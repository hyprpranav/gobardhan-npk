// Slurry nutrient concentration typically differs from soil
const slurryReferenceData = {
    evaluateN: (val) => {
        if (val < 100) return "Low";
        if (val <= 200) return "Moderate";
        return "High";
    },
    evaluateP: (val) => {
        if (val < 30) return "Low";
        if (val <= 60) return "Moderate";
        return "High";
    },
    evaluateK: (val) => {
        if (val < 80) return "Low";
        if (val <= 150) return "Moderate";
        return "High";
    }
};
