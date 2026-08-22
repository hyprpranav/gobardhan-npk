// Evaluates actual sensor mg/kg values to determine general level
const soilReferenceData = {
    evaluateN: (val) => {
        if (val < 280) return "Low";
        if (val <= 560) return "Moderate";
        return "High";
    },
    evaluateP: (val) => {
        if (val < 11) return "Low";
        if (val <= 22) return "Moderate";
        return "High";
    },
    evaluateK: (val) => {
        if (val < 118) return "Low";
        if (val <= 280) return "Moderate";
        return "High";
    }
};
