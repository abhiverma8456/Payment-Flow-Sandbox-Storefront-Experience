const result = document.getElementById('result-content');

async function showResult() {
  const id =
    new URLSearchParams(location.search).get('transaction') ||
    localStorage.getItem('flowpay_last_transaction');

  if (!id) {
    result.innerHTML =
      '<p>No transaction selected.</p><a class="btn" href="products.html">Shop now</a>';
    return;
  }

  try {
<<<<<<< Updated upstream
    const transaction = await api(
      '/transactions/' + encodeURIComponent(id),
    );
=======
    const transaction = await api('/transactions/' + encodeURIComponent(id));
>>>>>>> Stashed changes
    const success = transaction.status === 'success';
    const pending = transaction.status === 'pending';

    const title = success
      ? 'Payment successful'
      : pending
        ? 'Payment pending'
        : 'Payment declined';
    const symbol = success ? '✓' : pending ? '…' : '×';
    const color = success ? 'green' : pending ? 'amber' : 'red';

    result.innerHTML = `
      <div class="result-icon ${color}">${symbol}</div>
      <h1>${title}</h1>
      <p>${escapeHTML(transaction.message)}. This is a simulated result only.</p>
      <div class="result-details">
        <div>
          <span>Transaction ID</span>
          <strong>${escapeHTML(transaction.id)}</strong>
        </div>
        <div>
          <span>Order ID</span>
          <strong>${escapeHTML(transaction.orderId)}</strong>
        </div>
        <div>
          <span>Amount</span>
          <strong>${money(transaction.amount)}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong class="status status-${transaction.status}">
            ${escapeHTML(transaction.status)}
          </strong>
        </div>
        <div>
          <span>Date &amp; time</span>
          <strong>${formatDateTime(transaction.createdAt)}</strong>
        </div>
      </div>
      <a class="btn" href="admin.html">View dashboard →</a>
      <a class="btn btn-outline" href="products.html">Continue shopping</a>
    `;
  } catch (error) {
    result.innerHTML = `
      <p>${escapeHTML(error.message)}</p>
      <a class="btn" href="products.html">Return to shop</a>
    `;
  }
}

showResult();
