const productGrid = document.getElementById('product-grid');

async function loadProducts() {
  try {
    const products = await api('/products');

    productGrid.innerHTML = products
      .map(
        (product) => `
          <article class="product-card">
            <div class="product-art">${escapeHTML(product.emoji || '🛍️')}</div>
            <div class="product-info">
              <h3>${escapeHTML(product.name)}</h3>
              <p>${escapeHTML(product.description)}</p>
              <div class="product-bottom">
                <span class="price">${money(product.price)}</span>
<<<<<<< Updated upstream
                <button class="add-btn" data-add="${escapeHTML(product.id)}">+ Add to cart</button>
=======
                <button class="add-btn" data-add="${escapeHTML(product.id)}">
                  + Add to cart
                </button>
>>>>>>> Stashed changes
              </div>
            </div>
          </article>
        `,
      )
      .join('');

    productGrid.querySelectorAll('[data-add]').forEach((button) => {
      button.addEventListener('click', () => {
        addProduct(button.dataset.add, products);
      });
    });
  } catch (error) {
    productGrid.innerHTML = `
      <div class="panel">
        ${escapeHTML(error.message)}<br>
        <small>Start JSON Server using the README instructions.</small>
      </div>
    `;
  }
}

function addProduct(id, products) {
  const product = products.find((item) => String(item.id) === String(id));
  if (!product) {
    return;
  }

  const cart = getCart();
  const existing = cart.find((item) => String(item.id) === String(id));

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      emoji: product.emoji,
      quantity: 1,
    });
  }

  saveCart(cart);

  const button = document.querySelector(
    `[data-add="${CSS.escape(String(id))}"]`,
  );
  if (button) {
    button.textContent = 'Added ✓';
    setTimeout(() => {
      button.textContent = '+ Add to cart';
    }, 900);
  }
}

loadProducts();
