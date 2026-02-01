// public/common.js
// Shared helpers + navbar auth UI for Tech Weather Store

const API_ROOT = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const raw = localStorage.getItem('user');
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function authHeader() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Small safe fetch wrapper:
 * - Adds Authorization header if exists
 * - Parses json
 * - Throws readable error on failure
 */
async function apiFetch(url, options = {}) {
  const headers = {
    ...(options.headers || {}),
    ...(getToken() ? authHeader() : {}),
  };

  // if body is plain object, convert to JSON
  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    body = JSON.stringify(body);
  }

  const res = await fetch(url, { ...options, headers, body });

  let data = null;
  try {
    data = await res.json();
  } catch (_) {
    // ignore
  }

  if (!res.ok || (data && data.success === false)) {
    const msg =
      data?.error ||
      data?.message ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}

/**
 * Update navbar buttons:
 * - shows/hides login/register/logout
 * - shows admin link only for admin role
 */
function updateNavAuthUI() {
  const user = getUser();

  const navLogin = document.getElementById('navLogin');
  const navRegister = document.getElementById('navRegister');
  const navLogout = document.getElementById('navLogout');

  // admin link (optional)
  const adminLinks = document.querySelectorAll('a[href="admin.html"], a[href="/admin.html"]');

  if (user) {
    if (navLogin) navLogin.classList.add('hidden');
    if (navRegister) navRegister.classList.add('hidden');
    if (navLogout) navLogout.classList.remove('hidden');

    if (navLogout) {
      navLogout.onclick = () => {
        clearAuth();
        window.location.href = 'index.html';
      };
    }

    // show admin link only for admin
    adminLinks.forEach(a => {
      if (user.role === 'admin') a.classList.remove('hidden');
      else a.classList.add('hidden');
    });
  } else {
    if (navLogin) navLogin.classList.remove('hidden');
    if (navRegister) navRegister.classList.remove('hidden');
    if (navLogout) navLogout.classList.add('hidden');

    // hide admin link for guests
    adminLinks.forEach(a => a.classList.add('hidden'));
  }
}

/**
 * If token exists but user is missing — try to restore user by /api/auth/me
 */
async function restoreUserIfNeeded() {
  const token = getToken();
  const user = getUser();

  if (!token || user) return;

  try {
    const res = await fetch(`${API_ROOT}/auth/me`, {
      headers: { ...authHeader() }
    });

    const data = await res.json();

    if (data.success) {
      // server returns user in data.data
      setAuth(token, data.data);
    } else {
      clearAuth();
    }
  } catch (e) {
    clearAuth();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await restoreUserIfNeeded();
  updateNavAuthUI();
});

// expose globally for other files
window.API_ROOT = API_ROOT;
window.getToken = getToken;
window.getUser = getUser;
window.setAuth = setAuth;
window.clearAuth = clearAuth;
window.authHeader = authHeader;
window.apiFetch = apiFetch;
window.updateNavAuthUI = updateNavAuthUI;
