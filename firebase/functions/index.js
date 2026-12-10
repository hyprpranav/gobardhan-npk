/**
 * GoBARDHAN — Firebase Cloud Functions (Admin SDK + Multimodal Gemini AI Proxy)
 * ──────────────────────────────────────────────────────────────────────────────
 * Supports:
 *   - Admin User Approval, Status Control, Password Reset, Profile Edit
 *   - Multimodal Gemini AI Analysis (Image + Soil/Slurry NPK + Tamil Nadu Region)
 */

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");

admin.initializeApp();
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");
const ADMIN_EMAIL = "sheikdavood@gmail.com";

function assertAdmin(request) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  const isClaimAdmin = request.auth.token.admin === true;
  const isPrimaryAdminEmail = (request.auth.token.email || "").toLowerCase() === ADMIN_EMAIL;
  if (!isClaimAdmin && !isPrimaryAdminEmail) {
    throw new HttpsError("permission-denied", "Administrator privileges required.");
  }
}

async function logAdminActivity(actorUid, action, details) {
  await admin.database().ref("admin/activity").push({
    actorUid,
    action,
    details,
    timestamp: admin.database.ServerValue.TIMESTAMP
  });
}

// ─── 1. List All Registered Users (including Pending Approval) ───────────
exports.adminListUsers = onCall({ cors: true }, async (request) => {
  assertAdmin(request);
  const listResult = await admin.auth().listUsers(1000);
  const dbSnap = await admin.database().ref("users").once("value");
  const dbUsers = dbSnap.val() || {};

  const users = listResult.users
    .filter((u) => (u.providerData || []).length > 0) // exclude anonymous hardware sessions
    .map((u) => {
      const profile = dbUsers[u.uid]?.profile || {};
      const isAdmin = u.customClaims?.admin === true || (u.email || "").toLowerCase() === ADMIN_EMAIL;
      return {
        uid: u.uid,
        email: u.email || profile.email || "",
        username: profile.username || (u.email ? u.email.split("@")[0] : ""),
        name: profile.name || u.displayName || "",
        phone: profile.phone || "",
        location: profile.location || "",
        role: isAdmin ? "admin" : (profile.role || "user"),
        status: profile.status || (isAdmin ? "approved" : "pending"),
        active: !u.disabled && profile.active !== false,
        createdAt: profile.createdAt || u.metadata.creationTime || null
      };
    });

  return { users };
});

// ─── 2. Approve or Reject Pending User ───────────────────────────────────
exports.adminReviewUser = onCall({ cors: true }, async (request) => {
  assertAdmin(request);
  const { uid, approve } = request.data || {};
  if (!uid || typeof approve !== "boolean") {
    throw new HttpsError("invalid-argument", "uid and boolean approve are required.");
  }

  const status = approve ? "approved" : "rejected";
  await admin.auth().updateUser(uid, { disabled: !approve });
  await admin.database().ref(`users/${uid}/profile`).update({
    status,
    active: approve,
    reviewedBy: request.auth.uid,
    reviewedAt: Date.now(),
    updatedAt: Date.now()
  });

  await logAdminActivity(request.auth.uid, approve ? "approve_user" : "reject_user", { targetUid: uid });
  return { success: true, status };
});

// ─── 3. Edit Permitted User Profile Fields ───────────────────────────────
exports.adminUpdateUserProfile = onCall({ cors: true }, async (request) => {
  assertAdmin(request);
  const { uid, name, phone, location } = request.data || {};
  if (!uid) throw new HttpsError("invalid-argument", "Target uid is required.");

  const updates = { updatedAt: Date.now() };
  if (typeof name === "string") updates.name = name.trim();
  if (typeof phone === "string") updates.phone = phone.trim();
  if (typeof location === "string") updates.location = location.trim();

  await admin.database().ref(`users/${uid}/profile`).update(updates);
  if (updates.name) await admin.auth().updateUser(uid, { displayName: updates.name });
  await logAdminActivity(request.auth.uid, "update_user_profile", { targetUid: uid });
  return { success: true };
});

// ─── 4. Activate / Deactivate User Account ───────────────────────────────
exports.adminSetUserStatus = onCall({ cors: true }, async (request) => {
  assertAdmin(request);
  const { uid, active } = request.data || {};
  if (!uid || typeof active !== "boolean") {
    throw new HttpsError("invalid-argument", "uid and boolean active are required.");
  }
  if (uid === request.auth.uid && !active) {
    throw new HttpsError("failed-precondition", "Cannot deactivate your own admin account.");
  }

  await admin.auth().updateUser(uid, { disabled: !active });
  await admin.database().ref(`users/${uid}/profile`).update({
    active,
    status: active ? "approved" : "disabled",
    updatedAt: Date.now()
  });
  await logAdminActivity(request.auth.uid, "set_user_status", { targetUid: uid, active });
  return { success: true };
});

// ─── 5. Password Reset Link ──────────────────────────────────────────────
exports.adminGeneratePasswordReset = onCall({ cors: true }, async (request) => {
  assertAdmin(request);
  const { email } = request.data || {};
  if (!email) throw new HttpsError("invalid-argument", "User email is required.");
  const resetLink = await admin.auth().generatePasswordResetLink(email);
  await logAdminActivity(request.auth.uid, "password_reset_generated", { email });
  return { success: true, resetLink };
});

// ─── 6. Multimodal Gemini AI Proxy (Text + Camera/Gallery Image) ────────
exports.analyzeWithGemini = onCall(
  { cors: true, secrets: [GEMINI_API_KEY] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Sign in required.");
    }

    const apiKey = GEMINI_API_KEY.value() || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new HttpsError("failed-precondition", "GEMINI_API_KEY secret is not configured.");
    }

    const payload = request.data || {};
    const prompt = buildAgriculturalPrompt(payload);
    const parts = [{ text: prompt }];

    if (payload.imageBase64 && payload.imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: payload.imageMimeType,
          data: payload.imageBase64
        }
      });
    }

    const model = payload.model || "gemini-1.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 800 }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new HttpsError("internal", `Gemini API error ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    return { text, provider: "google-gemini", model };
  }
);

function buildAgriculturalPrompt(data) {
  const slurry = data.slurry || {};
  const soil = data.soil || {};
  const weather = data.weather || {};
  const cropName = data.crop?.name || data.cropName || "Not specified";
  const location = data.location || "Tamil Nadu, India";
  const soilType = data.soilType || "Not specified";
  const lang = data.language === "ta" ? "Tamil" : data.language === "hi" ? "Hindi" : "English";

  return [
    `Respond clearly in ${lang} using simple farmer-friendly language.`,
    "You are an agricultural intelligence assistant for GoBARDHAN (Biogas Slurry + Soil NPK platform in Tamil Nadu).",
    "Rules:",
    "- Never invent calibrated ML accuracy percentages.",
    "- Never treat slurry as a complete fertilizer without laboratory verification.",
    "- Never prescribe exact chemical doses from probe values alone; always recommend lab confirmation.",
    data.imageBase64 ? "- Analyze the attached image: identify likely crop/sample appearance, visible plant/leaf health or quality signs, and any potential stress or nutrient deficiency indicators." : "",
    "",
    `Region / Location: ${location}`,
    `Soil Type: ${soilType}`,
    `Target / Fixed Crop: ${cropName}`,
    `Soil NPK (mg/kg): N=${soil.nitrogen ?? "N/A"}, P=${soil.phosphorus ?? "N/A"}, K=${soil.potassium ?? "N/A"}`,
    `Slurry NPK (mg/kg): N=${slurry.nitrogen ?? "N/A"}, P=${slurry.phosphorus ?? "N/A"}, K=${slurry.potassium ?? "N/A"}`,
    `Weather: Temp=${weather.temperature ?? "N/A"} C, Humidity=${weather.humidity ?? "N/A"}%, Rain=${weather.rain ?? "N/A"} mm`,
    data.question ? `User Question: ${data.question}` : "",
    "",
    "Provide structured concise sections: Visual/Quality Assessment (if image attached), Soil Condition, Slurry Contribution, Recommended Crops or Nutrient Enrichment Steps."
  ].filter(Boolean).join("\n");
}
