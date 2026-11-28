const form = document.getElementById('checkout-form');
const signedUser = getCurrentUser();

if (!signedUser) {
  location.href = 'auth.html?next=checkout.html';
<<<<<<< Updated upstream
} else {
  const summary = document.getElementById('checkout-summary');
  const cart = getCart();

  if (!cart.length) {
    form.innerHTML =
      '<div class="empty">Your cart is empty. <a href="products.html">Shop products</a></div>';
    summary.remove();
  } else {
    summary.innerHTML = `
      <h2>Order summary</h2>
      ${cart
        .map(
          (item) => `
            <div class="summary-line">
              <span>${escapeHTML(item.name)} × ${item.quantity}</span>
              <span>${money(item.price * item.quantity)}</span>
            </div>
          `,
        )
        .join('')}
      <div class="summary-line summary-total">
        <span>Total</span>
        <span>${money(cartTotal(cart))}</span>
      </div>
    `;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!getCart().length) {
      return;
    }

    const data = new FormData(form);
    const order = {
      id: makeId('ORD'),
      customer: {
        name: signedUser.name || data.get('name').trim(),
        email: signedUser.email || data.get('email').trim(),
        mobile: signedUser.mobile || '',
        address: data.get('address').trim(),
      },
      items: getCart(),
      total: cartTotal(),
      status: 'created',
      createdAt: new Date().toISOString(),
    };

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Creating order…';

    try {
      await api('/orders', {
        method: 'POST',
        body: JSON.stringify(order),
      });
      localStorage.setItem(CURRENT_ORDER_KEY, order.id);
      location.href = 'payment.html';
    } catch (error) {
      alert(error.message);
      button.disabled = false;
      button.textContent = 'Create order & continue →';
    }
  });
}
=======
}

const summary = document.getElementById('checkout-summary');
const cart = getCart();

if (!cart.length) {
  form.innerHTML =
    '<div class="empty">Your cart is empty. <a href="products.html">Shop products</a></div>';
  summary.remove();
} else {
  summary.innerHTML = `
    <h2>Order summary</h2>
    ${cart
      .map(
        (item) => `
          <div class="summary-line">
            <span>${escapeHTML(item.name)} × ${item.quantity}</span>
            <span>${money(item.price * item.quantity)}</span>
          </div>
        `,
      )
      .join('')}
    <div class="summary-line summary-total">
      <span>Total</span>
      <span>${money(cartTotal(cart))}</span>
    </div>
  `;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!getCart().length) {
    return;
  }

  const data = new FormData(form);
  const order = {
    id: makeId('ORD'),
    customer: {
      name: signedUser?.name || data.get('name').trim(),
      email: signedUser?.email || data.get('email').trim(),
      mobile: signedUser?.mobile || '',
      address: data.get('address').trim(),
    },
    items: getCart(),
    total: cartTotal(),
    status: 'created',
    createdAt: new Date().toISOString(),
  };

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Creating order…';

  try {
    await api('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
    localStorage.setItem(CURRENT_ORDER_KEY, order.id);
    location.href = 'payment.html';
  } catch (error) {
    alert(error.message);
    button.disabled = false;
    button.textContent = 'Create order & continue →';
  }
});
>>>>>>> Stashed changes
