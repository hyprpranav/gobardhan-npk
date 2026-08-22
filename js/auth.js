/**
 * GoBARDHAN NPK — Authentication Module
 * ─────────────────────────────────────────────────────────────────────────────
 * PROTOTYPE ONLY — Replace with Firebase Authentication for production.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const Auth = (() => {

    const SESSION_KEY = "gobardhan_session";

    function login(username, password) {
        const cfg = window.CONFIG?.AUTH;
        if (!cfg) return false;
        if (username === cfg.username && password === cfg.password) {
            const session = {
                username,
                role: cfg.role,
                deviceName: cfg.deviceName,
                loginTime: Date.now()
            };
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
            return true;
        }
        return false;
    }

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.href = "login.html";
    }

    function isLoggedIn() {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            return raw !== null && JSON.parse(raw) !== null;
        } catch {
            return false;
        }
    }

    function getSession() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || {};
        } catch {
            return {};
        }
    }

    /**
     * Call on every protected page to redirect if not logged in.
     */
    function requireAuth() {
        if (!isLoggedIn()) {
            window.location.href = "login.html";
        }
    }

    return { login, logout, isLoggedIn, getSession, requireAuth };
})();

window.Auth = Auth;
