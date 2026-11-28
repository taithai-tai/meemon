(function () {
  const path = location.pathname.toLowerCase();
  if (!path.startsWith("/v3/apps/")) return;

  const root = document.documentElement;
  const preferenceKey = "meemon:v3:theme";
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

  function applyTheme() {
    let preference;
    try {
      preference = localStorage.getItem(preferenceKey);
    } catch {
      // Some embedded webviews disable localStorage.
    }
    root.dataset.meemonTheme = preference === "light" || preference === "dark"
      ? preference
      : systemTheme.matches ? "dark" : "light";
  }

  applyTheme();
  systemTheme.addEventListener?.("change", applyTheme);
  window.addEventListener("storage", (event) => {
    if (event.key === preferenceKey || event.key === null) applyTheme();
  });

  if (!document.body || /\/token\.html$/.test(path)) return;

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
