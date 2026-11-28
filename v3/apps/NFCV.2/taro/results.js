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

function renderTarotResults(section, cards) {
  section.querySelector(".tarot-overview-copy").textContent = tarotOverview(cards);
  const positions = tarotPositions[cards.length];
  const dialog = section.querySelector(".tarot-card-dialog");
  const dialogName = dialog.querySelector("h2");
  const dialogImage = dialog.querySelector("img");
  const template = section.querySelector("template");

  const entries = cards.map((card, index) => ({ card, index }));
  if (cards.length === 3) entries.reverse();

  const details = entries.map(({ card, index }) => {
    const detail = template.content.firstElementChild.cloneNode(true);
    const art = detail.querySelector(".tarot-art");
    const image = art.querySelector("img");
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
    return detail;
  });

  section.querySelector(".tarot-results-grid").replaceChildren(...details);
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

  deck.style.setProperty("--tarot-back", `url("${tarotBack}")`);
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
    const radius = Math.max(0, stageRadius - cardRadius - gutter);
    buttons.forEach((button, index) => {
      const angle = (360 / buttons.length) * index;
      const radians = (angle * Math.PI) / 180;
      button.style.setProperty("--tarot-x", `${Math.cos(radians) * radius}px`);
      button.style.setProperty("--tarot-y", `${Math.sin(radians) * radius}px`);
      button.style.setProperty("--tarot-angle", `${angle + 90}deg`);
    });
  }

  function updateCount() {
    countLabel.textContent = `เลือกแล้ว ${selected.length} จาก ${count} ใบ`;
    submit.disabled = busy || selected.length !== count;
  }

  function resetSelection() {
    selected = [];
    buttons.forEach((button) => deckControls.setSelected(button, false));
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
    result.hidden = true;
    result.querySelector(".tarot-results-grid").replaceChildren();
    picker.hidden = false;
    shuffleOrder();
    resetSelection();
    positionCards();
    buttons[0].focus({ preventScroll: true });
    page.scrollIntoView({ block: "start" });
  }

  deck.addEventListener("click", (event) => {
    const button = event.target.closest("button.card");
    if (!button || busy) return;

    const index = order[Number(button.dataset.position)];
    if (selected.includes(index)) {
      selected = selected.filter((item) => item !== index);
      deckControls.setSelected(button, false);
    } else if (selected.length < count) {
      selected.push(index);
      deckControls.setSelected(button, true);
    }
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
    renderTarotResults(result, selected.map((index) => TAROT_CARDS[index]));
    picker.hidden = true;
    result.hidden = false;
    result.querySelector("#tarot-result-heading").focus({ preventScroll: true });
    result.scrollIntoView({ block: "start" });
  });

  result.querySelector(".tarot-restart").addEventListener("click", startAgain);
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
