import { english } from "./legacy-english.js";

const thaiText = /[\u0e01-\u0e5b]/u;
const translatedAttributes = ["aria-label", "alt", "title", "placeholder", "data-meemon-app-label"];
const excluded = "script, style, noscript, textarea, code, pre, [data-meemon-localized], [contenteditable], [translate='no']";
const textChanges = new WeakMap();
const attributeChanges = new WeakMap();
const sharedEnglish = Object.create(null);
const compactCount = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
let englishActive = false;

export async function loadSharedPhrases() {
  const dictionaries = await Promise.allSettled(["native", "catalog", "reading"].map(async (name) => {
    const response = await fetch(`/v3/i18n/${name}-en.json`);
    if (!response.ok) return {};
    return response.json();
  }));
  for (const dictionary of dictionaries) {
    if (dictionary.status === "fulfilled") Object.assign(sharedEnglish, dictionary.value);
  }
}

const patterns = [
  [/^เลือกแล้ว (\d+) จาก (\d+) ใบ$/, ([, count, total]) => `${count} of ${total} cards selected`],
  [/^ไพ่ใบที่ (\d+)$/, ([, count]) => `Card ${count}`],
  [/^เลือกไพ่ใบที่ (\d+)$/, ([, count]) => `Select card ${count}`],
  [/^ใบที่ (\d+) · (.+)$/, ([, count, position]) => `Card ${count} · ${translate(position)}`],
  [/^ใบที่ (\d+)$/, ([, count]) => `Card ${count}`],
  [/^เลือกแล้ว:\s*(\d+)\s*\/\s*(\d+)$/, ([, count, total]) => `${count} of ${total} cards selected`],
  [/^หมายเลข (\d+)$/, ([, number]) => `Number ${number}`],
  [/^ใบเซียมซีที่\s*(\d+)$/, ([, number]) => `Fortune slip ${number}`],
  [/^([+-]?[\d,.]+) บาท$/, ([, amount]) => `${amount} THB`],
  [/^ขายแล้ว (\d+(?:\.\d+)?)\s*(%|พัน|หมื่น)$/, ([, amount, unit]) => {
    const count = unit === "%" ? `${amount}%` : compactCount.format(Number(amount) * (unit === "พัน" ? 1000 : 10000));
    return `${count} sold`;
  }],
  [/^ทั้งหมด (\d+) รายการ$/, ([, count]) => `${count} items total`],
  [/^คำทำนายสีมงคล (.+)$/, ([, color]) => `Read the meaning of ${translate(color)}`],
  [/^บูชา:\s*(.+)$/, ([, figure]) => `Venerated figures: ${translate(figure)}`],
  [/^วอลเปเปอร์(.+)สำหรับวันอาทิตย์$/, ([, category]) => `Sunday wallpaper · ${translate(category)}`],
  [/^ลายไม้ที่ออก: (.+?) – (.+)$/, ([, left, right]) => `Blocks: ${translate(left)} · ${translate(right)}`],
  [/^ทิศทางการเดิน: (.+)$/, ([, direction]) => `Direction: ${translate(direction)}`],
  [/^นับ (\d+)\.\.\. \(ตกเลข (\d+)\)$/, ([, step, number]) => `Step ${step}… (house ${number})`],
  [/^\*ตำแหน่งบริวารอยู่ที่เลข (\d+) \(นับ(.*?) (\d+) ช่อง\)$/, ([, house, direction, spaces]) => `*Companions are in house ${house}. Count ${spaces} steps ${translate(direction)}.`],
  [/^(🌒 |🌘 )?(ข้างขึ้น|ข้างแรม|ขึ้น|แรม) (\d+) ค่ำ$/, ([, icon, phase, day]) => `${icon || ""}Day ${day} of the ${phase.endsWith("ขึ้น") ? "waxing" : "waning"} moon`],
  [/^อายุจันทร์ (\d+) วัน · รอบจันทรคติ (\d+)%$/, ([, age, phase]) => `Moon age: ${age} days · ${phase}% of the lunar cycle`],
  [/^อายุจันทร์: (\d+) วัน \((\d+)%\)$/, ([, age, phase]) => `Moon age: ${age} days (${phase}%)`],
  [/^รหัสจำลอง ([A-Za-z0-9-]+)$/, ([, code]) => `Demo code: ${code}`],
  [/^หน้าไพ่(.+)$/, ([, card]) => `Card face: ${translate(card)}`],
  [/^แตะแล้ว (\d+) ครั้ง \(ครบ 5 ครั้งจะสุ่มให้\)$/, ([, count]) => `${count} of 5 taps`],
  [/^ปรับเวลา Flash Sale เป็น (\d+) นาทีเรียบร้อย! ⏰$/, ([, minutes]) => `Flash sale time set to ${minutes} minutes. ⏰`],
  [/^เข้าสู่ระบบด้วย (LINE|Gmail) สำเร็จ!$/, ([, provider]) => `Signed in with ${provider}.`],
  [/^กำลังเปิด(.+?)(\s*\|\s*Meemon)?$/, ([, name, suffix]) => `Opening ${translate(name)}${suffix || ""}`],
  [/^Meemon\s*[-|]\s*(.+)$/, ([, name]) => `Meemon · ${translate(name)}`],
];

export function translate(text) {
  if (!thaiText.test(text)) return text;
  const match = text.match(/^(\s*)([\s\S]*?)(\s*)$/u);
  const [, leading, body, trailing] = match;
  const key = body.replace(/\s+/gu, " ");
  let englishText = Object.hasOwn(english, key) ? english[key] : sharedEnglish[key];
  if (!englishText) {
    for (const [pattern, format] of patterns) {
      const parts = key.match(pattern);
      if (parts) {
        englishText = format(parts);
        break;
      }
    }
  }
  return englishText ? leading + englishText + trailing : text;
}

function update(value, previous, write, remember) {
  if (previous?.rendered === value) {
    if (englishActive) return;
    write(previous.original);
    remember(undefined);
  } else if (englishActive) {
    const rendered = translate(value);
    if (rendered === value) return;
    remember({ original: value, rendered });
    write(rendered);
  }
}

function updateText(node) {
  if (node.parentElement?.closest(excluded)) return;
  update(node.data, textChanges.get(node), (value) => { node.data = value; }, (entry) => {
    if (entry) textChanges.set(node, entry);
    else textChanges.delete(node);
  });
}

function updateAttributes(element) {
  for (const name of translatedAttributes) {
    const value = element.getAttribute(name);
    const existing = attributeChanges.get(element);
    if (value === null) {
      existing?.delete(name);
      continue;
    }
    update(value, existing?.get(name), (translation) => element.setAttribute(name, translation), (entry) => {
      if (!entry) existing?.delete(name);
      else if (existing) existing.set(name, entry);
      else attributeChanges.set(element, new Map([[name, entry]]));
    });
  }
}

function visit(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    updateText(node);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || node.closest(excluded)) return;
  updateAttributes(node);
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(current) {
      return current.nodeType === Node.ELEMENT_NODE && current.matches(excluded)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) {
    const child = walker.currentNode;
    if (child.nodeType === Node.TEXT_NODE) updateText(child);
    else updateAttributes(child);
  }
}

const observer = new MutationObserver((changes) => {
  for (const change of changes) {
    if (change.type === "childList") Array.from(change.addedNodes).forEach(visit);
    else if (change.type === "characterData") updateText(change.target);
    else if (!change.target.closest(excluded)) updateAttributes(change.target);
  }
});

export function applyLanguage(language) {
  observer.disconnect();
  englishActive = language === "en";
  const title = document.querySelector("title");
  if (title) visit(title);
  visit(document.body);
  if (!englishActive) return;
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: translatedAttributes,
  });
}
