(function () {
  const gate = window.MeemonAppGate;
  if (!gate || window.MeemonAppLaunch) return;

  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(.26,.64,.32,1)";
  const launchTime = 640;
  const dockTime = 500;
  let active = null;
  let nextFrame = 0;

  function createLayer(entry, direction) {
    const layer = document.createElement("div");
    layer.className = "meemon-launch-layer";
    layer.setAttribute("aria-hidden", "true");
    const shade = document.createElement("div");
    shade.className = "meemon-launch-shade";
    const icon = document.createElement("img");
    icon.className = "meemon-launch-icon";
    icon.src = entry.icon;
    icon.alt = "";
    const label = document.createElement("span");
    label.className = "meemon-launch-name";
    label.textContent = entry.label;
    layer.append(shade, icon, label);
    document.body.append(layer);
    root.dataset.meemonAppLaunch = direction;
    return { layer, shade, icon, label, direction, timer: 0 };
  }

  function stop() {
    if (nextFrame) cancelAnimationFrame(nextFrame);
    nextFrame = 0;
    if (active) {
      clearTimeout(active.timer);
      active.artwork?.classList.remove("meemon-launch-target-hidden");
      active.layer.remove();
      active = null;
    }
    gate.clearCover();
  }

  function pose(center, rect, rotation = 0, tilt = 0) {
    const x = rect.left + rect.width / 2 - center.left - center.width / 2;
    const y = rect.top + rect.height / 2 - center.top - center.height / 2;
    const scale = rect.width / center.width;
    return `translate(${x}px,${y}px) perspective(720px) rotateX(${tilt}deg) rotateZ(${rotation}deg) scale(${scale})`;
  }

  function enterControls(target) {
    if (motion.matches) return;
    const scope = target.closest("main") || target.closest(".site-shell")?.querySelector("main") || document.body;
    const items = scope.querySelectorAll(
      "h1, .hero-actions, .module-card, .product-card, " +
      ".back-link, .fortune-navigation, .tool-stage, .menu-card, .v3-wallpaper-card, [data-meemon-app-launch]"
    );
    let shown = 0;
    for (const item of items) {
      if (shown >= 8) break;
      if (item.contains(target) || item.matches(":focus-within")) continue;
      const rect = item.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.bottom < 0 || rect.top > innerHeight) continue;
      item.animate([
        { opacity: .5, translate: "0 12px" },
        { opacity: 1, translate: "0 -2px", offset: .76 },
        { opacity: 1, translate: "none" },
      ], { duration: 400, delay: shown++ * 40, easing: ease, fill: "backwards" });
    }
  }

  function arrive(pathname = location.pathname, entry = gate.read(pathname)) {
    if (!entry || active?.direction === "arriving" || nextFrame) return;
    if (motion.matches || typeof Element.prototype.animate !== "function") {
      gate.forget();
      stop();
      return;
    }
    const target = document.querySelector(entry.route === "/v3" ? "[data-meemon-home-target]" : "[data-meemon-app-target]");
    if (!target || target.closest(".legacy-forward") || document.querySelector(".legacy-forward")) return;

    nextFrame = requestAnimationFrame(() => {
      nextFrame = 0;
      if (root.dataset.meemonLegacy) {
        for (let element = target; element; element = element.parentElement) {
          for (const animation of element.getAnimations?.() || []) {
            if (animation.animationName?.startsWith("legacy-") &&
                Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
          }
        }
      }
      const destination = target.getBoundingClientRect();
      if (!target.isConnected || !destination.width || !destination.height) return;
      stop();
      gate.forget();
      const state = createLayer(entry, "arriving");
      active = state;
      state.artwork = target;
      if (root.dataset.meemonLegacy && target instanceof HTMLImageElement) target.src = entry.icon;
      target.classList.add("meemon-launch-target-hidden");
      const center = state.icon.getBoundingClientRect();
      if (!center.width) { stop(); return; }
      const easing = { duration: dockTime, easing: ease, fill: "both" };
      state.label.animate([{ opacity: 1 }, { opacity: 0 }], { ...easing, duration: 170 });
      state.shade.animate([
        { opacity: 1 }, { opacity: .94, offset: .36 }, { opacity: 0 },
      ], easing);
      const docking = state.icon.animate([{ transform: "none" }, { transform: pose(center, destination) }], easing);
      const finish = () => {
        if (active !== state) return;
        stop();
        enterControls(target);
      };
      docking.finished.then(finish, finish);
      state.timer = setTimeout(finish, dockTime + 120);
    });
  }

  function click(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey ||
        event.ctrlKey || event.shiftKey || motion.matches || typeof Element.prototype.animate !== "function") return;
    const link = event.target.closest?.("a[data-meemon-app-launch]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const url = new URL(link.href);
    const route = gate.routeKey(url.pathname);
    const icon = gate.iconPath(link.dataset.meemonAppIcon);
    const label = link.dataset.meemonAppLabel?.trim().slice(0, 96);
    const source = link.querySelector("[data-meemon-app-icon-image]");
    const sameRoute = route === gate.routeKey(location.pathname);
    const animateHome = route === "/v3" && link.dataset.meemonAppLaunch === "home";
    if (url.origin !== location.origin || !gate.isV3Route(route) ||
        (sameRoute && !animateHome) || !icon || !label || !source) return;
    const rect = source.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    event.preventDefault();
    event.stopPropagation();
    if (active) return;

    const entry = { route, icon, label, issued: Date.now() };
    const state = createLayer(entry, "outgoing");
    active = state;
    const center = state.icon.getBoundingClientRect();
    state.artwork = source;
    source.classList.add("meemon-launch-target-hidden");
    let sent = false;
    const go = () => {
      if (sent || active !== state) return;
      sent = true;
      clearTimeout(state.timer);
      if (sameRoute) {
        if (location.href !== url.href) history.replaceState(history.state, "", url.href);
        window.scrollTo({ top: 0, behavior: "instant" });
        state.timer = setTimeout(stop, dockTime + 120);
        arrive(url.pathname, entry);
        return;
      }
      entry.issued = Date.now();
      gate.store(entry);
      state.timer = setTimeout(() => { if (active === state) stop(); }, 4500);
      location.assign(url.href);
    };
    state.go = go;
    if (!center.width) { go(); return; }
    const options = { duration: launchTime, easing: ease, fill: "both" };
    state.shade.animate([{ opacity: 0 }, { opacity: 1 }], { ...options, duration: 300 });
    state.label.animate([{ opacity: 0, translate: "0 5px" }, { opacity: 1, translate: "none" }], {
      ...options, delay: 130, duration: 375,
    });
    const moving = state.icon.animate([
      { transform: pose(center, rect) },
      { transform: "perspective(720px) rotateX(18deg) rotateZ(80deg) scale(1.06)", offset: .34 },
      { transform: "perspective(720px) rotateX(-9deg) rotateZ(300deg)", offset: .78 },
      { transform: "perspective(720px) rotateX(0deg) rotateZ(360deg)" },
    ], { ...options, easing: "cubic-bezier(.32,.3,.57,1)" });
    moving.finished.then(go, () => {});
    state.timer = setTimeout(go, launchTime + 120);
  }

  document.addEventListener("click", click, true);
  window.addEventListener("pageswap", (event) => {
    if (active || gate.peek()) event.viewTransition?.skipTransition();
  });
  window.addEventListener("pagereveal", (event) => {
    if (active || gate.read()) event.viewTransition?.skipTransition();
  });
  window.addEventListener("pagehide", stop);
  motion.addEventListener?.("change", () => {
    if (!motion.matches) return;
    active?.go?.();
    stop();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !active) return;
    if (active.direction === "outgoing") active.go();
    stop();
  });

  window.MeemonAppLaunch = {
    pending: (pathname) => Boolean(gate.read(pathname)),
    arrive,
  };
  document.dispatchEvent(new Event("meemonapplaunchready", { bubbles: true }));
  arrive();
})();
