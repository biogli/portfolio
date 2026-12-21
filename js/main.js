/* ==========================================================================
   local.dev — логіка головної сторінки
   Чистий JavaScript без бібліотек: меню, анімації під час прокручування, підсвічування
   активного розділу, валідація форми та підстановка контактів із config.js.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = Object.assign(
    {
      telegramUsername: "Hyzep",
      telegramUrl: "https://t.me/Hyzep",
      formEndpoint: "",
      demoMode: true
    },
    window.SITE_CONFIG || {}
  );

  var $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };

  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     Контакти з js/config.js
     ------------------------------------------------------------------------ */
  function initContacts() {
    var username = String(cfg.telegramUsername || "").replace(/^@+/, "").trim();
    var telegramUrl = String(cfg.telegramUrl || "").trim();

    if (!telegramUrl && username) {
      telegramUrl = "https://t.me/" + username;
    }

    if (telegramUrl) {
      $$("[data-tg-link]").forEach(function (link) {
        link.href = telegramUrl;
      });
    }

    if (username) {
      $$("[data-tg-handle]").forEach(function (node) {
        node.textContent = "@" + username;
      });
    }

    var demoNote = $("[data-demo-note]");
    if (demoNote) {
      var showDemoNote = cfg.demoMode !== false && !cfg.formEndpoint;
      demoNote.classList.toggle("is-hidden", !showDemoNote);
    }
  }

  /* ------------------------------------------------------------------------
     Шапка: фон і тінь після прокручування
     ------------------------------------------------------------------------ */
  function initHeader() {
    var header = $("#site-header");
    if (!header) return;

    var ticking = false;

    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    update();
  }

  /* ------------------------------------------------------------------------
     Мобільне меню
     ------------------------------------------------------------------------ */
  function initMenu() {
    var burger = $(".burger");
    var nav = $("#primary-nav");
    if (!burger || !nav) return;

    var firstLink = $("a", nav);

    function setMenu(open, returnFocus) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      document.body.classList.toggle("is-locked", open);

      if (open) {
        window.setTimeout(
          function () {
            if (firstLink) firstLink.focus({ preventScroll: true });
          },
          reducedMotion.matches ? 0 : 180
        );
      } else if (returnFocus) {
        burger.focus({ preventScroll: true });
      }
    }

    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true", false);
    });

    nav.addEventListener("click", function (event) {
      if (!event.target.closest("a")) return;
      if (window.matchMedia("(max-width: 900px)").matches) {
        setMenu(false, true);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false, true);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && nav.classList.contains("is-open")) {
        setMenu(false, false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Плавна поява блоків під час прокручування
     ------------------------------------------------------------------------ */
  function initReveal() {
    var items = $$("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ------------------------------------------------------------------------
     Активний пункт меню під час прокручування
     ------------------------------------------------------------------------ */
  function initActiveNav() {
    var links = $$(".nav__link");
    if (!links.length || !("IntersectionObserver" in window)) return;

    var sections = links
      .map(function (link) {
        return $(link.getAttribute("href"));
      })
      .filter(Boolean);

    var hero = $("#top");
    if (hero) sections.unshift(hero);

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          links.forEach(function (link) {
            var isActive = link.getAttribute("href") === "#" + entry.target.id;
            link.classList.toggle("is-active", isActive);
            if (isActive) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     М’яке світіння, що слідує за курсором у картках послуг
     ------------------------------------------------------------------------ */
  function initSpotlight() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    $$(".service-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", event.clientX - rect.left + "px");
        card.style.setProperty("--my", event.clientY - rect.top + "px");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Форма зворотного зв’язку
     ------------------------------------------------------------------------ */
  function initContactForm() {
    var form = $("#contact-form");
    if (!form) return;

    var status = $("#form-status");
    var submitBtn = $('button[type="submit"]', form);
    var submitLabel = $(".btn__label", submitBtn);
    var defaultLabel = submitLabel ? submitLabel.textContent : "Надіслати заявку";
    var honeypot = form.elements.company;

    var fields = {
      name: {
        el: form.elements.name,
        test: function (value) {
          return value.trim().length >= 2;
        }
      },
      contact: {
        el: form.elements.contact,
        test: function (value) {
          return value.trim().length >= 3;
        }
      },
      topic: {
        el: form.elements.topic,
        test: function (value) {
          return value !== "";
        }
      },
      message: {
        el: form.elements.message,
        test: function (value) {
          return value.trim().length >= 10;
        }
      },
      consent: {
        el: form.elements.consent,
        test: function (_value, el) {
          return el.checked;
        }
      }
    };

    function wrapperOf(name) {
      var field = fields[name];
      return field.el.closest(name === "consent" ? ".checkbox" : ".field");
    }

    function validateField(name) {
      var field = fields[name];
      var isValid = field.test(field.el.value, field.el);
      var wrapper = wrapperOf(name);

      if (wrapper) wrapper.classList.toggle("is-invalid", !isValid);
      field.el.setAttribute("aria-invalid", String(!isValid));

      return isValid;
    }

    function clearErrors() {
      Object.keys(fields).forEach(function (name) {
        var wrapper = wrapperOf(name);
        if (wrapper) wrapper.classList.remove("is-invalid");
        fields[name].el.removeAttribute("aria-invalid");
      });
    }

    function hideStatus() {
      if (!status) return;
      status.hidden = true;
      status.className = "form-status";
      status.textContent = "";
    }

    function showStatus(type, message) {
      if (!status) return;
      status.hidden = false;
      status.className = "form-status is-" + type;
      status.textContent = message;

      if (typeof status.scrollIntoView === "function") {
        status.scrollIntoView({
          block: "nearest",
          behavior: reducedMotion.matches ? "auto" : "smooth"
        });
      }
    }

    function setLoading(loading) {
      submitBtn.disabled = loading;
      submitBtn.classList.toggle("is-loading", loading);
      form.setAttribute("aria-busy", String(loading));
      if (submitLabel) {
        submitLabel.textContent = loading ? "Надсилаю…" : defaultLabel;
      }
    }

    function wait(ms) {
      return new Promise(function (resolve) {
        window.setTimeout(resolve, ms);
      });
    }

    /*
      КУДИ ПІДКЛЮЧИТИ НАДСИЛАННЯ В TELEGRAM BOT API
      ---------------------------------------------------------------
      1. Створіть бота через @BotFather і отримайте токен.
      2. Дізнайтеся chat_id потрібного чату або каналу (наприклад, через @userinfobot
         чи метод getUpdates).
      3. НЕ зберігайте токен у цьому файлі: будь-який відвідувач побачить його у вихідному коді.
         Натомість зробіть маленьку serverless-функцію (Vercel / Netlify /
         Cloudflare Workers), яка зберігає токен у змінних оточення:

           // api/lead.js (приклад для Vercel)
           export default async function handler(req, res) {
             if (req.method !== "POST") return res.status(405).end();
             const { name, contact, topic, message } = req.body || {};
             const text = [
               "<b>Нова заявка з сайту</b>",
               "Ім’я: " + escapeHtml(name),
               "Контакт: " + escapeHtml(contact),
               "Задача: " + escapeHtml(topic),
               "Повідомлення: " + escapeHtml(message)
             ].join("\n");
             const token = process.env.TELEGRAM_BOT_TOKEN;
             const chatId = process.env.TELEGRAM_CHAT_ID;
             const response = await fetch(
               "https://api.telegram.org/bot" + token + "/sendMessage",
               {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: "HTML" })
               }
             );
             return res.status(response.ok ? 200 : 502).json({ ok: response.ok });
           }

         Потім укажіть "/api/lead" у полі formEndpoint у js/config.js.
         Готовий приклад і функцію escapeHtml шукайте в README.md.

      4. Альтернатива без власного сервера — Formspree, Getform, FormSubmit тощо.
         Вставте їхні URL у formEndpoint, і вони самі перешлють заявку на пошту
         або в Telegram (якщо сервіс це підтримує).

      Поки formEndpoint порожній, форма працює як заглушка: показує успішну
      відповідь, але нікуди не надсилає дані.
    */
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      hideStatus();

      var firstInvalid = null;
      var allValid = true;

      Object.keys(fields).forEach(function (name) {
        var isValid = validateField(name);
        if (!isValid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = fields[name].el;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Приховане поле заповнюють лише боти — тихо вдаємо, що все гаразд
      if (honeypot && honeypot.value.trim() !== "") {
        clearErrors();
        form.reset();
        showStatus("success", "Дякую! Заявку прийнято.");
        return;
      }

      var payload = {
        name: form.elements.name.value.trim(),
        contact: form.elements.contact.value.trim(),
        topic: form.elements.topic.value,
        message: form.elements.message.value.trim(),
        consent: true,
        page: window.location.href,
        sentAt: new Date().toISOString()
      };

      setLoading(true);

      try {
        if (cfg.formEndpoint) {
          var controller = new AbortController();
          var timer = window.setTimeout(function () {
            controller.abort();
          }, 12000);

          var response = await fetch(cfg.formEndpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify(payload),
            signal: controller.signal
          });

          window.clearTimeout(timer);

          if (!response.ok) {
            throw new Error("Request failed: " + response.status);
          }

          clearErrors();
          form.reset();
          showStatus("success", "Дякую! Заявку надіслано — відповім найближчим часом.");
        } else {
          // Демо-режим: імітуємо надсилання, щоб можна було перевірити сценарій
          await wait(650);
          clearErrors();
          form.reset();
          showStatus(
            "success",
            "Дякую! Так заявка виглядатиме після підключення. Зараз це демо-режим: дані нікуди не надіслано. Написати напряму можна в Telegram."
          );
        }
      } catch (error) {
        showStatus(
          "error",
          "Не вдалося надіслати заявку. Спробуйте ще раз або напишіть у Telegram — так точно не загубимося."
        );
      } finally {
        setLoading(false);
      }
    });

    form.addEventListener("input", function (event) {
      var name = event.target.name;
      if (name in fields) {
        var wrapper = wrapperOf(name);
        if (wrapper && wrapper.classList.contains("is-invalid")) {
          validateField(name);
        }
      }
      if (status && !status.hidden) hideStatus();
    });

    form.addEventListener("change", function (event) {
      var name = event.target.name;
      if ((name === "topic" || name === "consent") && wrapperOf(name).classList.contains("is-invalid")) {
        validateField(name);
      }
    });

    form.addEventListener(
      "blur",
      function (event) {
        var name = event.target.name;
        if (!(name in fields) || name === "consent") return;
        if (String(event.target.value || "").trim() !== "") {
          validateField(name);
        }
      },
      true
    );
  }

  initContacts();
  initHeader();
  initMenu();
  initReveal();
  initActiveNav();
  initSpotlight();
  initContactForm();
})();
