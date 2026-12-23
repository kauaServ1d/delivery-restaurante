/* Camada de dados compartilhada entre a loja (index.html) e o painel (painel.html).
   No modo demo tudo fica no localStorage do navegador.
   Para uso real, estes métodos podem ser trocados por chamadas à API em php/api.php. */

const STORAGE_KEYS = {
  cart: "sabor-brasa:cart",
  coupon: "sabor-brasa:coupon",
  orders: "sabor-brasa:orders",
  lastOrder: "sabor-brasa:last-order"
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- Formatação / utilidades ---------- */

function formatBRL(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  });
}

function statusInfo(statusId) {
  return ORDER_STATUSES.find((status) => status.id === statusId) || ORDER_STATUSES[0];
}

function nextStatusId(statusId) {
  const index = ORDER_STATUSES.findIndex((status) => status.id === statusId);
  if (index < 0 || index >= ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[index + 1].id;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => { toast.hidden = true; }, 3200);
}

/* ---------- Carrinho ---------- */
/* Formato: [{ itemId, quantity }] */

function getCart() {
  return readJSON(STORAGE_KEYS.cart, []);
}

function saveCart(cart) {
  writeJSON(STORAGE_KEYS.cart, cart);
}

function addToCart(itemId) {
  const cart = getCart();
  const line = cart.find((entry) => entry.itemId === itemId);
  if (line) line.quantity += 1;
  else cart.push({ itemId, quantity: 1 });
  saveCart(cart);
  return cart;
}

function setCartQuantity(itemId, quantity) {
  let cart = getCart();
  if (quantity <= 0) {
    cart = cart.filter((entry) => entry.itemId !== itemId);
  } else {
    const line = cart.find((entry) => entry.itemId === itemId);
    if (line) line.quantity = quantity;
  }
  saveCart(cart);
  return cart;
}

function clearCart() {
  saveCart([]);
  localStorage.removeItem(STORAGE_KEYS.coupon);
}

function cartLinesDetailed() {
  return getCart()
    .map((entry) => {
      const item = MENU_ITEMS.find((menuItem) => menuItem.id === entry.itemId);
      if (!item) return null;
      return { item, quantity: entry.quantity, lineTotal: item.price * entry.quantity };
    })
    .filter(Boolean);
}

function cartItemCount() {
  return getCart().reduce((sum, entry) => sum + entry.quantity, 0);
}

/* ---------- Cupom e totais ---------- */

function getAppliedCoupon() {
  const code = localStorage.getItem(STORAGE_KEYS.coupon);
  if (!code || !COUPONS[code]) return null;
  return { code, ...COUPONS[code] };
}

function applyCoupon(code) {
  const normalized = String(code || "").trim().toUpperCase();
  const coupon = COUPONS[normalized];
  if (!coupon) return { ok: false, message: "Cupom inválido. Confira o código e tente de novo." };

  const subtotal = cartLinesDetailed().reduce((sum, line) => sum + line.lineTotal, 0);
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      message: `Este cupom vale para pedidos acima de ${formatBRL(coupon.minSubtotal)}. Faltam ${formatBRL(coupon.minSubtotal - subtotal)}.`
    };
  }
  localStorage.setItem(STORAGE_KEYS.coupon, normalized);
  return { ok: true, message: `Cupom ${normalized} aplicado: ${coupon.description}.` };
}

function removeCoupon() {
  localStorage.removeItem(STORAGE_KEYS.coupon);
}

/* Calcula subtotal, desconto, taxa de entrega e total do carrinho atual. */
function calculateTotals() {
  const lines = cartLinesDetailed();
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const coupon = getAppliedCoupon();

  let discount = 0;
  let couponValid = false;
  if (coupon && subtotal >= coupon.minSubtotal && subtotal > 0) {
    discount = subtotal * (coupon.percent / 100);
    couponValid = true;
  }

  const deliveryFee = subtotal === 0 || subtotal - discount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return { lines, subtotal, discount, deliveryFee, total, coupon, couponValid };
}

/* ---------- Pedidos ---------- */

function getOrders() {
  const orders = readJSON(STORAGE_KEYS.orders, []);
  return Array.isArray(orders) ? orders : [];
}

function saveOrders(orders) {
  writeJSON(STORAGE_KEYS.orders, orders);
}

function getOrderById(orderId) {
  return getOrders().find((order) => order.id === orderId) || null;
}

function generateOrderId() {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `SB-${stamp}-${random}`;
}

/* Cria um pedido a partir do carrinho atual. Retorna o pedido ou null se o carrinho estiver vazio. */
function createOrder(customer) {
  const totals = calculateTotals();
  if (totals.lines.length === 0) return null;

  const order = {
    id: generateOrderId(),
    createdAt: new Date().toISOString(),
    status: "recebido",
    customer,
    items: totals.lines.map((line) => ({
      itemId: line.item.id,
      name: line.item.name,
      emoji: line.item.emoji,
      price: line.item.price,
      quantity: line.quantity
    })),
    subtotal: totals.subtotal,
    discount: totals.discount,
    deliveryFee: totals.deliveryFee,
    total: totals.total,
    coupon: totals.couponValid ? totals.coupon.code : null
  };

  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  localStorage.setItem(STORAGE_KEYS.lastOrder, order.id);
  clearCart();
  return order;
}

function updateOrderStatus(orderId, statusId) {
  const orders = getOrders();
  const order = orders.find((entry) => entry.id === orderId);
  if (!order) return null;
  order.status = statusId;
  order.updatedAt = new Date().toISOString();
  saveOrders(orders);
  return order;
}

function getLastOrder() {
  const lastId = localStorage.getItem(STORAGE_KEYS.lastOrder);
  if (lastId) {
    const order = getOrderById(lastId);
    if (order) return order;
  }
  const orders = getOrders();
  return orders.length ? orders[0] : null;
}

/* Pedidos fictícios para demonstrar o painel sem precisar comprar antes. */
function seedDemoOrders() {
  const samples = [
    {
      customer: { name: "Maria Exemplo", phone: "(19) 99999-0001", address: "Rua das Flores, 123 — Centro", complement: "Casa", payment: "Pix", changeFor: "", note: "Sem cebola no burger, por favor." },
      items: [{ itemId: 1, quantity: 2 }, { itemId: 4, quantity: 1 }, { itemId: 13, quantity: 2 }],
      status: "preparando"
    },
    {
      customer: { name: "João Exemplo", phone: "(19) 99999-0002", address: "Av. Central, 456 — Jardim Europa", complement: "Apto 12", payment: "Cartão", changeFor: "", note: "" },
      items: [{ itemId: 6, quantity: 1 }, { itemId: 14, quantity: 1 }],
      status: "recebido"
    },
    {
      customer: { name: "Ana Exemplo", phone: "(19) 99999-0003", address: "Rua do Lago, 78 — Vila Nova", complement: "", payment: "Dinheiro", changeFor: "100", note: "Entregar na portaria." },
      items: [{ itemId: 9, quantity: 1 }, { itemId: 18, quantity: 2 }],
      status: "saiu"
    }
  ];

  const orders = getOrders();
  samples.forEach((sample, index) => {
    const lines = sample.items.map(({ itemId, quantity }) => {
      const item = MENU_ITEMS.find((menuItem) => menuItem.id === itemId);
      return { item, quantity, lineTotal: item.price * quantity };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const deliveryFee = subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
    orders.unshift({
      id: generateOrderId(),
      createdAt: new Date(Date.now() - (index + 1) * 12 * 60000).toISOString(),
      status: sample.status,
      customer: sample.customer,
      items: lines.map((line) => ({
        itemId: line.item.id, name: line.item.name, emoji: line.item.emoji,
        price: line.item.price, quantity: line.quantity
      })),
      subtotal,
      discount: 0,
      deliveryFee,
      total: subtotal + deliveryFee,
      coupon: null
    });
  });
  saveOrders(orders);
  return orders;
}

function clearOrders() {
  saveOrders([]);
  localStorage.removeItem(STORAGE_KEYS.lastOrder);
}
