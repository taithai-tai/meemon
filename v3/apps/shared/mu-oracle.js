(() => {
  const cards = [
    { name: "The Sun", thai: "พระอาทิตย์", art: "major-19", original: "The Sun.webp", meaning: "ความสำเร็จ ความสุข และพลังงานบวกที่ส่องสว่าง", lucky: "1 · 9 · 19" },
    { name: "The Moon", thai: "พระจันทร์", art: "major-18", original: "The Moon.webp", meaning: "ความลึกลับ สัญชาตญาณ และความฝันอันแจ่มใส", lucky: "2 · 11 · 22" },
    { name: "The Star", thai: "ดวงดาวแห่งความหวัง", art: "major-17", original: "The Star.webp", meaning: "ความหวัง แรงบันดาลใจ และการฟื้นฟูจิตใจ", lucky: "3 · 7 · 17" },
    { name: "The World", thai: "โลก", art: "major-21", original: "The WORLD.webp", meaning: "ความสมบูรณ์ ชัยชนะ และการเดินทางใหม่", lucky: "5 · 10 · 21" },
    { name: "The Wheel", thai: "วงล้อแห่งโชคชะตา", art: "major-10", original: "Wheel of Fortune.webp", meaning: "โชคชะตา วงจรชีวิต และการเปลี่ยนแปลง", lucky: "0 · 10 · 20" },
    { name: "Strength", thai: "พลังใจ", art: "major-08", original: "Strength.webp", meaning: "กำลังใจ ความกล้าหาญ และการควบคุมตนเอง", lucky: "8 · 18 · 28" },
    { name: "The Lovers", thai: "คู่รัก", art: "major-06", original: "The Lovers.webp", meaning: "ความรัก ความสัมพันธ์ และการเลือกที่ถูกต้อง", lucky: "6 · 16 · 26" },
    { name: "The Tower", thai: "หอคอย", art: "major-16", original: "The Tower.webp", meaning: "การเปลี่ยนแปลงฉับพลัน และการปล่อยวาง", lucky: "4 · 14 · 16" },
    { name: "High Priest", thai: "มหาปุโรหิต", art: "major-05", original: "The Hierophant.webp", meaning: "ปัญญา คำแนะนำโบราณ และความรู้ลึกซึ้ง", lucky: "5 · 15 · 25" }
  ];
  const sample = cards.find(({ art }) => art === "major-17");
  const root = document.querySelector("[data-mu-oracle]");
  if (!root) return;

  const entry = document.querySelector("[data-mu-oracle-entry]");
  const back = document.querySelector("[data-mu-oracle-back]");
  const image = root.querySelector("img");
  const caption = root.querySelector("figcaption");
  const heading = root.querySelector("h3");
  const name = root.querySelector("[data-mu-oracle-name]");
  const meaning = root.querySelector("[data-mu-oracle-meaning]");
  const lucky = root.querySelector("[data-mu-oracle-lucky]");
  const luckyNumber = lucky.querySelector("strong");
  const action = root.querySelector("[data-mu-oracle-action]");
  let reading = null;

  image.addEventListener("error", () => {
    if (!image.hasAttribute("srcset")) return;
    image.removeAttribute("srcset");
    image.src = image.dataset.original;
  });

  function render(card) {
    reading = card;
    const face = card ?? sample;
    const path = `/v3/assets/tarot/thai-dawn/${face.art}`;
    image.alt = `หน้าไพ่${face.thai}`;
    image.dataset.original = `/v3/assets/tarot/${encodeURIComponent(face.original)}`;
    image.srcset = `${path}-480.jpg 480w, ${path}-960.jpg 960w`;
    image.src = `${path}-480.jpg`;
    caption.hidden = Boolean(card);
    heading.textContent = card?.thai ?? "ตั้งใจถึงคำถามหนึ่งเรื่อง";
    name.textContent = card?.name ?? "";
    name.hidden = !card;
    meaning.textContent = card?.meaning ?? "นึกถึงเรื่องที่อยากถามแล้วเปิดไพ่หนึ่งใบ";
    luckyNumber.textContent = card?.lucky ?? "";
    lucky.hidden = !card;
    action.textContent = card ? "เตรียมเปิดไพ่ใหม่" : "เปิดไพ่หนึ่งใบ";
  }

  entry.addEventListener("click", () => {
    render(null);
    action.focus({ preventScroll: true });
  });
  back.addEventListener("click", () => entry.focus({ preventScroll: true }));
  action.addEventListener("click", () => {
    if (reading) {
      window.snd?.("click");
      render(null);
      action.focus({ preventScroll: true });
      return;
    }

    window.snd?.("flip");
    render(cards[Math.floor(Math.random() * cards.length)]);
    heading.focus();
  });
})();
