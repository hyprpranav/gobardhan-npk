/**
 * GoBARDHAN — Shared Application Shell & Navigation (app.js)
 * Zero localStorage — reads user identity, theme, and language from Firebase.
 */

window.addEventListener("DOMContentLoaded", async () => {
  const ok = await Auth.requireAuth();
  if (ok) {
    refreshShellIdentity();
  }
});

function showToast(message, type = "info", duration = 3200) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const icons = { info: "ℹ️", success: "✅", error: "❌", warning: "⚠️" };
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || "ℹ️"}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastOut 0.3s ease forwards";
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
window.showToast = showToast;

function formatTimestamp(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  });
}

function timeAgo(ts) {
  if (!ts) return "Never";
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 5) return "Just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function safeNPK(val) {
  const n = Number(val);
  return isFinite(n) && n >= 0 ? n : 0;
}

function statusClass(status) {
  return {
    low: "badge-low",
    optimal: "badge-optimal",
    high: "badge-high",
    nodata: "badge-nodata"
  }[status] || "badge-nodata";
}

function statusLabel(status) {
  const map = {
    low: Lang.t("dashboard.status.low"),
    optimal: Lang.t("dashboard.status.optimal"),
    high: Lang.t("dashboard.status.high"),
    nodata: Lang.t("dashboard.status.nodata")
  };
  return map[status] || Lang.t("dashboard.status.nodata");
}

window.formatTimestamp = formatTimestamp;
window.timeAgo = timeAgo;
window.safeNPK = safeNPK;
window.statusClass = statusClass;
window.statusLabel = statusLabel;

function buildSidebar(activePage) {
  const nav = [
    { href: "dashboard.html",       icon: "📊", key: "nav.dashboard",       text: "Dashboard" },
    { href: "sensors.html",         icon: "📡", key: "nav.sensors",         text: "Sensor Data" },
    { href: "analytics.html",       icon: "📈", key: "nav.analytics",       text: "Analytics" },
    { href: "calculate.html",       icon: "🧮", key: "nav.calculate",       text: "Calculate" },
    { href: "recommendations.html", icon: "🌾", key: "nav.recommendations", text: "Crop Recommendations" },
    { href: "history.html",         icon: "📜", key: "nav.history",         text: "History" },
    { href: "profile.html",         icon: "👤", key: "nav.profile",         text: "Profile" }
  ];

  if (Auth.isAdmin()) {
    nav.push({ href: "admin-panel.html", icon: "🛡️", key: "nav.admin", text: "Admin Panel" });
  }

  const session = Auth.getSession();
  const displayName = session.name || session.username || session.email || "User";
  const roleLabel = Auth.isAdmin() ? "Administrator" : "Farmer / User";
  const avatarHtml = session.avatarUrl
    ? `<img src="${session.avatarUrl}" alt="${displayName}" style="width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,0.45);flex-shrink:0;" />`
    : `<div style="width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,0.16);display:flex;align-items:center;justify-content:center;font-size:1.4rem;flex-shrink:0;">👤</div>`;

  return `
    <div class="sidebar-logo">
      <div class="logo-icon">🌿</div>
      <div class="app-name" data-i18n="app.name">${Lang.t("app.name")}</div>
      <div class="app-sub" data-i18n="app.subtitle">${Lang.t("app.subtitle")}</div>
    </div>

    <nav class="sidebar-nav" role="navigation" aria-label="Main Navigation">
      ${nav.map((item) => `
        <a href="${item.href}" class="nav-item${item.href === activePage ? " active" : ""}">
          <span class="nav-icon">${item.icon}</span>
          <span data-i18n="${item.key}">${Lang.t(item.key) !== item.key ? Lang.t(item.key) : item.text}</span>
        </a>`).join("")}
    </nav>

    <div class="sidebar-footer">
      <a href="profile.html" class="flex items-center gap-md" style="margin-bottom:10px;text-decoration:none;">
        ${avatarHtml}
        <div style="min-width:0;">
          <div id="sidebarUserName" style="font-size:0.875rem;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${displayName}</div>
          <div id="sidebarUserRole" style="font-size:0.75rem;color:rgba(255,255,255,0.68);">${roleLabel}</div>
        </div>
      </a>
      <button type="button" class="btn btn-ghost w-full"
         style="color:rgba(255,255,255,0.85);border-color:rgba(255,255,255,0.28);font-size:0.85rem;"
         data-action="logout" data-i18n="nav.logout">${Lang.t("nav.logout")}</button>
    </div>
  `;
}

function buildBottomNav(activePage) {
  const items = [
    { href: "dashboard.html", icon: "📊", key: "nav.dashboard", text: "Dashboard" },
    { href: "sensors.html",   icon: "📡", key: "nav.sensors",   text: "Sensors" },
    { href: "calculate.html", icon: "🧮", key: "nav.calculate", text: "Calculate" },
    { href: "analytics.html", icon: "📈", key: "nav.analytics", text: "Analytics" },
    { href: "history.html",   icon: "📜", key: "nav.history",   text: "History" }
  ];

  return items.map((item) => `
    <a href="${item.href}" class="bottom-nav-item${item.href === activePage ? " active" : ""}" aria-label="${item.text}">
      <span class="bnav-icon">${item.icon}</span>
      <span data-i18n="${item.key}">${Lang.t(item.key) !== item.key ? Lang.t(item.key) : item.text}</span>
    </a>`).join("");
}

function buildTopbar(pageTitle) {
  const isDark = window.Theme?.getCurrent?.() === "dark";
  const sess = window.Auth?.getSession?.() || {};
  const topAvatar = sess.avatarUrl
    ? `<img src="${sess.avatarUrl}" alt="Profile" style="width:34px;height:34px;border-radius:50%;object-fit:cover;border:2px solid var(--clr-primary);" />`
    : `<span style="font-size:1.1rem;">👤</span>`;
  return `
    <div class="topbar-left">
      <button class="hamburger" id="hamburger" aria-label="Open navigation">☰</button>
      <span class="topbar-page-title">${pageTitle}</span>
    </div>
    <div class="topbar-right">
      <button type="button" id="topbarPortBtn" class="btn btn-secondary btn-sm" onclick="connectLaptopPort()" title="Connect ESP32 via Laptop USB Port" style="min-height:38px;">
        🔌 <span data-i18n="nav.port">${Lang.t("nav.port")}</span>
      </button>
      <a href="profile.html" title="Profile" style="display:inline-flex;align-items:center;">${topAvatar}</a>
      <button type="button" id="topbarThemeBtn" class="btn btn-ghost btn-sm" onclick="Theme.toggle()" title="Toggle Dark/Light Mode" style="min-height:38px;">
        ${isDark ? "☀️" : "🌙"}
      </button>
      <a href="settings.html" class="btn btn-ghost btn-sm" title="Settings" style="min-height:38px;padding:6px 10px;">⚙️</a>
      <select id="topbarLang" class="lang-select" aria-label="Language">
        <option value="en">🇬🇧 EN</option>
        <option value="ta">🇮🇳 தமிழ்</option>
        <option value="hi">🇮🇳 हिन्दी</option>
      </select>
    </div>
  `;
}

async function connectLaptopPort() {
  if (window.Sensor?.connectSerial) {
    await window.Sensor.connectSerial();
    const btn = document.getElementById("topbarPortBtn");
    if (btn && window.Sensor.getState().ip === "USB Serial") {
      btn.innerHTML = `🟢 <span>Port Live</span>`;
    }
    return;
  }

  if (!("serial" in navigator)) {
    showToast("Web Serial requires Chrome or Edge on laptop/desktop.", "warning");
    return;
  }
  try {
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate: 115200 });
    const btn = document.getElementById("topbarPortBtn");
    if (btn) btn.innerHTML = `🟢 <span>Port Live</span>`;
    showToast("USB Serial port connected! Open Dashboard or Sensor Data to view live values.", "success");
  } catch (err) {
    if (err.name !== "NotFoundError") {
      showToast(`Port connection error: ${err.message}`, "error");
    }
  }
}
window.connectLaptopPort = connectLaptopPort;

function refreshShellIdentity() {
  const sidebar = document.getElementById("sidebar");
  const bottomNav = document.getElementById("bottomNavInner");
  const topbar = document.getElementById("topbar");
  const active = window.location.pathname.split("/").pop() || "dashboard.html";
  const currentTitle = document.querySelector(".topbar-page-title")?.textContent || document.title.split("—")[0].trim();
  if (sidebar) sidebar.innerHTML = buildSidebar(active);
  if (topbar) topbar.innerHTML = buildTopbar(currentTitle);
  if (bottomNav) bottomNav.innerHTML = buildBottomNav(active);
  const langSel = document.getElementById("topbarLang");
  if (langSel) langSel.value = Lang.getCurrent();
  const themeBtn = document.getElementById("topbarThemeBtn");
  if (themeBtn) themeBtn.textContent = Theme.getCurrent() === "dark" ? "☀️" : "🌙";
  bindShellEvents();
  Lang.applyToPage();
}

function bindShellEvents() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  const hamburger = document.getElementById("hamburger");

  function openSidebar() {
    sidebar?.classList.add("open");
    overlay?.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar?.classList.remove("open");
    overlay?.classList.remove("open");
    document.body.style.overflow = "";
  }

  hamburger?.addEventListener("click", openSidebar);
  overlay?.addEventListener("click", closeSidebar);

  document.querySelectorAll(".nav-item, .bottom-nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      if (window.innerWidth <= 1024) closeSidebar();
    });
  });

  const langSel = document.getElementById("topbarLang");
  if (langSel) {
    langSel.value = Lang.getCurrent();
    langSel.onchange = () => {
      Lang.setLanguage(langSel.value, true);
    };
  }

  document.querySelectorAll("[data-action='logout']").forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      Auth.logout();
    };
  });
}

if (window.Theme?.onChange) {
  Theme.onChange((mode) => {
    const btn = document.getElementById("topbarThemeBtn");
    if (btn) btn.textContent = mode === "dark" ? "☀️" : "🌙";
  });
}

if (window.Lang?.onChange) {
  Lang.onChange(() => {
    const active = window.location.pathname.split("/").pop() || "dashboard.html";
    const sidebar = document.getElementById("sidebar");
    const bottomNav = document.getElementById("bottomNavInner");
    if (sidebar && sidebar.innerHTML.trim()) sidebar.innerHTML = buildSidebar(active);
    if (bottomNav && bottomNav.innerHTML.trim()) bottomNav.innerHTML = buildBottomNav(active);
    bindShellEvents();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindShellEvents();
  Lang.applyToPage();
});

window.buildSidebar = buildSidebar;
window.buildBottomNav = buildBottomNav;
window.buildTopbar = buildTopbar;
window.refreshShellIdentity = refreshShellIdentity;
