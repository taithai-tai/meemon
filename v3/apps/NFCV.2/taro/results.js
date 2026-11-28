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

function renderTarotResults(section, cards, imageBase) {
  section.querySelector(".tarot-overview-copy").textContent = tarotOverview(cards);
  const positions = tarotPositions[cards.length];
  const dialog = section.querySelector(".tarot-card-dialog");
  const dialogName = dialog.querySelector("h2");
  const dialogImage = dialog.querySelector("img");
  const template = section.querySelector("template");

  const details = cards.map((card, index) => {
    const detail = template.content.firstElementChild.cloneNode(true);
    const art = detail.querySelector(".tarot-art");
    const image = art.querySelector("img");
    image.src = imageBase + encodeURIComponent(card.file);
    art.setAttribute("aria-label", `ดูภาพไพ่${card.thai}ขนาดใหญ่`);
    art.addEventListener("click", () => {
      dialogName.textContent = card.thai;
      dialogImage.src = image.src;
      dialogImage.alt = `หน้าไพ่${card.thai}`;
      dialog.showModal();
    });

    detail.querySelector(".tarot-position").textContent = `ใบที่ ${index + 1} · ${positions[index]}`;
    detail.querySelector("h3").textContent = card.thai;
    detail.querySelector(".tarot-english-name").textContent = card.name;
    detail.querySelector(".tarot-card-copy").textContent = cards.length === 1
      ? `ไพ่ใบนี้สื่อถึง${card.theme}`
      : card.guidance;
    return detail;
  });

  section.querySelector(".tarot-results-grid").replaceChildren(...details);
}
