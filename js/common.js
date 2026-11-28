const SUPABASE_URL = 'https://ediqluyrcltaxrfhlbwc.supabase.co';
const SUPABASE_KEY = 'PASTE_YOUR_PUBLISHABLE_KEY_HERE';
const API_BASE = SUPABASE_URL + '/rest/v1';
const CART_KEY = 'flowpay_cart';
const CURRENT_ORDER_KEY = 'flowpay_current_order';
<<<<<<< Updated upstream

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

function makeId(prefix) {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${timestamp}-${randomPart}`;
}

async function api(path, options = {}) {
  const response = await fetch(API_BASE + path, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API error (${response.status}). Is JSON Server running?`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function currentOrderId() {
  return localStorage.getItem(CURRENT_ORDER_KEY);
}

document.addEventListener('DOMContentLoaded',updateCartCount);

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('flowpay_user')) || null;
  } catch {
    return null;
  }
}

=======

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

  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    return characters[character];
  });
}

function makeId(prefix) {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${timestamp}-${randomPart}`;
}

async function api(path, options = {}) {
  const response = await fetch(API_BASE + path, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API error (${response.status}). Is JSON Server running?`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function currentOrderId() {
  return localStorage.getItem(CURRENT_ORDER_KEY);
}

document.addEventListener('DOMContentLoaded', updateCartCount);

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('flowpay_user')) || null;
  } catch {
    return null;
  }
}

>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
  const formatted = new Intl.DateTimeFormat('en-IN', {
=======
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
>>>>>>> Stashed changes
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(date);

<<<<<<< Updated upstream
  return formatted + ' IST';
=======
  return formattedDate + ' IST';
>>>>>>> Stashed changes
}
