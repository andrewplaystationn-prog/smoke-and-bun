/* =========================================================
   SMOKE & BUN — Forms
   Reservation (with time slots built from opening hours),
   contact and newsletter. Everything is simulated locally.
   ========================================================= */

const Forms = (() => {
  const LAST_SEATING_BEFORE_CLOSE = 60; // minutes
  const SLOT_INTERVAL = 30;             // minutes
  const BOOKING_WINDOW_DAYS = 60;

  /* ---------- Date helpers ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function parseISODate(value) {
    const [y, m, d] = value.split("-").map(Number);
    return y && m && d ? new Date(y, m - 1, d) : null;
  }

  function formatMinutes(mins) {
    const m = mins % 1440;
    const h24 = Math.floor(m / 60);
    const h12 = h24 % 12 || 12;
    return `${h12}:${pad(m % 60)} ${h24 < 12 ? "AM" : "PM"}`;
  }

  function startOfToday() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /* ---------- Reservation ---------- */
  function initReservation() {
    const form = $("#reservationForm");
    const date = $("#resDate");
    const time = $("#resTime");
    const guests = $("#resGuests");

    const today = startOfToday();
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + BOOKING_WINDOW_DAYS);
    date.min = toISODate(today);
    date.max = toISODate(maxDate);

    function buildSlots() {
      const selected = parseISODate(date.value);
      const previous = time.value;
      time.innerHTML = "";

      if (!selected) {
        time.innerHTML = `<option value="">Pick a date first</option>`;
        return;
      }

      const { open, close } = OPENING_HOURS[selected.getDay()];
      let earliest = open;
      if (selected.getTime() === startOfToday().getTime()) {
        const now = new Date();
        const nowMins = now.getHours() * 60 + now.getMinutes() + 30; // 30 min notice
        earliest = Math.max(open, Math.ceil(nowMins / SLOT_INTERVAL) * SLOT_INTERVAL);
      }

      const slots = [];
      for (let m = earliest; m <= close - LAST_SEATING_BEFORE_CLOSE; m += SLOT_INTERVAL) slots.push(m);

      if (!slots.length) {
        time.innerHTML = `<option value="">No tables left today, try tomorrow</option>`;
        return;
      }

      time.innerHTML =
        `<option value="">Select a time</option>` +
        slots.map((m) => `<option value="${formatMinutes(m)}">${formatMinutes(m)}</option>`).join("");
      if (slots.some((m) => formatMinutes(m) === previous)) time.value = previous;
    }

    // Default to today so the time list is useful immediately
    date.value = toISODate(today);
    buildSlots();
    date.addEventListener("change", buildSlots);

    // Guest stepper
    form.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-step]");
      if (!btn) return;
      const next = (parseInt(guests.value, 10) || 0) + Number(btn.dataset.step);
      guests.value = Math.min(12, Math.max(1, next));
      guests.closest(".field").classList.remove("has-error");
    });

    clearErrorsOnInput(form);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const validDate = (v) => {
        const d = parseISODate(v);
        return !!d && d >= startOfToday() && d <= maxDate;
      };
      const validGuests = (v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 12;
      };

      const ok = validateFields([
        [$("#resName"), Validators.required],
        [$("#resPhone"), Validators.egyptPhone],
        [date, validDate],
        [time, Validators.required],
        [guests, validGuests],
      ]);
      if (!ok) return;

      const btn = form.querySelector('[type="submit"]');
      btn.classList.add("is-loading");

      setTimeout(() => {
        btn.classList.remove("is-loading");
        const d = parseISODate(date.value);
        const name = $("#resName").value.trim().split(" ")[0];
        const n = Number(guests.value);
        const occasion = $("#resOccasion").value;

        showSuccess({
          title: "Table Reserved!",
          text: `See you soon, ${name}! Your table is held for 15 minutes past your booking time.`,
          ref: generateRef("RES"),
          details: [
            ["Date", d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })],
            ["Time", time.value],
            ["Guests", `${n} ${n === 1 ? "person" : "people"}`],
            ...(occasion !== "None" ? [["Occasion", occasion]] : []),
            ["Status", "Demo booking (not real)"],
          ],
        });

        form.reset();
        date.value = toISODate(startOfToday());
        guests.value = 2;
        buildSlots();
      }, 1100);
    });
  }

  /* ---------- Contact ---------- */
  function initContact() {
    const form = $("#contactForm");
    clearErrorsOnInput(form);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = validateFields([
        [$("#cName"), Validators.required],
        [$("#cEmail"), Validators.email],
        [$("#cMessage"), Validators.minLength(10)],
      ]);
      if (!ok) return;

      const btn = form.querySelector('[type="submit"]');
      btn.classList.add("is-loading");
      setTimeout(() => {
        btn.classList.remove("is-loading");
        showSuccess({
          title: "Message Sent!",
          text: `Thanks ${$("#cName").value.trim().split(" ")[0]}, we'll get back to you shortly.`,
          ref: generateRef("MSG"),
          details: [
            ["Subject", $("#cSubject").value],
            ["Reply to", $("#cEmail").value.trim()],
            ["Status", "Demo message (not sent)"],
          ],
        });
        form.reset();
      }, 1000);
    });
  }

  /* ---------- Newsletter ---------- */
  function initNewsletter() {
    const form = $("#newsletterForm");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#nlEmail");
      if (!Validators.email(input.value)) {
        showToast("Please enter a valid email address", "info");
        input.focus();
        return;
      }
      showToast("You're in! (Demo: no email was stored)");
      form.reset();
    });
  }

  function init() {
    initReservation();
    initContact();
    initNewsletter();
  }

  return { init, formatMinutes };
})();
