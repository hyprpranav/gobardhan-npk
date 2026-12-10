/**
 * GoBARDHAN — Trilingual i18n Manager (English | Tamil | Hindi)
 * Zero localStorage — language preference is stored inside Firebase user profile.
 */

const TRANSLATIONS = {
  en: {
    "app.name": "GoBARDHAN",
    "app.subtitle": "Smart Slurry & Soil Nutrient Intelligence",
    "theme.dark": "Dark Mode",
    "theme.light": "Light Mode",

    // Login & Sign Up
    "login.title": "Welcome Back",
    "login.subtitle": "Sign in to your GoBARDHAN account",
    "login.identifier": "Email ID or Username",
    "login.identifierPh": "sheikdavood@gmail.com or sheikdavood",
    "login.username": "Username",
    "login.fullName": "Full Name",
    "login.email": "Email ID",
    "login.immutable": "(Immutable)",
    "login.phone": "Phone Number",
    "login.location": "District / Location (Tamil Nadu)",
    "loc.state": "State / UT",
    "loc.district": "District",
    "loc.selectState": "Select State / UT",
    "loc.selectDistrict": "Select District",
    "loc.detectBtn": "Use Current Location",
    "loc.detecting": "Detecting GPS location…",
    "loc.pickRequired": "Please select both State and District.",
    "prof.accountTitle": "Account Details",
    "prof.securityTitle": "Security & Preferences",
    "prof.saveBtn": "Save Profile",
    "prof.cameraBtn": "Camera Photo",
    "prof.galleryBtn": "Upload Photo",
    "prof.curPw": "Current Password",
    "prof.newPw": "New Password",
    "prof.confPw": "Confirm Password",
    "prof.changePwBtn": "Change Password",
    "prof.defaultCrop": "Default Crop",
    "prof.themeLabel": "Appearance Theme",
    "login.password": "Password",
    "login.submit": "Sign In",
    "login.signup": "Sign Up",
    "login.forgot": "Forgot password?",
    "login.requestAccess": "Submit Request for Admin Approval",
    "login.error": "Invalid email/username or password.",
    "login.enterCreds": "Please enter your Email/Username and password.",
    "login.regInvalid": "Fill Full Name, Username, valid Email, and Password (min 6 chars).",
    "login.pendingMsg": "Your request is still pending approval. Please contact the system administrator (Sheik Davood K) to approve your account.",
    "login.disabledMsg": "Your account has been deactivated. Contact the system administrator.",
    "login.requestSubmitted": "Signup request submitted! Wait for Admin approval before logging in.",
    "login.forgotNeedId": "Enter your Email ID or Username above first.",
    "login.resetSent": "Password reset email sent.",

    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.sensors": "Sensor Data",
    "nav.analytics": "Analytics",
    "nav.calculate": "Calculate",
    "nav.recommendations": "Crop Recommendations",
    "nav.history": "History",
    "nav.profile": "Profile",
    "nav.settings": "Settings",
    "nav.admin": "Admin Panel",
    "nav.port": "Connect Port",
    "nav.logout": "Logout",

    // Landing Page
    "land.club": "HARDWARE DEVELOPMENT CLUB · DEPARTMENT OF ECE",
    "land.title": "GoBARDHAN NPK",
    "land.subtitle": "Smart Slurry & Soil Nutrient Intelligence Platform",
    "land.desc": "An intelligent IoT platform for real-time RS485 NPK sensing, DHT11 microclimate tracking, 2.4\" TFT touch capture, soil-vs-slurry comparison across Tamil Nadu crops, and multimodal AI crop analysis.",
    "land.guided": "Guided by Dr. K. Sheikdavood, Assistant Professor, Department of ECE",
    "land.ctaLogin": "Login to Dashboard",
    "land.ctaRequest": "Request User Access",
    "land.ctaFeatures": "See Features",
    "land.navFeatures": "Features",
    "land.navTeam": "Team",
    "land.capTitle": "System Capabilities",
    "land.f1t": "RS485 NPK Sensing",
    "land.f1d": "Modbus RTU Nitrogen, Phosphorus, and Potassium measurement with CRC validation and probe-disconnect protection.",
    "land.f2t": "DHT11 & 2.4\" TFT Touch",
    "land.f2d": "Portrait smartphone-style ESP32 TFT dashboard with live Temperature, Humidity, IST clock, and instant CAPTURE.",
    "land.f3t": "Soil vs Slurry Calculate",
    "land.f3d": "Comparative nutrient calculator and enrichment recommendations tailored for 12 Tamil Nadu agro-climatic crops.",
    "land.f4t": "5-Photo AI Crop Scanner",
    "land.f4d": "Live camera & gallery upload (up to 5 photos) stored on Cloudinary with multimodal AI crop quality inspection.",
    "land.f5t": "Firebase & USB Serial Port",
    "land.f5d": "User-scoped real-time Firebase sync plus direct laptop USB Serial port connection across every dashboard.",
    "land.f6t": "Analytics, Weather & Admin",
    "land.f6d": "7–30 day nutrient trends, Open-Meteo rainfall context, Admin user approval, and Dark/Light + EN/TA/HI UI.",
    "land.teamBadge": "PROUDLY DESIGNED & DEVELOPED BY",
    "land.teamOrg": "Hardware Development Club — Department of ECE",
    "land.teamGuide": "Project Guide: Dr. K. Sheikdavood, Assistant Professor, Department of ECE",
    "land.thanks": "With heartfelt gratitude to our Seniors and fellow club contributors for their continuous support and mentorship.",
    "land.footer": "Designed and developed by Hardware Development Club, Department of ECE",

    // Dashboard
    "dashboard.title": "Dashboard",
    "dashboard.nitrogen": "Nitrogen",
    "dashboard.phosphorus": "Phosphorus",
    "dashboard.potassium": "Potassium",
    "dashboard.unit": "mg/kg",
    "dashboard.status.low": "Low",
    "dashboard.status.optimal": "Optimal",
    "dashboard.status.high": "High",
    "dashboard.status.nodata": "No Data",
    "dashboard.lastUpdate": "Last Sync",
    "dashboard.selectCrop": "Select crop for reference check",
    "dashboard.cameraTitle": "Crop & Sample AI Scanner",
    "dashboard.openCamera": "Open Camera",
    "dashboard.uploadGallery": "Upload from Gallery",
    "dashboard.captureBtn": "Capture Reading",
    "dashboard.calcBtn": "Calculate & Compare",
    "dashboard.bindKit": "Connect Kit to My Account",

    // Connection
    "conn.connected": "Connected",
    "conn.notConnected": "Not Connected",
    "conn.offline": "Offline",
    "conn.live": "Live Data",
    "conn.waiting": "Waiting…",
    "conn.noData": "No Data",
    "conn.esp32": "ESP32",
    "conn.wifi": "Wi-Fi",
    "conn.sensor": "NPK Probe",

    // Manual & Sensor
    "manual.title": "Manual NPK Entry",
    "manual.nitrogen": "Nitrogen (N) mg/kg",
    "manual.phosphorus": "Phosphorus (P) mg/kg",
    "manual.potassium": "Potassium (K) mg/kg",
    "manual.analyse": "Analyse NPK",
    "manual.clear": "Clear",
    "manual.error.empty": "Please enter all three NPK values.",
    "manual.error.invalid": "Please enter valid numbers (0–9999).",
    "manual.mode": "Manual Entry",
    "manual.auto": "Live Sensor",
    "sensor.title": "Sensor Data",

    // Recommendations & Calculate
    "rec.title": "Crop Recommendations",
    "rec.selectCrop": "Select Crop",
    "rec.selectSoil": "Select Soil Type",
    "rec.selectStage": "Select Growth Stage",
    "rec.analyse": "Get Recommendation",
    "rec.disclaimer": "Indicative reference comparison only. Always verify with a certified soil laboratory before field application.",

    // History, Profile, Settings
    "history.title": "Reading History",
    "profile.title": "Profile",
    "profile.language": "Language",
    "profile.logout": "Logout",
    "settings.title": "Settings",
    "settings.language": "Language",
    "settings.save": "Save Settings",
    "settings.reset": "Reset",

    "common.loading": "Loading…",
    "common.demo": "Demo",
    "common.noReading": "Waiting for sensor or manual NPK reading."
  },

  ta: {
    "app.name": "கோபர்தன்",
    "app.subtitle": "சாணி & மண் சத்து நுண்ணறிவு தளம்",
    "theme.dark": "இருண்ட தோற்றம்",
    "theme.light": "வெளிச்ச தோற்றம்",

    // Login & Sign Up
    "login.title": "நல்வரவு",
    "login.subtitle": "உங்கள் கோபர்தன் கணக்கில் உள்நுழைக",
    "login.identifier": "மின்னஞ்சல் அல்லது பயனர் பெயர்",
    "login.identifierPh": "sheikdavood@gmail.com அல்லது sheikdavood",
    "login.username": "பயனர் பெயர்",
    "login.fullName": "முழுப் பெயர்",
    "login.email": "மின்னஞ்சல் முகவரி",
    "login.immutable": "(மாற்ற முடியாது)",
    "login.phone": "தொலைபேசி எண்",
    "login.location": "மாவட்டம் / இடம் (தமிழ்நாடு)",
    "loc.state": "மாநிலம் / யூனியன் பிரதேசம்",
    "loc.district": "மாவட்டம்",
    "loc.selectState": "மாநிலத்தைத் தேர்ந்தெடுக்கவும்",
    "loc.selectDistrict": "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்",
    "loc.detectBtn": "தற்போதைய இடத்தைப் பயன்படுத்து",
    "loc.detecting": "GPS இடம் கண்டறியப்படுகிறது…",
    "loc.pickRequired": "மாநிலம் மற்றும் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.",
    "prof.accountTitle": "கணக்கு விவரங்கள்",
    "prof.securityTitle": "பாதுகாப்பு & விருப்பங்கள்",
    "prof.saveBtn": "சுயவிவரம் சேமி",
    "prof.cameraBtn": "கேமரா புகைப்படம்",
    "prof.galleryBtn": "படம் பதிவேற்று",
    "prof.curPw": "தற்போதைய கடவுச்சொல்",
    "prof.newPw": "புதிய கடவுச்சொல்",
    "prof.confPw": "கடவுச்சொல் உறுதிப்படுத்து",
    "prof.changePwBtn": "கடவுச்சொல் மாற்று",
    "prof.defaultCrop": "இயல்புநிலை பயிர்",
    "prof.themeLabel": "தோற்ற தீம்",
    "login.password": "கடவுச்சொல்",
    "login.submit": "உள்நுழை",
    "login.signup": "புதிய கணக்கு",
    "login.forgot": "கடவுச்சொல் மறந்ததா?",
    "login.requestAccess": "நிர்வாக அனுமதிக்கு விண்ணப்பி",
    "login.error": "தவறான மின்னஞ்சல்/பயனர் பெயர் அல்லது கடவுச்சொல்.",
    "login.enterCreds": "மின்னஞ்சல்/பயனர் பெயர் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.",
    "login.regInvalid": "முழுப் பெயர், பயனர் பெயர், மின்னஞ்சல் மற்றும் 6 எழுத்து கடவுச்சொல் தேவை.",
    "login.pendingMsg": "உங்கள் விண்ணப்பம் இன்னும் நிலுவையில் உள்ளது. கணக்கை அங்கீகரிக்க நிர்வாகியை (Sheik Davood K) தொடர்பு கொள்ளவும்.",
    "login.disabledMsg": "உங்கள் கணக்கு முடக்கப்பட்டுள்ளது. நிர்வாகியை தொடர்பு கொள்ளவும்.",
    "login.requestSubmitted": "விண்ணப்பம் அனுப்பப்பட்டது! நிர்வாகி அனுமதித்த பிறகு உள்நுழையலாம்.",
    "login.forgotNeedId": "முதலில் உங்கள் மின்னஞ்சல் அல்லது பயனர் பெயரை உள்ளிடவும்.",
    "login.resetSent": "கடவுச்சொல் மீட்டமைப்பு மின்னஞ்சல் அனுப்பப்பட்டது.",

    // Navigation
    "nav.dashboard": "முகப்பு",
    "nav.sensors": "உணர்வி தரவு",
    "nav.analytics": "பகுப்பாய்வு",
    "nav.calculate": "கணக்கீடு",
    "nav.recommendations": "பயிர் பரிந்துரை",
    "nav.history": "வரலாறு",
    "nav.profile": "சுயவிவரம்",
    "nav.settings": "அமைப்புகள்",
    "nav.admin": "நிர்வாகப் பலகை",
    "nav.port": "USB போர்ட் இணை",
    "nav.logout": "வெளியேறு",

    // Landing Page (Tamil)
    "land.club": "ஹார்ட்வேர் டெவலப்மென்ட் கிளப் · ECE துறை",
    "land.title": "கோபர்தன் NPK",
    "land.subtitle": "ஸ்மார்ட் சாணி & மண் சத்து நுண்ணறிவு தளம்",
    "land.desc": "நேரடி RS485 NPK அளவீடு, DHT11 வெப்பநிலை/ஈரப்பதம், 2.4\" TFT தொடுதிரை, தமிழ்நாடு பயிர்களுக்கான மண்-சாணி ஒப்பீடு மற்றும் AI கேமரா பயிர் பகுப்பாய்வுக்கான IoT தளம்.",
    "land.guided": "வழிகாட்டி: முனைவர் K. ஷேக்தாவூத், உதவிப் பேராசிரியர், ECE துறை",
    "land.ctaLogin": "டாஷ்போர்டில் உள்நுழைக",
    "land.ctaRequest": "புதிய பயனர் அனுமதி கோரு",
    "land.ctaFeatures": "அம்சங்களைப் பார்க்க",
    "land.navFeatures": "அம்சங்கள்",
    "land.navTeam": "குழு",
    "land.capTitle": "அமைப்பின் சிறப்பம்சங்கள்",
    "land.f1t": "RS485 NPK உணர்வி",
    "land.f1d": "நைட்ரஜன், பாஸ்பரஸ் மற்றும் பொட்டாசியம் அளவீடு Modbus RTU CRC சரிபார்ப்புடன்.",
    "land.f2t": "DHT11 & 2.4\" TFT தொடுதிரை",
    "land.f2d": "வெப்பநிலை, ஈரப்பதம், இந்திய நேரம் மற்றும் நேரடி CAPTURE பொத்தானுடன் ESP32 திரை.",
    "land.f3t": "மண் vs சாணி கணக்கீடு",
    "land.f3d": "தமிழ்நாட்டின் 12 முக்கிய பயிர்களுக்கான சத்து இடைவெளி மற்றும் உர பரிந்துரைகள்.",
    "land.f4t": "5-புகைப்பட AI பயிர் ஸ்கேனர்",
    "land.f4d": "கேமரா / கேலரி மூலம் 5 படங்கள் வரை Cloudinary-ல் சேமித்து AI தரப் பகுப்பாய்வு.",
    "land.f5t": "Firebase & USB போர்ட் இணைப்பு",
    "land.f5d": "பயனர் கணக்கு வாரியான Firebase ஒத்திசைவு மற்றும் மடிக்கணினி USB போர்ட் இணைப்பு.",
    "land.f6t": "பகுப்பாய்வு, வானிலை & நிர்வாகம்",
    "land.f6d": "7–30 நாள் வரைபடங்கள், வானிலை தகவல், நிர்வாக அனுமதி மற்றும் இருண்ட/வெளிச்ச தோற்றம்.",
    "land.teamBadge": "பெருமையுடன் வடிவமைத்து உருவாக்கியது",
    "land.teamOrg": "ஹார்ட்வேர் டெவலப்மென்ட் கிளப் — ECE துறை",
    "land.teamGuide": "திட்ட வழிகாட்டி: முனைவர் K. ஷேக்தாவூத், உதவிப் பேராசிரியர், ECE துறை",
    "land.thanks": "எங்கள் மூத்த மாணவர்கள் மற்றும் கிளப் பங்களிப்பாளர்களின் தொடர் ஆதரவுக்கும் வழிகாட்டுதலுக்கும் மனமார்ந்த நன்றி.",
    "land.footer": "ஹார்ட்வேர் டெவலப்மென்ட் கிளப், ECE துறை மூலம் வடிவமைக்கப்பட்டது",

    // Dashboard
    "dashboard.title": "முகப்புப் பலகை",
    "dashboard.nitrogen": "நைட்ரஜன் (N)",
    "dashboard.phosphorus": "பாஸ்பரஸ் (P)",
    "dashboard.potassium": "பொட்டாசியம் (K)",
    "dashboard.unit": "mg/kg",
    "dashboard.status.low": "குறைவு",
    "dashboard.status.optimal": "சரியான அளவு",
    "dashboard.status.high": "அதிகம்",
    "dashboard.status.nodata": "தரவு இல்லை",
    "dashboard.lastUpdate": "கடைசி ஒத்திசைவு",
    "dashboard.selectCrop": "ஒப்பீட்டிற்கு பயிரைத் தேர்வு செய்யவும்",
    "dashboard.cameraTitle": "பயிர் & மாதிரி AI கேமரா ஸ்கேனர்",
    "dashboard.openCamera": "கேமரா திற",
    "dashboard.uploadGallery": "கேலரியிலிருந்து பதிவேற்று",
    "dashboard.captureBtn": "அளவீடு பதிவு செய்",
    "dashboard.calcBtn": "ஒப்பிட்டு கணக்கிடு",
    "dashboard.bindKit": "கருவியை என் கணக்கில் இணை",

    // Connection
    "conn.connected": "இணைக்கப்பட்டது",
    "conn.notConnected": "இணைக்கப்படவில்லை",
    "conn.offline": "ஆஃப்லைன்",
    "conn.live": "நேரடி தரவு",
    "conn.waiting": "காத்திருக்கிறது…",
    "conn.noData": "தரவு இல்லை",
    "conn.esp32": "ESP32",
    "conn.wifi": "வைஃபை",
    "conn.sensor": "NPK உணர்வி",

    // Manual & Sensor
    "manual.title": "கைமுறை NPK உள்ளீடு",
    "manual.nitrogen": "நைட்ரஜன் (N) mg/kg",
    "manual.phosphorus": "பாஸ்பரஸ் (P) mg/kg",
    "manual.potassium": "பொட்டாசியம் (K) mg/kg",
    "manual.analyse": "NPK பகுப்பாய்வு",
    "manual.clear": "அழி",
    "manual.error.empty": "மூன்று NPK மதிப்புகளையும் உள்ளிடவும்.",
    "manual.error.invalid": "சரியான எண்களை உள்ளிடவும் (0–9999).",
    "manual.mode": "கைமுறை உள்ளீடு",
    "manual.auto": "நேரடி உணர்வி",
    "sensor.title": "உணர்வி தரவு",

    // Recommendations & Calculate
    "rec.title": "பயிர் பரிந்துரைகள்",
    "rec.selectCrop": "பயிர் தேர்வு",
    "rec.selectSoil": "மண் வகை",
    "rec.selectStage": "வளர்ச்சி நிலை",
    "rec.analyse": "பரிந்துரை பெறு",
    "rec.disclaimer": "இது வழிகாட்டி ஒப்பீடு மட்டுமே. வயல் பயன்பாட்டிற்கு முன் மண் பரிசோதனை ஆய்வகத்தில் உறுதிப்படுத்தவும்.",

    // History, Profile, Settings
    "history.title": "பதிவு வரலாறு",
    "profile.title": "சுயவிவரம்",
    "profile.language": "மொழி",
    "profile.logout": "வெளியேறு",
    "settings.title": "அமைப்புகள்",
    "settings.language": "மொழி",
    "settings.save": "சேமி",
    "settings.reset": "மீட்டமை",

    "common.loading": "ஏற்றுகிறது…",
    "common.demo": "மாதிரி",
    "common.noReading": "உணர்வி அல்லது கைமுறை NPK அளவீட்டிற்காக காத்திருக்கிறது."
  },

  hi: {
    "app.name": "गोबर्धन",
    "app.subtitle": "स्मार्ट स्लरी और मिट्टी पोषक तत्व मंच",
    "theme.dark": "डार्क मोड",
    "theme.light": "लाइट मोड",

    // Login & Sign Up
    "login.title": "वापस स्वागत है",
    "login.subtitle": "अपने गोबर्धन खाते में साइन इन करें",
    "login.identifier": "ईमेल आईडी या यूज़रनेम",
    "login.identifierPh": "sheikdavood@gmail.com या sheikdavood",
    "login.username": "यूज़रनेम",
    "login.fullName": "पूरा नाम",
    "login.email": "ईमेल आईडी",
    "login.immutable": "(बदला नहीं जा सकता)",
    "login.phone": "फ़ोन नंबर",
    "login.location": "ज़िला / स्थान",
    "loc.state": "राज्य / केंद्र शासित प्रदेश",
    "loc.district": "ज़िला",
    "loc.selectState": "राज्य चुनें",
    "loc.selectDistrict": "ज़िला चुनें",
    "loc.detectBtn": "वर्तमान स्थान उपयोग करें",
    "loc.detecting": "GPS स्थान खोजा जा रहा है…",
    "loc.pickRequired": "कृपया राज्य और ज़िला दोनों चुनें।",
    "prof.accountTitle": "खाता विवरण",
    "prof.securityTitle": "सुरक्षा और प्राथमिकताएँ",
    "prof.saveBtn": "प्रोफ़ाइल सहेजें",
    "prof.cameraBtn": "कैमरा फ़ोटो",
    "prof.galleryBtn": "फ़ोटो अपलोड करें",
    "prof.curPw": "वर्तमान पासवर्ड",
    "prof.newPw": "नया पासवर्ड",
    "prof.confPw": "पासवर्ड पुष्टि करें",
    "prof.changePwBtn": "पासवर्ड बदलें",
    "prof.defaultCrop": "मुख्य फसल",
    "prof.themeLabel": "थीम मोड",
    "login.password": "पासवर्ड",
    "login.submit": "लॉग इन करें",
    "login.signup": "नया खाता",
    "login.forgot": "पासवर्ड भूल गए?",
    "login.requestAccess": "एडमिन स्वीकृति के लिए अनुरोध भेजें",
    "login.error": "अमान्य ईमेल/यूज़रनेम या पासवर्ड।",
    "login.enterCreds": "कृपया ईमेल/यूज़रनेम और पासवर्ड दर्ज करें।",
    "login.regInvalid": "पूरा नाम, यूज़रनेम, वैध ईमेल और कम से कम 6 अक्षरों का पासवर्ड भरें।",
    "login.pendingMsg": "आपका अनुरोध अभी स्वीकृति के लिए लंबित है। कृपया एडमिन (Sheik Davood K) से संपर्क करें।",
    "login.disabledMsg": "आपका खाता निष्क्रिय कर दिया गया है। एडमिन से संपर्क करें।",
    "login.requestSubmitted": "अनुरोध भेजा गया! लॉग इन करने से पहले एडमिन की स्वीकृति की प्रतीक्षा करें।",
    "login.forgotNeedId": "पहले ऊपर अपना ईमेल या यूज़रनेम दर्ज करें।",
    "login.resetSent": "पासवर्ड रीसेट ईमेल भेजा गया।",

    // Navigation
    "nav.dashboard": "डैशबोर्ड",
    "nav.sensors": "सेंसर डेटा",
    "nav.analytics": "विश्लेषण",
    "nav.calculate": "गणना करें",
    "nav.recommendations": "फसल सुझाव",
    "nav.history": "इतिहास",
    "nav.profile": "प्रोफ़ाइल",
    "nav.settings": "सेटिंग्स",
    "nav.admin": "एडमिन पैनल",
    "nav.port": "पोर्ट जोड़ें",
    "nav.logout": "लॉग आउट",

    // Landing Page (Hindi)
    "land.club": "हार्डवेयर डेवलपमेंट क्लब · ECE विभाग",
    "land.title": "गोबर्धन NPK",
    "land.subtitle": "स्मार्ट स्लरी और मिट्टी पोषक तत्व मंच",
    "land.desc": "रियल-टाइम RS485 NPK सेंसर, DHT11 तापमान/नमी, 2.4\" TFT टच स्क्रीन, तमिलनाडु की फसलों के लिए मिट्टी-स्लरी तुलना और 5-फ़ोटो AI फसल स्कैनर वाला IoT सिस्टम।",
    "land.guided": "मार्गदर्शक: डॉ. K. शेखदावूद, सहायक प्रोफेसर, ECE विभाग",
    "land.ctaLogin": "डैशबोर्ड लॉगिन",
    "land.ctaRequest": "नया उपयोगकर्ता अनुरोध",
    "land.ctaFeatures": "विशेषताएँ देखें",
    "land.navFeatures": "विशेषताएँ",
    "land.navTeam": "टीम",
    "land.capTitle": "सिस्टम क्षमताएँ",
    "land.f1t": "RS485 NPK सेंसिंग",
    "land.f1d": "CRC जांच और प्रोब-डिसकनेक्ट सुरक्षा के साथ नाइट्रोजन, फॉस्फोरस और पोटाशियम माप।",
    "land.f2t": "DHT11 और 2.4\" TFT टच",
    "land.f2d": "लाइव तापमान, नमी, भारतीय समय और एक-टैप CAPTURE बटन के साथ ESP32 टच डैशबोर्ड।",
    "land.f3t": "मिट्टी बनाम स्लरी गणना",
    "land.f3d": "तमिलनाडु की 12 प्रमुख फसलों के लिए पोषक अंतर और संवर्धन सुझाव।",
    "land.f4t": "5-फ़ोटो AI फसल स्कैनर",
    "land.f4d": "कैमरा/गैलरी से 5 फ़ोटो Cloudinary पर सहेजें और AI से फसल गुणवत्ता जांचें।",
    "land.f5t": "Firebase और USB पोर्ट कनेक्शन",
    "land.f5d": "हर उपयोगकर्ता के लिए अलग Firebase सिंक और लैपटॉप USB सीरियल पोर्ट कनेक्शन।",
    "land.f6t": "एनालिटिक्स, मौसम और एडमिन",
    "land.f6d": "7–30 दिन के चार्ट, मौसम पूर्वानुमान, एडमिन स्वीकृति और डार्क/लाइट थीम।",
    "land.teamBadge": "गर्व से डिज़ाइन और विकसित",
    "land.teamOrg": "हार्डवेयर डेवलपमेंट क्लब — ECE विभाग",
    "land.teamGuide": "परियोजना मार्गदर्शक: डॉ. K. शेखदावूद, सहायक प्रोफेसर, ECE विभाग",
    "land.thanks": "निरंतर सहयोग और मार्गदर्शन के लिए हमारे सीनियर्स और क्लब साथियों का हार्दिक धन्यवाद।",
    "land.footer": "हार्डवेयर डेवलपमेंट क्लब, ECE विभाग द्वारा डिज़ाइन एवं विकसित",

    // Dashboard
    "dashboard.title": "डैशबोर्ड",
    "dashboard.nitrogen": "नाइट्रोजन (N)",
    "dashboard.phosphorus": "फॉस्फोरस (P)",
    "dashboard.potassium": "पोटाशियम (K)",
    "dashboard.unit": "mg/kg",
    "dashboard.status.low": "कम",
    "dashboard.status.optimal": "उचित",
    "dashboard.status.high": "अधिक",
    "dashboard.status.nodata": "डेटा नहीं",
    "dashboard.lastUpdate": "अंतिम सिंक",
    "dashboard.selectCrop": "तुलना के लिए फसल चुनें",
    "dashboard.cameraTitle": "फसल और नमूना AI कैमरा स्कैनर",
    "dashboard.openCamera": "कैमरा खोलें",
    "dashboard.uploadGallery": "गैलरी से अपलोड करें",
    "dashboard.captureBtn": "रीडिंग सेव करें",
    "dashboard.calcBtn": "तुलना व गणना करें",
    "dashboard.bindKit": "किट को मेरे खाते से जोड़ें",

    // Connection
    "conn.connected": "जुड़ा हुआ",
    "conn.notConnected": "नहीं जुड़ा",
    "conn.offline": "ऑफ़लाइन",
    "conn.live": "लाइव डेटा",
    "conn.waiting": "प्रतीक्षा…",
    "conn.noData": "डेटा नहीं",
    "conn.esp32": "ESP32",
    "conn.wifi": "वाई-फ़ाई",
    "conn.sensor": "NPK सेंसर",

    // Manual & Sensor
    "manual.title": "मैन्युअल NPK प्रविष्टि",
    "manual.nitrogen": "नाइट्रोजन (N) mg/kg",
    "manual.phosphorus": "फॉस्फोरस (P) mg/kg",
    "manual.potassium": "पोटाशियम (K) mg/kg",
    "manual.analyse": "NPK विश्लेषण",
    "manual.clear": "साफ़ करें",
    "manual.error.empty": "तीनों NPK मान दर्ज करें।",
    "manual.error.invalid": "सही संख्या दर्ज करें (0–9999)।",
    "manual.mode": "मैन्युअल",
    "manual.auto": "लाइव सेंसर",
    "sensor.title": "सेंसर डेटा",

    // Recommendations & Calculate
    "rec.title": "फसल सुझाव",
    "rec.selectCrop": "फसल चुनें",
    "rec.selectSoil": "मिट्टी का प्रकार",
    "rec.selectStage": "विकास चरण",
    "rec.analyse": "सुझाव प्राप्त करें",
    "rec.disclaimer": "यह केवल संकेतक तुलना है। खेत में उपयोग से पहले प्रमाणित मिट्टी प्रयोगशाला से जांच अवश्य कराएं।",

    // History, Profile, Settings
    "history.title": "रीडिंग इतिहास",
    "profile.title": "प्रोफ़ाइल",
    "profile.language": "भाषा",
    "profile.logout": "लॉग आउट",
    "settings.title": "सेटिंग्स",
    "settings.language": "भाषा",
    "settings.save": "सेव करें",
    "settings.reset": "रीसेट करें",

    "common.loading": "लोड हो रहा है…",
    "common.demo": "डेमो",
    "common.noReading": "सेंसर या मैन्युअल NPK डेटा की प्रतीक्षा है।"
  }
};

const Lang = (() => {
  let _current = window.CONFIG?.DEFAULT_LANGUAGE || "en";
  const _listeners = new Set();

  function t(key) {
    const dict = TRANSLATIONS[_current] || TRANSLATIONS.en;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function setLanguage(code, persistToFirebase = true) {
    if (!TRANSLATIONS[code]) return;
    _current = code;
    applyToPage();
    _listeners.forEach((cb) => {
      try { cb(_current); } catch { /* ignore */ }
    });
    if (persistToFirebase && window.Auth?.isLoggedIn?.()) {
      window.Auth.updateProfile({ language: code }).catch(() => {});
    }
  }

  function getCurrent() { return _current; }

  function onChange(cb) {
    if (typeof cb === "function") _listeners.add(cb);
  }

  function applyToPage() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.placeholder = val;
      } else {
        el.textContent = val;
      }
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      el.placeholder = t(el.getAttribute("data-i18n-ph"));
    });
    document.documentElement.lang = _current;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyToPage);
  } else {
    setTimeout(applyToPage, 0);
  }

  return { t, setLanguage, getCurrent, onChange, applyToPage };
})();

window.Lang = Lang;
window.TRANSLATIONS = TRANSLATIONS;
