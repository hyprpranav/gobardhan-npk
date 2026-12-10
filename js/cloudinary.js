/**
 * GoBARDHAN — Cloudinary Free-Tier Unsigned Image Upload Service
 * ─────────────────────────────────────────────────────────────────────────────
 * Uploads user profile photos and up to 5 crop/sample scan photos directly
 * to Cloudinary over HTTPS, returning clean CDN `secure_url` strings to store
 * inside Firebase Realtime Database.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CloudinaryService = (() => {
  let _cachedAdminCloudinary = null;

  async function getConfig() {
    const localCfg = window.CONFIG?.CLOUDINARY || {};
    if (localCfg.cloudName && localCfg.uploadPreset) {
      return localCfg;
    }

    if (_cachedAdminCloudinary?.cloudName && _cachedAdminCloudinary?.uploadPreset) {
      return _cachedAdminCloudinary;
    }

    if (window.FirebaseDB?.isAvailable?.()) {
      const sys = await window.FirebaseDB.getSystemSettings();
      if (sys?.cloudinaryCloudName && sys?.cloudinaryUploadPreset) {
        _cachedAdminCloudinary = {
          cloudName: sys.cloudinaryCloudName,
          uploadPreset: sys.cloudinaryUploadPreset,
          folder: sys.cloudinaryFolder || "gobardhan_npk"
        };
        return _cachedAdminCloudinary;
      }
    }

    return { cloudName: "", uploadPreset: "", folder: "gobardhan_npk" };
  }

  function clearCache() {
    _cachedAdminCloudinary = null;
  }

  async function isConfigured() {
    const cfg = await getConfig();
    return Boolean(cfg.cloudName && cfg.uploadPreset);
  }

  /**
   * Upload a compressed Data URL (JPEG) or File/Blob to Cloudinary.
   * Returns { url, publicId, uploaded: true } or { url: fallbackDataUrl, uploaded: false }
   */
  async function uploadImage(dataUrlOrBlob, subFolder = "scans") {
    const cfg = await getConfig();
    if (!cfg.cloudName || !cfg.uploadPreset) {
      return {
        uploaded: false,
        url: typeof dataUrlOrBlob === "string" ? dataUrlOrBlob : "",
        reason: "Cloudinary not yet configured in Admin Settings."
      };
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/image/upload`;
    const form = new FormData();
    form.append("file", dataUrlOrBlob);
    form.append("upload_preset", cfg.uploadPreset);
    form.append("folder", `${cfg.folder || "gobardhan_npk"}/${subFolder}`);

    const res = await fetch(endpoint, { method: "POST", body: form });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Cloudinary upload failed (${res.status}): ${errText}`);
    }

    const data = await res.json();
    return {
      uploaded: true,
      url: data.secure_url,
      publicId: data.public_id
    };
  }

  return {
    getConfig,
    clearCache,
    isConfigured,
    uploadImage
  };
})();

window.CloudinaryService = CloudinaryService;
