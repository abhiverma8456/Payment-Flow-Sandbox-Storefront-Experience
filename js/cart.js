const cartContent = document.getElementById('cart-content');

function renderCart() {
  const cart = getCart();

  if (!cart.length) {
    cartContent.innerHTML =
      '<div class="panel empty">Your cart is empty.<br><br><a class="btn" href="products.html">Browse products →</a></div>';
    return;
  }

  cartContent.innerHTML = `
    <div class="panel">
      ${cart
        .map(
          (item) => `
            <div class="cart-row">
              <div>
<<<<<<< Updated upstream
                <div class="cart-item-title">${escapeHTML(item.emoji || '🛍️')} ${escapeHTML(item.name)}</div>
=======
                <div class="cart-item-title">
                  ${escapeHTML(item.emoji || '🛍️')} ${escapeHTML(item.name)}
                </div>
>>>>>>> Stashed changes
                <div class="cart-item-sub">${money(item.price)} each</div>
              </div>
              <div class="qty-control">
                <button data-qty="${escapeHTML(item.id)}" data-change="-1">−</button>
                <strong>${item.quantity}</strong>
                <button data-qty="${escapeHTML(item.id)}" data-change="1">+</button>
              </div>
<<<<<<< Updated upstream
              <button class="remove-btn" data-remove="${escapeHTML(item.id)}">Remove</button>
=======
              <button class="remove-btn" data-remove="${escapeHTML(item.id)}">
                Remove
              </button>
>>>>>>> Stashed changes
            </div>
          `,
        )
        .join('')}
      <div class="cart-total">
        <span>Total</span>
        <span>${money(cartTotal(cart))}</span>
      </div>
      <div class="cart-actions">
        <a class="btn btn-outline" href="products.html">← Continue shopping</a>
        <a class="btn" href="checkout.html">Checkout →</a>
      </div>
    </div>
  `;

  cartContent.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => {
      changeQuantity(button.dataset.qty, Number(button.dataset.change));
    });
  });

  cartContent.querySelectorAll('[data-remove]').forEach((button) => {
    button.addEventListener('click', () => {
      const updatedCart = getCart().filter(
        (item) => String(item.id) !== String(button.dataset.remove),
      );
      saveCart(updatedCart);
      renderCart();
    });
  });
}

function changeQuantity(id, change) {
  const cart = getCart();
  const item = cart.find((row) => String(row.id) === String(id));

  if (item) {
    item.quantity += change;

    if (item.quantity < 1) {
      saveCart(cart.filter((row) => String(row.id) !== String(id)));
    } else {
      saveCart(cart);
    }
  }

  renderCart();
}

renderCart();
