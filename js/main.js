/* ==========================================================================
   local.dev — логіка головної сторінки
   Чистий JavaScript без бібліотек: меню, анімації під час прокручування, підсвічування
   активного розділу та підстановка контактів із config.js.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = Object.assign(
    {
      telegramUsername: "Hyzep",
      telegramUrl: "https://t.me/Hyzep"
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

  initContacts();
  initHeader();
  initMenu();
  initReveal();
  initActiveNav();
  initSpotlight();
})();
