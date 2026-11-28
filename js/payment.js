const orderBox = document.getElementById('payment-order');
const message = document.getElementById('payment-message');
let order = null;

async function initPayment() {
  const id = currentOrderId();

  if (!id) {
    orderBox.innerHTML =
      '<p>No active order found. <a href="products.html">Start shopping</a>.</p>';
<<<<<<< Updated upstream
    disableScenarios(true);
=======
    disableScenarioButtons(true);
>>>>>>> Stashed changes
    return;
  }

  try {
    order = await api('/orders/' + encodeURIComponent(id));
    orderBox.innerHTML = `
      <div class="order-line">
        <span>Order ID</span>
        <strong>${escapeHTML(order.id)}</strong>
      </div>
      <div class="order-line">
        <span>Customer</span>
        <strong>${escapeHTML(order.customer.name)}</strong>
      </div>
      <div class="order-line">
        <span>Amount to simulate</span>
        <strong>${money(order.total)}</strong>
      </div>
      <div class="order-line">
        <span>Order date &amp; time</span>
        <strong>${formatDateTime(order.createdAt)}</strong>
      </div>
    `;
  } catch (error) {
    orderBox.innerHTML = escapeHTML(error.message);
  }
}

<<<<<<< Updated upstream
function disableScenarios(disabled) {
=======
function disableScenarioButtons(disabled) {
>>>>>>> Stashed changes
  document.querySelectorAll('[data-scenario]').forEach((button) => {
    button.disabled = disabled;
  });
}

document.querySelectorAll('[data-scenario]').forEach((button) => {
  button.addEventListener('click', async () => {
    if (!order) {
      return;
    }

    if (!Number.isFinite(Number(order.total)) || Number(order.total) <= 0) {
      message.textContent =
        'Order total is invalid. Return to cart and review the amount.';
      return;
    }

    const scenario = button.dataset.scenario;
    const status =
      scenario === 'success'
        ? 'success'
        : scenario === 'failed'
          ? 'failed'
          : 'pending';

    const transaction = {
      id: makeId('TXN'),
      orderId: order.id,
      customerName: order.customer.name,
      amount: order.total,
      status,
      scenario,
      createdAt: new Date().toISOString(),
      message:
        scenario === 'success'
          ? 'Payment approved'
          : scenario === 'failed'
            ? 'Payment declined by simulated bank'
            : 'Gateway response timed out',
    };

    message.textContent = 'Simulating payment…';
<<<<<<< Updated upstream
    disableScenarios(true);
=======
    disableScenarioButtons(true);
>>>>>>> Stashed changes

    try {
      await api('/transactions', {
        method: 'POST',
        body: JSON.stringify(transaction),
      });
      await api('/orders/' + encodeURIComponent(order.id), {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          transactionId: transaction.id,
        }),
      });

      localStorage.setItem('flowpay_last_transaction', transaction.id);
      if (status === 'success') {
        saveCart([]);
      }

      location.href =
        'success.html?transaction=' + encodeURIComponent(transaction.id);
    } catch (error) {
      message.textContent = error.message;
<<<<<<< Updated upstream
      disableScenarios(false);
=======
      disableScenarioButtons(false);
>>>>>>> Stashed changes
    }
  });
});

initPayment();
