/* =========================================================
   SMOKE & BUN — Shared utilities
   DOM helpers, formatting, toasts, modals, scroll lock and
   form validation used by every other module.
   ========================================================= */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

/** Format a number as an EGP price, e.g. 1250 -> "EGP 1,250" */
function formatPrice(value) {
  return `${SITE_CONFIG.currency} ${Math.round(value).toLocaleString("en-US")}`;
}

/** Escape text before inserting it as HTML. */
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

/** Short random reference code, e.g. "SB-7K3QX" */
function generateRef(prefix = "SB") {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${code}`;
}

/* ---------- Scroll lock (supports nested overlays) ---------- */
const ScrollLock = (() => {
  const owners = new Set();
  return {
    lock(owner) {
      owners.add(owner);
      document.body.classList.add("no-scroll");
    },
    unlock(owner) {
      owners.delete(owner);
      if (!owners.size) document.body.classList.remove("no-scroll");
    },
  };
})();

/* ---------- Toast notifications ---------- */
function showToast(message, type = "success", duration = 2800) {
  const container = $("#toasts");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", "status");
  const icon = type === "success" ? "i-check" : "i-info";
  toast.innerHTML = `<svg aria-hidden="true"><use href="#${icon}"/></svg><span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);

  // Limit how many toasts stack up (one on small screens)
  const maxToasts = window.innerWidth < 680 ? 1 : 3;
  while (container.children.length > maxToasts) container.firstElementChild.remove();

  setTimeout(() => {
    toast.classList.add("is-leaving");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, duration);
}

/* ---------- Modal manager ---------- */
const Modal = (() => {
  let lastFocused = null;

  function open(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    ScrollLock.lock(id);
    // Focus the first interactive element after the open transition starts
    requestAnimationFrame(() => {
      const focusable = modal.querySelector("input, select, textarea, button:not(.modal__close)");
      (focusable || modal.querySelector("button"))?.focus({ preventScroll: true });
    });
  }

  function close(id) {
    const modal = document.getElementById(id);
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    ScrollLock.unlock(id);
    if (lastFocused && document.contains(lastFocused)) lastFocused.focus({ preventScroll: true });
  }

  function init() {
    $$(".modal").forEach((modal) => {
      // Close on backdrop click or any [data-close] button
      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.closest("[data-close]")) close(modal.id);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const openModal = $$(".modal.is-open").pop();
      if (openModal) close(openModal.id);
    });
  }

  return { open, close, init };
})();

/* ---------- Form validation ---------- */
const Validators = {
  required: (v) => v.trim().length > 0,
  minLength: (n) => (v) => v.trim().length >= n,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  // Egyptian mobile: 010/011/012/015 + 8 digits, optional +20 / 0020 prefix
  egyptPhone: (v) => /^(?:\+20|0020|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, "")),
};

/**
 * Validate a set of fields.
 * @param {Array} rules  list of [inputElement, validatorFn] pairs
 * @returns {boolean} true when every field passes
 */
function validateFields(rules) {
  let firstInvalid = null;
  rules.forEach(([input, test]) => {
    const field = input.closest(".field");
    const ok = test(input.value);
    field?.classList.toggle("has-error", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    if (!ok && !firstInvalid) firstInvalid = input;
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

/** Remove a field's error state as soon as the user edits it. */
function clearErrorsOnInput(form) {
  form.addEventListener("input", (e) => {
    const field = e.target.closest(".field");
    if (field?.classList.contains("has-error")) {
      field.classList.remove("has-error");
      e.target.removeAttribute("aria-invalid");
    }
  });
}

/** Show the shared success modal. details: array of [label, value] */
function showSuccess({ title, text, ref, details = [] }) {
  $("#successTitle").textContent = title;
  $("#successText").textContent = text;
  $("#successRef").textContent = ref;
  $("#successDetails").innerHTML = details
    .map(([label, value]) => `<div><span>${escapeHTML(label)}</span><span>${escapeHTML(value)}</span></div>`)
    .join("");
  Modal.open("successModal");
}
