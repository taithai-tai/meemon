const tarotPositions = {
  1: ["คำแนะนำหลัก"],
  3: ["แนวโน้ม", "ปัจจุบัน", "อดีต"],
  10: [
    "สถานการณ์ปัจจุบัน",
    "อุปสรรค",
    "จิตใต้สำนึก",
    "อดีตที่ผ่านมา",
    "จุดมุ่งหมาย",
    "แนวโน้มระยะถัดไป",
    "ตัวตนภายใน",
    "สภาพแวดล้อม",
    "ความหวังและความกลัว",
    "ภาพรวมผลลัพธ์",
  ],
};

function tarotOverview(cards) {
  if (cards.length === 1) return cards[0].guidance;

  if (cards.length === 3) {
    const [next, present, past] = cards;
    return `เมื่อมองย้อนกลับไป เรื่อง${past.theme}อาจช่วยอธิบายมุมมองของคุณในวันนี้ ปัจจุบันไพ่ชวนให้ใส่ใจ${present.theme} ส่วนระยะถัดไป ลองพิจารณาว่า${next.theme}จะช่วยให้คุณเลือกทิศทางได้อย่างไร`;
  }

  const current = cards[0];
  const obstacle = cards[1];
  const goal = cards[4];
  const outcome = cards[9];
  return `เรื่องหลักในช่วงนี้คือ${current.theme} โดยมี${obstacle.theme}เป็นประเด็นที่ต้องพิจารณาควบคู่กัน ลองใช้${goal.theme}เป็นมุมมองประกอบการกำหนดเป้าหมาย และเปิดพื้นที่ให้กับความเป็นไปได้ในเรื่อง${outcome.theme}`;
}

const tarotLegacyArt = "/v3/apps/NFCV.2/taro/Picture/PrintaciousCo/";
const tarotBack = tarotLegacyArt + "Back of the cards.png";

function setTarotImage(image, card, size) {
  const legacy = tarotLegacyArt + encodeURIComponent(card.file);
  const face = window.MeemonDeck?.faceFor?.(card.file, size) || legacy;

  image.onerror = face !== legacy ? () => {
    image.onerror = null;
    image.src = legacy;
  } : null;
  image.src = face;
}

function renderTarotResults(section, draw) {
  const cards = draw.map(({ card }) => card);
  section.querySelector(".tarot-overview-copy").textContent = tarotOverview(cards);
  const positions = tarotPositions[cards.length];
  const dialog = section.querySelector(".tarot-card-dialog");
  const dialogName = dialog.querySelector("h2");
  const dialogImage = dialog.querySelector("img");
  const template = section.querySelector("template");

  const entries = draw.map((entry, index) => ({ ...entry, index }));
  if (cards.length === 3) entries.reverse();

  const details = entries.map(({ card, index, start }) => {
    const detail = template.content.firstElementChild.cloneNode(true);
    const art = detail.querySelector(".tarot-art");
    const image = art.querySelector("img");
    image.loading = "eager";
    setTarotImage(image, card, 480);
    art.setAttribute("aria-label", `ดูภาพไพ่${card.thai}ขนาดใหญ่`);
    art.addEventListener("click", () => {
      dialogName.textContent = card.thai;
      setTarotImage(dialogImage, card, 960);
      dialogImage.alt = `หน้าไพ่${card.thai}`;
      dialog.showModal();
    });

    detail.querySelector(".tarot-position").textContent = cards.length === 10
      ? `ใบที่ ${index + 1} · ${positions[index]}`
      : positions[index];
    detail.querySelector("h3").textContent = card.thai;
    detail.querySelector(".tarot-english-name").textContent = card.name;
    detail.querySelector(".tarot-card-copy").textContent = cards.length === 1
      ? `ไพ่ใบนี้สื่อถึง${card.theme}`
      : card.guidance;
    detail.querySelector("summary")?.setAttribute("aria-label", `อ่านความหมายไพ่${card.thai}`);
    return { detail, start };
  });

  section.querySelector(".tarot-results-grid").replaceChildren(...details.map(({ detail }) => detail));
  return details;
}

function measureTarotBack(button, viewportOffset) {
  const bounds = button.getBoundingClientRect();
  const style = getComputedStyle(button);
  const { a, b } = new DOMMatrixReadOnly(style.transform);
  const scale = Math.hypot(a, b);
  return {
    x: bounds.left + bounds.width / 2,
    y: bounds.top + bounds.height / 2 + viewportOffset,
    width: button.offsetWidth * scale,
    height: button.offsetHeight * scale,
    angle: Math.atan2(b, a),
    layer: style.zIndex,
  };
}

function animateTarotResults(section, details) {
  const duration = 690;
  const stagger = details.length === 10 ? 52 : 105;
  const flipPoint = 0.56;
  const easing = getComputedStyle(section).getPropertyValue("--meemon-reveal-ease").trim()
    || "cubic-bezier(0.2, 0.7, 0.25, 1)";
  const destinations = details.map(({ detail, start }) => {
    const art = detail.querySelector(".tarot-art");
    return { detail, art, start, end: art.getBoundingClientRect() };
  });
  const readingTiming = { id: "tarot-reveal", duration: 280, easing, fill: "backwards" };
  const fadeIn = (element, delay) => element.animate(
    [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }],
    { ...readingTiming, delay },
  );

  destinations.forEach(({ detail, art, start, end }, index) => {
    const delay = index * stagger;
    const timing = { id: "tarot-reveal", duration, delay, fill: "backwards" };
    const dx = start.x - end.left - end.width / 2;
    const dy = start.y - end.top - end.height / 2;
    const width = start.width / end.width;
    const height = start.height / end.height;
    const pose = (progress, flip, lift = 0) => {
      const distance = 1 - progress;
      return `translate(${dx * distance}px, ${dy * distance - lift}px) perspective(800px)
        rotate(${start.angle * distance}rad) rotateY(${flip}deg)
        scale(${progress + width * distance}, ${progress + height * distance})`;
    };
    const back = document.createElement("span");
    back.className = "tarot-reveal-back";
    back.setAttribute("aria-hidden", "true");
    art.append(back);
    art.style.setProperty("--tarot-reveal-layer", start.layer);
    art.classList.add("tarot-art-revealing");
    const movement = art.animate([
      { transform: pose(0, 0), easing },
      { transform: pose(0.64, 90, 12), offset: flipPoint, easing },
      { transform: pose(1, 0) },
    ], timing);
    back.animate([
      { opacity: 1, easing: "steps(1, end)" },
      { opacity: 0, offset: flipPoint },
      { opacity: 0 },
    ], timing);
    const settle = () => {
      back.remove();
      art.style.removeProperty("--tarot-reveal-layer");
      art.classList.remove("tarot-art-revealing");
    };
    movement.finished.then(settle, settle);
    const readingDelay = delay + duration * (flipPoint + 0.11);
    detail.animate([
      { backgroundColor: "transparent", borderColor: "transparent" },
      { backgroundColor: "var(--fortune-quiet)", borderColor: "var(--fortune-rule)" },
    ], { ...readingTiming, delay: readingDelay });
    fadeIn(detail.querySelector(".tarot-card-meta"), readingDelay);
  });

  fadeIn(section.querySelector(".tarot-overview-copy"), duration + (details.length - 1) * stagger - 80);
}

function setupTarotReading(page, count) {
  const deck = page.querySelector("#deck");
  const deckControls = setupTarotDeck(deck);
  const picker = page.querySelector(".tarot-picker");
  const result = page.querySelector(".tarot-results");
  const countLabel = page.querySelector("#count");
  const shuffle = page.querySelector("#shuffleBtn");
  const cut = page.querySelector("#cutBtn");
  const submit = page.querySelector("#submitBtn");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const shuffleDuration = count === 10 ? 800 : 1500;
  const cutDuration = 600;
  const cards = TAROT_CARDS.map((_, index) => index);
  let order = cards.slice();
  let selected = [];
  let busy = false;
  let radius = 0;

  page.style.setProperty("--tarot-back", `url("${tarotBack}")`);
  deck.style.setProperty("--tarot-shuffle-duration", `${shuffleDuration}ms`);
  const buttons = cards.map((index) => deckControls.createCard(index, false));
  deck.replaceChildren(...buttons);

  function shuffleOrder() {
    for (let index = order.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [order[index], order[other]] = [order[other], order[index]];
    }
  }

  function cutOrder() {
    for (let round = 0; round < 3; round++) {
      const next = [];
      let left = 0;
      let right = order.length - 1;
      while (left <= right) {
        next.push(order[left]);
        if (left !== right) next.push(order[right]);
        left++;
        right--;
      }
      order = next;
    }
  }

  function positionStack() {
    const step = Math.min(12, radius / Math.max(1, selected.length - 1));
    selected.forEach((button, index) => {
      const offset = index - (selected.length - 1) / 2;
      button.style.setProperty("--tarot-stack-x", `${offset * step}px`);
      button.style.setProperty("--tarot-stack-y", `${Math.abs(offset) * step * 0.24}px`);
      button.style.setProperty("--tarot-stack-angle", `${offset * 3}deg`);
      button.style.setProperty("--tarot-stack-layer", String(index + 10));
    });
  }

  function positionCards() {
    if (picker.hidden) return;
    const { offsetWidth, offsetHeight } = buttons[0];
    const style = getComputedStyle(deck);
    const scale = parseFloat(style.getPropertyValue("--tarot-selected-scale"));
    const outline = parseFloat(style.getPropertyValue("--tarot-outline-width"))
      + parseFloat(style.getPropertyValue("--tarot-outline-offset"));
    const gutter = parseFloat(style.getPropertyValue("--tarot-wheel-gutter"));
    // The scaled half-diagonal keeps every corner inside the stage through a full rotation.
    const cardRadius = Math.hypot(offsetWidth / 2 + outline, offsetHeight / 2 + outline) * scale;
    const stageRadius = Math.min(deck.clientWidth, deck.clientHeight) / 2;
    radius = Math.max(0, stageRadius - cardRadius - gutter);
    buttons.forEach((button, index) => {
      const angle = (360 / buttons.length) * index;
      const radians = (angle * Math.PI) / 180;
      button.style.setProperty("--tarot-x", `${Math.cos(radians) * radius}px`);
      button.style.setProperty("--tarot-y", `${Math.sin(radians) * radius}px`);
      button.style.setProperty("--tarot-angle", `${(angle + 270) % 360 - 180}deg`);
    });
    positionStack();
  }

  function updateCount() {
    countLabel.textContent = `เลือกแล้ว ${selected.length} จาก ${count} ใบ`;
    submit.disabled = busy || selected.length !== count;
  }

  function resetSelection() {
    selected.forEach((button) => deckControls.setSelected(button, false));
    selected = [];
    updateCount();
  }

  function setBusy(active) {
    busy = active;
    deck.classList.toggle("animating", active);
    shuffle.setAttribute("aria-disabled", String(active));
    cut.setAttribute("aria-disabled", String(active));
    updateCount();
  }

  function startAgain() {
    cancelReveal();
    result.hidden = true;
    result.querySelector(".tarot-results-grid").replaceChildren();
    picker.hidden = false;
    shuffleOrder();
    resetSelection();
    positionCards();
    buttons[0].focus({ preventScroll: true });
    page.scrollIntoView({ block: "start" });
  }

  function cancelReveal() {
    result.getAnimations?.({ subtree: true }).forEach((animation) => {
      if (animation.id === "tarot-reveal") animation.cancel();
    });
  }

  deck.addEventListener("click", (event) => {
    const button = event.target.closest("button.card");
    if (!button || busy) return;

    if (selected.includes(button)) {
      selected = selected.filter((item) => item !== button);
      deckControls.setSelected(button, false);
    } else if (selected.length < count) {
      selected.push(button);
      deckControls.setSelected(button, true);
      const card = TAROT_CARDS[order[Number(button.dataset.position)]];
      setTarotImage(new Image(), card, 480);
    }
    positionStack();
    updateCount();
  });

  shuffle.addEventListener("click", () => {
    if (busy) return;
    resetSelection();
    if (reducedMotion.matches) {
      shuffleOrder();
      return;
    }
    setBusy(true);
    deck.classList.add("shuffle-anim");
    window.setTimeout(() => {
      shuffleOrder();
      deck.classList.remove("shuffle-anim");
      setBusy(false);
    }, shuffleDuration);
  });

  cut.addEventListener("click", () => {
    if (busy) return;
    resetSelection();
    if (reducedMotion.matches) {
      cutOrder();
      return;
    }
    setBusy(true);
    deck.classList.add("is-collecting");
    window.setTimeout(() => {
      cutOrder();
      deck.classList.remove("is-collecting");
      window.setTimeout(() => setBusy(false), cutDuration);
    }, cutDuration);
  });

  submit.addEventListener("click", () => {
    if (busy || selected.length !== count) return;
    const canAnimate = !reducedMotion.matches && typeof result.animate === "function" && typeof DOMMatrixReadOnly === "function";
    const stage = deck.getBoundingClientRect();
    const center = stage.top + stage.height / 2;
    const inset = Math.min(90, window.innerHeight / 2);
    // Keep the launch point visible when the user has scrolled past the deck to the controls.
    const viewportOffset = Math.min(Math.max(center, inset), window.innerHeight - inset) - center;
    const draw = selected.map((button) => ({
      card: TAROT_CARDS[order[Number(button.dataset.position)]],
      start: canAnimate ? measureTarotBack(button, viewportOffset) : null,
    }));
    const details = renderTarotResults(result, draw);
    picker.hidden = true;
    result.hidden = false;
    result.querySelector("#tarot-result-heading").focus({ preventScroll: true });
    result.scrollIntoView({ block: "start", behavior: "instant" });
    if (canAnimate) animateTarotResults(result, details);
  });

  result.querySelector(".tarot-restart").addEventListener("click", startAgain);
  result.addEventListener("pointerdown", cancelReveal);
  result.addEventListener("keydown", cancelReveal);
  window.addEventListener("resize", cancelReveal);
  reducedMotion.addEventListener?.("change", cancelReveal);
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(positionCards);
    observer.observe(deck);
    observer.observe(buttons[0]);
  } else {
    window.addEventListener("resize", positionCards);
  }
  shuffleOrder();
  positionCards();
}

const tarotPage = document.querySelector("[data-tarot-draw]");
if (tarotPage) {
  const count = Number(tarotPage.dataset.tarotDraw);
  const recovery = `/v3/apps/NFCV.2/recover.html?app=tarot${count}&reason=`;
  window.Token.useOnce({
    cleanUrl: false,
    onFirstUse() {
      tarotPage.hidden = false;
      setupTarotReading(tarotPage, count);
    },
    onAlreadyUsed() {
      window.location.replace(recovery + "used");
    },
    onInvalid() {
      window.location.replace(recovery + "invalid");
    },
  });
}
