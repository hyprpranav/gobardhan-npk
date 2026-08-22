const cropDataset = [
    {
        name: "Rice",
        key: "rice",
        scientificName: "Oryza sativa",
        soilRef: { n: "High", p: "Moderate", k: "Moderate" },
        slurryRef: { n: 120, p: 40, k: 90 }, // Example reference values
        description: "Rice requires high nitrogen for vegetative growth."
    },
    {
        name: "Sugarcane",
        key: "sugarcane",
        scientificName: "Saccharum officinarum",
        soilRef: { n: "High", p: "Moderate", k: "High" },
        slurryRef: { n: 150, p: 50, k: 120 },
        description: "Heavy nutrient feeder, specifically demanding N and K."
    },
    {
        name: "Maize",
        key: "maize",
        scientificName: "Zea mays",
        soilRef: { n: "High", p: "Moderate", k: "Moderate" },
        slurryRef: { n: 130, p: 60, k: 100 },
        description: "Fast-growing crop needing readily available N and P."
    },
    {
        name: "Sorghum",
        key: "sorghum",
        scientificName: "Sorghum bicolor",
        soilRef: { n: "Moderate", p: "Low", k: "Moderate" },
        slurryRef: { n: 90, p: 30, k: 80 },
        description: "Drought-tolerant crop with moderate nutrient needs."
    },
    {
        name: "Wheat",
        key: "wheat",
        scientificName: "Triticum aestivum",
        soilRef: { n: "Moderate", p: "Moderate", k: "Moderate" },
        slurryRef: { n: 100, p: 45, k: 85 },
        description: "Balanced nutrient requirement, especially critical at tillering stage."
    }
];
