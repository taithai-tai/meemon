(function () {
  const path = location.pathname.toLowerCase();
  if (!path.startsWith("/v3/apps/")) return;

  const root = document.documentElement;
  const preferenceKey = "meemon:v3:theme";
  const paletteKey = "meemon:v3:palette";
  const defaultPalette = "purple-orange";
  const appearanceOptions = { system: "ตามระบบ", light: "สว่าง", dark: "มืด" };
  const paletteOptions = { "purple-black": "ม่วง–ดำ", "purple-gold": "ม่วง–เหลือง", "purple-orange": "ม่วง–ส้ม", "purple-white": "ม่วง–ขาว" };
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const standaloneApps = [
    ["/color2026/", "calendar"],
    ["/how%20to/", "guide"],
    ["/nfcv.2/lucky%20day/", "fortune-day"],
    ["/nfcv.2/home/", "fortune-home"],
    ["/nfcv.2/seimsee/", "seimsee"],
    ["/nfcv.2/wood/", "wood"],
    ["/nfcv.2/number/", "number"],
    ["/nfcv.2/taro/", "tarot"],
    ["/card/wallpaper/", "wallpapers"],
    ["/app/", "account"],
    ["/openday/", "wallet-day"],
  ];
  const section = standaloneApps.find(([prefix]) => path.startsWith(`/v3/apps${prefix}`));
  root.dataset.meemonLegacy = section ? section[1] : "app";

  function readPreference(key, options, fallback, current = fallback) {
    try {
      const saved = localStorage.getItem(key);
      return Object.hasOwn(options, saved) ? saved : fallback;
    } catch {
      return current;
    }
  }

  let appearance = readPreference(preferenceKey, appearanceOptions, "dark");
  let palette = readPreference(paletteKey, paletteOptions, defaultPalette);
  function applyTheme() {
    root.dataset.theme = appearance;
    root.dataset.palette = palette;
    root.dataset.meemonTheme = appearance !== "system"
      ? appearance
      : systemTheme.matches ? "dark" : "light";
  }

  applyTheme();
  if (systemTheme.addEventListener) systemTheme.addEventListener("change", applyTheme);
  else systemTheme.addListener?.(applyTheme);

  if (!document.body) return;

  const settings = document.createElement("details");
  settings.className = "meemon-app-theme";
  const summary = document.createElement("summary");
  summary.textContent = "ธีม";
  settings.appendChild(summary);
  const panel = document.createElement("div");
  panel.className = "meemon-app-theme-panel theme-picker-panel";
  settings.appendChild(panel);

  function addGroup(title, key, options, current, select) {
    const group = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = title;
    group.appendChild(legend);
    const choices = document.createElement("div");
    const isPalette = key === paletteKey;
    choices.className = isPalette ? "theme-picker-options theme-picker-pairs" : "theme-picker-options";
    group.appendChild(choices);
    for (const [value, text] of Object.entries(options)) {
      const label = document.createElement("label");
      label.className = "theme-choice";
      label.dataset[isPalette ? "paletteOption" : "appearanceOption"] = value;
      const control = document.createElement("input");
      control.type = "radio";
      control.name = key;
      control.value = value;
      control.checked = value === current;
      control.addEventListener("change", () => {
        if (!control.checked) return;
        select(value);
        applyTheme();
        try {
          localStorage.setItem(key, value);
        } catch {
          // The current page still updates in webviews without storage.
        }
      });
      const surface = document.createElement("span");
      surface.className = "theme-choice-surface";
      const mark = document.createElement("span");
      mark.className = "theme-choice-mark";
      mark.setAttribute("aria-hidden", "true");
      const caption = document.createElement("span");
      caption.className = "theme-choice-label";
      caption.textContent = text;
      const check = document.createElement("span");
      check.className = "theme-choice-check";
      check.setAttribute("aria-hidden", "true");
      surface.append(mark, caption, check);
      label.append(control, surface);
      choices.appendChild(label);
    }
    panel.appendChild(group);
  }

  addGroup("ความสว่าง", preferenceKey, appearanceOptions, appearance, (value) => { appearance = value; });
  addGroup("คู่สี", paletteKey, paletteOptions, palette, (value) => { palette = value; });

  function dismissOutside(event) {
    if (!settings.contains(event.target)) settings.open = false;
  }

  settings.addEventListener("toggle", () => {
    if (settings.open) document.addEventListener("pointerdown", dismissOutside);
    else document.removeEventListener("pointerdown", dismissOutside);
  });
  settings.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !settings.contains(event.relatedTarget)) settings.open = false;
  });
  settings.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && settings.open) {
      event.preventDefault();
      event.stopPropagation();
      settings.open = false;
      summary.focus();
    }
  });

  function refreshSettings() {
    appearance = readPreference(preferenceKey, appearanceOptions, "dark", appearance);
    palette = readPreference(paletteKey, paletteOptions, defaultPalette, palette);
    applyTheme();
    for (const control of panel.querySelectorAll("input")) {
      control.checked = control.value === (control.name === preferenceKey ? appearance : palette);
    }
  }
  window.addEventListener("storage", (event) => {
    if (event.key === preferenceKey || event.key === paletteKey || event.key === null) refreshSettings();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refreshSettings();
  });

  const stableShells = [
    ".meemon-utility-panel", ".app-shell", ".page", ".app", ".archive-linked-shell",
    ".v3-auth-card", ".v3-line-card", ".v3-account-hub", ".v3-contact-shell",
    ".v3-guide-layout", ".fortune-navigation-bar", "header",
  ];
  const shell = document.querySelector("body > :is(" + stableShells.join(", ") + ")")
    || (document.body.dataset.meemonLifestyle === "card-app" ? document.getElementById("app") : null);
  (shell || document.body).prepend(settings);

  function addAppIdentity() {
    let route = path.slice("/v3/apps".length).replace(/^\/meemon\//, "/");
    try {
      route = decodeURI(route);
    } catch {
      // Keep the encoded pathname when its escapes are malformed.
    }
    if (/(?:^|\/)(?:token|recover)(?:\.html)?\/?$/.test(route) ||
        route === "/lucky draw/login.html" || document.querySelector('meta[http-equiv="refresh" i]')) return;

    const appIcons = [
      ["/nfcv.2/taro/1/", "tarot-one.png"],
      ["/nfcv.2/taro/3/", "tarot-three.png"],
      ["/nfcv.2/taro/10/", "tarot-ten.png"],
      ["/nfcv.2/seimsee/", "seimsee.png"],
      ["/nfcv.2/wood/", "jiaobei.png"],
      ["/nfcv.2/number/", "lucky-number.png"],
      ["/nfcv.2/lucky day/", "daily.png"],
      ["/nfcv.2/home/", "thai-enamel/raised/fortune.webp"],
      ["/color2026/", "colors-2026.png"],
      ["/how to/", "wallet-guide.png"],
      ["/openday/", "wallet-opening.png"],
      ["/วันเปิดกระเป๋า/", "wallet-opening.png"],
      ["/pony/", "horse.png"],
      ["/card/wallpaper/", "thai-enamel/raised/wallpaper.webp"],
      ["/card/home/", "fortune.png"],
      ["/contact/", "contact.png"],
      ["/home/", "thai-enamel/raised/shop.webp"],
      ["/lucky draw/", "archive.png"],
    ];
    const asset = route === "/app/test1.html" ? "incense.png" :
      appIcons.find(([prefix]) => route.startsWith(prefix) || route === prefix.slice(0, -1))?.[1] ?? "archive.png";
    const source = (route === "/app" || route.startsWith("/app/")) && route !== "/app/test1.html"
      ? "/v3/assets/brand/mark.svg"
      : `/v3/assets/app-icons/${asset}`;

    function arrive() {
      if (window.MeemonAppLaunch) window.MeemonAppLaunch.arrive(location.pathname);
      else window.addEventListener("meemonapplaunchready", () => window.MeemonAppLaunch?.arrive(location.pathname), { once: true });
    }

    function findTitle(selector) {
      return Array.from(document.querySelectorAll(selector)).find((title) =>
        title.textContent.trim() && !title.closest('[hidden], [inert], [aria-hidden="true"]') &&
        title.getClientRects().length && getComputedStyle(title).visibility === "visible");
    }

    function mountIdentity() {
      const title = findTitle('h1, [role="heading"][aria-level="1"]') ?? findTitle(
        '.title-main, .hero-title, .header-title, .view.active h2, .view-section.active h2, main header h2, #root h2, [data-v3-screen="shop-legacy"] .header-logo .logo-text',
      );
      if (!title) return false;
      const previous = title.previousElementSibling;
      const precedingImage = previous?.matches("img") ? previous : previous?.querySelector("img");
      const matchingImage = precedingImage?.src === new URL(source, location.href).href;
      const icon = matchingImage ? precedingImage : document.createElement("img");
      icon.setAttribute("data-meemon-app-target", "");
      if (!matchingImage) {
        icon.className = "meemon-legacy-app-icon";
        icon.classList.toggle("is-centered", getComputedStyle(title).textAlign === "center");
        icon.src = source;
        icon.alt = "";
        icon.width = 64;
        icon.height = 64;
        icon.decoding = "async";
        title.before(icon);
      }
      arrive();
      return true;
    }

    if (mountIdentity()) return;
    // A few apps render their first title from a deferred module or token check.
    const observer = new MutationObserver(() => {
      if (mountIdentity()) {
        observer.disconnect();
        clearTimeout(timeout);
      }
    });
    const timeout = setTimeout(() => observer.disconnect(), 5000);
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class", "style"] });
  }

  addAppIdentity();
  for (const link of document.querySelectorAll('a[href="/v3/"], a[href^="/v3/#"]')) {
    const image = link.querySelector('img[src="/v3/assets/brand/mark.svg"]');
    if (!image) continue;
    link.dataset.meemonAppLaunch = "home";
    link.dataset.meemonAppIcon = "/v3/assets/brand/mark.svg";
    link.dataset.meemonAppLabel = "Meemon";
    image.setAttribute("data-meemon-app-icon-image", "");
  }
  for (const link of document.querySelectorAll("a.icon-button[href], a.feature-card[href], a.archive-linked-choice[href]")) {
    const image = link.querySelector("img");
    if (!image) continue;
    const destination = new URL(link.href, location.href);
    const art = new URL(image.currentSrc || image.src, location.href);
    if (destination.origin !== location.origin || art.origin !== location.origin ||
        !destination.pathname.startsWith("/v3/") || destination.pathname === location.pathname ||
        !/^\/v3\/(?:assets\/app-icons\/|apps\/NFCV\.2\/Pictures\/)/.test(art.pathname)) continue;
    link.setAttribute("data-meemon-app-launch", "");
    link.dataset.meemonAppIcon = art.pathname;
    link.dataset.meemonAppLabel = (link.getAttribute("aria-label") || link.textContent || image.alt).trim().replace(/\s+/g, " ");
    image.setAttribute("data-meemon-app-icon-image", "");
  }

  const sky = document.createElement("div");
  sky.className = "meemon-v3-legacy-sky";
  sky.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 64; index += 1) {
    const star = document.createElement("i");
    star.style.setProperty("--star-x", `${(index * 47 + 11) % 101}%`);
    star.style.setProperty("--star-y", `${(index * 73 + 7) % 103}%`);
    star.style.setProperty("--star-size", `${1 + ((index * 29) % 4) * 0.55}px`);
    star.style.setProperty("--star-period", `${3.6 + ((index * 31) % 43) / 10}s`);
    star.style.setProperty("--star-delay", `-${((index * 17) % 67) / 10}s`);
    sky.appendChild(star);
  }
  document.body.appendChild(sky);
})();
