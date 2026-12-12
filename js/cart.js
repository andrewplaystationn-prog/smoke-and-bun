/* =========================================================
   SMOKE & BUN — Cart
   Holds cart state (persisted in localStorage), renders the
   slide-out drawer and exposes a small public API.
   ========================================================= */

const Cart = (() => {
  const STORAGE_KEY = "smokeandbun-cart";
  let items = load(); // [{ id, qty }]

  const el = {
    drawer: $("#cart"),
    overlay: $("#overlay"),
    list: $("#cartItems"),
    foot: $("#cartFoot"),
    count: $("#cartCount"),
    headCount: $("#cartHeadCount"),
    subtotal: $("#sumSubtotal"),
    service: $("#sumService"),
    vat: $("#sumVat"),
    delivery: $("#sumDelivery"),
    total: $("#sumTotal"),
  };

  /* ---------- Persistence ---------- */
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      // Drop anything that is no longer on the menu
      return saved.filter((i) => findItem(i.id) && i.qty > 0);
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable (private mode): cart still works for this visit */
    }
  }

  function findItem(id) {
    return MENU_ITEMS.find((m) => m.id === id);
  }

  /* ---------- State changes ---------- */
  function add(id, qty = 1) {
    const product = findItem(id);
    if (!product) return;
    const line = items.find((i) => i.id === id);
    if (line) line.qty = Math.min(line.qty + qty, 50);
    else items.push({ id, qty });
    commit();
    bumpBadge();
    showToast(`${product.name} added to your order`);
  }

  function setQty(id, qty) {
    const line = items.find((i) => i.id === id);
    if (!line) return;
    if (qty <= 0) return remove(id);
    line.qty = Math.min(qty, 50);
    commit();
  }

  function remove(id) {
    const product = findItem(id);
    items = items.filter((i) => i.id !== id);
    commit();
    if (product) showToast(`${product.name} removed`, "info");
  }

  function clear(silent = false) {
    items = [];
    commit();
    if (!silent) showToast("Cart cleared", "info");
  }

  function commit() {
    save();
    render();
  }

  /* ---------- Totals ---------- */
  function getLines() {
    return items.map((i) => {
      const product = findItem(i.id);
      return { ...product, qty: i.qty, lineTotal: product.price * i.qty };
    });
  }

  function getCount() {
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  function getTotals(method = "delivery") {
    const subtotal = getLines().reduce((sum, l) => sum + l.lineTotal, 0);
    // Round each component to whole pounds so the receipt always adds up
    const service = Math.round(subtotal * SITE_CONFIG.serviceRate);
    const vat = Math.round((subtotal + service) * SITE_CONFIG.vatRate);
    const freeDelivery = subtotal >= SITE_CONFIG.freeDeliveryOver;
    const delivery = method === "delivery" && subtotal > 0 && !freeDelivery ? SITE_CONFIG.deliveryFee : 0;
    return { subtotal, service, vat, delivery, freeDelivery, total: subtotal + service + vat + delivery };
  }

  /* ---------- Rendering ---------- */
  function render() {
    const count = getCount();
    el.count.textContent = count;
    el.count.classList.toggle("has-items", count > 0);
    el.headCount.textContent = `(${count})`;
    $("#cartOpen").setAttribute("aria-label", `Open cart, ${count} item${count === 1 ? "" : "s"}`);

    if (!items.length) {
      el.list.innerHTML = `
        <div class="cart__empty">
          <svg aria-hidden="true"><use href="#i-burger"/></svg>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet. Our burgers are waiting.</p>
          <a href="#menu" class="btn btn--sm" data-close-cart>Browse the Menu</a>
        </div>`;
      el.foot.hidden = true;
      return;
    }

    el.foot.hidden = false;
    el.list.innerHTML = getLines()
      .map(
        (l) => `
        <div class="cart-item" data-id="${l.id}">
          <img src="${l.image}" alt="${escapeHTML(l.name)}" loading="lazy" />
          <div>
            <div class="cart-item__name">${escapeHTML(l.name)}</div>
            <div class="cart-item__price">${formatPrice(l.price)} each</div>
            <div class="qty" role="group" aria-label="Quantity for ${escapeHTML(l.name)}">
              <button type="button" data-action="dec" aria-label="Decrease quantity"><svg><use href="#i-minus"/></svg></button>
              <span aria-live="polite">${l.qty}</span>
              <button type="button" data-action="inc" aria-label="Increase quantity"><svg><use href="#i-plus"/></svg></button>
            </div>
          </div>
          <div class="cart-item__side">
            <span class="cart-item__total">${formatPrice(l.lineTotal)}</span>
            <button type="button" class="remove-btn" data-action="remove" aria-label="Remove ${escapeHTML(l.name)}">
              <svg><use href="#i-trash"/></svg> Remove
            </button>
          </div>
        </div>`
      )
      .join("");

    const t = getTotals();
    el.subtotal.textContent = formatPrice(t.subtotal);
    el.service.textContent = formatPrice(t.service);
    el.vat.textContent = formatPrice(t.vat);
    el.delivery.textContent = t.freeDelivery ? "FREE" : formatPrice(t.delivery);
    el.total.textContent = formatPrice(t.total);
  }

  function bumpBadge() {
    el.count.classList.remove("bump");
    void el.count.offsetWidth; // restart the animation
    el.count.classList.add("bump");
  }

  /* ---------- Drawer ---------- */
  function open() {
    el.drawer.classList.add("is-open");
    el.overlay.classList.add("is-open");
    el.drawer.setAttribute("aria-hidden", "false");
    ScrollLock.lock("cart");
    $("#cartClose").focus({ preventScroll: true });
  }

  function close() {
    el.drawer.classList.remove("is-open");
    el.overlay.classList.remove("is-open");
    el.drawer.setAttribute("aria-hidden", "true");
    ScrollLock.unlock("cart");
  }

  function isOpen() {
    return el.drawer.classList.contains("is-open");
  }

  function init() {
    $("#cartOpen").addEventListener("click", open);
    $("#cartClose").addEventListener("click", close);
    el.overlay.addEventListener("click", close);
    $("#cartClear").addEventListener("click", () => clear());

    // Event delegation for quantity and remove buttons
    el.list.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-cart]")) return close();
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.closest(".cart-item").dataset.id;
      const line = items.find((i) => i.id === id);
      if (!line) return;
      if (btn.dataset.action === "inc") setQty(id, line.qty + 1);
      if (btn.dataset.action === "dec") setQty(id, line.qty - 1);
      if (btn.dataset.action === "remove") remove(id);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen() && !$(".modal.is-open")) close();
    });

    // Keep multiple open tabs in sync
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        items = load();
        render();
      }
    });

    render();
  }

  return { init, add, remove, setQty, clear, open, close, getLines, getCount, getTotals };
})();
