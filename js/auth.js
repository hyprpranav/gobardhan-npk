/**
 * GoBARDHAN — Firebase Multi-User Authentication & Admin Approval Module
 * ─────────────────────────────────────────────────────────────────────────────
 * - 100% Firebase Auth + Firebase RTDB backed (no localStorage/sessionStorage data)
 * - Supports login by Email ID OR Username
 * - Admin: Sheik Davood K (sheikdavood@gmail.com / username: sheikdavood)
 * - New users submit a signup request (status: "pending") until approved by Admin
 * ─────────────────────────────────────────────────────────────────────────────
 */

const Auth = (() => {
  let _readyPromise = null;
  let _currentUser = null;
  let _currentProfile = null;
  let _isAdmin = false;

  const ADMIN_EMAIL = () => (window.CONFIG?.ADMIN?.email || "sheikdavood@gmail.com").toLowerCase();
  const ADMIN_UID = () => window.CONFIG?.ADMIN?.uid || "0g4uBPa6h9dVaRQLdU5KQd9VHoC3";

  async function init() {
    if (_readyPromise) return _readyPromise;
    _readyPromise = _resolveAuth();
    return _readyPromise;
  }

  async function _resolveAuth() {
    const ok = await window.FirebaseDB.init();
    if (!ok) return null;

    const auth = window.FirebaseDB.getAuth();
    return new Promise((resolve) => {
      const unsub = auth.onAuthStateChanged(async (user) => {
        unsub();
        if (!user || user.isAnonymous) {
          _currentUser = null;
          _currentProfile = null;
          _isAdmin = false;
          resolve(null);
          return;
        }
        try {
          await _hydrateUser(user);
          resolve(getSession());
        } catch {
          _currentUser = null;
          _currentProfile = null;
          _isAdmin = false;
          resolve(null);
        }
      });
    });
  }

  async function _hydrateUser(user) {
    _currentUser = user;
    const emailLower = (user.email || "").toLowerCase();
    let claimAdmin = false;
    try {
      const tokenRes = await user.getIdTokenResult(true);
      claimAdmin = tokenRes?.claims?.admin === true;
    } catch { /* ignore */ }

    const isPrimaryAdmin = user.uid === ADMIN_UID() || emailLower === ADMIN_EMAIL();
    _isAdmin = claimAdmin || isPrimaryAdmin;

    let profile = await window.FirebaseDB.getUserProfile(user.uid);
    if (!profile) {
      if (isPrimaryAdmin) {
        const res = await window.FirebaseDB.createUserProfile(user.uid, {
          name: window.CONFIG?.ADMIN?.name || "Sheik Davood K",
          username: window.CONFIG?.ADMIN?.username || "sheikdavood",
          email: user.email
        });
        profile = res.profile;
      } else {
        throw new Error("Profile not found. Contact administrator.");
      }
    }

    if (!_isAdmin) {
      if (profile.status === "pending") {
        await window.FirebaseDB.getAuth().signOut();
        throw new Error("PENDING_APPROVAL");
      }
      if (profile.status === "rejected" || profile.active === false) {
        await window.FirebaseDB.getAuth().signOut();
        throw new Error("ACCOUNT_DISABLED");
      }
    } else if (profile.role !== "admin" || profile.status !== "approved" || profile.active !== true) {
      await window.FirebaseDB.adminSetUserProfileStatus(user.uid, {
        role: "admin",
        status: "approved",
        active: true
      });
      profile.role = "admin";
      profile.status = "approved";
      profile.active = true;
    }

    _currentProfile = profile;

    // Apply user's Firebase-stored language and theme immediately
    if (profile.language && window.Lang?.setLanguage) {
      window.Lang.setLanguage(profile.language, false);
    }
    if (profile.theme && window.Theme?.applyTheme) {
      window.Theme.applyTheme(profile.theme, false);
    }
  }

  async function _resolveIdentifierToEmail(identifier) {
    const raw = (identifier || "").trim();
    if (!raw) throw new Error("Enter Email ID or Username.");
    if (raw.includes("@")) return raw;

    const cleanUser = raw.toLowerCase();
    if (cleanUser === (window.CONFIG?.ADMIN?.username || "sheikdavood").toLowerCase()) {
      return window.CONFIG?.ADMIN?.email || "sheikdavood@gmail.com";
    }

    const mapped = await window.FirebaseDB.resolveUsername(cleanUser);
    if (!mapped || !mapped.email) {
      throw new Error("Username not found. Check spelling or use your Email ID.");
    }
    return mapped.email;
  }

  async function login(identifier, password) {
    await window.FirebaseDB.init();
    if (!window.FirebaseDB.isAvailable()) {
      throw new Error("Firebase is not initialized.");
    }

    const email = await _resolveIdentifierToEmail(identifier);
    const auth = window.FirebaseDB.getAuth();
    const cred = await auth.signInWithEmailAndPassword(email, password);
    await _hydrateUser(cred.user);
    return getSession();
  }

  async function register({ name, username, email, phone, location, state, district, locationCoords, password }) {
    await window.FirebaseDB.init();
    if (!window.FirebaseDB.isAvailable()) {
      throw new Error("Firebase is not initialized.");
    }

    const cleanUser = (username || "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "");
    if (!cleanUser || cleanUser.length < 3) {
      throw new Error("Username must be at least 3 characters (letters, numbers, _, ., -).");
    }

    const existing = await window.FirebaseDB.resolveUsername(cleanUser);
    if (existing) {
      throw new Error("Username is already taken. Please choose another.");
    }

    const auth = window.FirebaseDB.getAuth();
    const cred = await auth.createUserWithEmailAndPassword(email.trim(), password);
    await cred.user.updateProfile({ displayName: name.trim() });

    const created = await window.FirebaseDB.createUserProfile(cred.user.uid, {
      name: name.trim(),
      username: cleanUser,
      email: email.trim(),
      phone: (phone || "").trim(),
      location: (location || "").trim(),
      state: (state || "").trim(),
      district: (district || "").trim(),
      locationCoords: locationCoords || null,
      language: window.Lang?.getCurrent?.() || "en",
      theme: window.Theme?.getCurrent?.() || "light"
    });

    if (!created.success) {
      throw new Error(created.reason || "Could not create profile.");
    }

    const isAdminEmail = email.trim().toLowerCase() === ADMIN_EMAIL();
    if (!isAdminEmail) {
      await auth.signOut();
      return { pendingApproval: true, email: email.trim(), username: cleanUser };
    }

    await _hydrateUser(cred.user);
    return { pendingApproval: false, session: getSession() };
  }

  async function updateProfile(updates) {
    if (!_currentUser) throw new Error("Not authenticated.");
    const res = await window.FirebaseDB.updateUserProfile(_currentUser.uid, updates);
    if (!res.success) throw new Error(res.reason || "Update failed.");

    if (updates.name) {
      await _currentUser.updateProfile({ displayName: updates.name });
    }
    _currentProfile = { ...(_currentProfile || {}), ...updates };
    return getSession();
  }

  async function changePassword(currentPassword, newPassword) {
    if (!_currentUser || !_currentUser.email) throw new Error("Not authenticated.");
    const cred = firebase.auth.EmailAuthProvider.credential(_currentUser.email, currentPassword);
    await _currentUser.reauthenticateWithCredential(cred);
    await _currentUser.updatePassword(newPassword);
    return true;
  }

  async function sendPasswordReset(identifier) {
    await window.FirebaseDB.init();
    const email = await _resolveIdentifierToEmail(identifier);
    await window.FirebaseDB.getAuth().sendPasswordResetEmail(email);
    return email;
  }

  async function logout() {
    try {
      if (window.FirebaseDB.isAvailable() && window.FirebaseDB.getAuth()) {
        await window.FirebaseDB.getAuth().signOut();
      }
    } catch { /* ignore */ }
    _currentUser = null;
    _currentProfile = null;
    _isAdmin = false;
    window.location.href = "login.html";
  }

  function isLoggedIn() {
    return Boolean(_currentUser && _currentProfile);
  }

  function isAdmin() {
    return _isAdmin === true;
  }

  function getSession() {
    if (!_currentUser) return {};
    return {
      uid: _currentUser.uid,
      email: _currentUser.email || _currentProfile?.email || "",
      username: _currentProfile?.username || "",
      name: _currentProfile?.name || _currentUser.displayName || "",
      phone: _currentProfile?.phone || "",
      location: _currentProfile?.location || "",
      state: _currentProfile?.state || "",
      district: _currentProfile?.district || "",
      locationCoords: _currentProfile?.locationCoords || null,
      avatarUrl: _currentProfile?.avatarUrl || "",
      defaultCrop: _currentProfile?.defaultCrop || "rice",
      language: _currentProfile?.language || "en",
      theme: _currentProfile?.theme || "light",
      role: _isAdmin ? "admin" : "user",
      status: _currentProfile?.status || "approved"
    };
  }

  async function requireAuth() {
    await init();
    if (!isLoggedIn()) {
      window.location.href = "login.html";
      return false;
    }
    return true;
  }

  async function requireAdmin() {
    const ok = await requireAuth();
    if (!ok) return false;
    if (!isAdmin()) {
      window.location.href = "dashboard.html";
      return false;
    }
    return true;
  }

  return {
    init,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    sendPasswordReset,
    isLoggedIn,
    isAdmin,
    getSession,
    requireAuth,
    requireAdmin
  };
})();

window.Auth = Auth;
