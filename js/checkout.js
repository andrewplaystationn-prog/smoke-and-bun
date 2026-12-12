/* =========================================================
   SMOKE & BUN — Simulated checkout
   Three steps (details -> payment -> review), then a fake
   "placing order" delay and a confirmation. No payment or
   network request is ever made.
   ========================================================= */

const Checkout = (() => {
  const form = $("#checkoutForm");
  const nextBtn = $("#checkoutNext");
  const backBtn = $("#checkoutBack");
  const TOTAL_STEPS = 3;
  let step = 1;

  const field = (name) => form.elements[name];
  const method = () => form.elements.method.value;
  const isDelivery = () => method() === "delivery";

  function start() {
    if (!Cart.getCount()) {
      showToast("Your cart is empty. Add something tasty first!", "info");
      return;
    }
    Cart.close();
    goTo(1);
    Modal.open("checkoutModal");
  }

  function goTo(n) {
    step = n;
    $$("[data-panel]", form).forEach((p) => (p.hidden = Number(p.dataset.panel) !== n));
    $$("[data-step-indicator]").forEach((s) => {
      const i = Number(s.dataset.stepIndicator);
      s.classList.toggle("is-active", i === n);
      s.classList.toggle("is-done", i < n);
    });

    backBtn.textContent = n === 1 ? "Back to cart" : "Back";
    nextBtn.innerHTML =
      n === TOTAL_STEPS
        ? `Place Order · ${formatPrice(Cart.getTotals(method()).total)}`
        : `Continue <svg><use href="#i-arrow"/></svg>`;

    if (n === 3) renderReview();
    form.closest(".modal__dialog").scrollTop = 0;
  }

  function toggleDeliveryFields() {
    $$("[data-delivery-only]", form).forEach((f) => {
      f.hidden = !isDelivery();
      f.classList.remove("has-error");
    });
  }

  function validateStep1() {
    const rules = [
      [field("name"), Validators.required],
      [field("phone"), Validators.egyptPhone],
    ];
    if (isDelivery()) {
      rules.push([field("area"), Validators.required], [field("address"), Validators.minLength(5)]);
    }
    return validateFields(rules);
  }

  function renderReview() {
    const t = Cart.getTotals(method());
    const lines = Cart.getLines()
      .map((l) => `<div class="order-review__item"><span><b>${l.qty}×</b>${escapeHTML(l.name)}</span><span>${formatPrice(l.lineTotal)}</span></div>`)
      .join("");

    $("#orderReview").innerHTML = `
      ${lines}
      <hr />
      <div class="order-review__item"><span>Subtotal</span><span>${formatPrice(t.subtotal)}</span></div>
      <div class="order-review__item"><span>Service (12%)</span><span>${formatPrice(t.service)}</span></div>
      <div class="order-review__item"><span>VAT (14%)</span><span>${formatPrice(t.vat)}</span></div>
      <div class="order-review__item"><span>${isDelivery() ? "Delivery" : "Pickup"}</span><span>${t.delivery ? formatPrice(t.delivery) : "FREE"}</span></div>
      <hr />
      <div class="order-review__item" style="color:var(--cream);font-weight:700"><span>Total</span><span style="color:var(--orange-hot)">${formatPrice(t.total)}</span></div>`;

    const where = isDelivery()
      ? `${field("address").value.trim()}, ${field("area").value}`
      : "Pickup at Zamalek branch";

    $("#orderMeta").innerHTML = [
      ["Name", field("name").value.trim()],
      ["Phone", field("phone").value.trim()],
      [isDelivery() ? "Deliver to" : "Collect from", where],
      ["Payment", form.elements.payment.value],
    ]
      .map(([k, v]) => `<div><span>${k}</span><span>${escapeHTML(v)}</span></div>`)
      .join("");
  }

  function placeOrder() {
    nextBtn.classList.add("is-loading");
    backBtn.disabled = true;

    const t = Cart.getTotals(method());
    const count = Cart.getCount();
    const delivery = isDelivery();
    const name = field("name").value.trim().split(" ")[0];

    // Simulate a short network round-trip
    setTimeout(() => {
      nextBtn.classList.remove("is-loading");
      backBtn.disabled = false;
      Modal.close("checkoutModal");
      Cart.clear(true);
      form.reset();
      toggleDeliveryFields();

      const eta = new Date(Date.now() + (delivery ? 40 : 20) * 60000);
      showSuccess({
        title: "Order Placed!",
        text: `Thanks ${name}! Your food is ${delivery ? "on the grill and will be with you soon" : "on the grill. We'll have it ready for pickup"}.`,
        ref: generateRef("ORD"),
        details: [
          ["Items", String(count)],
          ["Total", formatPrice(t.total)],
          [delivery ? "Estimated arrival" : "Ready at", eta.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })],
          ["Status", "Demo order (not real)"],
        ],
      });
    }, 1400);
  }

  function init() {
    $("#checkoutBtn").addEventListener("click", start);
    clearErrorsOnInput(form);

    form.addEventListener("change", (e) => {
      if (e.target.name === "method") toggleDeliveryFields();
    });

    backBtn.addEventListener("click", () => {
      if (step === 1) {
        Modal.close("checkoutModal");
        Cart.open();
      } else {
        goTo(step - 1);
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (step === 1 && !validateStep1()) return;
      if (step < TOTAL_STEPS) return goTo(step + 1);
      placeOrder();
    });
  }

  return { init, start };
})();
