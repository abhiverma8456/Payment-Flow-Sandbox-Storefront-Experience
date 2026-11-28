const orderBox = document.getElementById('payment-order');
const message = document.getElementById('payment-message');
let order = null;

async function initPayment() {
  const id = currentOrderId();

  if (!id) {
    orderBox.innerHTML =
      '<p>No active order found. <a href="products.html">Start shopping</a>.</p>';
    disableScenarioButtons(true);
    return;
  }

  try {
    order = await apiRecord('orders', id);
    if (!order.customer) {
      try {
        order.customer = JSON.parse(
          localStorage.getItem('flowpay_checkout_customer'),
        );
      } catch {
        order.customer = null;
      }
    }
    if (!order.customer) {
      const user = getCurrentUser();
      order.customer = {
        name: user?.name || 'Customer',
        email: user?.email || '',
        mobile: user?.mobile || '',
        address: '',
      };
    }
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

function disableScenarioButtons(disabled) {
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
      user_id: order.userId,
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
    disableScenarioButtons(true);

    try {
      const createdTransactions = await api('/transactions', {
        method: 'POST',
        body: JSON.stringify(transaction),
      });
      const createdTransaction = createdTransactions[0];
      if (!createdTransaction?.id) {
        throw new Error('Supabase did not return the new transaction ID.');
      }

      await api('/orders?id=eq.' + encodeURIComponent(order.id), {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          transactionId: String(createdTransaction.id),
        }),
      });

      localStorage.setItem(
        'flowpay_last_transaction',
        String(createdTransaction.id),
      );
      if (status === 'success') {
        saveCart([]);
      }

      location.href =
        'success.html?transaction=' +
        encodeURIComponent(createdTransaction.id);
    } catch (error) {
      message.textContent = error.message;
      disableScenarioButtons(false);
    }
  });
});

initPayment();
