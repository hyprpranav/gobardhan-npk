/**
 * GoBARDHAN NPK — Language / i18n Module
 * Supports: English (en) | Tamil (ta)
 */

const TRANSLATIONS = {

    en: {
        // ─── App ─────────────────────────────────────────────
        "app.name": "GoBARDHAN NPK",
        "app.subtitle": "Smart Slurry Nutrient Intelligence",

        // ─── Login ───────────────────────────────────────────
        "login.title": "Welcome Back",
        "login.subtitle": "Sign in to your NPK platform",
        "login.username": "Username",
        "login.password": "Password",
        "login.submit": "Sign In",
        "login.error": "Invalid username or password.",
        "login.show": "Show",
        "login.hide": "Hide",

        // ─── Navigation ──────────────────────────────────────
        "nav.dashboard": "Dashboard",
        "nav.analyse": "Analyse",
        "nav.soil": "Soil",
        "nav.slurry": "Slurry",
        "nav.compare": "Compare",
        "nav.cropBook": "Crop Book",
        "nav.npkCalculator": "NPK Calculator",
        "nav.npk": "NPK Analysis",
        "nav.sensors": "Sensors",
        "nav.recommendations": "Recommendations",
        "nav.crops": "Crop Models",
        "nav.store": "Buy Fertilizers",
        "nav.history": "History",
        "nav.aiAssistant": "AI Assistant",
        "nav.profile": "Profile",
        "nav.settings": "Settings",
        "nav.logout": "Logout",

        "analysis.title": "What would you like to analyse?",

        "analysis.soil.title": "Soil Analysis",
        "analysis.slurry.title": "Slurry Analysis",
        "analysis.compare.title": "Soil + Slurry Compare",
        "nav.cropBook.title": "Crop Book",
        "nav.npkCalculator.title": "NPK Calculator",
        "nav.aiAssistant.title": "AI Assistant",

        "analysis.soil": "Soil",
        "analysis.slurry": "Slurry",
        "analysis.compare": "Soil + Slurry",
        "analysis.quick": "Quick Analysis",
        "analysis.weather": "Weather Insights",
        "analysis.ai": "AI Assistant",

        // ─── Dashboard ───────────────────────────────────────
        "dashboard.title": "Dashboard",
        "dashboard.nitrogen": "Nitrogen",
        "dashboard.phosphorus": "Phosphorus",
        "dashboard.potassium": "Potassium",
        "dashboard.unit": "mg/kg",
        "dashboard.status.low": "Low",
        "dashboard.status.optimal": "Optimal",
        "dashboard.status.high": "High",
        "dashboard.status.nodata": "No Data",
        "dashboard.lastUpdate": "Last Update",
        "dashboard.selectCrop": "Select crop for analysis",

        // ─── Connection ──────────────────────────────────────
        "conn.connected": "Connected",
        "conn.notConnected": "Not Connected",
        "conn.offline": "Offline",
        "conn.live": "Live Data",
        "conn.waiting": "Waiting for data…",
        "conn.noData": "No Data Found",
        "conn.12v": "12V Supply Required",
        "conn.esp32": "ESP32",
        "conn.wifi": "Wi-Fi",
        "conn.sensor": "Sensor",
        "conn.ip": "IP",
        "conn.lastSeen": "Last Seen",

        // ─── Manual Entry ────────────────────────────────────
        "manual.title": "Manual NPK Entry",
        "manual.nitrogen": "Nitrogen (N) mg/kg",
        "manual.phosphorus": "Phosphorus (P) mg/kg",
        "manual.potassium": "Potassium (K) mg/kg",
        "manual.analyse": "Analyse NPK",
        "manual.save": "Save Reading",
        "manual.clear": "Clear",
        "manual.error.empty": "Please enter all three NPK values.",
        "manual.error.invalid": "Please enter valid numbers (0–9999).",
        "manual.mode": "Manual Entry",
        "manual.auto": "Live Sensor",

        // ─── Sensor ──────────────────────────────────────────
        "sensor.title": "Sensor Status",
        "sensor.reading": "Reading Sensor…",
        "sensor.noData": "No NPK data received",
        "sensor.12v": "NPK Sensor Requires 12V Supply",
        "sensor.poll": "Polling Interval",
        "sensor.ip": "ESP32 IP Address",

        // ─── Recommendations ─────────────────────────────────
        "rec.title": "Slurry Nutrient Recommendation",
        "rec.selectCrop": "Select Crop",
        "rec.selectSoil": "Select Soil Type",
        "rec.selectStage": "Select Growth Stage",
        "rec.analyse": "Get Recommendation",
        "rec.currentNPK": "Current Slurry NPK",
        "rec.nutrientStatus": "Nutrient Status",
        "rec.enrichment": "Potential Enrichment",
        "rec.confidence": "Recommendation Confidence",
        "rec.source": "Reference Source",
        "rec.disclaimer": "Recommendation is based on available NPK readings and reference crop nutrient requirements. Soil-test-based recommendations should be preferred before field application.",
        "rec.validate": "Validate fertilizer compatibility, dose and soil requirement with a qualified agricultural expert or soil test before application.",
        "rec.noData": "Select a crop and enter NPK values to see recommendations.",
        "rec.low": "appears low for this crop reference.",
        "rec.adequate": "is adequate for this crop.",
        "rec.high": "appears high for this crop.",
        "rec.consider": "Consider evaluating a",
        "rec.source.label": "source.",
        "rec.ruleEngine": "Reference-Based Rule Analysis",
        "rec.aiNotTrained": "AI Model: Not Yet Trained",

        // ─── History ─────────────────────────────────────────
        "history.title": "Reading History",
        "history.date": "Date",
        "history.time": "Time",
        "history.nitrogen": "N",
        "history.phosphorus": "P",
        "history.potassium": "K",
        "history.crop": "Crop",
        "history.method": "Method",
        "history.status": "Status",
        "history.noData": "No readings recorded yet.",
        "history.export": "Export CSV",
        "history.delete": "Delete",
        "history.filter": "Filter",
        "history.sensor": "Sensor",
        "history.manual": "Manual",

        // ─── Profile ─────────────────────────────────────────
        "profile.title": "Profile",
        "profile.username": "Username",
        "profile.role": "Role",
        "profile.device": "Device",
        "profile.language": "Language",
        "profile.logout": "Logout",

        // ─── Settings ────────────────────────────────────────
        "settings.title": "Settings",
        "settings.esp32ip": "ESP32 IP Address",
        "settings.pollInterval": "Polling Interval (ms)",
        "settings.demoMode": "Demo Mode",
        "settings.firebase": "Firebase",
        "settings.language": "Language",
        "settings.save": "Save Settings",
        "settings.reset": "Reset to Defaults",
        "settings.saved": "Settings saved.",

        // ─── Common ──────────────────────────────────────────
        "common.loading": "Loading…",
        "common.retry": "Retry",
        "common.cancel": "Cancel",
        "common.save": "Save",
        "common.close": "Close",
        "common.demo": "Demo Mode",
        "common.cloudUnavailable": "Cloud storage unavailable. Data saved locally.",
        "common.noReading": "No NPK reading yet.",
        "common.readSensor": "Read Sensor",
        "common.enterManually": "Enter Manually",
        "common.noCrop": "Select a crop to see nutrient recommendations.",
    },

    ta: {
        // ─── App ─────────────────────────────────────────────
        "app.name": "கோபர்தன் NPK",
        "app.subtitle": "சாணி சத்து நுண்ணறிவு மேடை",

        // ─── Login ───────────────────────────────────────────
        "login.title": "வரவேற்கிறோம்",
        "login.subtitle": "உங்கள் NPK மேடையில் உள்நுழைக",
        "login.username": "பயனர் பெயர்",
        "login.password": "கடவுச்சொல்",
        "login.submit": "உள்நுழை",
        "login.error": "தவறான பயனர் பெயர் அல்லது கடவுச்சொல்.",
        "login.show": "காட்டு",
        "login.hide": "மறை",

        // ─── Navigation ──────────────────────────────────────
        "nav.dashboard": "டாஷ்போர்டு",
        "nav.analyse": "பகுப்பாய்வு",
        "nav.soil": "மண்",
        "nav.slurry": "சாணி",
        "nav.compare": "ஒப்பீடு",
        "nav.cropBook": "பயிர் புத்தகம்",
        "nav.npkCalculator": "NPK கால்குலேட்டர்",
        "nav.npk": "NPK பகுப்பாய்வு",
        "nav.sensors": "உணர்விகள்",
        "nav.recommendations": "பரிந்துரைகள்",
        "nav.crops": "பயிர்கள் (Crops)",
        "nav.store": "உரங்கள் வாங்க (Buy Form)",
        "nav.history": "வரலாறு",
        "nav.aiAssistant": "AI உதவியாளர்",
        "nav.profile": "சுயவிவரம்",
        "nav.settings": "அமைப்புகள்",
        "nav.logout": "வெளியேறு",

        "analysis.title": "எதை பகுப்பாய்வு செய்ய விரும்புகிறீர்கள்?",

        "analysis.soil.title": "மண் பகுப்பாய்வு",
        "analysis.slurry.title": "சாணி பகுப்பாய்வு",
        "analysis.compare.title": "மண் + சாணி ஒப்பீடு",
        "nav.cropBook.title": "பயிர் புத்தகம்",
        "nav.npkCalculator.title": "NPK கால்குலேட்டர்",
        "nav.aiAssistant.title": "AI உதவியாளர்",

        "analysis.soil": "மண்",
        "analysis.slurry": "சாணி",
        "analysis.compare": "மண் + சாணி",
        "analysis.quick": "விரைவான பகுப்பாய்வு",
        "analysis.weather": "வானிலை நுண்ணறிவு",
        "analysis.ai": "AI உதவியாளர்",

        // ─── Dashboard ───────────────────────────────────────
        "dashboard.title": "டாஷ்போர்டு",
        "dashboard.nitrogen": "நைட்ரஜன்",
        "dashboard.phosphorus": "பாஸ்பரஸ்",
        "dashboard.potassium": "பொட்டாசியம்",
        "dashboard.unit": "mg/kg",
        "dashboard.status.low": "குறைவு",
        "dashboard.status.optimal": "சரியான அளவு",
        "dashboard.status.high": "அதிகம்",
        "dashboard.status.nodata": "தரவு இல்லை",
        "dashboard.lastUpdate": "கடைசி புதுப்பிப்பு",
        "dashboard.selectCrop": "பகுப்பாய்விற்கு பயிர் தேர்வு செய்க",

        // ─── Connection ──────────────────────────────────────
        "conn.connected": "இணைக்கப்பட்டது",
        "conn.notConnected": "இணைக்கப்படவில்லை",
        "conn.offline": "ஆஃப்லைன்",
        "conn.live": "நேரடி தரவு",
        "conn.waiting": "தரவிற்காக காத்திருக்கிறது…",
        "conn.noData": "தரவு கிடைக்கவில்லை",
        "conn.12v": "12V மின்சாரம் தேவை",
        "conn.esp32": "ESP32",
        "conn.wifi": "வைஃபை",
        "conn.sensor": "உணர்வி",
        "conn.ip": "IP முகவரி",
        "conn.lastSeen": "கடைசியாக பார்த்தது",

        // ─── Manual Entry ────────────────────────────────────
        "manual.title": "கைமுறை NPK உள்ளீடு",
        "manual.nitrogen": "நைட்ரஜன் (N) mg/kg",
        "manual.phosphorus": "பாஸ்பரஸ் (P) mg/kg",
        "manual.potassium": "பொட்டாசியம் (K) mg/kg",
        "manual.analyse": "NPK பகுப்பாய்வு செய்",
        "manual.save": "பதிவு சேமி",
        "manual.clear": "அழி",
        "manual.error.empty": "மூன்று NPK மதிப்புகளையும் உள்ளிடவும்.",
        "manual.error.invalid": "சரியான எண்களை உள்ளிடவும் (0–9999).",
        "manual.mode": "கைமுறை உள்ளீடு",
        "manual.auto": "நேரடி உணர்வி",

        // ─── Sensor ──────────────────────────────────────────
        "sensor.title": "உணர்வி நிலை",
        "sensor.reading": "உணர்வி படிக்கிறது…",
        "sensor.noData": "NPK தரவு கிடைக்கவில்லை",
        "sensor.12v": "NPK உணர்விக்கு 12V மின்சாரம் தேவை",
        "sensor.poll": "கேட்கும் இடைவெளி",
        "sensor.ip": "ESP32 IP முகவரி",

        // ─── Recommendations ─────────────────────────────────
        "rec.title": "சாணி சத்து பரிந்துரை",
        "rec.selectCrop": "பயிர் தேர்வு",
        "rec.selectSoil": "மண் வகை தேர்வு",
        "rec.selectStage": "வளர்ச்சி நிலை தேர்வு",
        "rec.analyse": "பரிந்துரை பெறு",
        "rec.currentNPK": "தற்போதைய சாணி NPK",
        "rec.nutrientStatus": "சத்து நிலை",
        "rec.enrichment": "சாத்தியமான வளப்படுத்தல்",
        "rec.confidence": "பரிந்துரை நம்பகத்தன்மை",
        "rec.source": "குறிப்பு ஆதாரம்",
        "rec.disclaimer": "பரிந்துரை கிடைக்கும் NPK அளவீடுகள் மற்றும் பயிர் சத்து தேவைகளின் அடிப்படையில் அமைந்தது. வயல் பயன்பாட்டிற்கு முன் மண் பரிசோதனை அடிப்படையிலான பரிந்துரைகளை விரும்புங்கள்.",
        "rec.validate": "உரம் இணக்கம், அளவு மற்றும் மண் தேவையை தகுதிவாய்ந்த வேளாண் நிபுணர் அல்லது மண் பரிசோதனையுடன் சரிபார்க்கவும்.",
        "rec.noData": "பரிந்துரைகளை காண பயிர் தேர்வு செய்து NPK மதிப்புகளை உள்ளிடவும்.",
        "rec.low": "இந்த பயிர் குறிப்பிற்கு குறைவாக உள்ளது.",
        "rec.adequate": "இந்த பயிருக்கு போதுமான அளவில் உள்ளது.",
        "rec.high": "இந்த பயிர் குறிப்பிற்கு அதிகமாக உள்ளது.",
        "rec.consider": "ஒரு",
        "rec.source.label": "ஆதாரத்தை மதிப்பீடு செய்யுங்கள்.",
        "rec.ruleEngine": "குறிப்பு அடிப்படையிலான விதி பகுப்பாய்வு",
        "rec.aiNotTrained": "AI மாதிரி: இன்னும் பயிற்சி பெறவில்லை",

        // ─── History ─────────────────────────────────────────
        "history.title": "பதிவு வரலாறு",
        "history.date": "தேதி",
        "history.time": "நேரம்",
        "history.nitrogen": "N",
        "history.phosphorus": "P",
        "history.potassium": "K",
        "history.crop": "பயிர்",
        "history.method": "முறை",
        "history.status": "நிலை",
        "history.noData": "இதுவரை பதிவுகள் இல்லை.",
        "history.export": "CSV ஏற்றுமதி",
        "history.delete": "நீக்கு",
        "history.filter": "வடிகட்டு",
        "history.sensor": "உணர்வி",
        "history.manual": "கைமுறை",

        // ─── Profile ─────────────────────────────────────────
        "profile.title": "சுயவிவரம்",
        "profile.username": "பயனர் பெயர்",
        "profile.role": "பங்கு",
        "profile.device": "சாதனம்",
        "profile.language": "மொழி",
        "profile.logout": "வெளியேறு",

        // ─── Settings ────────────────────────────────────────
        "settings.title": "அமைப்புகள்",
        "settings.esp32ip": "ESP32 IP முகவரி",
        "settings.pollInterval": "கேட்கும் இடைவெளி (ms)",
        "settings.demoMode": "டெமோ பயன்முறை",
        "settings.firebase": "Firebase",
        "settings.language": "மொழி",
        "settings.save": "அமைப்புகள் சேமி",
        "settings.reset": "இயல்பு நிலைக்கு மீட்டமை",
        "settings.saved": "அமைப்புகள் சேமிக்கப்பட்டன.",

        // ─── Common ──────────────────────────────────────────
        "common.loading": "ஏற்றுகிறது…",
        "common.retry": "மீண்டும் முயல்",
        "common.cancel": "ரத்து",
        "common.save": "சேமி",
        "common.close": "மூடு",
        "common.demo": "டெமோ பயன்முறை",
        "common.cloudUnavailable": "கிளவுட் சேமிப்பு கிடைக்கவில்லை. தரவு உள்ளூரில் சேமிக்கப்பட்டது.",
        "common.noReading": "இன்னும் NPK அளவீடு இல்லை.",
        "common.readSensor": "உணர்வி படி",
        "common.enterManually": "கைமுறையாக உள்ளிடு",
        "common.noCrop": "சத்து பரிந்துரைகளைக் காண பயிர் தேர்வு செய்க.",
    }
};

// ─── Language Manager ─────────────────────────────────────────────────────────
const Lang = (() => {
    let _current = localStorage.getItem("gobardhan_lang") || (window.CONFIG?.DEFAULT_LANGUAGE ?? "en");

    function t(key) {
        const dict = TRANSLATIONS[_current] || TRANSLATIONS["en"];
        return dict[key] || TRANSLATIONS["en"][key] || key;
    }

    function setLanguage(code) {
        if (!TRANSLATIONS[code]) return;
        _current = code;
        localStorage.setItem("gobardhan_lang", code);
        applyToPage();
    }

    function getCurrent() { return _current; }

    function applyToPage() {
        document.querySelectorAll("[data-i18n]").forEach(el => {
            const key = el.getAttribute("data-i18n");
            if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
                el.placeholder = t(key);
            } else {
                el.textContent = t(key);
            }
        });
        document.querySelectorAll("[data-i18n-title]").forEach(el => {
            el.title = t(el.getAttribute("data-i18n-title"));
        });
        // Update html lang attribute
        document.documentElement.lang = _current === "ta" ? "ta" : "en";
    }

    // Auto-apply on DOM ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", applyToPage);
    } else {
        setTimeout(applyToPage, 0);
    }

    return { t, setLanguage, getCurrent, applyToPage };
})();

window.Lang = Lang;
window.TRANSLATIONS = TRANSLATIONS;
