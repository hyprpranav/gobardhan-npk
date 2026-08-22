/**
 * GoBARDHAN NPK — App Shell / Navigation Module (app.js)
 * Shared across all authenticated pages.
 * Handles: sidebar, mobile nav, topbar, toasts, language, auth guard.
 */

// ─── Auth Guard ────────────────────────────────────────────────────────────────
Auth.requireAuth();

// ─── Toast Notifications ───────────────────────────────────────────────────────
function showToast(message, type = "info", duration = 3000) {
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

// ─── Time Formatting ───────────────────────────────────────────────────────────
function formatTimestamp(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    return d.toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
    });
}

function timeAgo(ts) {
    if (!ts) return "Unknown";
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 5) return "Just now";
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
}

window.formatTimestamp = formatTimestamp;
window.timeAgo = timeAgo;

// ─── NPK Safe Value ────────────────────────────────────────────────────────────
function safeNPK(val) {
    const n = Number(val);
    return (isFinite(n) && n >= 0) ? n : 0;
}
window.safeNPK = safeNPK;

// ─── Status Class Helper ───────────────────────────────────────────────────────
function statusClass(status) {
    return { low: "badge-low", optimal: "badge-optimal", high: "badge-high", nodata: "badge-nodata" }[status] || "badge-nodata";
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
window.statusClass = statusClass;
window.statusLabel = statusLabel;

// ─── Sidebar Toggle ────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {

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

    // Close sidebar on nav item click (mobile)
    document.querySelectorAll(".nav-item, .bottom-nav-item").forEach(item => {
        item.addEventListener("click", () => {
            if (window.innerWidth <= 1024) closeSidebar();
        });
    });

    // ── Mark active nav item ────────────────────────────────────────
    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";
    document.querySelectorAll(".nav-item, .bottom-nav-item").forEach(item => {
        const href = item.getAttribute("href");
        if (href && href === currentPage) item.classList.add("active");
    });

    // ── Language selector ────────────────────────────────────────────
    const langSel = document.getElementById("topbarLang");
    if (langSel) {
        langSel.value = Lang.getCurrent();
        langSel.addEventListener("change", () => {
            Lang.setLanguage(langSel.value);
            localStorage.setItem("gobardhan_lang", langSel.value);
        });
    }

    // ── Logout ──────────────────────────────────────────────────────
    document.querySelectorAll("[data-action='logout']").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            Auth.logout();
        });
    });

    // ── Demo mode banner ────────────────────────────────────────────
    const demoBanner = document.getElementById("demoBanner");
    if (demoBanner) {
        demoBanner.style.display = window.CONFIG?.DEMO_MODE ? "flex" : "none";
    }

    // ── Cloud unavailable notice ─────────────────────────────────────
    setTimeout(() => {
        if (!window.FirebaseDB?.isAvailable()) {
            const el = document.getElementById("cloudStatus");
            if (el) el.textContent = Lang.t("common.cloudUnavailable");
        }
    }, 1500);

    // ── Apply translations ──────────────────────────────────────────
    Lang.applyToPage();
});

// ─── Sidebar HTML Builder (injected by each page) ─────────────────────────────
function buildSidebar(activePage) {
    const nav = [
        { href: "dashboard.html", icon: "📊", key: "nav.dashboard", text: "Dashboard" },
        { href: "analyse.html", icon: "🔎", key: "nav.analyse", text: "Analyse" },
        { href: "soil-analysis.html", icon: "🌱", key: "nav.soil", text: "Soil" },
        { href: "slurry-analysis.html", icon: "🧪", key: "nav.slurry", text: "Slurry" },
        { href: "compare.html", icon: "⚖️", key: "nav.compare", text: "Compare" },
        { href: "crop-book.html", icon: "📚", key: "nav.cropBook", text: "Crop Book" },
        { href: "npk-calculator.html", icon: "🧮", key: "nav.npkCalculator", text: "NPK Calculator" },
        { href: "recommendations.html", icon: "🌿", key: "nav.recommendations", text: "Recommendations" },
        { href: "history.html", icon: "📜", key: "nav.history", text: "History" },
        { href: "ai-assistant.html", icon: "🤖", key: "nav.aiAssistant", text: "AI Assistant" },
        { href: "profile.html", icon: "👤", key: "nav.profile", text: "Profile" },
        { href: "settings.html", icon: "⚙️", key: "nav.settings", text: "Settings" }
    ];

    const session = Auth.getSession();

    return `
    <div class="sidebar-logo">
      <div class="logo-icon">🌿</div>
      <div class="app-name" data-i18n="app.name">GoBARDHAN NPK</div>
      <div class="app-sub" data-i18n="app.subtitle">Smart Slurry Nutrient Intelligence</div>
    </div>

    <nav class="sidebar-nav" role="navigation" aria-label="Main Navigation">
      ${nav.map(item => `
        <a href="${item.href}"
           class="nav-item${item.href === activePage ? " active" : ""}"
           data-i18n="${item.key}">
          <span class="nav-icon">${item.icon}</span>
          <span>${Lang.t(item.key)}</span>
        </a>`).join("")}
    </nav>

    <div class="sidebar-footer">
      <div class="flex items-center gap-md" style="margin-bottom:10px;">
        <div style="font-size:1.8rem;">👤</div>
        <div>
          <div style="font-size:0.875rem;font-weight:600;color:#fff;">${session.username || "admin"}</div>
          <div style="font-size:0.75rem;color:rgba(255,255,255,0.55);">${session.role || "Administrator"}</div>
        </div>
      </div>
      <a href="#" class="btn btn-ghost w-full" style="color:rgba(255,255,255,0.7);border-color:rgba(255,255,255,0.2);font-size:0.85rem;"
         data-action="logout" data-i18n="nav.logout">Logout</a>
    </div>
  `;
}

// ─── Bottom Nav HTML Builder ───────────────────────────────────────────────────
function buildBottomNav(activePage) {
    const items = [
        { href: "dashboard.html", icon: "📊", key: "nav.dashboard", text: "Home" },
        { href: "analyse.html", icon: "🔎", key: "nav.analyse", text: "Analyse" },
        { href: "crop-book.html", icon: "📚", key: "nav.cropBook", text: "Crop Book" },
        { href: "history.html", icon: "📜", key: "nav.history", text: "History" },
        { href: "ai-assistant.html", icon: "🤖", key: "nav.aiAssistant", text: "AI" }
    ];

    return items.map(item => `
    <a href="${item.href}"
       class="bottom-nav-item${item.href === activePage ? " active" : ""}"
       aria-label="${Lang.t(item.key)}">
      <span class="bnav-icon">${item.icon}</span>
      <span>${Lang.t(item.key)}</span>
    </a>`).join("");
}

window.buildSidebar = buildSidebar;
window.buildBottomNav = buildBottomNav;

// ─── Shared Topbar builder ─────────────────────────────────────────────────────
function buildTopbar(pageTitle) {
    return `
    <div class="topbar-left">
      <button class="hamburger" id="hamburger" aria-label="Open navigation">☰</button>
      <span class="topbar-page-title">${pageTitle}</span>
    </div>
    <div class="topbar-right">
      <div id="demoBanner" class="demo-banner" style="display:none;">
        🧪 <span data-i18n="common.demo">Demo Mode</span>
      </div>
      <select id="topbarLang" class="lang-select" aria-label="Language">
        <option value="en">🇬🇧 EN</option>
        <option value="ta">🇮🇳 TA</option>
      </select>
    </div>
  `;
}
window.buildTopbar = buildTopbar;


// ─── Browser Permissions & Geo/Weather Check ────────────────────────────────────
function requestBrowserPermissions() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification('GoBARDHAN NPK', { body: 'Notifications enabled!' });
            }
        });
    }

    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            async position => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                window._userLocation = { lat, lon };

                // Fetch basic weather and historical context from Open-Meteo (Free API)
                try {
                    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&past_days=14&timezone=auto`);
                    const data = await res.json();
                    window._weatherData = data;
                    console.log('Weather context loaded for AI:', window._weatherData);
                } catch (e) {
                    console.error('Failed to get weather data', e);
                }
            },
            err => console.warn('Geolocation denied:', err)
        );
    }
}

document.addEventListener('DOMContentLoaded', () => { setTimeout(requestBrowserPermissions, 2500); });
