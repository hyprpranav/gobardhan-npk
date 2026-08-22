document.addEventListener('DOMContentLoaded', () => {
    // Check auth on protected pages
    const isLoginPage = window.location.pathname.includes('login') || window.location.pathname === '/' || window.location.pathname === '';
    const isAuthenticated = sessionStorage.getItem('gobardhan_auth') === 'true';

    if (!isLoginPage && !isAuthenticated) {
        window.location.href = 'login.html';
        return;
    }

    if (isLoginPage && isAuthenticated) {
        window.location.href = 'dashboard.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('username').value;
            const p = document.getElementById('password').value;
            const err = document.getElementById('login-error');

            if (u === 'admin' && p === 'admin123') {
                sessionStorage.setItem('gobardhan_auth', 'true');
                window.location.href = 'dashboard.html';
            } else {
                err.classList.remove('hidden');
            }
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('gobardhan_auth');
            window.location.href = 'login.html';
        });
    }
});
