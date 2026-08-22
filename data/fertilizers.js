/**
 * GoBARDHAN NPK — Fertilizer / Nutrient Source Reference
 * ─────────────────────────────────────────────────────────────────────────────
 * A modular catalogue of potential nutrient sources for reference purposes.
 *
 * IMPORTANT: These are informational references only.
 * Actual fertilizer selection, dose and timing must be determined
 * by a qualified agronomist based on soil test and crop requirement.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const FERTILIZERS = {

    nitrogen: [
        {
            id: "urea",
            name: "Urea",
            chemicalName: "CO(NH₂)₂",
            npk: "46-0-0",
            type: "synthetic",
            description: "Most widely used nitrogen fertilizer. Quick-release. Highly soluble.",
            notes: "Best applied in split doses. Avoid surface application without incorporation to reduce volatilization loss.",
            organic: false
        },
        {
            id: "neem-coated-urea",
            name: "Neem-Coated Urea (NCU)",
            chemicalName: "CO(NH₂)₂ + neem extract",
            npk: "46-0-0",
            type: "enhanced",
            description: "Urea coated with neem oil to slow nitrification and reduce nitrogen loss.",
            notes: "Recommended by Government of India for paddy cultivation.",
            organic: false
        },
        {
            id: "ammonium-sulphate",
            name: "Ammonium Sulphate",
            chemicalName: "(NH₄)₂SO₄",
            npk: "21-0-0",
            type: "synthetic",
            description: "Provides nitrogen and sulphur. Slightly acidifying.",
            notes: "Suitable for alkaline soils. Contains 24% sulphur.",
            organic: false
        },
        {
            id: "azospirillum",
            name: "Azospirillum (Biofertilizer)",
            chemicalName: "Azospirillum brasilense",
            npk: "Biofertilizer",
            type: "biofertilizer",
            description: "Nitrogen-fixing bacteria used as supplementary biofertilizer.",
            notes: "Use as seed treatment or soil application as per TNAU recommendation. Not a substitute for chemical N.",
            organic: true
        },
        {
            id: "azolla",
            name: "Azolla (Organic N supplement)",
            chemicalName: "Azolla pinnata",
            npk: "Organic",
            type: "organic",
            description: "Nitrogen-fixing aquatic fern used primarily in rice cultivation.",
            notes: "Dual-purpose: N fixation + organic matter addition. Use as green manure.",
            organic: true
        }
    ],

    phosphorus: [
        {
            id: "ssp",
            name: "Single Super Phosphate (SSP)",
            chemicalName: "Ca(H₂PO₄)₂",
            npk: "0-16-0",
            type: "synthetic",
            description: "Provides phosphorus and calcium. Also contains sulphur (~12%).",
            notes: "Avoid mixing directly with urea. Apply before planting.",
            organic: false
        },
        {
            id: "dap",
            name: "Di-Ammonium Phosphate (DAP)",
            chemicalName: "(NH₄)₂HPO₄",
            npk: "18-46-0",
            type: "synthetic",
            description: "High-analysis P fertilizer. Also provides nitrogen.",
            notes: "Very widely used at planting. Alkaline reaction — avoid for alkaline soils if possible.",
            organic: false
        },
        {
            id: "rock-phosphate",
            name: "Rock Phosphate",
            chemicalName: "Ca₁₀(PO₄)₆(F,Cl,OH)₂",
            npk: "0-20-0 (approx)",
            type: "mineral",
            description: "Slow-release phosphorus from natural mineral source.",
            notes: "More effective in acidic soils. Low solubility in alkaline conditions.",
            organic: true
        },
        {
            id: "phosphobacteria",
            name: "Phosphobacteria (Biofertilizer)",
            chemicalName: "Bacillus megaterium",
            npk: "Biofertilizer",
            type: "biofertilizer",
            description: "Phosphate-solubilising bacteria used as supplementary biofertilizer.",
            notes: "Enhances P availability from soil/organic residues. Use as seed treatment.",
            organic: true
        }
    ],

    potassium: [
        {
            id: "mop",
            name: "Muriate of Potash (MOP)",
            chemicalName: "KCl",
            npk: "0-0-60",
            type: "synthetic",
            description: "Most common potassium fertilizer. High K content. Economical.",
            notes: "Contains chloride — avoid for chloride-sensitive crops (potato, tobacco). Suitable for most cereals.",
            organic: false
        },
        {
            id: "sop",
            name: "Sulphate of Potash (SOP)",
            chemicalName: "K₂SO₄",
            npk: "0-0-50",
            type: "synthetic",
            description: "Provides both potassium and sulphur without chloride.",
            notes: "Preferred for chloride-sensitive crops. Higher cost than MOP.",
            organic: false
        },
        {
            id: "wood-ash",
            name: "Wood Ash (Organic K supplement)",
            chemicalName: "K₂CO₃ (main component)",
            npk: "Variable ~0-1-5",
            type: "organic",
            description: "Traditional organic source of potassium and calcium.",
            notes: "Highly alkaline (pH ~10–13). Use with caution. Limited and variable nutrient content.",
            organic: true
        }
    ]
};

// ─── Get sources by nutrient ──────────────────────────────────────────────────
function getFertilizerSources(nutrientKey) {
    const key = nutrientKey.toLowerCase();
    return FERTILIZERS[key === "n" ? "nitrogen" : key === "p" ? "phosphorus" : "potassium"] || [];
}

window.FERTILIZERS = FERTILIZERS;
window.getFertilizerSources = getFertilizerSources;
