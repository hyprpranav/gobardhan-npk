/**
 * GoBARDHAN — Modular Multimodal AI Service (Text + Camera/Gallery Image)
 * ─────────────────────────────────────────────────────────────────────────────
 * Sends Soil/Slurry NPK, Crop, Tamil Nadu Region, Weather, and optional
 * compressed Camera/Gallery images to the secure Gemini Cloud Function proxy.
 * Never invents calibrated ML accuracy percentages.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const AIService = (() => {
  async function ask(promptData = {}) {
    const aiCfg = window.CONFIG?.AI || {};
    if (aiCfg.enabled === false) {
      return "AI insights are disabled in Admin System Settings.";
    }

    const images = Array.isArray(promptData.images)
      ? promptData.images.slice(0, 5).map((img) => ({ base64: img.base64, mimeType: img.mimeType }))
      : [];

    const payload = {
      slurry: promptData.slurry || promptData.npk || null,
      soil: promptData.soil || null,
      crop: promptData.crop ? { id: promptData.crop.id, name: promptData.crop.name } : null,
      cropName: promptData.crop?.name || promptData.cropName || "",
      location: promptData.location || window.WeatherService?.getSavedLocation?.()?.name || "Tamil Nadu, India",
      soilType: promptData.soilType || "",
      weather: promptData.weather || window._weatherData?.current || {},
      question: promptData.question || "",
      language: window.Lang?.getCurrent?.() || "en",
      images,
      imageBase64: promptData.imageBase64 || images[0]?.base64 || null,
      imageMimeType: promptData.imageMimeType || images[0]?.mimeType || null,
      model: aiCfg.model || "gemini-1.5-flash"
    };

    if (window.FirebaseDB?.isAvailable() && window.FirebaseDB?.getFunctions()) {
      try {
        const res = await window.FirebaseDB.callFunction(aiCfg.functionName || "analyzeWithGemini", payload);
        if (res && res.text) return res.text;
      } catch (err) {
        console.warn("AIService Cloud Function unavailable, using structured local advisory:", err.message);
      }
    }

    return _buildLocalStructuredFallback(payload);
  }

  function _buildLocalStructuredFallback(p) {
    const sl = p.slurry || {};
    const so = p.soil || {};
    const cropName = p.cropName || "selected Tamil Nadu crop";
    const loc = p.location || "Tamil Nadu";
    const imgCount = Array.isArray(p.images) && p.images.length ? p.images.length : (p.imageBase64 ? 1 : 0);
    const hasImg = imgCount > 0;
    const lang = p.language || "en";

    if (lang === "ta") {
      return [
        hasImg
          ? `**${imgCount} படம்(ங்கள்) Cloudinary & Firebase-ல் சேமிக்கப்பட்டது:** நேரடி Gemini AI படப் பகுப்பாய்வுக்கு Cloud Function (\`GEMINI_API_KEY\`) பயன்படுத்தவும்.`
          : `**குறிப்பு அடிப்படையிலான பகுப்பாய்வு (${loc}):**`,
        `**மண் NPK:** N=${so.nitrogen ?? "—"}, P=${so.phosphorus ?? "—"}, K=${so.potassium ?? "—"} mg/kg`,
        `**சாணி (Slurry) NPK:** N=${sl.nitrogen ?? "—"}, P=${sl.phosphorus ?? "—"}, K=${sl.potassium ?? "—"} mg/kg`,
        `**தேர்ந்தெடுக்கப்பட்ட பயிர்:** ${cropName}. சாணியை முழு உரமாகக் கருதுவதற்கு முன் மண் பரிசோதனை ஆய்வகத்தில் உறுதிப்படுத்தவும்.`
      ].join("\n\n");
    }

    if (lang === "hi") {
      return [
        hasImg
          ? `**${imgCount} छवि(याँ) Cloudinary & Firebase में सहेजी गईं:** लाइव Gemini AI छवि विश्लेषण के लिए Cloud Function (\`GEMINI_API_KEY\`) सक्रिय करें।`
          : `**नियम-आधारित कृषि सारांश (${loc}):**`,
        `**मिट्टी NPK:** N=${so.nitrogen ?? "—"}, P=${so.phosphorus ?? "—"}, K=${so.potassium ?? "—"} mg/kg`,
        `**स्लरी NPK:** N=${sl.nitrogen ?? "—"}, P=${sl.phosphorus ?? "—"}, K=${sl.potassium ?? "—"} mg/kg`,
        `**चयनित फसल:** ${cropName}. खेत में उपयोग से पहले मिट्टी प्रयोगशाला से जांच अवश्य कराएं।`
      ].join("\n\n");
    }

    return [
      hasImg
        ? `**${imgCount} Photo(s) Saved to Cloud:** Photos uploaded and linked to your Firebase profile. Deploy \`analyzeWithGemini\` with \`GEMINI_API_KEY\` secret for live 5-photo multimodal AI crop inspection.`
        : `**Structured Agronomic Summary (${loc}):**`,
      `**Soil NPK:** N=${so.nitrogen ?? "—"}, P=${so.phosphorus ?? "—"}, K=${so.potassium ?? "—"} mg/kg`,
      `**Slurry NPK:** N=${sl.nitrogen ?? "—"}, P=${sl.phosphorus ?? "—"}, K=${sl.potassium ?? "—"} mg/kg`,
      `**Target Crop:** ${cropName}. Compare deficits in **Calculate** and verify field doses with a certified soil laboratory.`
    ].join("\n\n");
  }

  /**
   * Compress camera/gallery image client-side so uploads & AI payloads stay fast on mobile.
   */
  function compressImageFile(file, maxDim = 640, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image format."));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          const base64 = dataUrl.split(",")[1];
          resolve({ dataUrl, base64, mimeType: "image/jpeg" });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  return { ask, compressImageFile };
})();

window.AIService = AIService;
