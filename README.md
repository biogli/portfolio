# local.dev — портфоліо веброзробника

Мінімалістичний темний сайт-портфоліо на чистих HTML, CSS і JavaScript — без збірки, фреймворків і зовнішніх CDN. Усередині: головна сторінка з послугами, процесом роботи, формою заявки та трьома живими демо-проєктами:

- **NORD** — сайт кафе з онлайн-меню, кошиком, оформленням замовлення й бронюванням столика;
- **APEX** — сайт детейлінг-студії з послугами, калькулятором вартості й записом;
- **КОНТУР** — сайт барбершопу з прайсом, майстрами, розкладом на 7 днів і записом у модальному вікні.

Усі шрифти (Unbounded, Manrope, Playfair Display) лежать локально в `assets/fonts/`, тому сайт працює без інтернету й швидко завантажується.

---

## Структура проєкту

```text
.
├── index.html                  # головна сторінка портфоліо
├── .gitignore                  # сторонні файли та outreach/ не потрапляють у репозиторій
├── .nojekyll                   # сайт роздається як статика, без обробки Jekyll
├── css/
│   ├── fonts.css               # підключення локальних шрифтів
│   └── style.css               # стилі головної
├── js/
│   ├── config.js               # контакти, посилання на Telegram, форма
│   └── main.js                 # меню, анімації, валідація форми
├── assets/
│   ├── favicon.svg
│   └── fonts/                  # woff2-файли шрифтів
├── demos/
│   ├── restaurant.html         # демо NORD (кафе)
│   ├── auto.html               # демо APEX (детейлінг)
│   ├── barber.html             # демо КОНТУР (барбершоп)
│   ├── css/
│   │   ├── restaurant.css
│   │   ├── auto.css
│   │   └── barber.css
│   └── js/
│       ├── restaurant.js
│       ├── auto.js
│       └── barber.js
├── outreach/                   # локальні робочі матеріали, у .gitignore (не публікуються)
│   ├── services.md             # пакети послуг і терміни
│   ├── messages.md             # шаблони перших повідомлень
│   └── audit_checklist.md      # швидкий аудит сайту за 2 хвилини
└── README.md
```

Це статичний сайт: щоб його опублікувати, достатньо залити файли в репозиторій. Збірка не потрібна.

---

## Як змінити контакти

Майже все змінюється в одному файлі — **`js/config.js`**:

```js
window.SITE_CONFIG = {
  // Нік у Telegram без символу @ (зараз — @Hyzep)
  telegramUsername: "Hyzep",

  // Повне посилання на Telegram (якщо порожньо — збереться з telegramUsername)
  telegramUrl: "https://t.me/Hyzep",

  // Адреса обробника форми. Поки порожньо — форма працює в демо-режимі
  formEndpoint: "",

  // Чи показувати позначку «форма в демо-режимі»
  demoMode: true
};
```

Після зміни:

1. `telegramUsername` і `telegramUrl` підставляться в усі посилання й підписи з `data-tg-link` / `data-tg-handle` на головній: шапка, hero, мобільне меню, блок контактів, підвал.
2. Якщо підключили надсилання форми (див. нижче) — вкажіть адресу в `formEndpoint` і поставте `demoMode: false`. Позначка про демо-режим зникне автоматично.
3. Якщо хочете змінити запасний текст `@Hyzep` і посилання в самому HTML (наприклад, для SEO або якщо JavaScript вимкнено), знайдіть `Hyzep` в `index.html` (і в `demos/auto.html`, якщо потрібно) та замініть вручну. Зазвичай достатньо лише `js/config.js`.

### Що ще можна змінити

| Що | Де |
| --- | --- |
| Тексти, заголовки, кейси, кроки процесу на головній | `index.html` |
| Кольори й відступи головної | змінні на початку `css/style.css` |
| Назва бренду `local.dev`, логотип у шапці | `index.html`, `js/main.js` (якщо потрібно) |
| Телефон, адреса, пошта в демо | `demos/restaurant.html`, `demos/auto.html`, `demos/barber.html` |
| Меню, ціни, послуги, розклад у демо | дані на початку `demos/js/restaurant.js`, `auto.js`, `barber.js` |
| Кольори демо | змінні `:root` у `demos/css/*.css` |

Демо-проєкти спеціально зроблені незалежними сторінками зі своїми стилями й скриптами — їх можна показувати як окремі роботи або замінювати на реальні проєкти.

---

## Локальний запуск

З кореневої папки проєкту виконайте:

```bash
python -m http.server 4173
```

І відкрийте в браузері:

```text
http://localhost:4173/
```

Підійде будь-який інший статичний сервер (`npx serve`, Live Server у VS Code тощо). Відкривати `index.html` подвійним кліком теж можна, але через локальний сервер ближче до реальних умов хостингу.

---

## Форма заявки й Telegram Bot API

Зараз форма на головній працює в **демо-режимі**: перевіряє поля, показує повідомлення про успіх, але нікуди не надсилає дані. Це безпечно й зручно для демонстрації.

Щоб заявки реально приходили в Telegram, є два шляхи.

### Варіант 1. Готова serverless-функція на Vercel (безкоштовно)

**Не можна зберігати токен бота в `js/config.js` чи будь-якому іншому файлі на фронтенді** — його побачить будь-який відвідувач. Токен має жити лише в змінних оточення на сервері.

1. Створіть бота через [@BotFather](https://t.me/BotFather) і скопіюйте токен.
2. Дізнайтеся `chat_id`:
   - напишіть боту будь-яке повідомлення й відкрийте `https://api.telegram.org/bot<ТОКЕН>/getUpdates` — у відповіді буде `message.chat.id`;
   - або напишіть боту [@userinfobot](https://t.me/userinfobot).
   - Для каналу додайте бота адміністратором і використайте `@ім’я_каналу` або числовий ID каналу.
3. Створіть у проєкті файл **`api/lead.js`**:

```js
const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { name = "", contact = "", topic = "", message = "", page = "" } = req.body || {};

  if (!String(name).trim() || !String(contact).trim() || !String(message).trim()) {
    return res.status(400).json({ ok: false, error: "Заповніть ім’я, контакт і повідомлення" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error("TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не задані");
    return res.status(500).json({ ok: false, error: "Server is not configured" });
  }

  const text = [
    "<b>Нова заявка із сайту</b>",
    "",
    `<b>Ім’я:</b> ${escapeHtml(name)}`,
    `<b>Контакт:</b> ${escapeHtml(contact)}`,
    `<b>Задача:</b> ${escapeHtml(topic)}`,
    `<b>Повідомлення:</b> ${escapeHtml(message)}`,
    page ? `<b>Сторінка:</b> ${escapeHtml(page)}` : ""
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.ok) {
      console.error("Telegram API error:", data);
      return res.status(502).json({ ok: false, error: "Telegram API error" });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(502).json({ ok: false, error: "Request failed" });
  }
};
```

4. Задеплойте проєкт на Vercel (див. розділ нижче) і додайте в налаштуваннях проєкту **Settings → Environment Variables**:

   | Змінна | Значення |
   | --- | --- |
   | `TELEGRAM_BOT_TOKEN` | токен від @BotFather |
   | `TELEGRAM_CHAT_ID` | ваш chat_id або `@канал` |

   Після додавання змінних зробіть **Redeploy**.
5. У `js/config.js` вкажіть:

```js
formEndpoint: "/api/lead",
demoMode: false
```

Готово: форма надішле JSON на `/api/lead`, функція перешле заявку в Telegram, а сайт покаже повідомлення про успіх.

> **Важливо:** GitHub Pages не вміє запускати серверний код. Якщо сайт лежить на GitHub Pages, використайте варіант 2 або проксі на Vercel/Netlify.

### Варіант 2. Без свого сервера — Formspree / Getform / FormSubmit

Підійдуть будь-які сервіси, що приймають POST із JSON і пересилають заявки на пошту (у деяких є й інтеграція з Telegram):

1. Зареєструйтеся, наприклад, у [Formspree](https://formspree.io/) або [Getform](https://getform.io/).
2. Створіть форму й скопіюйте її endpoint, наприклад `https://formspree.io/f/xxxxxxxx`.
3. Вставте адресу в `formEndpoint` у `js/config.js` і поставте `demoMode: false`.

Корисно знати:

- Formspree на безкоштовному тарифі зазвичай вимагає підтвердити email під час першої заявки.
- Ліміти безкоштовних тарифів і наявність Telegram-інтеграції залежать від сервісу — перевіряйте умови.
- Для продакшену варто додати захист від спаму: honeypot-поле у формі вже є, за бажання додатково підключіть reCAPTCHA / Turnstile або rate limiting.

---

## Деплой на GitHub Pages

GitHub Pages безкоштовно роздає статичні сайти. Оскільки всі шляхи в проєкті відносні, сайт працюватиме й у підпапці `https://username.github.io/repo-name/`.

1. Створіть репозиторій на GitHub (публічний — на безкоштовному тарифі Pages доступний лише для публічних репозиторіїв).
2. Завантажте файли проєкту в корінь гілки `main`:
   ```bash
   git init
   git add .
   git commit -m "Портфоліо: головна та три демо"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```
   Або просто завантажте файли через веб-інтерфейс GitHub (**Add file → Upload files**).
3. Відкрийте репозиторій → **Settings → Pages**.
4. У блоці **Build and deployment** виберіть:
   - **Source:** `Deploy from a branch`;
   - **Branch:** `main`, папка `/ (root)`;
   - натисніть **Save**.
5. Через 1–2 хвилини сайт буде доступний за адресою:
   ```text
   https://USERNAME.github.io/REPO/
   ```
6. Якщо потрібно, додайте файл `.nojekyll` у корінь (порожній файл), щоб GitHub не обробляв сайт через Jekyll. Для поточної структури це не обов’язково, але корисно на майбутнє.

Оновлення сайту: внесіть зміни, зробіть `git commit` і `git push` у `main` — Pages оновиться автоматично.

> Форма на GitHub Pages працює лише через зовнішній обробник (Formspree/Getform) — серверна функція `/api/lead` запрацює після деплою на Vercel.

---

## Деплой на Vercel

Vercel безкоштовно роздає статику й запускає serverless-функції з папки `api/`.

### Через сайт Vercel (рекомендовано)

1. Завантажте проєкт у репозиторій GitHub (або GitLab / Bitbucket).
2. Зайдіть на [vercel.com](https://vercel.com/) → **Add New… → Project** й імпортуйте репозиторій.
3. Налаштування проєкту:
   - **Framework Preset:** `Other`;
   - **Root Directory:** `./` (корінь репозиторію);
   - **Build Command:** залиште порожнім;
   - **Output Directory:** залиште порожнім або `.`.
4. Натисніть **Deploy**.
5. Якщо підключаєте Telegram-форму, додайте змінні оточення `TELEGRAM_BOT_TOKEN` і `TELEGRAM_CHAT_ID` у **Settings → Environment Variables** і зробіть **Redeploy**.
6. Сайт буде доступний на `https://your-project.vercel.app/`. Кожен `git push` в основну гілку автоматично оновлює продакшен, а пул-реквести отримують власні preview-посилання.

### Через командний рядок

```bash
npm i -g vercel
vercel
```

Далі дотримуйтесь підказок майстра. Для публікації в продакшен:

```bash
vercel --prod
```

Змінні оточення можна задати й із термінала:

```bash
vercel env add TELEGRAM_BOT_TOKEN
vercel env add TELEGRAM_CHAT_ID
```

Після додавання змінних виконайте `vercel --prod` ще раз.

---

## Деплой на Netlify (коротко)

Netlify теж підійде:

1. **Add new site → Import an existing project**, виберіть репозиторій.
2. Build command — порожньо, Publish directory — `.`.
3. Для форми без свого сервера використовуйте Formspree/Getform. Якщо потрібна саме функція Netlify, перенесіть логіку з `api/lead.js` у `netlify/functions/lead.js` (формат `exports.handler = async (event) => ({ statusCode, body })`) і проксуйте шлях:
   ```toml
   # netlify.toml
   [[redirects]]
     from = "/api/lead"
     to = "/.netlify/functions/lead"
     status = 200
     force = true
   ```
   Змінні оточення `TELEGRAM_BOT_TOKEN` і `TELEGRAM_CHAT_ID` задаються в **Site configuration → Environment variables**.

---

## Як усе влаштовано

### Головна

- Темна тема, один акцентний колір, локальні варіативні шрифти.
- Секції: hero → «Чим допомагаю бізнесу» → демо-проєкти → процес із 4 кроків → контакти й форма → підвал.
- Плавні появи блоків під час прокручування (`IntersectionObserver`), липка шапка, мобільне меню, активний пункт навігації.
- Анімації вимикаються за `prefers-reduced-motion: reduce`.
- Форма валідується на клієнті, є honeypot-поле й зрозумілі повідомлення про помилки.

### Демо-проєкти

Усі три демо повністю інтерактивні й працюють автономно:

| Демо | Що вміє | Файли |
| --- | --- | --- |
| **NORD** (кафе) | Меню з 5 категорій, додавання страв, кошик-шухляда, доставка/самовивіз, слоти часу, оформлення замовлення, бронювання столика | `demos/restaurant.html`, `demos/css/restaurant.css`, `demos/js/restaurant.js` |
| **APEX** (детейлінг) | 6 послуг, вибір класу авто й стану, мультивибір послуг, знижка за комплекс, розрахунок вартості й часу, запис із розрахунком | `demos/auto.html`, `demos/css/auto.css`, `demos/js/auto.js` |
| **КОНТУР** (барбершоп) | 8 послуг, 3 майстри, розклад на 7 днів із зайнятими слотами й вихідними, найближче вікно, запис у модальному вікні з фокус-трапом | `demos/barber.html`, `demos/css/barber.css`, `demos/js/barber.js` |

Важливо: демо-замовлення й записи **не надсилаються на сервер** і не зберігаються після перезавантаження сторінки — це вітрина інтерфейсів і логіки. Для реального бізнесу кожен демо-сайт потрібно підключити до свого бекенду, CRM або Telegram-бота.

---

## Чек-ліст перед публікацією

- [ ] У `js/config.js` замінено `telegramUsername` і `telegramUrl` на реальні.
- [ ] Перевірено телефон, адресу й пошту в демо (`demos/*.html`) — зараз там вигадані дані.
- [ ] Форма протестована: з порожнім `formEndpoint` працює демо-режим, із підключеним — заявка приходить у Telegram/на пошту.
- [ ] Токен бота не потрапив у репозиторій і в клієнтський JavaScript.
- [ ] Сторінка відкрита на телефоні (ширина 360–390 px): немає горизонтального прокручування, меню й модальні вікна працюють.
- [ ] Перевірено всі три демо на десктопі й мобільному.
- [ ] (Опційно) додано favicon, Open Graph-теги й аналітику.

---

## Технології

- HTML5, CSS3 (custom properties, grid, clamp, `:has()`), JavaScript ES2017+ без залежностей.
- Шрифти: [Unbounded](https://fonts.google.com/specimen/Unbounded), [Manrope](https://fonts.google.com/specimen/Manrope), [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) — поширюються за ліцензією SIL Open Font License і лежать локально в `assets/fonts/`.
- Іконки та ілюстрації — inline SVG, CSS-градієнти й емодзі; растрових зображень немає.
- Хостинг: GitHub Pages, Vercel, Netlify або будь-який статичний сервер.
