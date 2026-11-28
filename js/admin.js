const stats = document.getElementById('stats');
const tbody = document.getElementById('transactions-body');

async function loadDashboard() {
  try {
    const transactions = await api(
      '/transactions?select=*&order=created_at.desc',
    );

    const total = transactions.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0,
    );
    const success = transactions.filter((item) => item.status === 'success').length;
    const failed = transactions.filter((item) => item.status === 'failed').length;
    const pending = transactions.filter((item) => item.status === 'pending').length;

    stats.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total transactions</div>
        <div class="stat-value">${transactions.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Simulated volume</div>
        <div class="stat-value">${money(total)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Successful</div>
        <div class="stat-value">${success}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Failed / pending</div>
        <div class="stat-value">${failed + pending}</div>
      </div>
    `;

    if (!transactions.length) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="empty">No transactions yet. Complete a sandbox checkout to see one here.</td></tr>';
      return;
    }

    tbody.innerHTML = transactions
      .map(
        (item) => `
          <tr>
            <td>
              <strong>${escapeHTML(item.id)}</strong><br>
              <small>${escapeHTML(item.orderId)}</small>
            </td>
            <td>${escapeHTML(item.customerName)}</td>
            <td>${money(item.amount)}</td>
            <td>
              <span class="status status-${item.status}">
                ${escapeHTML(item.status)}
              </span>
            </td>
            <td>${formatDateTime(item.createdAt)}</td>
          </tr>
        `,
      )
      .join('');
  } catch (error) {
    stats.innerHTML = `
      <div class="panel">
        ${escapeHTML(error.message)}<br>
        <small>Check your Supabase key, table schema, and row-level security policies.</small>
      </div>
    `;
    tbody.innerHTML = '';
  }
}

document.getElementById('refresh-btn').addEventListener('click', loadDashboard);

if (!getCurrentUser()) {
  location.href = 'auth.html?next=admin.html';
} else {
  loadDashboard();
}
