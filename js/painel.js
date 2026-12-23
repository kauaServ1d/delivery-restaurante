/* Painel do restaurante (painel.html): lista pedidos, estatísticas e mudança de status. */

const painelState = { filter: "todos" };

const painelEls = {
  stats: document.getElementById("stats"),
  filters: document.getElementById("statusFilters"),
  ordersList: document.getElementById("ordersList"),
  ordersEmpty: document.getElementById("ordersEmpty")
};

function renderStats(orders) {
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const inProgress = orders.filter((order) => order.status === "recebido" || order.status === "preparando").length;
  const delivering = orders.filter((order) => order.status === "saiu").length;
  const delivered = orders.filter((order) => order.status === "entregue").length;

  painelEls.stats.innerHTML = `
    <div class="stat-card"><span>🧾 Pedidos recebidos</span><strong>${orders.length}</strong></div>
    <div class="stat-card"><span>👨‍🍳 Em preparo / aguardando</span><strong>${inProgress}</strong></div>
    <div class="stat-card"><span>🛵 Saiu para entrega</span><strong>${delivering}</strong></div>
    <div class="stat-card"><span>✅ Entregues</span><strong>${delivered}</strong></div>
    <div class="stat-card"><span>💰 Faturamento (demo)</span><strong>${formatBRL(revenue)}</strong></div>`;
}

function renderFilters(orders) {
  const filters = [{ id: "todos", label: "Todos" }, ...ORDER_STATUSES];
  painelEls.filters.innerHTML = filters.map((filter) => {
    const count = filter.id === "todos"
      ? orders.length
      : orders.filter((order) => order.status === filter.id).length;
    return `<button type="button"
      class="chip ${painelState.filter === filter.id ? "active" : ""}"
      data-filter="${filter.id}">
      ${filter.emoji ? `${filter.emoji} ` : ""}${filter.label} (${count})
    </button>`;
  }).join("");
}

function renderOrders() {
  const orders = getOrders();
  renderStats(orders);
  renderFilters(orders);

  const visible = painelState.filter === "todos"
    ? orders
    : orders.filter((order) => order.status === painelState.filter);

  painelEls.ordersEmpty.hidden = visible.length > 0;

  painelEls.ordersList.innerHTML = visible.map((order) => {
    const status = statusInfo(order.status);
    const next = nextStatusId(order.status);
    const itemsList = order.items
      .map((item) => `<li>${item.quantity}× ${item.emoji} ${escapeHtml(item.name)} — ${formatBRL(item.price * item.quantity)}</li>`)
      .join("");
    const statusOptions = ORDER_STATUSES
      .map((option) => `<option value="${option.id}" ${option.id === order.status ? "selected" : ""}>${option.emoji} ${option.label}</option>`)
      .join("");

    return `
    <article class="order-card">
      <div class="order-card-head">
        <div>
          <span class="order-id">Pedido ${escapeHtml(order.id)}</span>
          <div class="order-meta">${formatDateTime(order.createdAt)}</div>
        </div>
        <span class="status-pill status-${order.status}">${status.emoji} ${status.label}</span>
      </div>

      <ul class="order-items">${itemsList}</ul>

      <div class="order-summary">
        <span>Subtotal: <strong>${formatBRL(order.subtotal)}</strong></span>
        ${order.discount > 0 ? `<span>Desconto${order.coupon ? ` (${escapeHtml(order.coupon)})` : ""}: <strong>− ${formatBRL(order.discount)}</strong></span>` : ""}
        <span>Entrega: <strong>${order.deliveryFee === 0 ? "Grátis" : formatBRL(order.deliveryFee)}</strong></span>
        <span>Total: <strong>${formatBRL(order.total)}</strong></span>
        <span>Pagamento: <strong>${escapeHtml(order.customer.payment)}</strong>${order.customer.changeFor ? ` (troco para ${formatBRL(Number(order.customer.changeFor))})` : ""}</span>
      </div>

      <div class="customer-box">
        <p>👤 <strong>${escapeHtml(order.customer.name)}</strong>${order.customer.phone ? ` · 📱 ${escapeHtml(order.customer.phone)}` : ""}</p>
        <p>📍 ${escapeHtml(order.customer.address)}${order.customer.complement ? ` — ${escapeHtml(order.customer.complement)}` : ""}</p>
        ${order.customer.note ? `<p>📝 Observação: ${escapeHtml(order.customer.note)}</p>` : ""}
      </div>

      <div class="order-actions">
        ${next
          ? `<button type="button" class="btn btn-primary" data-advance="${escapeHtml(order.id)}">
               Avançar para: ${statusInfo(next).emoji} ${statusInfo(next).label}
             </button>`
          : `<span class="status-pill status-entregue">✅ Pedido finalizado</span>`}
        <label>
          <span class="order-meta">Alterar status:</span>
          <select data-status-select="${escapeHtml(order.id)}" aria-label="Alterar status do pedido ${escapeHtml(order.id)}">
            ${statusOptions}
          </select>
        </label>
      </div>
    </article>`;
  }).join("");
}

/* ---------- Eventos ---------- */

painelEls.filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  painelState.filter = button.dataset.filter;
  renderOrders();
});

painelEls.ordersList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-advance]");
  if (!button) return;
  const order = getOrderById(button.dataset.advance);
  if (!order) return;
  const next = nextStatusId(order.status);
  if (!next) return;
  updateOrderStatus(order.id, next);
  renderOrders();
  showToast(`Pedido ${order.id}: ${statusInfo(next).label} ${statusInfo(next).emoji}`);
});

painelEls.ordersList.addEventListener("change", (event) => {
  const select = event.target.closest("[data-status-select]");
  if (!select) return;
  updateOrderStatus(select.dataset.statusSelect, select.value);
  renderOrders();
  showToast(`Status atualizado para: ${statusInfo(select.value).label}`);
});

document.getElementById("seedBtn").addEventListener("click", () => {
  seedDemoOrders();
  painelState.filter = "todos";
  renderOrders();
  showToast("Pedidos de exemplo gerados 🧾");
});

document.getElementById("clearBtn").addEventListener("click", () => {
  if (!getOrders().length) {
    showToast("Não há pedidos para limpar.");
    return;
  }
  if (!confirm("Apagar todos os pedidos salvos neste navegador?")) return;
  clearOrders();
  renderOrders();
  showToast("Pedidos apagados.");
});

/* Atualiza o painel se um novo pedido for feito em outra aba. */
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEYS.orders) renderOrders();
});

renderOrders();
