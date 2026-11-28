const landing = document.getElementById("landingPage");
const calculator = document.getElementById("mainApp");
const datePicker = document.getElementById("datePicker");
const moonVisual = document.getElementById("moonVisual");
const moonGlow = document.getElementById("moonGlow");
const result = document.getElementById("resultCard");
const moonImage = "https://as1.ftcdn.net/jpg/05/58/34/58/1000_F_558345818_bge4TJnE7KG7Lu1Gykh5HZOzRUDkXK3Q.jpg";

const descriptions = {
  normal: [
    "ข้างแรมหรือเดือนดับ ตามความเชื่อนี้เหมาะกับการพักและเตรียมตัวก่อนเริ่มงานมงคล",
    "ข้างขึ้นหรือจันทร์เพ็ญ ตามความเชื่อนี้เหมาะกับการเปิดเผยและเริ่มต้น",
  ],
  gray: [
    "ข้างขึ้นหรือจันทร์เพ็ญ ตามความเชื่อนี้ควรเก็บเรื่องที่ยังไม่พร้อมเปิดเผยไว้ก่อน",
    "ข้างแรมหรือเดือนดับ ตามความเชื่อนี้เหมาะกับการเจรจาที่ต้องการความเป็นส่วนตัว",
  ],
};

let currentMode = "normal";
let lastModeButton;

const today = new Date();
datePicker.value = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
  .map((part) => String(part).padStart(2, "0"))
  .join("-");

for (const button of landing.querySelectorAll("[data-wallet-mode]")) {
  button.addEventListener("click", () => {
    lastModeButton = button;
    currentMode = button.dataset.walletMode;
    document.getElementById("displayModeText").textContent = button.querySelector("strong").textContent;
    landing.hidden = true;
    calculator.hidden = false;
    updateApp();
    document.getElementById("calculator-title").focus();
  });
}

document.getElementById("wallet-back").addEventListener("click", () => {
  calculator.hidden = true;
  landing.hidden = false;
  lastModeButton?.focus();
});

function getMoonPhase(date) {
  let year = date.getUTCFullYear();
  let month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  if (month < 3) {
    year -= 1;
    month += 12;
  }

  const cycles = (365.25 * year + 30.6 * (month + 1) + day - 694039.09) / 29.5305882;
  const phase = cycles - Math.floor(cycles);

  return { phase, age: Math.round(phase * 29.53) };
}

function getLunarPhaseName(age) {
  if (age === 0 || age >= 29) return "เดือนดับ";
  if (age === 15) return "จันทร์เพ็ญ";
  if (age < 15) return `ข้างขึ้น ${age} ค่ำ`;
  return `ข้างแรม ${age - 15} ค่ำ`;
}

function renderRealMoon(phase) {
  const s = 250;
  const r = s / 2;
  let path = "";
  let glowIntensity = 0.1;

  if (phase <= 0.01 || phase >= 0.99) {
    path = `M ${r},${r} m 0,0 z`;
    glowIntensity = 0.05;
  } else if (Math.abs(phase - 0.5) <= 0.01) {
    path = `M ${r},0 A ${r},${r} 0 1,1 ${r},${s} A ${r},${r} 0 1,1 ${r},0`;
    glowIntensity = 0.8;
  } else {
    const isWaxing = phase < 0.5;
    let p = isWaxing ? phase * 2 : (phase - 0.5) * 2;
    let rx = r * Math.cos(p * Math.PI);
    let sweepInner = 0;

    if (isWaxing) {
      sweepInner = phase < 0.25 ? 0 : 1;
      path = `M ${r},0 A ${r},${r} 0 0,1 ${r},${s} A ${Math.abs(rx)},${r} 0 0,${sweepInner} ${r},0`;
    } else {
      sweepInner = phase < 0.75 ? 0 : 1;
      path = `M ${r},0 A ${r},${r} 0 0,0 ${r},${s} A ${Math.abs(rx)},${r} 0 0,${sweepInner} ${r},0`;
    }
    glowIntensity = 0.1 + ((1 - (Math.abs(phase - 0.5) * 2)) * 0.5);
  }

  moonGlow.style.boxShadow = `0 0 ${40 + (glowIntensity * 50)}px rgba(226, 189, 126, ${glowIntensity * 0.5})`;

  const size = s * 1.25;
  const offset = (size - s) / 2;

  moonVisual.innerHTML = `
    <svg width="100%" height="100%" viewBox="0 0 ${s} ${s}">
      <defs>
        <filter id="softEdge">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <mask id="moonMask">
          <rect x="0" y="0" width="${s}" height="${s}" fill="black" />
          <path d="${path}" fill="white" filter="url(#softEdge)" />
        </mask>
      </defs>
      <circle cx="${r}" cy="${r}" r="${r - 1}" fill="#151119" />
      <circle cx="${r}" cy="${r}" r="${r}" fill="#c4b29b" mask="url(#moonMask)" />
      <image href="${moonImage}" x="${-offset}" y="${-offset}" width="${size}" height="${size}" mask="url(#moonMask)" preserveAspectRatio="xMidYMid slice" />
      <circle cx="${r}" cy="${r}" r="${r}" fill="none" stroke="#8f7654" stroke-opacity="0.5" stroke-width="2" />
    </svg>
  `;
}

function updateApp() {
  const selectedDate = datePicker.valueAsDate;
  if (!selectedDate) {
    result.hidden = true;
    document.getElementById("lunarPhaseText").textContent = "เลือกวันที่";
    document.getElementById("moonAgeText").textContent = "";
    moonVisual.replaceChildren();
    moonGlow.style.boxShadow = "";
    return;
  }

  const moon = getMoonPhase(selectedDate);
  const bright = moon.age >= 1 && moon.age <= 15;
  const favorable = (currentMode === "normal") === bright;
  renderRealMoon(moon.phase);

  document.getElementById("lunarPhaseText").textContent = getLunarPhaseName(moon.age);
  document.getElementById("moonAgeText").textContent = `อายุจันทร์ ${moon.age} วัน · รอบจันทรคติ ${Math.floor(moon.phase * 100)}%`;
  document.getElementById("resultTitle").textContent = favorable ? "ฤกษ์มงคล เปิดรับทรัพย์" : "ควรงดเว้น เก็บทรัพย์";
  document.getElementById("resultDesc").textContent = descriptions[currentMode][Number(favorable)];
  result.dataset.outcome = favorable ? "favorable" : "wait";
  result.hidden = false;
}

datePicker.addEventListener("change", updateApp);
