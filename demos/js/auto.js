/* ==========================================================================
   APEX — демо-сайт детейлінг-студії: вибір послуг, калькулятор і запис.
   Усе працює в браузері в демо-режимі: заявки нікуди не надсилаються.
   ========================================================================== */

(function () {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const formatPrice = (value) => `${new Intl.NumberFormat("uk-UA").format(value)} ₴`;
  const formatMult = (value) => String(value).replace(".", ",");
  const pad = (value) => String(value).padStart(2, "0");
  const countDigits = (value) => String(value || "").replace(/\D/g, "").length;

  const todayISO = () => {
    const now = new Date();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  };

  const roundTo = (value, step) => Math.round(value / step) * step;

  /* ------------------------------------------------------------------------
     Послуги та стан
     ------------------------------------------------------------------------ */
  const SERVICES = {
    wash: { name: "Безконтактне миття", base: 500, minutes: 45 },
    interior: { name: "Хімчистка салону", base: 2900, minutes: 180 },
    polish: { name: "Полірування кузова", base: 4500, minutes: 300 },
    ceramic: { name: "Кераміка 9H", base: 8900, minutes: 480 },
    rain: { name: "Антидощ", base: 900, minutes: 40 },
    ozone: { name: "Озонування", base: 700, minutes: 30 }
  };

  const selected = new Set();

  const calcBody = $("#calc-body");
  const calcBookBtn = $("#calc-book");
  const serviceCards = $$(".apex-service[data-service]");
  const calcChips = $$(".calc-chip[data-service]");

  function getOptions() {
    const classInput = $('input[name="car-class"]:checked');
    const stateInput = $('input[name="car-state"]:checked');
    return {
      classMult: classInput ? Number(classInput.dataset.mult) : 1,
      classLabel: classInput ? classInput.dataset.label : "Седан",
      stateMult: stateInput ? Number(stateInput.dataset.mult) : 1,
      stateLabel: stateInput ? stateInput.dataset.label : "Доглянутий"
    };
  }

  function computeEstimate() {
    const options = getOptions();
    const rows = [];
    let subtotal = 0;
    let minutes = 0;

    selected.forEach((id) => {
      const service = SERVICES[id];
      if (!service) return;
      const price = roundTo(service.base * options.classMult * options.stateMult, 50);
      subtotal += price;
      minutes += service.minutes;
      rows.push({ id, service, price });
    });

    const count = rows.length;
    const discountRate = count >= 3 ? 0.1 : count >= 2 ? 0.05 : 0;
    const total = roundTo(subtotal * (1 - discountRate), 10);

    return {
      ...options,
      rows,
      count,
      subtotal,
      discountRate,
      discountAmount: subtotal - total,
      total,
      minutes
    };
  }

  function formatDuration(minutes) {
    if (!minutes) return "—";
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours && rest) return `${hours} год ${rest} хв`;
    if (hours) return `${hours} год`;
    return `${rest} хв`;
  }

  function calcEmptyTemplate() {
    return `
      <div class="calc-empty">
        <span class="calc-empty__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 11.5h2M13 11.5h2.5M8.5 15.5h2M13 15.5h2.5"/></svg>
        </span>
        <strong>Поки нічого не обрано</strong>
        <p>Позначте одну або кілька послуг вище — вартість і час з’являться тут.</p>
      </div>`;
  }

  function calcTemplate(estimate) {
    if (!estimate.count) return calcEmptyTemplate();

    const rows = estimate.rows
      .map(({ service, price }) => {
        const parts = [];
        if (estimate.classMult !== 1) parts.push(formatMult(estimate.classMult));
        if (estimate.stateMult !== 1) parts.push(formatMult(estimate.stateMult));
        const detail = parts.length
          ? `${formatPrice(service.base)} × ${parts.join(" × ")}`
          : `${formatPrice(service.base)} · базова ціна`;
        return `
          <div class="calc-row">
            <div>
              <strong>${service.name}</strong>
              <small>${detail}</small>
            </div>
            <span>${formatPrice(price)}</span>
          </div>`;
      })
      .join("");

    const discountPct = Math.round(estimate.discountRate * 100);
    const discountRow = estimate.discountRate
      ? `<div class="calc-total__row calc-total__row--discount"><span>Знижка за комплекс · ${discountPct}%</span><span>−${formatPrice(estimate.discountAmount)}</span></div>`
      : "";

    const meta = [
      `<span>≈ ${formatDuration(estimate.minutes)} в боксі</span>`,
      estimate.discountRate
        ? `<span class="is-accent">Знижку ${discountPct}% уже враховано</span>`
        : estimate.count === 1
          ? "<span>Ще одна послуга — знижка 5%</span>"
          : ""
    ].join("");

    return `
      <div class="calc-rows">${rows}</div>
      <div class="calc-total">
        <div class="calc-total__row"><span>Послуги (${estimate.count})</span><span>${formatPrice(estimate.subtotal)}</span></div>
        <div class="calc-total__row"><span>Клас і стан</span><span>${estimate.classLabel} · ${estimate.stateLabel}</span></div>
        ${discountRow}
        <div class="calc-total__row calc-total__row--sum"><span>Разом</span><strong>${formatPrice(estimate.total)}</strong></div>
      </div>
      <div class="calc-meta">${meta}</div>`;
  }

  function syncSelection() {
    serviceCards.forEach((card) => {
      card.setAttribute("aria-pressed", String(selected.has(card.dataset.service)));
    });
    calcChips.forEach((chip) => {
      chip.setAttribute("aria-pressed", String(selected.has(chip.dataset.service)));
    });
  }

  function renderCalculator() {
    const estimate = computeEstimate();
    if (calcBody) calcBody.innerHTML = calcTemplate(estimate);
    if (calcBookBtn) {
      calcBookBtn.disabled = estimate.count === 0;
      calcBookBtn.setAttribute(
        "aria-label",
        estimate.count === 0 ? "Спочатку оберіть послуги" : `Записатися з розрахунком на ${formatPrice(estimate.total)}`
      );
    }
    updateBookingSummary(estimate);
  }

  function toggleService(id) {
    if (!SERVICES[id]) return;
    if (selected.has(id)) {
      selected.delete(id);
    } else {
      selected.add(id);
    }
    syncSelection();
    renderCalculator();
  }

  serviceCards.forEach((card) => {
    card.addEventListener("click", () => toggleService(card.dataset.service));
  });

  calcChips.forEach((chip) => {
    chip.addEventListener("click", () => toggleService(chip.dataset.service));
  });

  $$('input[name="car-class"], input[name="car-state"]').forEach((input) => {
    input.addEventListener("change", renderCalculator);
  });

  /* ------------------------------------------------------------------------
     Підсумок обраного у формі запису
     ------------------------------------------------------------------------ */
  const bookingSummary = $("#booking-summary");

  function plural(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function updateBookingSummary(estimate) {
    if (!bookingSummary) return;
    const data = estimate || computeEstimate();
    if (!data.count) {
      bookingSummary.hidden = true;
      bookingSummary.innerHTML = "";
      return;
    }
    bookingSummary.hidden = false;
    bookingSummary.innerHTML = `
      <span>Обрано: ${data.count} ${plural(data.count, "послуга", "послуги", "послуг")} · ${data.classLabel} · ${data.stateLabel}</span>
      <strong>≈ ${formatPrice(data.total)}</strong>`;
  }

  if (calcBookBtn) {
    calcBookBtn.addEventListener("click", () => {
      const estimate = computeEstimate();
      if (!estimate.count) return;
      const booking = $("#booking");
      updateBookingSummary(estimate);
      if (booking) {
        booking.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
      }
      const nameInput = $("#ap-name");
      if (nameInput) {
        window.setTimeout(
          () => nameInput.focus({ preventScroll: true }),
          reducedMotion.matches ? 0 : 620
        );
      }
    });
  }

  /* ------------------------------------------------------------------------
     Форматування телефону
     ------------------------------------------------------------------------ */
  function formatPhone(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("380")) {
      digits = digits.slice(0, 12);
    } else if (digits.startsWith("80")) {
      digits = `3${digits}`.slice(0, 12);
    } else if (digits.startsWith("0")) {
      digits = `38${digits}`.slice(0, 12);
    } else if (digits.startsWith("3")) {
      digits = digits.slice(0, 12);
    } else {
      digits = `380${digits}`.slice(0, 12);
    }
    const rest = digits.slice(3);
    let result = "+380";
    if (rest.length > 0) result += ` (${rest.slice(0, 2)}`;
    if (rest.length >= 2) result += ")";
    if (rest.length > 2) result += ` ${rest.slice(2, 5)}`;
    if (rest.length > 5) result += `-${rest.slice(5, 7)}`;
    if (rest.length > 7) result += `-${rest.slice(7, 9)}`;
    return result;
  }

  /* ------------------------------------------------------------------------
     Форма запису
     ------------------------------------------------------------------------ */
  function initBookingForm() {
    const form = $("#apex-form");
    const success = $("#apex-success");
    if (!form || !success) return;

    const dateInput = form.elements.date;
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.textContent : "Записатися на огляд";
    const minDate = todayISO();
    dateInput.min = minDate;

    const successText = $("#apex-success-text");
    const successCar = $("#apex-success-car");
    const successDate = $("#apex-success-date");
    const successServices = $("#apex-success-services");
    const successTotal = $("#apex-success-total");
    const resetBtn = $("#apex-reset");

    const fields = {
      name: { el: form.elements.name, test: (v) => v.trim().length >= 2 },
      phone: { el: form.elements.phone, test: (v) => countDigits(v) === 12 },
      car: { el: form.elements.car, test: (v) => v.trim().length >= 2 },
      date: { el: dateInput, test: (v) => Boolean(v) && v >= minDate },
      time: { el: form.elements.time, test: (v) => v !== "" }
    };

    function validateField(name) {
      const field = fields[name];
      const ok = field.test(String(field.el.value || ""));
      const wrapper = field.el.closest(".field");
      if (wrapper) wrapper.classList.toggle("is-invalid", !ok);
      field.el.setAttribute("aria-invalid", String(!ok));
      if (name === "date" && !ok && wrapper) {
        const error = $(".field__error", wrapper);
        if (error) {
          error.textContent =
            dateInput.value && dateInput.value < minDate
              ? "Ця дата вже минула — виберіть сьогодні або пізніше"
              : "Виберіть дату візиту";
        }
      }
      return ok;
    }

    function formatVisitDate(iso, time) {
      const [y, m, d] = iso.split("-").map(Number);
      if (!y || !m || !d) return iso;
      const dateLabel = new Intl.DateTimeFormat("uk-UA", {
        day: "numeric",
        month: "long",
        weekday: "short"
      }).format(new Date(y, m - 1, d));
      return `${dateLabel} · ${time}`;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;
      let firstInvalid = null;

      Object.keys(fields).forEach((name) => {
        const ok = validateField(name);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = fields[name].el;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Надсилаємо заявку…";

      window.setTimeout(
        () => {
          const estimate = computeEstimate();
          const name = form.elements.name.value.trim().split(/\s+/)[0];
          const phone = formatPhone(form.elements.phone.value);
          const car = form.elements.car.value.trim();
          const dateLabel = formatVisitDate(dateInput.value, form.elements.time.value);

          successText.textContent = `Дякую, ${name}! Адміністратор зателефонує на ${phone} протягом 15 хвилин у робочий час, щоб підтвердити запис.`;
          successCar.textContent = car;
          successDate.textContent = dateLabel;
          successServices.textContent = estimate.count
            ? estimate.rows.map((row) => row.service.name).join(", ")
            : "Підберемо на огляді";
          successTotal.textContent = estimate.count
            ? `≈ ${formatPrice(estimate.total)}`
            : "Після огляду";

          form.hidden = true;
          success.hidden = false;
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
          success.scrollIntoView({
            behavior: reducedMotion.matches ? "auto" : "smooth",
            block: "nearest"
          });
        },
        reducedMotion.matches ? 0 : 650
      );
    });

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.name === "phone") target.value = formatPhone(target.value);
      if (target.name in fields) {
        const wrapper = target.closest(".field");
        if (wrapper && wrapper.classList.contains("is-invalid")) validateField(target.name);
      }
    });

    form.addEventListener("change", (event) => {
      const name = event.target.name;
      if (name in fields) {
        const wrapper = event.target.closest(".field");
        if (wrapper && wrapper.classList.contains("is-invalid")) validateField(name);
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        dateInput.min = todayISO();
        $$(".field", form).forEach((field) => field.classList.remove("is-invalid"));
        $$("[aria-invalid]", form).forEach((field) => field.removeAttribute("aria-invalid"));
        success.hidden = true;
        form.hidden = false;
        updateBookingSummary();
        const nameInput = $("#ap-name");
        if (nameInput) nameInput.focus({ preventScroll: true });
        form.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "center"
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Шапка та reveal-анімації
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = $("#apex-header");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function initReveal() {
    const items = $$(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );
    items.forEach((item) => observer.observe(item));
  }

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */
  syncSelection();
  renderCalculator();
  initBookingForm();
  initHeader();
  initReveal();
})();
