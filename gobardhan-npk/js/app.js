document.addEventListener('DOMContentLoaded', () => {
    let currentMode = 'soil';
    let currentMethod = 'sensor';
    let currentNPK = { n: 0, p: 0, k: 0 };
    let beforeNPK = null;

    // Elements
    const modeSoilBtn = document.getElementById('mode-soil');
    const modeSlurryBtn = document.getElementById('mode-slurry');
    const viewTitle = document.getElementById('view-title');
    const viewSubtitle = document.getElementById('view-subtitle');

    const methodSensorBtn = document.getElementById('method-sensor');
    const methodManualBtn = document.getElementById('method-manual');
    const espInfoPanel = document.getElementById('esp-info-panel');
    const manualInputForm = document.getElementById('manual-input-form');

    // NPK Status text
    const statusN = document.getElementById('status-n');
    const statusP = document.getElementById('status-p');
    const statusK = document.getElementById('status-k');

    // Init App
    initCrops();
    historyManager.renderHistory();

    const connectSerialBtn = document.getElementById('connect-serial-btn');
    if (connectSerialBtn) {
        connectSerialBtn.addEventListener('click', () => {
            esp32.connectSerial();
        });
    }

    // Setup mode toggles
    modeSoilBtn.addEventListener('click', () => setMode('soil'));
    modeSlurryBtn.addEventListener('click', () => setMode('slurry'));

    // Setup method toggles
    methodSensorBtn.addEventListener('click', () => setMethod('sensor'));
    methodManualBtn.addEventListener('click', () => setMethod('manual'));

    // Setup Manual Analyse
    document.getElementById('manual-analyse-btn').addEventListener('click', () => {
        currentNPK = {
            n: parseInt(document.getElementById('manual-n').value) || 0,
            p: parseInt(document.getElementById('manual-p').value) || 0,
            k: parseInt(document.getElementById('manual-k').value) || 0
        };
        updateNPKCards(currentNPK.n, currentNPK.p, currentNPK.k);
    });

    // Listen to ESP32 Data
    esp32.onData((data) => {
        if (currentMethod === 'sensor') {
            currentNPK = { n: data.n, p: data.p, k: data.k };
            updateNPKCards(data.n, data.p, data.k);
        }
    });

    // Run Crop Analysis
    document.getElementById('run-analysis-btn').addEventListener('click', () => {
        const cropKey = document.getElementById('crop-select').value;
        runAnalysis(cropKey);
    });

    // Save Reading
    document.getElementById('save-reading-btn').addEventListener('click', () => {
        const cropKey = document.getElementById('crop-select').value;
        const cropName = cropDataset.find(c => c.key === cropKey)?.name || 'Unknown';

        historyManager.saveReading({
            mode: currentMode,
            inputMethod: currentMethod,
            n: currentNPK.n,
            p: currentNPK.p,
            k: currentNPK.k,
            crop: cropName
        });

        if (currentMode === 'slurry') {
            if (!beforeNPK) {
                beforeNPK = { ...currentNPK };
                alert("Saved as BEFORE enrichment reading.");
                document.getElementById('before-after-section').classList.remove('hidden');
                updateBeforeAfterCards();
            } else {
                updateBeforeAfterCards(currentNPK);
                alert("Saved as AFTER enrichment reading.");
                beforeNPK = null; // reset flow
            }
        } else {
            alert('Reading saved to history.');
        }
    });

    // Retest Button
    document.getElementById('retest-btn').addEventListener('click', () => {
        window.scrollTo(0, 0);
        alert('Please measure the slurry again (use sensor or manual entry) and Save Reading.');
    });

    // History Filters & clear
    document.getElementById('clear-history-btn').addEventListener('click', () => {
        if (confirm("Clear all history?")) historyManager.clearHistory();
    });
    document.getElementById('hist-mode-filter').addEventListener('change', (e) => {
        historyManager.renderHistory(e.target.value);
    });

    // Core Logic Functions
    function setMode(mode) {
        currentMode = mode;
        const texts = translations[localStorage.getItem('gobardhan_lang') || 'en'];

        if (mode === 'soil') {
            modeSoilBtn.classList.add('active');
            modeSlurryBtn.classList.remove('active');
            viewTitle.textContent = texts['soil_analysis'] || "Soil Nutrient Analysis";
            viewSubtitle.textContent = texts['soil_subtitle'] || "Analyse soil nutrients and identify suitable crops.";
            document.getElementById('before-after-section').classList.add('hidden');
        } else {
            modeSlurryBtn.classList.add('active');
            modeSoilBtn.classList.remove('active');
            viewTitle.textContent = texts['slurry_analysis'] || "Biogas Slurry Nutrient Analysis";
            viewSubtitle.textContent = texts['slurry_subtitle'] || "Analyse digester output slurry for agricultural nutrient potential.";
        }

        // Re-evaluate current NPK based on new mode
        if (currentNPK.n > 0) updateNPKCards(currentNPK.n, currentNPK.p, currentNPK.k);
        document.getElementById('analysis-results').classList.add('hidden');
        beforeNPK = null;
    }

    function setMethod(method) {
        currentMethod = method;
        if (method === 'sensor') {
            methodSensorBtn.classList.add('active');
            methodManualBtn.classList.remove('active');
            espInfoPanel.classList.remove('hidden');
            manualInputForm.classList.add('hidden');
        } else {
            methodManualBtn.classList.add('active');
            methodSensorBtn.classList.remove('active');
            espInfoPanel.classList.add('hidden');
            manualInputForm.classList.remove('hidden');
        }
    }

    function initCrops() {
        const select = document.getElementById('crop-select');
        select.innerHTML = '';
        cropDataset.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.key;
            opt.textContent = c.name;
            select.appendChild(opt);
        });
    }

    function getEvaluation(val, type) {
        let ev = "No Data";
        if (val === 0) return ev;
        if (currentMode === 'soil') {
            if (type === 'n') ev = soilReferenceData.evaluateN(val);
            if (type === 'p') ev = soilReferenceData.evaluateP(val);
            if (type === 'k') ev = soilReferenceData.evaluateK(val);
        } else {
            if (type === 'n') ev = slurryReferenceData.evaluateN(val);
            if (type === 'p') ev = slurryReferenceData.evaluateP(val);
            if (type === 'k') ev = slurryReferenceData.evaluateK(val);
        }
        return ev;
    }

    function applyStatusClass(el, text) {
        el.textContent = text;
        el.className = 'card-status';
        if (text === 'Low') el.classList.add('status-low');
        else if (text === 'Moderate') el.classList.add('status-moderate');
        else if (text === 'High') el.classList.add('status-high');
        else if (text === 'Adequate') el.classList.add('status-adequate');
        else el.classList.add('status-nodata');
    }

    function updateNPKCards(n, p, k) {
        if (currentMethod === 'manual') {
            document.getElementById('val-n').textContent = n;
            document.getElementById('val-p').textContent = p;
            document.getElementById('val-k').textContent = k;
        }

        const eN = getEvaluation(n, 'n');
        const eP = getEvaluation(p, 'p');
        const eK = getEvaluation(k, 'k');

        applyStatusClass(statusN, eN);
        applyStatusClass(statusP, eP);
        applyStatusClass(statusK, eK);
    }

    function runAnalysis(cropKey) {
        const resultsArea = document.getElementById('analysis-results');
        resultsArea.classList.remove('hidden');

        const crop = cropDataset.find(c => c.key === cropKey);

        const features = {
            mode: currentMode,
            crop: cropKey,
            nitrogen: currentNPK.n,
            phosphorus: currentNPK.p,
            potassium: currentNPK.k
        };

        const analysis = aiModel.analyzeNPK(features);

        // Render Suitability
        const suitBox = document.getElementById('suitability-result');
        suitBox.innerHTML = `<h3>${analysis.suitability}</h3><p>${analysis.explanation}</p>`;

        // Render Comparisons
        document.getElementById('measured-list').innerHTML = `
            <li><span>N:</span> <span>${currentNPK.n}</span></li>
            <li><span>P:</span> <span>${currentNPK.p}</span></li>
            <li><span>K:</span> <span>${currentNPK.k}</span></li>
        `;

        const refInfo = currentMode === 'soil' ? crop.soilRef : crop.slurryRef;
        document.getElementById('requirement-list').innerHTML = `
            <li><span>N:</span> <span>${refInfo.n}</span></li>
            <li><span>P:</span> <span>${refInfo.p}</span></li>
            <li><span>K:</span> <span>${refInfo.k}</span></li>
        `;

        document.getElementById('gap-list').innerHTML = `
            <li><span>N:</span> <span class="card-status status-${analysis.gaps.n.toLowerCase() === 'high' ? 'high' : analysis.gaps.n.toLowerCase() === 'adequate' ? 'adequate' : 'low'}">${analysis.gaps.n}</span></li>
            <li><span>P:</span> <span class="card-status status-${analysis.gaps.p.toLowerCase() === 'high' ? 'high' : analysis.gaps.p.toLowerCase() === 'adequate' ? 'adequate' : 'low'}">${analysis.gaps.p}</span></li>
            <li><span>K:</span> <span class="card-status status-${analysis.gaps.k.toLowerCase() === 'high' ? 'high' : analysis.gaps.k.toLowerCase() === 'adequate' ? 'adequate' : 'low'}">${analysis.gaps.k}</span></li>
        `;

        // Recommendation text
        document.getElementById('recommendation-text').textContent = aiModel.recommendEnrichment(features, analysis);

        // Scroll to results smoothly
        resultsArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function updateBeforeAfterCards(afterNPK = null) {
        if (!beforeNPK) return;
        document.getElementById('ba-before-n').textContent = `N: ${beforeNPK.n}`;
        document.getElementById('ba-before-p').textContent = `P: ${beforeNPK.p}`;
        document.getElementById('ba-before-k').textContent = `K: ${beforeNPK.k}`;

        if (afterNPK) {
            document.getElementById('ba-after-n').textContent = `N: ${afterNPK.n}`;
            document.getElementById('ba-after-p').textContent = `P: ${afterNPK.p}`;
            document.getElementById('ba-after-k').textContent = `K: ${afterNPK.k}`;

            const calcChange = (b, a) => {
                if (a > b) return `${(a - b)} ↑`;
                if (a < b) return `${(b - a)} ↓`;
                return `→`;
            };

            document.getElementById('ba-change-n').textContent = `N: ${calcChange(beforeNPK.n, afterNPK.n)}`;
            document.getElementById('ba-change-p').textContent = `P: ${calcChange(beforeNPK.p, afterNPK.p)}`;
            document.getElementById('ba-change-k').textContent = `K: ${calcChange(beforeNPK.k, afterNPK.k)}`;
        } else {
            document.getElementById('ba-after-n').textContent = `N: --`;
            document.getElementById('ba-after-p').textContent = `P: --`;
            document.getElementById('ba-after-k').textContent = `K: --`;
            document.getElementById('ba-change-n').textContent = `N: --`;
            document.getElementById('ba-change-p').textContent = `P: --`;
            document.getElementById('ba-change-k').textContent = `K: --`;
        }
    }
});
