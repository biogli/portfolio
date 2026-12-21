/* ==========================================================================
   NORD — демо-сайт кафе: меню, кошик, оформлення замовлення та бронювання столика.
   Усе працює на стороні браузера в демо-режимі: дані нікуди не надсилаються.
   ========================================================================== */

(function () {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const formatPrice = (value) => `${new Intl.NumberFormat("uk-UA").format(value)} ₴`;

  const plural = (n, one, few, many) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  };

  const pad = (value) => String(value).padStart(2, "0");

  const todayISO = () => {
    const now = new Date();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  };

  /* ------------------------------------------------------------------------
     Дані меню
     ------------------------------------------------------------------------ */
  const MENU = [
    // Сніданки
    {
      id: "syrniki",
      category: "breakfast",
      name: "Сирники NORD",
      price: 210,
      weight: "220 г",
      desc: "Ніжні, з фермерського сиру — з ягідним соусом, сметаною та свіжою м’ятою.",
      emoji: "🥞",
      tone: "cream",
      badge: "Хіт"
    },
    {
      id: "benedict",
      category: "breakfast",
      name: "Яйця бенедикт",
      price: 320,
      weight: "260 г",
      desc: "На домашній бріоші з лососем, голландським соусом і зеленню.",
      emoji: "🍳",
      tone: "orange"
    },
    {
      id: "porridge",
      category: "breakfast",
      name: "Вівсяна каша",
      price: 160,
      weight: "300 г",
      desc: "На молоці або воді, з карамелізованою грушею, горіхами й медом.",
      emoji: "🥣",
      tone: "cream"
    },
    {
      id: "croissant",
      category: "breakfast",
      name: "Круасан-сендвіч",
      price: 195,
      weight: "210 г",
      desc: "Свіжий круасан з омлетом, чеддером і соусом із печеного перцю.",
      emoji: "🥐",
      tone: "orange",
      badge: "Новинка"
    },
    {
      id: "waffles",
      category: "breakfast",
      name: "Вафлі з ягодами",
      price: 220,
      weight: "240 г",
      desc: "Бельгійські вафлі зі збитими вершками та сезонними ягодами.",
      emoji: "🧇",
      tone: "berry"
    },

    // Основне
    {
      id: "beef",
      category: "main",
      name: "Томлена яловичина",
      price: 380,
      weight: "320 г",
      desc: "З картопляним пюре та грибами у вершково-гірчичному соусі.",
      emoji: "🥘",
      tone: "cocoa",
      badge: "Хіт"
    },
    {
      id: "schnitzel",
      category: "main",
      name: "Курячий шніцель",
      price: 290,
      weight: "280 г",
      desc: "У хрусткій паніровці, з молодою картоплею та салатом з огірків.",
      emoji: "🍗",
      tone: "orange"
    },
    {
      id: "pasta",
      category: "main",
      name: "Паста з білими грибами",
      price: 320,
      weight: "300 г",
      desc: "Тальятелле у вершковому соусі з білими грибами та пармезаном.",
      emoji: "🍝",
      tone: "cream"
    },
    {
      id: "salmon",
      category: "main",
      name: "Стейк із сьомги",
      price: 490,
      weight: "260 г",
      desc: "З пюре з цвітної капусти, шпинатом і соусом бер-блан.",
      emoji: "🐟",
      tone: "berry"
    },
    {
      id: "burger",
      category: "main",
      name: "Бургер NORD",
      price: 295,
      weight: "340 г",
      desc: "Мармурова яловичина, чеддер, карамелізована цибуля та картопля фрі.",
      emoji: "🍔",
      tone: "cocoa"
    },

    // Салати й закуски
    {
      id: "beet",
      category: "salads",
      name: "Салат із печеним буряком",
      price: 210,
      weight: "220 г",
      desc: "З козячим сиром, кедровими горіхами та медовою заправкою.",
      emoji: "🥗",
      tone: "green",
      badge: "Фірмовий"
    },
    {
      id: "caesar",
      category: "salads",
      name: "Цезар із куркою",
      price: 240,
      weight: "250 г",
      desc: "Романо, хрусткі курячі стегна, пармезан і домашні крутони.",
      emoji: "🥬",
      tone: "green"
    },
    {
      id: "tartar",
      category: "salads",
      name: "Тартар із яловичини",
      price: 310,
      weight: "170 г",
      desc: "З каперсами, цибулею шалот і тостами з житнього хліба.",
      emoji: "🥩",
      tone: "berry"
    },
    {
      id: "pumpkin",
      category: "salads",
      name: "Крем-суп із гарбуза",
      price: 170,
      weight: "280 г",
      desc: "З гарбузовим насінням, трюфельною олією та грінками.",
      emoji: "🍲",
      tone: "orange"
    },

    // Десерти
    {
      id: "medovik",
      category: "desserts",
      name: "Медовик",
      price: 165,
      weight: "140 г",
      desc: "Дванадцять тонких коржів і крем на сметані — за бабусиним рецептом.",
      emoji: "🍰",
      tone: "cream",
      badge: "Хіт"
    },
    {
      id: "lemon-tart",
      category: "desserts",
      name: "Тарт із лимоном",
      price: 180,
      weight: "130 г",
      desc: "Пісочна основа, лимонний курд та італійська меренга.",
      emoji: "🥧",
      tone: "orange"
    },
    {
      id: "fondant",
      category: "desserts",
      name: "Шоколадний фондан",
      price: 195,
      weight: "150 г",
      desc: "Теплий брауні з рідкою серединкою та кулькою ванільного морозива.",
      emoji: "🍫",
      tone: "cocoa"
    },
    {
      id: "cheesecake",
      category: "desserts",
      name: "Чізкейк Нью-Йорк",
      price: 190,
      weight: "150 г",
      desc: "Класичний, з ягідним соусом і вершковою шапкою.",
      emoji: "🍮",
      tone: "cream"
    },

    // Напої
    {
      id: "coffee",
      category: "drinks",
      name: "Кава на вибір",
      price: 95,
      weight: "250 мл",
      desc: "Еспресо, американо, капучино або флет вайт — обсмажуємо самі.",
      emoji: "☕",
      tone: "cocoa"
    },
    {
      id: "sea-buckthorn",
      category: "drinks",
      name: "Обліпиховий чай",
      price: 110,
      weight: "400 мл",
      desc: "З апельсином, медом і чебрецем — заварюємо в чайнику на двох.",
      emoji: "🍵",
      tone: "orange",
      badge: "Зігріває"
    },
    {
      id: "cocoa",
      category: "drinks",
      name: "Какао з маршмелоу",
      price: 120,
      weight: "300 мл",
      desc: "На незбираному молоці, з бельгійським шоколадом і повітряним маршмелоу.",
      emoji: "🍫",
      tone: "cocoa"
    },
    {
      id: "lemonade",
      category: "drinks",
      name: "Домашній лимонад",
      price: 110,
      weight: "350 мл",
      desc: "Обліпиха-розмарин або малина-базилік — готуємо щоранку.",
      emoji: "🍹",
      tone: "berry"
    },
    {
      id: "juice",
      category: "drinks",
      name: "Апельсиновий сік",
      price: 120,
      weight: "250 мл",
      desc: "Свіжовичавлений, готуємо одразу після замовлення.",
      emoji: "🍊",
      tone: "orange"
    }
  ];

  const BY_ID = new Map(MENU.map((item) => [item.id, item]));
  const CATEGORY_HINTS = {
    breakfast: [5, "позиція", "позиції", "позицій"],
    main: [5, "позиція", "позиції", "позицій"],
    salads: [4, "позиція", "позиції", "позицій"],
    desserts: [4, "позиція", "позиції", "позицій"],
    drinks: [5, "позиція", "позиції", "позицій"]
  };

  const DELIVERY_FEE = 99;
  const FREE_DELIVERY_FROM = 800;

  /* ------------------------------------------------------------------------
     Стан
     ------------------------------------------------------------------------ */
  const cart = new Map();
  let activeCategory = "breakfast";
  let drawerOpen = false;
  let drawerView = "cart";
  let lastFocused = null;
  let closeTimer = null;
  let orderMethod = "delivery";
  let lastOrder = null;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Меню
     ------------------------------------------------------------------------ */
  const menuGrid = $("#menu-grid");
  const menuHint = $("#menu-hint");
  const tabs = $$(".menu-tab");

  function menuCardTemplate(item, index) {
    return `
      <article class="menu-card" data-id="${item.id}" style="--i:${index}">
        <div class="menu-card__art menu-card__art--${item.tone}">
          ${item.badge ? `<span class="menu-card__badge">${item.badge}</span>` : ""}
          <span class="menu-card__emoji" aria-hidden="true">${item.emoji}</span>
        </div>
        <div class="menu-card__body">
          <div class="menu-card__title">
            <h3>${item.name}</h3>
            <span class="menu-card__price">${formatPrice(item.price)}</span>
          </div>
          <p class="menu-card__meta">${item.weight}</p>
          <p class="menu-card__desc">${item.desc}</p>
          <div class="menu-card__foot">
            <button class="menu-card__add" type="button" data-add="${item.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
              Додати до кошика
            </button>
            <div class="qty" data-qty="${item.id}" hidden>
              <button class="qty__btn" type="button" data-dec="${item.id}" aria-label="Зменшити кількість: ${item.name}">−</button>
              <span class="qty__value" data-qty-value="${item.id}">0</span>
              <button class="qty__btn" type="button" data-inc="${item.id}" aria-label="Збільшити кількість: ${item.name}">+</button>
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderMenu(category) {
    const items = MENU.filter((item) => item.category === category);
    menuGrid.innerHTML = items.map(menuCardTemplate).join("");
    menuGrid.classList.remove("is-switching");
    // Перезапуск анімації появи карток
    void menuGrid.offsetWidth;
    menuGrid.classList.add("is-switching");

    const hint = CATEGORY_HINTS[category];
    menuHint.textContent = hint ? `${hint[0]} ${plural(hint[0], hint[1], hint[2], hint[3])}` : "";
    syncMenuControls();
  }

  function syncMenuControls() {
    $$(".menu-card", menuGrid).forEach((card) => {
      const id = card.dataset.id;
      const qty = cart.get(id) || 0;
      const addBtn = $("[data-add]", card);
      const qtyBox = $("[data-qty]", card);
      const qtyValue = $("[data-qty-value]", card);
      addBtn.hidden = qty > 0;
      qtyBox.hidden = qty === 0;
      qtyValue.textContent = String(qty);
    });
  }

  function switchCategory(category, focusTab) {
    if (!category || category === activeCategory) return;
    activeCategory = category;
    tabs.forEach((tab) => {
      const isActive = tab.dataset.category === category;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      if (isActive) {
        menuGrid.setAttribute("aria-labelledby", tab.id);
        if (focusTab) tab.focus();
      }
    });
    renderMenu(category);
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchCategory(tab.dataset.category, false));
  });

  const tablist = $(".menu-tabs");
  if (tablist) {
    tablist.addEventListener("keydown", (event) => {
      const currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      switchCategory(tabs[nextIndex].dataset.category, true);
    });
  }

  /* ------------------------------------------------------------------------
     Кошик: логіка
     ------------------------------------------------------------------------ */
  const cartDrawer = $("#cart-drawer");
  const cartOverlay = $("#cart-overlay");
  const cartBody = $("#cart-body");
  const cartFoot = $("#cart-foot");
  const cartTitle = $("#cart-title");
  const cartFab = $("#cart-fab");
  const toast = $("#toast");
  const headerCartBtn = $("#cart-open");

  function cartCount() {
    let count = 0;
    cart.forEach((qty) => {
      count += qty;
    });
    return count;
  }

  function cartSubtotal() {
    let sum = 0;
    cart.forEach((qty, id) => {
      const item = BY_ID.get(id);
      if (item) sum += item.price * qty;
    });
    return sum;
  }

  function deliveryFee(method = orderMethod, subtotal = cartSubtotal()) {
    if (method !== "delivery") return 0;
    return subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  }

  function cartTotals(method = orderMethod) {
    const subtotal = cartSubtotal();
    const delivery = deliveryFee(method, subtotal);
    return { subtotal, delivery, total: subtotal + delivery };
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function bump(node) {
    if (!node) return;
    node.classList.remove("is-bump");
    void node.offsetWidth;
    node.classList.add("is-bump");
  }

  function updateCartUI() {
    const count = cartCount();
    $$("[data-cart-count]").forEach((node) => {
      node.textContent = String(count);
      node.hidden = count === 0;
    });

    if (headerCartBtn) {
      headerCartBtn.setAttribute(
        "aria-label",
        count === 0 ? "Відкрити кошик, товарів: 0" : `Відкрити кошик, товарів: ${count}`
      );
    }

    if (cartFab) {
      cartFab.hidden = count === 0;
      const total = cartTotals().total;
      $$("[data-cart-total]", cartFab).forEach((node) => {
        node.textContent = formatPrice(total);
      });
    }

    syncMenuControls();

    if (drawerOpen) {
      if (drawerView === "cart") {
        renderCartView();
      } else if (drawerView === "checkout") {
        updateCheckoutSummary();
      }
    }
  }

  function addToCart(id, silent) {
    const item = BY_ID.get(id);
    if (!item) return;
    cart.set(id, (cart.get(id) || 0) + 1);
    updateCartUI();
    bump(cartFab);
    bump(headerCartBtn);
    if (!silent) showToast(`Додано: ${item.name}`);
  }

  function changeCartQty(id, delta) {
    const nextQty = (cart.get(id) || 0) + delta;
    if (nextQty <= 0) {
      cart.delete(id);
    } else {
      cart.set(id, Math.min(nextQty, 20));
    }
    updateCartUI();
    bump(cartFab);
  }

  menuGrid.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add]");
    if (addBtn) {
      addToCart(addBtn.dataset.add);
      return;
    }
    const incBtn = event.target.closest("[data-inc]");
    if (incBtn) {
      changeCartQty(incBtn.dataset.inc, 1);
      return;
    }
    const decBtn = event.target.closest("[data-dec]");
    if (decBtn) {
      changeCartQty(decBtn.dataset.dec, -1);
    }
  });

  /* ------------------------------------------------------------------------
     Кошик: відмальовування шухляди
     ------------------------------------------------------------------------ */
  const TIME_LABELS = [
    ["asap", "Найближчий час · 25–40 хвилин"],
    ["12:00", "Сьогодні на 12:00"],
    ["13:00", "Сьогодні на 13:00"],
    ["14:00", "Сьогодні на 14:00"],
    ["15:00", "Сьогодні на 15:00"],
    ["16:00", "Сьогодні на 16:00"],
    ["17:00", "Сьогодні на 17:00"],
    ["18:00", "Сьогодні на 18:00"],
    ["19:00", "Сьогодні на 19:00"],
    ["20:00", "Сьогодні на 20:00"],
    ["21:00", "Сьогодні на 21:00"],
    ["21:30", "Сьогодні на 21:30"]
  ];

  const PAYMENT_LABELS = {
    card: "Карткою кур’єру",
    cash: "Готівкою кур’єру",
    "card-cafe": "Карткою в кафе",
    "cash-cafe": "Готівкою в кафе",
    online: "Онлайн-переказ на картку"
  };

  const checkoutState = {
    name: "",
    phone: "",
    address: "",
    time: "asap",
    payment: "card",
    comment: ""
  };

  function renderDrawer() {
    if (!drawerOpen) return;

    if (drawerView === "cart") {
      cartTitle.textContent = "Кошик";
      renderCartView();
    } else if (drawerView === "checkout") {
      if (cart.size === 0) {
        drawerView = "cart";
        cartTitle.textContent = "Кошик";
        renderCartView();
        return;
      }
      cartTitle.textContent = "Оформлення";
      renderCheckoutView();
    } else if (drawerView === "success") {
      cartTitle.textContent = "Замовлення прийнято";
      renderSuccessView();
    }

    if (cartBody) cartBody.scrollTop = 0;
  }

  function renderCartView() {
    const count = cartCount();
    if (count === 0) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty__icon" aria-hidden="true">🥐</span>
          <h3>Поки порожньо</h3>
          <p>Зазирніть до меню: сирники, свіжі круасани й кава вже чекають. Додайте щось — і повернемося до замовлення.</p>
          <button class="c-btn c-btn--primary" type="button" data-go-menu>Перейти до меню</button>
        </div>`;
      cartFoot.innerHTML = "";
      return;
    }

    const subtotal = cartSubtotal();
    const items = [];
    cart.forEach((qty, id) => {
      const item = BY_ID.get(id);
      if (item) items.push({ item, qty });
    });

    cartBody.innerHTML = `
      ${items
        .map(
          ({ item, qty }) => `
          <div class="cart-item" data-id="${item.id}">
            <span class="cart-item__art" aria-hidden="true">${item.emoji}</span>
            <div class="cart-item__info">
              <h4>${item.name}</h4>
              <p>${formatPrice(item.price)} · ${item.weight}</p>
              <div class="qty qty--small">
                <button class="qty__btn" type="button" data-cart-dec="${item.id}" aria-label="Зменшити: ${item.name}">−</button>
                <span class="qty__value">${qty}</span>
                <button class="qty__btn" type="button" data-cart-inc="${item.id}" aria-label="Збільшити: ${item.name}">+</button>
              </div>
            </div>
            <div class="cart-item__side">
              <span class="cart-item__price">${formatPrice(item.price * qty)}</span>
              <button class="cart-item__remove" type="button" data-cart-remove="${item.id}">Прибрати</button>
            </div>
          </div>`
        )
        .join("")}
      <div class="cart-summary">
        <div class="cart-summary__row">
          <span>${count} ${plural(count, "страва", "страви", "страв")}</span>
          <strong>${formatPrice(subtotal)}</strong>
        </div>
        <div class="cart-summary__row">
          <span>Доставка</span>
          <strong>${subtotal >= FREE_DELIVERY_FROM ? "безкоштовно" : `від ${formatPrice(DELIVERY_FEE)}`}</strong>
        </div>
        <p class="cart-summary__hint">
          ${
            subtotal >= FREE_DELIVERY_FROM
              ? "Доставка містом — безкоштовно. Або заберіть замовлення самі."
              : `До безкоштовної доставки не вистачає ${formatPrice(FREE_DELIVERY_FROM - subtotal)}. Самовивіз — завжди безкоштовно.`
          }
        </p>
      </div>`;

    cartFoot.innerHTML = `
      <div class="cart-foot__row">
        <span>Разом</span>
        <strong>${formatPrice(subtotal)}</strong>
      </div>
      <button class="c-btn c-btn--primary c-btn--full" type="button" data-checkout>Перейти до оформлення</button>`;
  }

  function methodOption(value, title, note, checked) {
    return `
      <label class="method-card">
        <input type="radio" name="method" value="${value}" ${checked ? "checked" : ""}>
        <strong>${title}</strong>
        <small>${note}</small>
      </label>`;
  }

  function renderCheckoutView() {
    const totals = cartTotals(orderMethod);
    const isDelivery = orderMethod === "delivery";

    cartBody.innerHTML = `
      <button class="cart-form__back c-btn c-btn--ghost" type="button" data-back-cart style="min-height:38px;padding:8px 16px;font-size:.78rem">← Назад до кошика</button>
      <h3 class="cart-form__title">Куди й коли привезти?</h3>
      <form class="cart-form" id="checkout-form" novalidate autocomplete="on">
        <div class="method-grid">
          ${methodOption("delivery", "Доставка", "25–40 хвилин", isDelivery)}
          ${methodOption("pickup", "Самовивіз", "вул. Лісова, 14", !isDelivery)}
        </div>

        <div class="field" data-address-field ${isDelivery ? "" : "hidden"}>
          <label for="co-address">Адреса <span aria-hidden="true">*</span></label>
          <input id="co-address" name="address" type="text" autocomplete="street-address" placeholder="Вулиця, будинок, квартира" value="${checkoutState.address}" ${isDelivery ? "required" : ""}>
          <span class="field__error">Вкажіть вулицю, будинок і квартиру</span>
        </div>

        <div class="field">
          <label for="co-name">Ім’я <span aria-hidden="true">*</span></label>
          <input id="co-name" name="name" type="text" autocomplete="name" placeholder="Як до вас звертатися" value="${checkoutState.name}" required>
          <span class="field__error">Напишіть, як до вас звертатися</span>
        </div>

        <div class="field">
          <label for="co-phone">Телефон <span aria-hidden="true">*</span></label>
          <input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 (__) ___-__-__" value="${checkoutState.phone}" required>
          <span class="field__error">Залиште телефон у форматі +380 (XX) XXX-XX-XX</span>
        </div>

        <div class="field">
          <label for="co-time">Коли приготувати <span aria-hidden="true">*</span></label>
          <select id="co-time" name="time" required>
            ${TIME_LABELS.map(
              ([value, label]) =>
                `<option value="${value}" ${checkoutState.time === value ? "selected" : ""}>${label}</option>`
            ).join("")}
          </select>
          <span class="field__error">Виберіть час</span>
        </div>

        <div class="field">
          <label for="co-payment">Оплата <span aria-hidden="true">*</span></label>
          <select id="co-payment" name="payment" required>
            ${Object.entries(PAYMENT_LABELS)
              .map(
                ([value, label]) =>
                  `<option value="${value}" ${checkoutState.payment === value ? "selected" : ""}>${label}</option>`
              )
              .join("")}
          </select>
          <span class="field__error">Виберіть спосіб оплати</span>
        </div>

        <div class="field">
          <label for="co-comment">Коментар до замовлення</label>
          <textarea id="co-comment" name="comment" rows="2" placeholder="Домофон, алергії, прибори...">${checkoutState.comment}</textarea>
        </div>

        <div class="cart-summary" id="checkout-summary">${checkoutSummaryHTML(totals, orderMethod)}</div>
        <p class="form-error" id="checkout-error" role="alert"></p>
      </form>`;

    cartFoot.innerHTML = `
      <div class="cart-foot__row">
        <span>До сплати</span>
        <strong data-checkout-total>${formatPrice(totals.total)}</strong>
      </div>
      <button class="c-btn c-btn--primary c-btn--full" type="button" data-place-order>Підтвердити замовлення</button>`;
  }

  function checkoutSummaryHTML(totals, method) {
    const count = cartCount();
    const deliveryText = method === "pickup" ? "безкоштовно (самовивіз)" : totals.delivery === 0 ? "безкоштовно" : formatPrice(totals.delivery);
    return `
      <div class="cart-summary__row">
        <span>${count} ${plural(count, "страва", "страви", "страв")}</span>
        <strong>${formatPrice(totals.subtotal)}</strong>
      </div>
      <div class="cart-summary__row">
        <span>${method === "pickup" ? "Самовивіз" : "Доставка"}</span>
        <strong>${deliveryText}</strong>
      </div>
      <div class="cart-summary__row cart-summary__row--total">
        <span>Разом</span>
        <strong>${formatPrice(totals.total)}</strong>
      </div>`;
  }

  function updateCheckoutSummary() {
    const summary = $("#checkout-summary");
    if (!summary) return;
    const totals = cartTotals(orderMethod);
    summary.innerHTML = checkoutSummaryHTML(totals, orderMethod);
    const totalNode = $("[data-checkout-total]");
    if (totalNode) totalNode.textContent = formatPrice(totals.total);
    const placeBtn = $("[data-place-order]");
    if (placeBtn) placeBtn.textContent = `Підтвердити замовлення · ${formatPrice(totals.total)}`;
  }

  function setDrawerView(view) {
    drawerView = view;
    renderDrawer();
    const focusTarget = view === "checkout" ? $("#co-name") : $("#cart-close");
    if (focusTarget) {
      window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 60);
    }
  }

  function renderSuccessView() {
    const order = lastOrder;
    if (!order) return;
    cartBody.innerHTML = `
      <div class="cart-success">
        <span class="cart-success__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 6.5"/></svg>
        </span>
        <span class="cart-success__num">Замовлення ${order.number}</span>
        <h3>Дякую, ${order.name}!</h3>
        <p>${order.method === "delivery" ? "Кур’єр уже збирає замовлення. Зателефонуємо для підтвердження." : "Чекаємо на вас на Лісовій, 14 — замовлення буде готове до вказаного часу."}</p>
        <dl class="cart-success__details">
          <div><dt>Спосіб</dt><dd>${order.methodLabel}</dd></div>
          ${order.address ? `<div><dt>Адреса</dt><dd>${order.address}</dd></div>` : ""}
          <div><dt>Коли</dt><dd>${order.timeLabel}</dd></div>
          <div><dt>Оплата</dt><dd>${order.paymentLabel}</dd></div>
          <div><dt>Телефон</dt><dd>${order.phone}</dd></div>
          <div><dt>Сума</dt><dd>${formatPrice(order.total)}</dd></div>
        </dl>
        <p>Це демо-режим: замовлення нікуди не надіслано. У робочій версії воно одразу прийшло б адміністратору в Telegram.</p>
      </div>`;
    cartFoot.innerHTML = `<button class="c-btn c-btn--primary c-btn--full" type="button" data-close-success>Чудово</button>`;
  }

  /* ------------------------------------------------------------------------
     Кошик: відкриття та закриття шухляди
     ------------------------------------------------------------------------ */
  function getFocusable() {
    return $$(
      'button:not([disabled]):not([hidden]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      cartDrawer
    ).filter((node) => node.offsetParent !== null || node === document.activeElement);
  }

  function openDrawer(view = "cart") {
    lastFocused = document.activeElement;
    drawerView = view;
    if (drawerOpen) {
      renderDrawer();
      return;
    }
    drawerOpen = true;
    window.clearTimeout(closeTimer);
    cartOverlay.hidden = false;
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    renderDrawer();
    requestAnimationFrame(() => {
      cartOverlay.classList.add("is-open");
      cartDrawer.classList.add("is-open");
    });
    window.setTimeout(() => {
      const closeBtn = $("#cart-close");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }, 80);
  }

  function closeDrawer(restoreFocus = true) {
    if (!drawerOpen) return;
    drawerOpen = false;
    cartOverlay.classList.remove("is-open");
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (!drawerOpen) {
        cartOverlay.hidden = true;
        if (drawerView === "success") drawerView = "cart";
      }
    }, reducedMotion.matches ? 0 : 480);
    if (restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  if (headerCartBtn) headerCartBtn.addEventListener("click", () => openDrawer("cart"));
  const fabOpen = $("#cart-fab-open");
  if (fabOpen) fabOpen.addEventListener("click", () => openDrawer("cart"));
  const cartClose = $("#cart-close");
  if (cartClose) cartClose.addEventListener("click", () => closeDrawer(true));
  cartOverlay.addEventListener("click", () => closeDrawer(true));

  document.addEventListener("keydown", (event) => {
    if (!drawerOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer(true);
      return;
    }
    if (event.key === "Tab") {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !cartDrawer.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !cartDrawer.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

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

  const countDigits = (value) => String(value || "").replace(/\D/g, "").length;

  /* ------------------------------------------------------------------------
     Кошик: обробники всередині шухляди
     ------------------------------------------------------------------------ */
  function collectCheckoutState() {
    const form = $("#checkout-form");
    if (!form) return;
    const data = new FormData(form);
    checkoutState.name = String(data.get("name") || "");
    checkoutState.phone = String(data.get("phone") || "");
    checkoutState.address = String(data.get("address") || "");
    checkoutState.time = String(data.get("time") || "asap");
    checkoutState.payment = String(data.get("payment") || "card");
    checkoutState.comment = String(data.get("comment") || "");
  }

  function validateCheckout() {
    const form = $("#checkout-form");
    if (!form) return false;
    collectCheckoutState();
    const rules = [];

    if (orderMethod === "delivery") {
      rules.push({ name: "address", test: (v) => v.trim().length >= 5 });
    }
    rules.push({ name: "name", test: (v) => v.trim().length >= 2 });
    rules.push({ name: "phone", test: (v) => countDigits(v) === 12 });
    rules.push({ name: "time", test: (v) => v !== "" });
    rules.push({ name: "payment", test: (v) => v !== "" });

    let firstInvalid = null;
    let valid = true;

    rules.forEach((rule) => {
      const field = form.elements[rule.name];
      if (!field) return;
      const ok = rule.test(String(field.value || ""));
      const wrapper = field.closest(".field");
      if (wrapper) wrapper.classList.toggle("is-invalid", !ok);
      field.setAttribute("aria-invalid", String(!ok));
      if (!ok) {
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    const errorBox = $("#checkout-error");
    if (!valid) {
      if (errorBox) {
        errorBox.textContent = "Перевірте виділені поля — без них не зможемо прийняти замовлення.";
        errorBox.classList.add("is-visible");
      }
      if (firstInvalid) firstInvalid.focus();
    } else if (errorBox) {
      errorBox.classList.remove("is-visible");
      errorBox.textContent = "";
    }
    return valid;
  }

  function placeOrder() {
    if (!validateCheckout()) return;
    const placeBtn = $("[data-place-order]");
    if (placeBtn) {
      placeBtn.disabled = true;
      placeBtn.textContent = "Оформлюємо замовлення…";
    }
    const totals = cartTotals(orderMethod);
    const timeEntry = TIME_LABELS.find(([value]) => value === checkoutState.time);
    const digits = checkoutState.phone.replace(/\D/g, "");
    const order = {
      number: `N-${String(Math.floor(1000 + Math.random() * 9000))}`,
      method: orderMethod,
      methodLabel: orderMethod === "delivery" ? "Доставка кур’єром" : "Самовивіз, вул. Лісова, 14",
      name: checkoutState.name.trim().split(/\s+/)[0],
      phone: formatPhone(digits),
      address: orderMethod === "delivery" ? checkoutState.address.trim() : "",
      timeLabel: timeEntry ? timeEntry[1] : checkoutState.time,
      paymentLabel: PAYMENT_LABELS[checkoutState.payment] || "Карткою кур’єру",
      total: totals.total,
      items: Array.from(cart.entries()).map(([id, qty]) => ({ id, qty }))
    };
    const delay = reducedMotion.matches ? 0 : 650;

    window.setTimeout(() => {
      lastOrder = order;
      cart.clear();
      orderMethod = "delivery";
      checkoutState.name = "";
      checkoutState.phone = "";
      checkoutState.address = "";
      checkoutState.time = "asap";
      checkoutState.payment = "card";
      checkoutState.comment = "";
      drawerView = "success";
      updateCartUI();
      renderDrawer();
      const focusTarget = $("#cart-close");
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, delay);
  }

  cartBody.addEventListener("click", (event) => {
    const target = event.target;

    const goMenu = target.closest("[data-go-menu]");
    if (goMenu) {
      closeDrawer(false);
      const menuSection = $("#menu");
      if (menuSection) {
        window.setTimeout(
          () => menuSection.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" }),
          reducedMotion.matches ? 0 : 260
        );
      }
      return;
    }

    const inc = target.closest("[data-cart-inc]");
    if (inc) {
      collectCheckoutState();
      changeCartQty(inc.dataset.cartInc, 1);
      return;
    }

    const dec = target.closest("[data-cart-dec]");
    if (dec) {
      collectCheckoutState();
      changeCartQty(dec.dataset.cartDec, -1);
      return;
    }

    const remove = target.closest("[data-cart-remove]");
    if (remove) {
      collectCheckoutState();
      cart.delete(remove.dataset.cartRemove);
      updateCartUI();
      bump(cartFab);
      return;
    }

    const back = target.closest("[data-back-cart]");
    if (back) {
      collectCheckoutState();
      drawerView = "cart";
      renderDrawer();
      const closeBtn = $("#cart-close");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
  });

  cartFoot.addEventListener("click", (event) => {
    const target = event.target;

    if (target.closest("[data-checkout]")) {
      orderMethod = "delivery";
      setDrawerView("checkout");
      return;
    }

    if (target.closest("[data-place-order]")) {
      placeOrder();
      return;
    }

    if (target.closest("[data-close-success]")) {
      drawerView = "cart";
      updateCartUI();
      closeDrawer(true);
    }
  });

  cartBody.addEventListener("change", (event) => {
    const target = event.target;
    if (target.name === "method") {
      collectCheckoutState();
      orderMethod = target.value === "pickup" ? "pickup" : "delivery";
      const addressField = $("[data-address-field]", cartBody);
      const addressInput = $("#co-address", cartBody);
      if (addressField && addressInput) {
        const isDelivery = orderMethod === "delivery";
        addressField.hidden = !isDelivery;
        addressInput.required = isDelivery;
        if (!isDelivery) {
          addressField.classList.remove("is-invalid");
          addressInput.removeAttribute("aria-invalid");
        }
      }
      updateCheckoutSummary();
      return;
    }
    const field = target.closest(".field");
    if (field && field.classList.contains("is-invalid")) {
      validateCheckoutField(target);
    }
  });

  function validateCheckoutField(field) {
    const name = field.name;
    const value = String(field.value || "");
    let ok = true;
    if (name === "address") ok = value.trim().length >= 5;
    if (name === "name") ok = value.trim().length >= 2;
    if (name === "phone") ok = countDigits(value) === 12;
    if (name === "time" || name === "payment") ok = value !== "";
    if (field.closest(".field")) field.closest(".field").classList.toggle("is-invalid", !ok);
    field.setAttribute("aria-invalid", String(!ok));
  }

  cartBody.addEventListener("input", (event) => {
    const target = event.target;
    if (target.name === "phone") {
      target.value = formatPhone(target.value);
    }
    if (target.closest(".field") && target.closest(".field").classList.contains("is-invalid")) {
      validateCheckoutField(target);
    }
    const errorBox = $("#checkout-error");
    if (errorBox) errorBox.classList.remove("is-visible");
  });

  cartBody.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    if (event.target.matches("input") && $("#checkout-form")) {
      event.preventDefault();
      placeOrder();
    }
  });

  /* ------------------------------------------------------------------------
     Бронювання столика
     ------------------------------------------------------------------------ */
  function initBooking() {
    const form = $("#booking-form");
    const success = $("#booking-success");
    if (!form || !success) return;

    const dateInput = form.elements.date;
    const timeSelect = form.elements.time;
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.textContent : "Забронювати столик";
    const successText = $("#booking-success-text");
    const successDate = $("#bk-success-date");
    const successTime = $("#bk-success-time");
    const successGuests = $("#bk-success-guests");

    const minDate = todayISO();
    dateInput.min = minDate;

    for (let hour = 8; hour <= 22; hour += 1) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 22 && minute > 0) break;
        const value = `${pad(hour)}:${pad(minute)}`;
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        timeSelect.appendChild(option);
      }
    }

    function formatBookingDate(iso) {
      const [y, m, d] = iso.split("-").map(Number);
      if (!y || !m || !d) return iso;
      return new Intl.DateTimeFormat("uk-UA", {
        day: "numeric",
        month: "long",
        weekday: "short"
      }).format(new Date(y, m - 1, d));
    }

    function guestsLabel(value) {
      if (value === "більше 8") return "Більше 8 гостей · банкет";
      const n = Number(value);
      return `${n} ${plural(n, "гість", "гості", "гостей")}`;
    }

    const fields = {
      name: { el: form.elements.name, test: (v) => v.trim().length >= 2 },
      phone: { el: form.elements.phone, test: (v) => countDigits(v) === 12 },
      date: { el: dateInput, test: (v) => Boolean(v) && v >= minDate },
      time: { el: timeSelect, test: (v) => v !== "" },
      guests: { el: form.elements.guests, test: (v) => v !== "" }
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
          error.textContent = String(dateInput.value) && dateInput.value < minDate ? "Ця дата вже минула — виберіть сьогодні або пізніше" : "Виберіть дату візиту";
        }
      }
      return ok;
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
      submitBtn.textContent = "Бронюємо…";

      window.setTimeout(
        () => {
          const name = form.elements.name.value.trim().split(/\s+/)[0];
          const dateLabel = formatBookingDate(dateInput.value);
          const timeLabel = timeSelect.value;
          const guests = guestsLabel(form.elements.guests.value);
          const wishes = form.elements.wishes.value.trim();

          successText.textContent = `Дякую, ${name}! Ми притримаємо столик: ${guests}.${wishes ? " Побажання передали адміністратору." : ""}`;
          successDate.textContent = dateLabel;
          successTime.textContent = timeLabel;
          successGuests.textContent = guests;

          form.hidden = true;
          success.hidden = false;
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
          success.scrollIntoView({
            behavior: reducedMotion.matches ? "auto" : "smooth",
            block: "nearest"
          });
        },
        reducedMotion.matches ? 0 : 550
      );
    });

    form.addEventListener("input", (event) => {
      const name = event.target.name;
      if (name === "phone") event.target.value = formatPhone(event.target.value);
      if (name in fields) {
        const wrapper = event.target.closest(".field");
        if (wrapper && wrapper.classList.contains("is-invalid")) validateField(name);
      }
    });

    form.addEventListener("change", (event) => {
      const name = event.target.name;
      if (name in fields) {
        const wrapper = event.target.closest(".field");
        if (wrapper && wrapper.classList.contains("is-invalid")) validateField(name);
      }
    });

    const resetBtn = $("#booking-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        dateInput.min = todayISO();
        $$(".field", form).forEach((field) => field.classList.remove("is-invalid"));
        $$("[aria-invalid]", form).forEach((field) => field.removeAttribute("aria-invalid"));
        success.hidden = true;
        form.hidden = false;
        form.elements.name.focus({ preventScroll: true });
        form.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Шапка та reveal-анімації
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = $("#cafe-header");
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
  renderMenu(activeCategory);
  updateCartUI();
  initBooking();
  initHeader();
  initReveal();
})();
