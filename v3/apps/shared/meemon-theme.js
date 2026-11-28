(function () {
  const path = location.pathname.toLowerCase();
  if (!path.startsWith("/v3/apps/")) return;

  const root = document.documentElement;
  const preferenceKey = "meemon:v3:theme";
  const paletteKey = "meemon:v3:palette";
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
  let palette = readPreference(paletteKey, paletteOptions, "purple-black");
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
    palette = readPreference(paletteKey, paletteOptions, "purple-black", palette);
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
