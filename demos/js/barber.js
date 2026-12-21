/* ==========================================================================
   КОНТУР — демо-сайт барбершопу: прайс, розклад на 7 днів і запис.
   Усе працює в браузері в демо-режимі: заявки нікуди не надсилаються.
   ========================================================================== */

(function () {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const pad = (value) => String(value).padStart(2, "0");
  const formatPrice = (value) => `${new Intl.NumberFormat("uk-UA").format(value)} ₴`;
  const countDigits = (value) => String(value || "").replace(/\D/g, "").length;
  const plural = (n, one, few, many) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  };

  /* ------------------------------------------------------------------------
     Довідники
     ------------------------------------------------------------------------ */
  const MASTER_ORDER = ["artem", "lev", "mark"];
  const MASTERS = {
    artem: { name: "Артем Соколов", role: "Топ-барбер", initial: "А", offWeekday: 1 },
    lev: { name: "Лев Ковальов", role: "Барбер", initial: "Л", offWeekday: 2 },
    mark: { name: "Марк Волков", role: "Барбер-стиліст", initial: "М", offWeekday: 3 }
  };

  const SERVICES = {
    haircut: { name: "Чоловіча стрижка", price: 750, duration: 60 },
    fade: { name: "Стрижка машинкою / fade", price: 550, duration: 45 },
    beard: { name: "Оформлення бороди", price: 450, duration: 40 },
    complex: { name: "Стрижка + борода", price: 1100, duration: 90 },
    razor: { name: "Гоління небезпечною бритвою", price: 550, duration: 45 },
    camo: { name: "Камуфляж сивини", price: 500, duration: 40 },
    kids: { name: "Дитяча стрижка", price: 450, duration: 40 },
    care: { name: "Догляд і стайлінг", price: 300, duration: 25 }
  };

  const TIME_SLOTS = [];
  for (let hour = 10; hour <= 20; hour += 1) TIME_SLOTS.push(`${pad(hour)}:00`);

  const WEEKDAYS = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
  const MONTHS_SHORT = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];
  const MONTHS_GEN = [
    "січня",
    "лютого",
    "березня",
    "квітня",
    "травня",
    "червня",
    "липня",
    "серпня",
    "вересня",
    "жовтня",
    "листопада",
    "грудня"
  ];

  const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const parseISO = (iso) => {
    const [y, m, d] = String(iso).split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = toISO(today);

  const days = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    return { iso: toISO(date), date, offset };
  });

  function relativeDayLabel(iso) {
    const date = parseISO(iso);
    const diff = Math.round((date.getTime() - today.getTime()) / 86400000);
    const human = `${date.getDate()} ${MONTHS_GEN[date.getMonth()]}`;
    if (diff === 0) return `Сьогодні, ${human}`;
    if (diff === 1) return `Завтра, ${human}`;
    return `${WEEKDAYS[date.getDay()]}, ${human}`;
  }

  function shortDayLabel(iso) {
    const date = parseISO(iso);
    const diff = Math.round((date.getTime() - today.getTime()) / 86400000);
    if (diff === 0) return "Сьогодні";
    if (diff === 1) return "Завтра";
    return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
  }

  function formatVisitDate(iso, time) {
    return `${relativeDayLabel(iso)} · ${time}`;
  }

  /* ------------------------------------------------------------------------
     Зайнятість: детермінована імітація + локальні бронювання демо-режиму
     ------------------------------------------------------------------------ */
  const booked = new Set();

  function hashStr(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    // Фінальне перемішування, щоб молодші біти не залежали від шаблону рядка.
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x7feb352d);
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x846ca68b);
    hash ^= hash >>> 16;
    return hash >>> 0;
  }

  const slotKey = (masterId, iso, time) => `${masterId}|${iso}|${time}`;

  function isMasterOff(masterId, iso) {
    const master = MASTERS[masterId];
    if (!master || !iso) return true;
    return parseISO(iso).getDay() === master.offWeekday;
  }

  function isSlotInPast(iso, time) {
    if (!iso || !time) return true;
    if (iso < todayISO) return true;
    if (iso > todayISO) return false;
    const [hour, minute] = time.split(":").map(Number);
    const slotDate = parseISO(iso);
    slotDate.setHours(hour, minute, 0, 0);
    return slotDate.getTime() <= Date.now();
  }

  function isSlotFree(masterId, iso, time) {
    if (!MASTERS[masterId] || !iso || !time) return false;
    if (!TIME_SLOTS.includes(time)) return false;
    if (isMasterOff(masterId, iso)) return false;
    if (isSlotInPast(iso, time)) return false;
    const key = slotKey(masterId, iso, time);
    if (booked.has(key)) return false;
    // Близько 42% слотів «зайняті» — число стабільне для однієї й тієї самої дати.
    if (hashStr(`kontur:${key}`) % 100 < 42) return false;
    return true;
  }

  function getFreeSlots(masterId, iso) {
    if (!masterId || !iso || isMasterOff(masterId, iso)) return [];
    return TIME_SLOTS.filter((time) => isSlotFree(masterId, iso, time));
  }

  function findNearestSlot() {
    for (const day of days) {
      for (const time of TIME_SLOTS) {
        for (const masterId of MASTER_ORDER) {
          if (isSlotFree(masterId, day.iso, time)) {
            return { masterId, date: day.iso, time };
          }
        }
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     Розклад
     ------------------------------------------------------------------------ */
  const schedDays = $("#sched-days");
  const schedBoard = $("#sched-board");
  const nextSlotTitle = $("#next-slot-title");
  const nextSlotMaster = $("#next-slot-master");
  const nextSlotBtn = $("#next-slot-btn");

  function pickInitialDate() {
    // Якщо сьогодні записатися вже не можна (вечір або все зайнято), відкриваємо найближчий день із вільними вікнами.
    const dayWithSlots = days.find((day) =>
      MASTER_ORDER.some((masterId) => getFreeSlots(masterId, day.iso).length > 0)
    );
    return dayWithSlots ? dayWithSlots.iso : todayISO;
  }

  let selectedDate = pickInitialDate();
  let nearestSlot = null;

  function renderDays() {
    if (!schedDays) return;
    schedDays.innerHTML = days
      .map((day) => {
        const date = day.date;
        const active = day.iso === selectedDate;
        const note = day.offset === 0 ? "сьогодні" : day.offset === 1 ? "завтра" : MONTHS_SHORT[date.getMonth()];
        return `
          <button class="sched-day${active ? " is-active" : ""}" type="button" role="tab" id="sched-tab-${day.iso}" data-date="${day.iso}" aria-selected="${active}" aria-controls="sched-board" tabindex="${active ? "0" : "-1"}">
            <span class="sched-day__week">${WEEKDAYS[date.getDay()]}</span>
            <span class="sched-day__num">${date.getDate()}</span>
            <span class="sched-day__note">${note}</span>
          </button>`;
      })
      .join("");
  }

  function renderBoard() {
    if (!schedBoard) return;
    schedBoard.setAttribute("role", "tabpanel");
    schedBoard.setAttribute("aria-labelledby", `sched-tab-${selectedDate}`);

    schedBoard.innerHTML = MASTER_ORDER.map((masterId) => {
      const master = MASTERS[masterId];
      const off = isMasterOff(masterId, selectedDate);
      let stateClass = "";
      let stateText = "";
      let body = "";

      if (off) {
        stateClass = " is-off";
        stateText = "вихідний";
        body = `
          <div class="sched-off">
            <span class="sched-off__icon" aria-hidden="true">✂</span>
            <strong>Вихідний</strong>
            <p>${master.name.split(" ")[0]} відпочиває цього дня. Виберіть іншу дату або іншого майстра.</p>
          </div>`;
      } else {
        const free = getFreeSlots(masterId, selectedDate);
        stateText = free.length ? `${free.length} ${plural(free.length, "вікно", "вікна", "вікон")}` : "немає вікон";
        if (!free.length) stateClass = " is-off";
        body = `
          <div class="sched-slots">
            ${TIME_SLOTS.map((time) => {
              const available = free.includes(time);
              return `
                <button class="slot-btn${available ? "" : " is-busy"}" type="button" data-master="${masterId}" data-date="${selectedDate}" data-time="${time}" ${available ? "" : "disabled"} aria-label="${time} — ${available ? "вільно, записатися" : "зайнято"}">
                  <strong>${time}</strong>
                  <small>${available ? "вільно" : "зайнято"}</small>
                </button>`;
            }).join("")}
          </div>`;
      }

      return `
        <article class="sched-col" data-master="${masterId}">
          <header class="sched-col__head">
            <span class="sched-avatar" aria-hidden="true">${master.initial}</span>
            <div class="sched-col__info">
              <h3>${master.name}</h3>
              <p>${master.role}</p>
            </div>
            <span class="sched-col__state${stateClass}">${stateText}</span>
          </header>
          ${body}
        </article>`;
    }).join("");
  }

  function renderNearestSlot() {
    nearestSlot = findNearestSlot();
    if (!nextSlotBtn) return;

    if (!nearestSlot) {
      if (nextSlotTitle) nextSlotTitle.textContent = "Вільних вікон немає";
      if (nextSlotMaster) nextSlotMaster.textContent = "На найближчі 7 днів усе зайнято — зателефонуйте нам";
      nextSlotBtn.disabled = true;
      return;
    }

    const master = MASTERS[nearestSlot.masterId];
    if (nextSlotTitle) nextSlotTitle.textContent = `${shortDayLabel(nearestSlot.date)}, ${nearestSlot.time}`;
    if (nextSlotMaster) nextSlotMaster.textContent = `${master.name} · 60 хвилин`;
    nextSlotBtn.disabled = false;
  }

  function renderSchedule() {
    renderDays();
    renderBoard();
    renderNearestSlot();
  }

  function selectDay(iso, focusTab) {
    if (!days.some((day) => day.iso === iso)) return;
    selectedDate = iso;
    renderDays();
    renderBoard();
    if (focusTab && schedDays) {
      const tab = $(`[data-date="${iso}"]`, schedDays);
      if (tab) tab.focus({ preventScroll: true });
    }
  }

  if (schedDays) {
    schedDays.addEventListener("click", (event) => {
      const tab = event.target.closest(".sched-day");
      if (!tab) return;
      selectDay(tab.dataset.date, false);
    });

    schedDays.addEventListener("keydown", (event) => {
      const tab = event.target.closest(".sched-day");
      if (!tab) return;
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let index = days.findIndex((day) => day.iso === selectedDate);
      if (event.key === "ArrowLeft") index = (index - 1 + days.length) % days.length;
      if (event.key === "ArrowRight") index = (index + 1) % days.length;
      if (event.key === "Home") index = 0;
      if (event.key === "End") index = days.length - 1;
      selectDay(days[index].iso, true);
    });
  }

  if (schedBoard) {
    schedBoard.addEventListener("click", (event) => {
      const slot = event.target.closest(".slot-btn");
      if (!slot || slot.disabled) return;
      openBooking({
        master: slot.dataset.master,
        date: slot.dataset.date,
        time: slot.dataset.time
      });
    });
  }

  /* ------------------------------------------------------------------------
     Тост
     ------------------------------------------------------------------------ */
  const toast = $("#toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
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
     Модальне вікно запису
     ------------------------------------------------------------------------ */
  const overlay = $("#bk-overlay");
  const modal = $("#bk-modal");
  const panel = $(".bk-modal__panel", modal);
  const closeBtn = $("#bk-modal-close");
  const formView = $("#bk-form-view");
  const form = $("#bk-form");
  const success = $("#bk-success");
  const successDone = $("#bk-success-done");

  const masterSel = $("#bm-master");
  const serviceSel = $("#bm-service");
  const dateSel = $("#bm-date");
  const timeSel = $("#bm-time");
  const notice = $("#bk-notice");
  const submitBtn = $("#bm-submit");

  const DEFAULT_ERRORS = {
    master: "Виберіть майстра",
    service: "Виберіть послугу",
    date: "Виберіть дату",
    time: "Виберіть вільний час",
    name: "Напишіть, як до вас звертатися",
    phone: "Залиште телефон у форматі +380 (XX) XXX-XX-XX"
  };

  const fieldElements = {
    master: masterSel,
    service: serviceSel,
    date: dateSel,
    time: timeSel,
    name: form.elements.name,
    phone: form.elements.phone
  };

  let isModalOpen = false;
  let lastFocused = null;
  let closeTimer = null;

  function setFieldError(name, message) {
    const el = fieldElements[name];
    const wrapper = el.closest(".field");
    if (wrapper) {
      wrapper.classList.add("is-invalid");
      const error = $(".field__error", wrapper);
      if (error) error.textContent = message || DEFAULT_ERRORS[name];
    }
    el.setAttribute("aria-invalid", "true");
  }

  function clearFieldError(name) {
    const el = fieldElements[name];
    const wrapper = el.closest(".field");
    if (wrapper) {
      wrapper.classList.remove("is-invalid");
      const error = $(".field__error", wrapper);
      if (error) error.textContent = DEFAULT_ERRORS[name];
    }
    el.removeAttribute("aria-invalid");
  }

  function clearAllErrors() {
    Object.keys(fieldElements).forEach(clearFieldError);
  }

  function populateMasterOptions() {
    masterSel.innerHTML =
      '<option value="" selected disabled>Виберіть майстра</option>' +
      MASTER_ORDER.map(
        (id) => `<option value="${id}">${MASTERS[id].name} — ${MASTERS[id].role}</option>`
      ).join("");
  }

  function populateServiceOptions() {
    serviceSel.innerHTML =
      '<option value="" selected disabled>Виберіть послугу</option>' +
      Object.keys(SERVICES)
        .map((id) => {
          const service = SERVICES[id];
          return `<option value="${id}">${service.name} · ${formatPrice(service.price)}</option>`;
        })
        .join("");
  }

  function dateHasFreeSlot(masterId, iso) {
    if (!masterId) return true;
    return getFreeSlots(masterId, iso).length > 0;
  }

  /*
     Перемальовує дати з урахуванням вихідних і зайнятості вибраного майстра.
     Якщо у вибраний день записатися не можна — вибирає найближчий доступний день.
  */
  function renderDateOptions(preferredDate) {
    const masterId = masterSel.value;
    let target = preferredDate && days.some((day) => day.iso === preferredDate) ? preferredDate : todayISO;

    if (masterId && !dateHasFreeSlot(masterId, target)) {
      const nextAvailable =
        days.find((day) => day.iso >= target && dateHasFreeSlot(masterId, day.iso)) ||
        days.find((day) => dateHasFreeSlot(masterId, day.iso));
      if (nextAvailable) target = nextAvailable.iso;
    }

    dateSel.innerHTML =
      '<option value="" selected disabled>Виберіть дату</option>' +
      days
        .map((day) => {
          const off = masterId && isMasterOff(masterId, day.iso);
          return `<option value="${day.iso}"${off ? " disabled" : ""}>${relativeDayLabel(day.iso)}${off ? " — вихідний" : ""}</option>`;
        })
        .join("");

    dateSel.value = target;
    return target;
  }

  /*
     Заповнює список часу вільними слотами майстра на вибрану дату.
     Повертає { free, value }.
  */
  function refreshTimes(preferredTime) {
    const masterId = masterSel.value;
    const iso = dateSel.value;
    let free = [];
    let placeholder = "";

    if (!masterId) {
      placeholder = "Спочатку виберіть майстра";
    } else if (!iso) {
      placeholder = "Спочатку виберіть дату";
    } else if (isMasterOff(masterId, iso)) {
      placeholder = "Цього дня майстер відпочиває";
    } else {
      free = getFreeSlots(masterId, iso);
      if (!free.length) placeholder = "Вільних вікон немає";
    }

    if (free.length) {
      timeSel.innerHTML =
        '<option value="" selected disabled>Виберіть час</option>' +
        free.map((time) => `<option value="${time}">${time}</option>`).join("");
      timeSel.value = free.includes(preferredTime) ? preferredTime : "";
    } else {
      timeSel.innerHTML = `<option value="" selected disabled>${placeholder}</option>`;
      timeSel.value = "";
    }
    timeSel.disabled = free.length === 0;

    return { free, value: timeSel.value };
  }

  function updateNotice() {
    if (!notice) return;
    const masterId = masterSel.value;
    const serviceId = serviceSel.value;
    const master = MASTERS[masterId] || null;
    const service = SERVICES[serviceId] || null;

    if (!master && !service) {
      notice.hidden = true;
      notice.textContent = "";
      return;
    }

    const parts = [];
    if (master) parts.push(master.name);
    if (service) parts.push(`${service.name} — ${formatPrice(service.price)}, ${service.duration} хв`);

    let tail = "";
    if (!master) {
      tail = "Виберіть майстра, щоб побачити вільні вікна.";
    } else if (!dateSel.value) {
      tail = "Виберіть дату візиту.";
    } else if (isMasterOff(masterId, dateSel.value)) {
      tail = "Цього дня майстер відпочиває.";
    } else {
      const free = getFreeSlots(masterId, dateSel.value);
      if (!free.length) {
        tail = "На цей день вільних вікон немає — спробуйте іншу дату.";
      } else if (timeSel.value) {
        tail = `${relativeDayLabel(dateSel.value)} · ${timeSel.value}`;
      } else {
        tail = "Виберіть зручний час.";
      }
    }

    notice.textContent = `${parts.join(" · ")}${parts.length ? ". " : ""}${tail}`;
    notice.hidden = false;
  }

  function focusModalStart() {
    if (!isModalOpen) return;
    let target = null;
    if (!masterSel.value) target = masterSel;
    else if (!serviceSel.value) target = serviceSel;
    else if (!dateSel.value) target = dateSel;
    else if (!timeSel.value) target = timeSel.disabled ? masterSel : timeSel;
    else if (success.hidden) target = form.elements.name;
    else target = successDone;
    if (target) target.focus({ preventScroll: true });
  }

  function openBooking(prefill = {}) {
    if (!modal || !overlay || !form || !formView || !success) return;

    window.clearTimeout(closeTimer);
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    form.reset();
    clearAllErrors();
    formView.hidden = false;
    success.hidden = true;
    modal.setAttribute("aria-labelledby", "bk-modal-title");
    if (panel) panel.scrollTop = 0;

    masterSel.value = MASTERS[prefill.master] ? prefill.master : "";
    serviceSel.value = SERVICES[prefill.service] ? prefill.service : "";

    const requestedDate = prefill.date && days.some((day) => day.iso === prefill.date) ? prefill.date : todayISO;
    const dateValue = renderDateOptions(requestedDate);
    const timeState = refreshTimes(prefill.time || "");
    updateNotice();

    const conflict = Boolean(prefill.time) && !timeState.free.includes(prefill.time);

    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add("is-open");

    modal.inert = false;
    modal.setAttribute("aria-hidden", "false");
    void modal.offsetWidth;
    modal.classList.add("is-open");
    document.body.classList.add("is-locked");
    isModalOpen = true;

    window.setTimeout(focusModalStart, reducedMotion.matches ? 0 : 90);

    if (conflict) {
      showToast("Цей час уже зайняли — виберіть інший");
    } else if (prefill.date && dateValue !== requestedDate) {
      showToast("У вибраний день записатися не можна — показали найближчий вільний день");
    }
  }

  function closeBooking() {
    if (!isModalOpen || !modal || !overlay) return;
    isModalOpen = false;

    overlay.classList.remove("is-open");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");

    const restore = lastFocused;
    lastFocused = null;
    if (restore && document.contains(restore)) restore.focus({ preventScroll: true });
    modal.inert = true;

    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(
      () => {
        if (!isModalOpen) overlay.hidden = true;
      },
      reducedMotion.matches ? 0 : 320
    );
  }

  function validateField(name) {
    const el = fieldElements[name];
    if (!el) return true;

    let ok = true;
    if (name === "name") {
      ok = el.value.trim().length >= 2;
    } else if (name === "phone") {
      const digits = countDigits(el.value);
      ok = digits === 12;
    } else if (name === "time") {
      ok = Boolean(el.value);
      if (ok && !isSlotFree(masterSel.value, dateSel.value, el.value)) {
        ok = false;
        setFieldError(name, "Цей час уже зайнято — виберіть інший");
        refreshTimes("");
        updateNotice();
        return false;
      }
    } else {
      ok = Boolean(el.value);
    }

    if (ok) clearFieldError(name);
    else setFieldError(name, DEFAULT_ERRORS[name]);
    return ok;
  }

  function handleMasterChange() {
    clearFieldError("master");
    const preferred = dateSel.value || todayISO;
    renderDateOptions(preferred);
    refreshTimes("");
    updateNotice();
  }

  function handleServiceChange() {
    clearFieldError("service");
    updateNotice();
  }

  function handleDateChange() {
    clearFieldError("date");
    refreshTimes("");
    updateNotice();
  }

  function handleTimeChange() {
    clearFieldError("time");
    updateNotice();
  }

  function initBookingModal() {
    if (!modal || !overlay || !form || !formView || !success) return;

    populateMasterOptions();
    populateServiceOptions();
    renderDateOptions(todayISO);
    refreshTimes("");
    updateNotice();
    modal.inert = true;

    masterSel.addEventListener("change", handleMasterChange);
    serviceSel.addEventListener("change", handleServiceChange);
    dateSel.addEventListener("change", handleDateChange);
    timeSel.addEventListener("change", handleTimeChange);

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.name === "phone") target.value = formatPhone(target.value);
      if (target.name in fieldElements) {
        const wrapper = target.closest(".field");
        if (wrapper && wrapper.classList.contains("is-invalid")) validateField(target.name);
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;
      let firstInvalid = null;

      ["master", "service", "date", "time", "name", "phone"].forEach((name) => {
        const ok = validateField(name);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = fieldElements[name];
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus({ preventScroll: true });
        return;
      }

      const masterId = masterSel.value;
      const serviceId = serviceSel.value;
      const iso = dateSel.value;
      const time = timeSel.value;
      const master = MASTERS[masterId];
      const service = SERVICES[serviceId];
      const rawName = form.elements.name.value.trim();
      const firstName = rawName.split(/\s+/)[0];
      const phone = formatPhone(form.elements.phone.value);

      submitBtn.disabled = true;
      submitBtn.textContent = "Записуємо…";

      window.setTimeout(
        () => {
          submitBtn.disabled = false;
          submitBtn.textContent = "Підтвердити запис";
          if (!isModalOpen) return;

          if (!isSlotFree(masterId, iso, time)) {
            refreshTimes("");
            updateNotice();
            validateField("time");
            timeSel.focus({ preventScroll: true });
            return;
          }

          booked.add(slotKey(masterId, iso, time));

          const successText = $("#bk-success-text");
          const successMaster = $("#bk-success-master");
          const successService = $("#bk-success-service");
          const successWhen = $("#bk-success-when");
          const successPrice = $("#bk-success-price");

          if (successText) {
            successText.textContent = `Дякую, ${firstName}! Чекаємо на вас у КОНТУРІ. Якщо потрібно щось уточнити, адміністратор зателефонує на ${phone}.`;
          }
          if (successMaster) successMaster.textContent = master.name;
          if (successService) successService.textContent = `${service.name} · ${service.duration} хв`;
          if (successWhen) successWhen.textContent = formatVisitDate(iso, time);
          if (successPrice) successPrice.textContent = `${formatPrice(service.price)} · оплата після візиту`;

          formView.hidden = true;
          success.hidden = false;
          modal.setAttribute("aria-labelledby", "bk-success-title");
          if (panel) panel.scrollTop = 0;
          successDone.focus({ preventScroll: true });

          renderSchedule();
        },
        reducedMotion.matches ? 0 : 650
      );
    });

    overlay.addEventListener("click", closeBooking);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeBooking();
    });
    if (closeBtn) closeBtn.addEventListener("click", closeBooking);
    if (successDone) successDone.addEventListener("click", closeBooking);

    document.addEventListener("keydown", (event) => {
      if (!isModalOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeBooking();
        return;
      }

      if (event.key !== "Tab" || !panel) return;
      const focusable = $$("button, input, select, textarea, a[href]", panel).filter(
        (el) => !el.disabled && el.getClientRects().length > 0
      );
      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Точки входу
     ------------------------------------------------------------------------ */
  $$("[data-open-booking]").forEach((button) => {
    button.addEventListener("click", () => openBooking());
  });

  $$(".price-row[data-service]").forEach((row) => {
    row.addEventListener("click", () => openBooking({ service: row.dataset.service }));
  });

  $$(".master-card__btn[data-master]").forEach((button) => {
    button.addEventListener("click", () => openBooking({ master: button.dataset.master }));
  });

  if (nextSlotBtn) {
    nextSlotBtn.addEventListener("click", () => {
      if (!nearestSlot) return;
      openBooking({
        master: nearestSlot.masterId,
        date: nearestSlot.date,
        time: nearestSlot.time
      });
    });
  }

  /* ------------------------------------------------------------------------
     Шапка та reveal-анімації
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = $("#barber-header");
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
  renderSchedule();
  initBookingModal();
  initHeader();
  initReveal();
})();
