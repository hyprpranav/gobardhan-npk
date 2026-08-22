// Handled mainly in aiEngine.js and app.js for now, kept modular for future expansion.
function getCropInfo(cropKey) {
    return cropDataset.find(c => c.key === cropKey);
}
