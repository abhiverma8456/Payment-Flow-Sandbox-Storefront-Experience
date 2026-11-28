const form = document.getElementById('checkout-form');
const signedUser = getCurrentUser();

if (!signedUser) {
  location.href = 'auth.html?next=checkout.html';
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
    const total = cartTotal();
    const order = {
      user_id: signedUser.id,
      customer: {
        name: signedUser.name || data.get('name').trim(),
        email: signedUser.email || data.get('email').trim(),
        mobile: signedUser.mobile || '',
        address: data.get('address').trim(),
      },
      items: getCart(),
      total,
      totalAmount: total,
      status: 'created',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(
      'flowpay_checkout_customer',
      JSON.stringify(order.customer),
    );

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Creating order…';

    try {
      let createdOrders;
      try {
        createdOrders = await api('/orders', {
          method: 'POST',
          body: JSON.stringify(order),
        });
      } catch (error) {
        if (
          error.message &&
          /customer.{0,20}column/i.test(error.message)
        ) {
          const { customer, ...orderWithoutCustomer } = order;
          createdOrders = await api('/orders', {
            method: 'POST',
            body: JSON.stringify(orderWithoutCustomer),
          });
        } else {
          throw error;
        }
      }
      const createdOrder = createdOrders[0];
      if (!createdOrder?.id) {
        throw new Error('Supabase did not return the new order ID.');
      }

      localStorage.setItem(CURRENT_ORDER_KEY, String(createdOrder.id));
      location.href = 'payment.html';
    } catch (error) {
      alert(error.message);
      button.disabled = false;
      button.textContent = 'Create order & continue →';
    }
  });
}
