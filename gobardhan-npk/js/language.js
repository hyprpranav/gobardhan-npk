const translations = {
    en: {
        username: "Username",
        password: "Password",
        login: "Login",
        logout: "Logout",
        soil: "SOIL",
        slurry: "SLURRY",
        soil_analysis: "Soil Nutrient Analysis",
        soil_subtitle: "Analyse soil nutrients and identify suitable crops.",
        slurry_analysis: "Biogas Slurry Nutrient Analysis",
        slurry_subtitle: "Analyse digester output slurry for agricultural nutrient potential.",
        live_sensor: "Live Sensor",
        manual_entry: "Manual Entry",
        ip: "IP:",
        wifi: "Wi-Fi:",
        sensor: "Sensor:",
        last_update: "Last Update:",
        analyse: "Analyse",
        nitrogen: "Nitrogen",
        phosphorus: "Phosphorus",
        potassium: "Potassium",
        what_crop: "What crop are you interested in?",
        analyse_crop: "Analyse Crop",
        reference_based: "Reference-Based Analysis",
        measured_npk: "Measured NPK",
        crop_requirement: "Crop Requirement",
        nutrient_gap: "Nutrient Gap",
        what_need: "What does this need?",
        disclaimer_text: "Validate nutrient source, compatibility and application rate using soil testing and agricultural guidance before field application.",
        save_reading: "Save Reading",
        before_after: "Before vs After Enrichment",
        test_after: "Test After Enrichment",
        history: "History",
        clear_history: "Clear",
        date: "Date",
        mode: "Mode",
        crop: "Crop"
    },
    ta: {
        username: "பயனர்பெயர்",
        password: "கடவுச்சொல்",
        login: "உள்நுழைய",
        logout: "வெளியேறு",
        soil: "மண்",
        slurry: "சாண எரிவாயு கசடு",
        soil_analysis: "மண் சத்துப்பொருள் பகுப்பாய்வு",
        soil_subtitle: "மண்ணின் சத்துக்களை ஆராய்ந்து தகுந்த பயிர்களை அறியவும்.",
        slurry_analysis: "கசடு சத்துப்பொருள் பகுப்பாய்வு",
        slurry_subtitle: "விவசாயத்திற்கான கசடின் சத்துத் திறனை ஆராயவும்.",
        live_sensor: "நேரடி சென்சார்",
        manual_entry: "கைமுறை உள்ளீடு",
        ip: "ஐபி (IP):",
        wifi: "வைஃபை:",
        sensor: "சென்சார்:",
        last_update: "கடைசி புதுப்பிப்பு:",
        analyse: "பகுப்பாய்வு செய்",
        nitrogen: "நைட்ரஜன்",
        phosphorus: "பாஸ்பரஸ்",
        potassium: "பொட்டாசியம்",
        what_crop: "எந்த பயிரைப் பற்றி அறிய விரும்புகிறீர்கள்?",
        analyse_crop: "பயிர் பகுப்பாய்வு",
        reference_based: "குறிப்பு சார்ந்த பகுப்பாய்வு",
        measured_npk: "அளக்கப்பட்ட NPK",
        crop_requirement: "பயிரின் தேவை",
        nutrient_gap: "சத்து இடைவெளி",
        what_need: "இதற்கு என்ன தேவை?",
        disclaimer_text: "களத்தில் பயன்படுத்துவதற்கு முன், மண் பரிசோதனை மற்றும் விவசாய வழிகாட்டுதலின்படி சத்து ஆதாரம் மற்றும் அளவை உறுதிப்படுத்தவும்.",
        save_reading: "பதிவை சேமி",
        before_after: "முன் மற்றும் பின் ஒப்பீடு",
        test_after: "செறிவூட்டலுக்குப் பின் சோதிக்கவும்",
        history: "வரலாறு",
        clear_history: "அழி",
        date: "தேதி",
        mode: "முறை",
        crop: "பயிர்"
    }
};

function applyTranslations(lang) {
    const texts = translations[lang] || translations.en;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (texts[key]) {
            if (el.tagName === 'INPUT' && el.type === 'text') {
                el.placeholder = texts[key];
            } else {
                el.textContent = texts[key];
            }
        }
    });

    // Save preference
    localStorage.setItem('gobardhan_lang', lang);
}

document.addEventListener('DOMContentLoaded', () => {
    const savedLang = localStorage.getItem('gobardhan_lang') || (CONFIG && CONFIG.DEFAULT_LANGUAGE) || 'en';
    applyTranslations(savedLang);

    const langSelector = document.getElementById('language-selector');
    if (langSelector) {
        langSelector.value = savedLang;
        langSelector.addEventListener('change', (e) => {
            applyTranslations(e.target.value);
            // Re-render things if needed
            document.dispatchEvent(new Event('languageChanged'));
        });
    }
});
