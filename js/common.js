const SUPABASE_URL = 'https://ediqluyrcltaxrfhlbwc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_0FyJEorGhYd5j8RvofuNzg_qPDfbSYs';
const API_BASE = `${SUPABASE_URL}/rest/v1`;
const AUTH_BASE = `${SUPABASE_URL}/auth/v1`;
const CART_KEY = 'flowpay_cart';
const CURRENT_ORDER_KEY = 'flowpay_current_order';
const AUTH_SESSION_KEY = 'flowpay_auth_session';
const USER_SESSION_KEY = 'flowpay_user';
let refreshSessionPromise = null;

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);

  document.querySelectorAll('#cart-count').forEach((element) => {
    element.textContent = count;
  });
}

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function cartTotal(cart = getCart()) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function escapeHTML(value) {
  const characters = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return String(value ?? '').replace(/[&<>"']/g, (character) => characters[character]);
}

function ensureSupabaseConfigured() {
  if (!SUPABASE_KEY || SUPABASE_KEY === 'YOUR_SUPABASE_PUBLISHABLE_KEY') {
    throw new Error(
      'Supabase is not configured. Add your project publishable key in js/common.js.',
    );
  }
}

function getAuthSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_SESSION_KEY)) || null;
  } catch {
    localStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

function saveAuthSession(session) {
  const expiresAt =
    session.expires_at ||
    Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600);
  const savedSession = { ...session, expires_at: expiresAt };

  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(savedSession));

  if (savedSession.user) {
    const metadata = savedSession.user.user_metadata || {};
    localStorage.setItem(
      USER_SESSION_KEY,
      JSON.stringify({
        id: savedSession.user.id,
        name: metadata.name || metadata.full_name || savedSession.user.email || 'Customer',
        email: savedSession.user.email || '',
        mobile: metadata.mobile || '',
      }),
    );
  }

  return savedSession;
}

async function readResponse(response) {
  const text = await response.text();
  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === 'string'
        ? payload
        : payload?.message ||
          payload?.msg ||
          payload?.error_description ||
          payload?.error;
    const error = new Error(
      message || `Supabase request failed (${response.status}).`,
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

async function authRequest(path, { method = 'POST', body, token } = {}) {
  ensureSupabaseConfigured();
  const headers = {
    apikey: SUPABASE_KEY,
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${AUTH_BASE}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  return readResponse(response);
}

async function refreshAuthSession() {
  if (refreshSessionPromise) {
    return refreshSessionPromise;
  }

  const session = getAuthSession();
  if (!session?.refresh_token) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  refreshSessionPromise = authRequest('/token?grant_type=refresh_token', {
    body: { refresh_token: session.refresh_token },
  })
    .then(saveAuthSession)
    .catch((error) => {
      if (error.status === 400 || error.status === 401) {
        localStorage.removeItem(AUTH_SESSION_KEY);
        localStorage.removeItem(USER_SESSION_KEY);
      }
      throw new Error(`Could not refresh your Supabase session: ${error.message}`);
    })
    .finally(() => {
      refreshSessionPromise = null;
    });

  return refreshSessionPromise;
}

function toCamelCase(key) {
  return key.replace(/_([a-z])/g, (_, character) => character.toUpperCase());
}

function toSnakeCase(key) {
  return key.replace(/[A-Z]/g, (character) => `_${character.toLowerCase()}`);
}

function mapDatabaseRow(row) {
  if (Array.isArray(row)) {
    return row.map(mapDatabaseRow);
  }

  if (!row || typeof row !== 'object') {
    return row;
  }

  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [toCamelCase(key), value]),
  );
}

function mapRequestBody(body) {
  if (!body) {
    return body;
  }

  const record = JSON.parse(body);
  if (!record || Array.isArray(record) || typeof record !== 'object') {
    return body;
  }

  return JSON.stringify(
    Object.fromEntries(
      Object.entries(record).map(([key, value]) => [toSnakeCase(key), value]),
    ),
  );
}

async function api(path, options = {}) {
  ensureSupabaseConfigured();

  let session = getAuthSession();
  if (session?.expires_at && session.expires_at <= Math.floor(Date.now() / 1000) + 30) {
    session = await refreshAuthSession();
  }

  const sendRequest = (activeSession) => {
    const headers = {
      apikey: SUPABASE_KEY,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.method && options.method !== 'GET'
        ? { Prefer: 'return=representation' }
        : {}),
      ...(options.headers || {}),
    };

    if (activeSession?.access_token) {
      headers.Authorization = `Bearer ${activeSession.access_token}`;
    }

    return fetch(`${API_BASE}${path}`, {
      ...options,
      ...(options.body ? { body: mapRequestBody(options.body) } : {}),
      headers,
    });
  };

  let response = await sendRequest(session);
  if (response.status === 401 && session?.refresh_token) {
    session = await refreshAuthSession();
    response = await sendRequest(session);
  }

  const payload = await readResponse(response);
  return mapDatabaseRow(payload);
}

async function apiRecord(table, id) {
  const records = await api(
    `/${table}?id=eq.${encodeURIComponent(id)}&select=*`,
  );

  if (!records.length) {
    throw new Error(`${table.slice(0, -1)} not found.`);
  }

  return records[0];
}

async function signUpWithEmail({ email, password, name, mobile }) {
  const result = await authRequest('/signup', {
    body: {
      email,
      password,
      data: { name, mobile },
    },
  });

  if (result.access_token) {
    saveAuthSession(result);
  }

  return result;
}

async function signInWithEmail(email, password) {
  const session = await authRequest('/token?grant_type=password', {
    body: { email, password },
  });

  saveAuthSession(session);
  return session;
}

async function signOut() {
  const session = getAuthSession();

  try {
    if (session?.access_token) {
      await authRequest('/logout', { token: session.access_token });
    }
  } finally {
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(USER_SESSION_KEY);
  }
}

function currentOrderId() {
  return localStorage.getItem(CURRENT_ORDER_KEY);
}

function getCurrentUser() {
  const session = getAuthSession();
  if (!session?.user) {
    return null;
  }

  const metadata = session.user.user_metadata || {};
  return {
    id: session.user.id,
    name: metadata.name || metadata.full_name || session.user.email || 'Customer',
    email: session.user.email || '',
    mobile: metadata.mobile || '',
  };
}

document.addEventListener('DOMContentLoaded', updateCartCount);

document.addEventListener('DOMContentLoaded', () => {
  const link = document.getElementById('account-link');
  const user = getCurrentUser();

  if (link && user) {
    link.textContent = 'Hi, ' + (user.name.split(' ')[0] || 'Account');
    link.title = 'Signed in as ' + user.email;
  }
});

function formatDateTime(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(date);

  return formattedDate + ' IST';
}
