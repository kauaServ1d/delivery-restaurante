/* Loja (index.html): cardápio, busca, carrinho, cupom, checkout e acompanhamento. */

const state = {
  category: "todos",
  search: ""
};

const els = {
  categories: document.getElementById("categories"),
  menuGrid: document.getElementById("menuGrid"),
  menuEmpty: document.getElementById("menuEmpty"),
  searchInput: document.getElementById("searchInput"),
  cartCount: document.getElementById("cartCount"),
  overlay: document.getElementById("overlay"),
  drawer: document.getElementById("cartDrawer"),
  cartItems: document.getElementById("cartItems"),
  cartEmpty: document.getElementById("cartEmpty"),
  cartTotals: document.getElementById("cartTotals"),
  freeShippingBox: document.getElementById("freeShippingBox"),
  freeShippingText: document.getElementById("freeShippingText"),
  freeShippingBar: document.getElementById("freeShippingBar"),
  couponForm: document.getElementById("couponForm"),
  couponInput: document.getElementById("couponInput"),
  couponFeedback: document.getElementById("couponFeedback"),
  checkoutForm: document.getElementById("checkoutForm"),
  checkoutError: document.getElementById("checkoutError"),
  changeField: document.getElementById("changeField"),
  trackingArea: document.getElementById("trackingArea"),
  autoAdvanceToggle: document.getElementById("autoAdvanceToggle")
};

/* ---------- Cardápio ---------- */

function renderCategories() {
  els.categories.innerHTML = CATEGORIES.map((category) => `
    <button type="button" role="tab"
      class="chip ${state.category === category.id ? "active" : ""}"
      data-category="${category.id}"
      aria-selected="${state.category === category.id}">
      ${category.label}
    </button>`).join("");
}

function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function renderMenu() {
  const term = normalizeText(state.search.trim());
  const items = MENU_ITEMS.filter((item) => {
    const matchesCategory = state.category === "todos" || item.category === state.category;
    const matchesSearch = !term ||
      normalizeText(item.name).includes(term) ||
      normalizeText(item.description).includes(term);
    return matchesCategory && matchesSearch;
  });

  els.menuEmpty.hidden = items.length > 0;
  els.menuGrid.innerHTML = items.map((item) => `
    <article class="menu-card">
      <div class="menu-thumb" style="background:${item.gradient}" aria-hidden="true">
        ${item.tag ? `<span class="tag">${escapeHtml(item.tag)}</span>` : ""}
        <span>${item.emoji}</span>
      </div>
      <div class="menu-body">
        <h3>${escapeHtml(item.name)}</h3>
        <p>${escapeHtml(item.description)}</p>
        <div class="menu-foot">
          <span class="price">${formatBRL(item.price)}</span>
          <button type="button" class="add-btn" data-add="${item.id}" aria-label="Adicionar ${escapeHtml(item.name)} ao carrinho">
            Adicionar +
          </button>
        </div>
      </div>
    </article>`).join("");
}

/* ---------- Carrinho ---------- */

function renderCart() {
  const totals = calculateTotals();
  els.cartCount.textContent = cartItemCount();
  els.cartEmpty.hidden = totals.lines.length > 0;

  els.cartItems.innerHTML = totals.lines.map((line) => `
    <div class="cart-item">
      <div class="thumb" style="background:${line.item.gradient}" aria-hidden="true">${line.item.emoji}</div>
      <div>
        <h4>${escapeHtml(line.item.name)}</h4>
        <span class="unit">${formatBRL(line.item.price)} cada</span>
        <div class="qty-control">
          <button type="button" data-decrease="${line.item.id}" aria-label="Diminuir quantidade de ${escapeHtml(line.item.name)}">−</button>
          <output aria-label="Quantidade">${line.quantity}</output>
          <button type="button" data-increase="${line.item.id}" aria-label="Aumentar quantidade de ${escapeHtml(line.item.name)}">+</button>
        </div>
      </div>
      <div>
        <div class="line-total">${formatBRL(line.lineTotal)}</div>
        <button type="button" class="remove-btn" data-remove="${line.item.id}">Remover</button>
      </div>
    </div>`).join("");

  // Barra de frete grátis
  const afterDiscount = totals.subtotal - totals.discount;
  if (totals.subtotal > 0 && afterDiscount < FREE_DELIVERY_FROM) {
    els.freeShippingBox.hidden = false;
    els.freeShippingText.innerHTML =
      `Faltam <strong>${formatBRL(FREE_DELIVERY_FROM - afterDiscount)}</strong> para a entrega sair <strong>grátis</strong> 🎉`;
    els.freeShippingBar.style.width = `${Math.min(100, (afterDiscount / FREE_DELIVERY_FROM) * 100)}%`;
  } else if (totals.subtotal > 0) {
    els.freeShippingBox.hidden = false;
    els.freeShippingText.innerHTML = "Você ganhou <strong>entrega grátis</strong> 🎉";
    els.freeShippingBar.style.width = "100%";
  } else {
    els.freeShippingBox.hidden = true;
  }

  // Cupom aplicado / inválido após mudar o carrinho
  if (totals.coupon && !totals.couponValid && totals.subtotal > 0) {
    els.couponFeedback.textContent =
      `O cupom ${totals.coupon.code} precisa de subtotal mínimo de ${formatBRL(totals.coupon.minSubtotal)} e não foi aplicado.`;
    els.couponFeedback.className = "coupon-feedback error";
  } else if (totals.couponValid) {
    els.couponFeedback.textContent = `Cupom ${totals.coupon.code} aplicado: ${totals.coupon.description}.`;
    els.couponFeedback.className = "coupon-feedback ok";
  }

  els.cartTotals.innerHTML = `
    <div><dt>Subtotal</dt><dd>${formatBRL(totals.subtotal)}</dd></div>
    ${totals.discount > 0 ? `<div class="discount"><dt>Desconto (${escapeHtml(totals.coupon.code)})</dt><dd>− ${formatBRL(totals.discount)}</dd></div>` : ""}
    <div><dt>Taxa de entrega</dt><dd>${totals.subtotal === 0 ? "—" : totals.deliveryFee === 0 ? "Grátis" : formatBRL(totals.deliveryFee)}</dd></div>
    <div class="grand"><dt>Total</dt><dd>${formatBRL(totals.total)}</dd></div>`;
}

function openCart() {
  els.overlay.hidden = false;
  els.drawer.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("closeCartBtn").focus();
}

function closeCart() {
  els.overlay.hidden = true;
  els.drawer.hidden = true;
  document.body.style.overflow = "";
}

/* ---------- Acompanhamento ---------- */

function renderTracking() {
  const order = getLastOrder();
  if (!order) {
    els.trackingArea.innerHTML = `
      <p class="empty-state">Você ainda não fez nenhum pedido nesta demo.<br>
      Monte seu carrinho no <a href="#cardapio">cardápio</a> e finalize a compra para acompanhar aqui.</p>`;
    return;
  }

  const currentIndex = ORDER_STATUSES.findIndex((status) => status.id === order.status);
  const fillWidth = currentIndex <= 0 ? 0 : (currentIndex / (ORDER_STATUSES.length - 1)) * 75;

  const timeline = ORDER_STATUSES.map((status, index) => {
    const classes = index < currentIndex ? "done" : index === currentIndex ? "done current" : "";
    return `<li class="${classes}">
      <span class="dot" aria-hidden="true">${index < currentIndex ? "✓" : status.emoji}</span>
      ${status.label}
    </li>`;
  }).join("");

  const itemsList = order.items
    .map((item) => `<li>${item.quantity}× ${item.emoji} ${escapeHtml(item.name)} — ${formatBRL(item.price * item.quantity)}</li>`)
    .join("");

  const status = statusInfo(order.status);
  const message = order.status === "entregue"
    ? "Pedido entregue. Bom apetite! 😋"
    : order.status === "saiu"
      ? "Seu pedido saiu para entrega. Fique de olho na porta! 🛵"
      : order.status === "preparando"
        ? "A cozinha já está preparando seu pedido. 👨‍🍳"
        : "Recebemos seu pedido e já vamos começar. 🧾";

  els.trackingArea.innerHTML = `
    <article class="order-card">
      <div class="order-card-head">
        <div>
          <span class="order-id">Pedido ${escapeHtml(order.id)}</span>
          <div class="order-meta">Feito em ${formatDateTime(order.createdAt)} · para ${escapeHtml(order.customer.name)}</div>
        </div>
        <span class="status-pill status-${order.status}">${status.emoji} ${status.label}</span>
      </div>
      <p><strong>${message}</strong></p>
      <ol class="timeline" aria-label="Status do pedido: ${status.label}">
        <span class="fill" style="width:${fillWidth}%"></span>
        ${timeline}
      </ol>
      <ul class="order-items">${itemsList}</ul>
      <div class="order-summary">
        <span>Subtotal: <strong>${formatBRL(order.subtotal)}</strong></span>
        ${order.discount > 0 ? `<span>Desconto: <strong>− ${formatBRL(order.discount)}</strong></span>` : ""}
        <span>Entrega: <strong>${order.deliveryFee === 0 ? "Grátis" : formatBRL(order.deliveryFee)}</strong></span>
        <span>Total: <strong>${formatBRL(order.total)}</strong></span>
        <span>Pagamento: <strong>${escapeHtml(order.customer.payment)}</strong></span>
        <span>Endereço: <strong>${escapeHtml(order.customer.address)}</strong></span>
      </div>
    </article>`;
}

/* Simulação: avança o status do último pedido a cada 20 segundos,
   se o avanço automático estiver ligado. Desligue para testar o painel manualmente. */
setInterval(() => {
  if (!els.autoAdvanceToggle.checked) return;
  const order = getLastOrder();
  if (!order) return;
  const next = nextStatusId(order.status);
  if (!next) return;
  updateOrderStatus(order.id, next);
  renderTracking();
  showToast(`Pedido ${order.id}: ${statusInfo(next).label} ${statusInfo(next).emoji}`);
}, 20000);

/* Atualiza o acompanhamento se o painel mudar o status em outra aba. */
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEYS.orders) renderTracking();
  if (event.key === STORAGE_KEYS.cart) renderCart();
});

/* ---------- Eventos ---------- */

els.categories.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  renderMenu();
});

els.searchInput.addEventListener("input", () => {
  state.search = els.searchInput.value;
  renderMenu();
});

els.menuGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const itemId = Number(button.dataset.add);
  addToCart(itemId);
  renderCart();
  const item = MENU_ITEMS.find((menuItem) => menuItem.id === itemId);
  showToast(`${item.emoji} ${item.name} adicionado ao carrinho`);
});

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
els.overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.drawer.hidden) closeCart();
});

els.cartItems.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");
  const remove = event.target.closest("[data-remove]");
  const cart = getCart();

  if (increase) {
    const line = cart.find((entry) => entry.itemId === Number(increase.dataset.increase));
    if (line) setCartQuantity(line.itemId, line.quantity + 1);
  } else if (decrease) {
    const line = cart.find((entry) => entry.itemId === Number(decrease.dataset.decrease));
    if (line) setCartQuantity(line.itemId, line.quantity - 1);
  } else if (remove) {
    setCartQuantity(Number(remove.dataset.remove), 0);
  } else {
    return;
  }
  renderCart();
});

els.couponForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = applyCoupon(els.couponInput.value);
  els.couponFeedback.textContent = result.message;
  els.couponFeedback.className = `coupon-feedback ${result.ok ? "ok" : "error"}`;
  if (result.ok) els.couponInput.value = "";
  renderCart();
});

document.querySelectorAll(".coupon-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    els.couponInput.value = chip.dataset.coupon;
    els.couponForm.requestSubmit();
  });
});

/* Mostra o campo de troco só quando o pagamento é em dinheiro. */
els.checkoutForm.addEventListener("change", (event) => {
  if (event.target.name === "payment") {
    els.changeField.hidden = event.target.value !== "Dinheiro";
  }
});

els.checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  els.checkoutError.textContent = "";

  const totals = calculateTotals();
  if (totals.lines.length === 0) {
    els.checkoutError.textContent = "Seu carrinho está vazio. Adicione algum item do cardápio primeiro.";
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const complement = document.getElementById("customerComplement").value.trim();
  const payment = els.checkoutForm.querySelector('input[name="payment"]:checked')?.value || "Pix";
  const changeFor = document.getElementById("changeFor").value.trim();
  const note = document.getElementById("orderNote").value.trim();

  if (!name) {
    els.checkoutError.textContent = "Informe seu nome para finalizar o pedido.";
    document.getElementById("customerName").focus();
    return;
  }
  if (!address) {
    els.checkoutError.textContent = "Informe o endereço de entrega.";
    document.getElementById("customerAddress").focus();
    return;
  }
  if (payment === "Dinheiro" && changeFor && Number(changeFor) < totals.total) {
    els.checkoutError.textContent = `O troco precisa ser para um valor maior que o total (${formatBRL(totals.total)}).`;
    return;
  }

  const order = createOrder({ name, phone, address, complement, payment, changeFor, note });
  if (!order) {
    els.checkoutError.textContent = "Não foi possível criar o pedido. Tente novamente.";
    return;
  }

  els.checkoutForm.reset();
  els.changeField.hidden = true;
  els.couponFeedback.textContent = "";
  renderCart();
  renderTracking();
  closeCart();
  showToast(`✅ Pedido ${order.id} confirmado! Acompanhe o status abaixo.`);
  document.getElementById("acompanhar").scrollIntoView({ behavior: "smooth" });
});

/* ---------- Inicialização ---------- */
renderCategories();
renderMenu();
renderCart();
renderTracking();
