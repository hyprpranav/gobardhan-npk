/**
 * GoBARDHAN — Light / Dark Theme Manager (Firebase-persisted for logged-in users)
 */
const Theme = (() => {
  let _current = window.CONFIG?.DEFAULT_THEME || "light";
  const _listeners = new Set();

  function applyTheme(mode, persistToFirebase = true) {
    _current = mode === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", _current);
    _listeners.forEach((cb) => {
      try { cb(_current); } catch { /* ignore */ }
    });
    if (persistToFirebase && window.Auth?.isLoggedIn?.()) {
      window.Auth.updateProfile({ theme: _current }).catch(() => {});
    }
  }

  function toggle() {
    applyTheme(_current === "dark" ? "light" : "dark", true);
  }

  function getCurrent() { return _current; }

  function onChange(cb) {
    if (typeof cb === "function") _listeners.add(cb);
  }

  // Apply default immediately on load
  document.documentElement.setAttribute("data-theme", _current);

  return { applyTheme, toggle, getCurrent, onChange };
})();

window.Theme = Theme;
