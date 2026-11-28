(function () {
  const storageKey = "meemon:v3:app-launch";
  const root = document.documentElement;
  const aliases = {
    "/v3/wallpapers": "/v3/apps/card/wallpaper",
    "/v3/fortune/seimsee": "/v3/apps/nfcv.2/seimsee",
    "/v3/fortune/jiaobei": "/v3/apps/nfcv.2/wood",
    "/v3/fortune/lucky-number": "/v3/apps/nfcv.2/number",
    "/v3/fortune/daily": "/v3/apps/nfcv.2/lucky day",
    "/v3/fortune/colors-2026": "/v3/apps/color2026",
    "/v3/rituals/wallet-opening": "/v3/apps/openday",
    "/v3/rituals/horse-chant": "/v3/apps/pony",
    "/v3/rituals/incense": "/v3/apps/app/test1.html",
    "/v3/rituals/wallet-guide": "/v3/apps/how to",
    "/v3/contact": "/v3/apps/contact",
  };

  function routeKey(pathname) {
    try {
      const key = decodeURIComponent(pathname).toLowerCase().replace(/\/$/, "")
        .replace(/\/(?:index|token)\.html$/, "");
      return aliases[key] || key;
    } catch {
      return "";
    }
  }

  function iconPath(value) {
    try {
      const url = new URL(value, location.href);
      const allowed = /^\/v3\/(?:assets\/app-icons\/|apps\/nfcv\.2\/pictures\/)[a-z0-9_./-]+\.(?:webp|png|svg)$/i;
      return url.origin === location.origin &&
        (url.pathname === "/v3/assets/brand/mark.svg" || allowed.test(url.pathname)) ? url.pathname : "";
    } catch {
      return "";
    }
  }

  function isV3Route(route) {
    return route === "/v3" || (typeof route === "string" && route.startsWith("/v3/"));
  }

  function peek() {
    try {
      const entry = JSON.parse(sessionStorage.getItem(storageKey));
      const age = Date.now() - entry?.issued;
      const icon = iconPath(entry?.icon);
      if (!entry || !(age >= 0 && age < 6500) ||
          !isV3Route(entry.route) || !icon ||
          typeof entry.label !== "string" || !entry.label.trim() || entry.label.length > 96) return null;
      return { ...entry, icon };
    } catch {
      return null;
    }
  }

  function read(pathname = location.pathname) {
    const entry = peek();
    return entry?.route === routeKey(pathname) ? entry : null;
  }

  function clearCover() {
    delete root.dataset.meemonAppLaunch;
    delete root.dataset.meemonLaunchLabel;
    root.style.removeProperty("--meemon-launch-image");
  }

  function forget() {
    try { sessionStorage.removeItem(storageKey); } catch {}
  }

  function store(entry) {
    try { sessionStorage.setItem(storageKey, JSON.stringify(entry)); } catch {}
  }

  window.MeemonAppGate = { read, peek, store, forget, clearCover, routeKey, isV3Route, iconPath };
  const entry = read();
  if (!entry) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  root.dataset.meemonAppLaunch = "boot";
  root.dataset.meemonLaunchLabel = entry.label;
  root.style.setProperty("--meemon-launch-image", `url("${entry.icon}")`);
  window.setTimeout(() => {
    if (root.dataset.meemonAppLaunch === "boot") clearCover();
  }, 1550);
  window.addEventListener("pagehide", clearCover, { once: true });
})();
