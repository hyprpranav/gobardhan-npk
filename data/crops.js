/**
 * GoBARDHAN — Tamil Nadu Regional Crops & Nutrient Reference Dataset
 * ─────────────────────────────────────────────────────────────────────────────
 * Covers major Tamil Nadu agro-climatic sectors:
 *   - Cauvery Delta (Thanjavur, Tiruvarur, Nagapattinam, Trichy)
 *   - Western Zone (Coimbatore, Erode, Tiruppur, Pollachi)
 *   - Southern Zone (Madurai, Virudhunagar, Tirunelveli, Thoothukudi)
 *   - North-Eastern & North-Western Zones (Vellore, Villupuram, Salem, Dharmapuri)
 *
 * Sources: TNAU Crop Production Guide & ICAR Nutrient Management References.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CROPS = [
  {
    id: "rice",
    name: "Rice (Paddy)",
    localName: "நெல்",
    hiName: "धान (चावल)",
    scientificName: "Oryza sativa",
    icon: "🌾",
    region: "Tamil Nadu — Cauvery Delta & Irrigated Zones",
    sector: "Cauvery Delta",
    referenceType: "TNAU Crop Production Guide — Blanket Recommendation",
    soilTypes: ["loamy", "clay", "alluvial"],
    growthStages: ["nursery", "vegetative", "tillering", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 120, P2O5: 60, K2O: 60, note: "Irrigated rice blanket guide. Adjust after soil test." },
    slurryThresholds: { nitrogen: { low: 80, high: 160 }, phosphorus: { low: 25, high: 80 }, potassium: { low: 40, high: 100 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Neem-coated urea", "Ammonium sulphate", "Azolla biofertilizer"] },
      { nutrient: "P", sources: ["Single super phosphate (SSP)", "DAP", "Phosphobacteria"] },
      { nutrient: "K", sources: ["Muriate of potash (MOP)", "Sulphate of potash (SOP)"] }
    ],
    sources: [{ title: "TNAU Crop Production Guide — Rice", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "sugarcane",
    name: "Sugarcane",
    localName: "கரும்பு",
    hiName: "गन्ना",
    scientificName: "Saccharum officinarum",
    icon: "🎋",
    region: "Tamil Nadu — Delta, North-Eastern & Western Zones",
    sector: "Cauvery Delta / North-Eastern",
    referenceType: "TNAU Expert System — Plant Crop Recommendation",
    soilTypes: ["loamy", "sandy-loam", "red", "alluvial"],
    growthStages: ["germination", "tillering", "vegetative", "maturity"],
    recommendation_kg_ha: { N: 275, P2O5: 62.5, K2O: 112.5, note: "Plant crop guide. Refer TNAU for ratoon crop." },
    slurryThresholds: { nitrogen: { low: 170, high: 320 }, phosphorus: { low: 30, high: 90 }, potassium: { low: 70, high: 160 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Urea", "Ammonium sulphate", "Press mud compost"] },
      { nutrient: "P", sources: ["SSP", "DAP"] },
      { nutrient: "K", sources: ["MOP", "Filter cake / Wood ash"] }
    ],
    sources: [{ title: "TNAU Sugarcane Nutrient Management", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "banana",
    name: "Banana",
    localName: "வாழை",
    hiName: "केला",
    scientificName: "Musa paradisiaca",
    icon: "🍌",
    region: "Tamil Nadu — Trichy, Erode, Theni & Delta",
    sector: "Cauvery Delta / Western",
    referenceType: "TNAU Horticultural Guide",
    soilTypes: ["loamy", "alluvial", "clay"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 200, P2O5: 50, K2O: 300, note: "High potassium demand during bunch development." },
    slurryThresholds: { nitrogen: { low: 130, high: 240 }, phosphorus: { low: 25, high: 75 }, potassium: { low: 120, high: 260 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Urea", "Azospirillum", "Enriched biogas slurry"] },
      { nutrient: "P", sources: ["SSP", "Phosphobacteria"] },
      { nutrient: "K", sources: ["MOP", "SOP", "Banana pseudostem ash"] }
    ],
    sources: [{ title: "TNAU Banana Production Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "coconut",
    name: "Coconut",
    localName: "தென்னை",
    hiName: "नारियल",
    scientificName: "Cocos nucifera",
    icon: "🥥",
    region: "Tamil Nadu — Coimbatore (Pollachi), Tiruppur & Delta",
    sector: "Western Zone",
    referenceType: "TNAU / CPCRI Bearing Palm Recommendation",
    soilTypes: ["sandy-loam", "red", "alluvial", "loamy"],
    growthStages: ["vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 100, P2O5: 60, K2O: 210, note: "Adult bearing palm annual equivalent; pair with green manure." },
    slurryThresholds: { nitrogen: { low: 70, high: 150 }, phosphorus: { low: 25, high: 70 }, potassium: { low: 90, high: 200 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Urea", "Neem cake", "Biogas slurry basin drench"] },
      { nutrient: "P", sources: ["SSP", "Rock phosphate"] },
      { nutrient: "K", sources: ["MOP", "Coir pith compost"] }
    ],
    sources: [{ title: "TNAU Coconut Nutrient Management", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "turmeric",
    name: "Turmeric",
    localName: "மஞ்சள்",
    hiName: "हल्दी",
    scientificName: "Curcuma longa",
    icon: "🫚",
    region: "Tamil Nadu — Erode, Salem & Coimbatore",
    sector: "Western Zone",
    referenceType: "TNAU Spices Nutrient Guide",
    soilTypes: ["loamy", "red", "sandy-loam"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 150, P2O5: 60, K2O: 108, note: "Split N and K doses at 30, 60, 90, 120 DAP." },
    slurryThresholds: { nitrogen: { low: 95, high: 190 }, phosphorus: { low: 30, high: 85 }, potassium: { low: 65, high: 150 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Neem-coated urea", "Azospirillum", "FYM + slurry"] },
      { nutrient: "P", sources: ["SSP", "Bone meal"] },
      { nutrient: "K", sources: ["MOP", "SOP"] }
    ],
    sources: [{ title: "TNAU Turmeric Cultivation Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "maize",
    name: "Maize",
    localName: "மக்காச்சோளம்",
    hiName: "मक्का",
    scientificName: "Zea mays",
    icon: "🌽",
    region: "Tamil Nadu — Western & Southern Zones",
    sector: "Western Zone / Southern",
    referenceType: "TNAU Irrigated Hybrid Maize Guide",
    soilTypes: ["loamy", "sandy-loam", "red", "alluvial"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 150, P2O5: 75, K2O: 75, note: "Irrigated hybrid maize recommendation." },
    slurryThresholds: { nitrogen: { low: 100, high: 200 }, phosphorus: { low: 35, high: 100 }, potassium: { low: 50, high: 110 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Neem-coated urea", "Azospirillum biofertilizer"] },
      { nutrient: "P", sources: ["SSP", "DAP", "Phosphobacteria"] },
      { nutrient: "K", sources: ["MOP", "SOP"] }
    ],
    sources: [{ title: "TNAU Crop Production Guide — Maize", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "cotton",
    name: "Cotton",
    localName: "பருத்தி",
    hiName: "कपास",
    scientificName: "Gossypium hirsutum",
    icon: "☁️",
    region: "Tamil Nadu — Coimbatore, Virudhunagar & Black Soil Belt",
    sector: "Western / Southern Zone",
    referenceType: "TNAU Irrigated Cotton Guide",
    soilTypes: ["black", "loamy", "red"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 100, P2O5: 50, K2O: 50, note: "Adjust for rainfed vs irrigated hybrid cotton." },
    slurryThresholds: { nitrogen: { low: 70, high: 150 }, phosphorus: { low: 25, high: 75 }, potassium: { low: 45, high: 110 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Urea", "Neem cake", "Azospirillum"] },
      { nutrient: "P", sources: ["SSP", "DAP"] },
      { nutrient: "K", sources: ["MOP"] }
    ],
    sources: [{ title: "TNAU Cotton Nutrient Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "groundnut",
    name: "Groundnut",
    localName: "நிலக்கடலை",
    hiName: "मूंगफली",
    scientificName: "Arachis hypogaea",
    icon: "🥜",
    region: "Tamil Nadu — North-Eastern & Southern Zones",
    sector: "North-Eastern Zone",
    referenceType: "TNAU Oilseeds Blanket Guide",
    soilTypes: ["sandy-loam", "red", "loamy"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 25, P2O5: 50, K2O: 75, note: "Legume fixes partial N; gypsum at pegging stage is important." },
    slurryThresholds: { nitrogen: { low: 35, high: 90 }, phosphorus: { low: 25, high: 75 }, potassium: { low: 50, high: 115 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Rhizobium biofertilizer", "Moderate slurry starter"] },
      { nutrient: "P", sources: ["SSP (also adds Ca & S)", "Phosphobacteria"] },
      { nutrient: "K", sources: ["MOP"] }
    ],
    sources: [{ title: "TNAU Groundnut Production Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "sorghum",
    name: "Sorghum (Cholam)",
    localName: "சோளம்",
    hiName: "ज्वार",
    scientificName: "Sorghum bicolor",
    icon: "🌿",
    region: "Tamil Nadu — Southern & Rainfed Zones",
    sector: "Southern Zone",
    referenceType: "TNAU Blanket Recommendation",
    soilTypes: ["red", "sandy-loam", "loamy", "black"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 90, P2O5: 45, K2O: 45, note: "Irrigated sorghum blanket guide." },
    slurryThresholds: { nitrogen: { low: 60, high: 130 }, phosphorus: { low: 20, high: 70 }, potassium: { low: 30, high: 75 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Urea", "Ammonium sulphate", "Azospirillum"] },
      { nutrient: "P", sources: ["SSP", "Rock phosphate"] },
      { nutrient: "K", sources: ["MOP"] }
    ],
    sources: [{ title: "TNAU Sorghum Production Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "ragi",
    name: "Finger Millet (Ragi)",
    localName: "கேழ்வரகு",
    hiName: "रागी",
    scientificName: "Eleusine coracana",
    icon: "🌾",
    region: "Tamil Nadu — Dharmapuri, Krishnagiri & Salem",
    sector: "North-Western Zone",
    referenceType: "TNAU Millet Nutrient Guide",
    soilTypes: ["red", "sandy-loam", "loamy"],
    growthStages: ["germination", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 60, P2O5: 30, K2O: 30, note: "Responsive to organic slurry + biofertilizers." },
    slurryThresholds: { nitrogen: { low: 45, high: 110 }, phosphorus: { low: 20, high: 60 }, potassium: { low: 25, high: 65 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Azospirillum", "Biogas slurry", "Urea (split)"] },
      { nutrient: "P", sources: ["SSP", "Phosphobacteria"] },
      { nutrient: "K", sources: ["MOP"] }
    ],
    sources: [{ title: "TNAU Ragi Production Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "tomato",
    name: "Tomato",
    localName: "தக்காளி",
    hiName: "टमाटर",
    scientificName: "Solanum lycopersicum",
    icon: "🍅",
    region: "Tamil Nadu — Western & Vegetable Belts",
    sector: "Western / North-Western",
    referenceType: "TNAU Vegetable Nutrient Guide",
    soilTypes: ["loamy", "red", "sandy-loam"],
    growthStages: ["nursery", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 150, P2O5: 100, K2O: 100, note: "Balanced P and K support fruit set and quality." },
    slurryThresholds: { nitrogen: { low: 90, high: 180 }, phosphorus: { low: 40, high: 100 }, potassium: { low: 60, high: 140 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Biogas slurry", "Urea (split)", "Azospirillum"] },
      { nutrient: "P", sources: ["SSP", "DAP", "Bone meal"] },
      { nutrient: "K", sources: ["SOP", "MOP"] }
    ],
    sources: [{ title: "TNAU Tomato Cultivation Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  },
  {
    id: "chilli",
    name: "Chilli",
    localName: "மிளகாய்",
    hiName: "मिर्च",
    scientificName: "Capsicum annuum",
    icon: "🌶️",
    region: "Tamil Nadu — Ramanathapuram, Virudhunagar & Thoothukudi",
    sector: "Southern Zone",
    referenceType: "TNAU Spices & Condiments Guide",
    soilTypes: ["black", "loamy", "red"],
    growthStages: ["nursery", "vegetative", "reproductive", "maturity"],
    recommendation_kg_ha: { N: 120, P2O5: 60, K2O: 60, note: "Irrigated chilli blanket guide." },
    slurryThresholds: { nitrogen: { low: 80, high: 165 }, phosphorus: { low: 30, high: 80 }, potassium: { low: 45, high: 110 } },
    fertilizerReferences: [
      { nutrient: "N", sources: ["Neem cake", "Urea", "Biogas slurry"] },
      { nutrient: "P", sources: ["SSP", "Phosphobacteria"] },
      { nutrient: "K", sources: ["SOP", "MOP"] }
    ],
    sources: [{ title: "TNAU Chilli Production Guide", url: "https://agritech.tnau.ac.in", accessed: "2026" }]
  }
];

const SOIL_TYPES = [
  { id: "loamy", name: "Loamy", localName: "களிமண் கலந்த மண்", hiName: "दोमट मिट्टी" },
  { id: "clay", name: "Clay", localName: "களிமண்", hiName: "चिकनी मिट्टी" },
  { id: "sandy", name: "Sandy", localName: "மணல் மண்", hiName: "रेतीली मिट्टी" },
  { id: "sandy-loam", name: "Sandy Loam", localName: "மணல் களிமண்", hiName: "बलुई दोमट" },
  { id: "red", name: "Red Soil", localName: "சிவப்பு மண்", hiName: "लाल मिट्टी" },
  { id: "black", name: "Black Soil", localName: "கருப்பு மண்", hiName: "काली मिट्टी" },
  { id: "alluvial", name: "Alluvial", localName: "வண்டல் மண்", hiName: "जलोढ़ मिट्टी" }
];

const GROWTH_STAGES = [
  { id: "nursery", name: "Nursery / Seedling" },
  { id: "germination", name: "Germination" },
  { id: "vegetative", name: "Vegetative" },
  { id: "tillering", name: "Tillering" },
  { id: "reproductive", name: "Reproductive / Flowering" },
  { id: "maturity", name: "Maturity / Harvest" }
];

function getCropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

function getCropByName(name) {
  return CROPS.find((c) => c.name.toLowerCase() === String(name).toLowerCase()) || null;
}

function getCropDisplayName(crop, lang) {
  if (!crop) return "";
  const l = lang || window.Lang?.getCurrent?.() || "en";
  if (l === "ta" && crop.localName) return crop.localName;
  if (l === "hi" && crop.hiName) return crop.hiName;
  return crop.name;
}

window.CROPS = CROPS;
window.SOIL_TYPES = SOIL_TYPES;
window.GROWTH_STAGES = GROWTH_STAGES;
window.getCropById = getCropById;
window.getCropByName = getCropByName;
window.getCropDisplayName = getCropDisplayName;
