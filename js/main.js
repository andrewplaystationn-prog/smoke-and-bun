/* =========================================================
   SMOKE & BUN — Main
   Menu rendering, navigation, scroll effects, animations,
   WhatsApp widget and app start-up.
   ========================================================= */

/* ---------- Menu ---------- */
const Menu = (() => {
  const tabsEl = $("#menuTabs");
  const gridEl = $("#menuGrid");
  const ICONS = { burgers: "i-burger", grill: "i-grill", sides: "i-fries", drinks: "i-drink" };
  let active = MENU_CATEGORIES[0].id;

  function renderTabs() {
    tabsEl.innerHTML = MENU_CATEGORIES.map(
      (c) => `
      <button class="menu-tab${c.id === active ? " is-active" : ""}" role="tab"
        id="tab-${c.id}" data-category="${c.id}"
        aria-selected="${c.id === active}" tabindex="${c.id === active ? 0 : -1}">
        <svg aria-hidden="true"><use href="#${ICONS[c.id] || "i-flame"}"/></svg>${c.label}
      </button>`
    ).join("");
  }

  function cardTemplate(item, index) {
    const tag = item.tag
      ? `<span class="food-card__tag${item.tag.type ? ` food-card__tag--${item.tag.type}` : ""}">${item.tag.label}</span>`
      : "";
    return `
      <article class="food-card" style="animation-delay:${index * 60}ms">
        <div class="food-card__media">
          ${tag}
          <img src="${item.image}" alt="${escapeHTML(item.name)}" loading="lazy" width="800" height="600" />
        </div>
        <div class="food-card__body">
          <h3 class="food-card__title">${escapeHTML(item.name)}</h3>
          <p class="food-card__desc">${escapeHTML(item.description)}</p>
          <div class="food-card__footer">
            <span class="price">${item.price.toLocaleString("en-US")}<small>EGP</small></span>
            <button type="button" class="add-btn" data-add="${item.id}" aria-label="Add ${escapeHTML(item.name)} to cart">
              <svg aria-hidden="true"><use href="#i-plus"/></svg><span>Add</span>
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderItems() {
    const items = MENU_ITEMS.filter((i) => i.category === active);
    gridEl.innerHTML = items.map(cardTemplate).join("");
    gridEl.setAttribute("aria-labelledby", `tab-${active}`);
  }

  function setCategory(id, focus = false) {
    if (!MENU_CATEGORIES.some((c) => c.id === id)) return;
    active = id;
    $$(".menu-tab", tabsEl).forEach((t) => {
      const on = t.dataset.category === id;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    renderItems();
  }

  function init() {
    renderTabs();
    renderItems();

    tabsEl.addEventListener("click", (e) => {
      const tab = e.target.closest(".menu-tab");
      if (tab) setCategory(tab.dataset.category);
    });

    // Arrow-key navigation between tabs (WAI-ARIA tabs pattern)
    tabsEl.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const ids = MENU_CATEGORIES.map((c) => c.id);
      let i = ids.indexOf(active);
      if (e.key === "ArrowRight") i = (i + 1) % ids.length;
      if (e.key === "ArrowLeft") i = (i - 1 + ids.length) % ids.length;
      if (e.key === "Home") i = 0;
      if (e.key === "End") i = ids.length - 1;
      setCategory(ids[i], true);
    });

    // Add-to-cart buttons (delegated, since cards are re-rendered)
    gridEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (!btn) return;
      Cart.add(btn.dataset.add);
      btn.classList.add("is-added");
      btn.querySelector("span").textContent = "Added";
      btn.querySelector("use").setAttribute("href", "#i-check");
      clearTimeout(btn._timer);
      btn._timer = setTimeout(() => {
        btn.classList.remove("is-added");
        btn.querySelector("span").textContent = "Add";
        btn.querySelector("use").setAttribute("href", "#i-plus");
      }, 1300);
    });
  }

  return { init, setCategory };
})();

/* ---------- Navigation ---------- */
const Nav = (() => {
  const header = $("#header");
  const nav = $("#nav");
  const toggle = $("#navToggle");

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    open ? ScrollLock.lock("nav") : ScrollLock.unlock("nav");
  }

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
    $("#toTop").classList.toggle("is-visible", window.scrollY > 700);
  }

  function initActiveLinks() {
    const links = $$(".nav__link");
    const sections = links.map((l) => $(l.getAttribute("href"))).filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }

  function init() {
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));

    // Close the mobile menu when a link is chosen
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset if the viewport grows past the mobile breakpoint
    window.matchMedia("(min-width: 921px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    initActiveLinks();

    $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  return { init };
})();

/* ---------- Visual effects ---------- */
const Effects = (() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initReveal() {
    const els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => observer.observe(el));
  }

  function initEmbers() {
    const container = $("#embers");
    if (!container || reduceMotion) return;
    const count = window.innerWidth < 680 ? 14 : 28;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const ember = document.createElement("span");
      ember.className = "ember";
      const size = 2 + Math.random() * 4;
      ember.style.cssText = `
        left:${Math.random() * 100}%;
        width:${size}px;height:${size}px;
        animation-duration:${6 + Math.random() * 8}s;
        animation-delay:${Math.random() * 10}s;
        --drift:${(Math.random() - 0.5) * 160}px;`;
      frag.appendChild(ember);
    }
    container.appendChild(frag);
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function initCounters() {
    const els = $$("[data-count]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    });
    els.forEach((el) => observer.observe(el));
  }

  // Hide broken images gracefully (e.g. a missing file) instead of showing an icon
  function initImageFallback() {
    document.addEventListener(
      "error",
      (e) => {
        if (e.target.tagName === "IMG") e.target.style.visibility = "hidden";
      },
      true
    );
  }

  function init() {
    initImageFallback();
    initReveal();
    initEmbers();
    initCounters();
  }

  return { init };
})();

/* ---------- Opening status & hours ---------- */
function initOpeningStatus() {
  const now = new Date();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = OPENING_HOURS[day];
  const yesterday = OPENING_HOURS[(day + 6) % 7];

  // Open if inside today's hours, or still inside last night's late session
  const openToday = mins >= today.open && mins < today.close;
  const openLateNight = yesterday.close > 1440 && mins < yesterday.close - 1440;
  const isOpen = openToday || openLateNight;

  const status = $("#openStatus");
  if (isOpen) {
    const closesAt = openLateNight ? yesterday.close : today.close;
    status.textContent = `Open now · until ${Forms.formatMinutes(closesAt)} · Zamalek, Cairo`;
  } else {
    const opensAt = mins < today.open ? today.open : OPENING_HOURS[(day + 1) % 7].open;
    status.textContent = `Closed · opens ${Forms.formatMinutes(opensAt)} · Zamalek, Cairo`;
    $(".hero__badge .dot").style.cssText = "background:#f87171;box-shadow:0 0 0 4px rgba(248,113,113,.2);animation:none";
  }

  $$("#hoursList li").forEach((li) => {
    const days = li.dataset.days.split(",").map(Number);
    li.classList.toggle("is-today", days.includes(day));
  });
}

/* ---------- WhatsApp widget ---------- */
function initWhatsApp() {
  const wa = $("#wa");
  const toggle = $("#waToggle");

  const setOpen = (open) => {
    wa.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!wa.classList.contains("is-open")));
  $("#waClose").addEventListener("click", () => setOpen(false));

  $("#waStart").addEventListener("click", () => {
    const number = SITE_CONFIG.whatsappNumber.replace(/\D/g, "");
    if (number) {
      const url = `https://wa.me/${number}?text=${encodeURIComponent(SITE_CONFIG.whatsappMessage)}`;
      window.open(url, "_blank", "noopener");
    } else {
      showToast("Demo only: on a real site this opens WhatsApp chat", "info", 3500);
    }
    setOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (wa.classList.contains("is-open") && !wa.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wa.classList.contains("is-open")) setOpen(false);
  });
}

/* ---------- Placeholder links (social, phone) ---------- */
function initDemoLinks() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-demo]");
    if (!link) return;
    e.preventDefault();
    const messages = {
      social: "Demo link: social profiles go here on a real site",
      phone: "Demo number: on a real site this starts a phone call",
    };
    showToast(messages[link.dataset.demo] || "Demo link", "info");
  });
}

/* ---------- Start-up ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();

  Modal.init();
  Cart.init();
  Checkout.init();
  Menu.init();
  Forms.init();
  Nav.init();
  Effects.init();
  initOpeningStatus();
  initWhatsApp();
  initDemoLinks();
});
