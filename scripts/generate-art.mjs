/**
 * Generates the original demo artwork used by the sample invitation.
 * Every shape is drawn here from scratch (no third-party assets), which keeps
 * the demo fully licensed. Run: node scripts/generate-art.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "images", "demo");
mkdirSync(OUT, { recursive: true });

const gold = "#d9b45f";
const lightGold = "#f0d99a";
const cream = "#fbf1d9";

const defs = (palette) => `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${palette.top}"/>
      <stop offset="1" stop-color="${palette.bottom}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="55%">
      <stop offset="0" stop-color="${gold}" stop-opacity=".38"/>
      <stop offset=".55" stop-color="${gold}" stop-opacity=".08"/>
      <stop offset="1" stop-color="${gold}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldline" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${lightGold}"/>
      <stop offset=".5" stop-color="${gold}"/>
      <stop offset="1" stop-color="#9c7620"/>
    </linearGradient>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${gold}" opacity=".22"/>
    </pattern>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
  </defs>`;

const frame = (w, h, color = gold) => `
  <g fill="none" stroke="${color}">
    <rect x="26" y="26" width="${w - 52}" height="${h - 52}" stroke-width="1.2" opacity=".55"/>
    <rect x="40" y="40" width="${w - 80}" height="${h - 80}" stroke-width=".7" opacity=".35"/>
    <g stroke-width="1.1" opacity=".8">
      <path d="M26 122V70c0-24 20-44 44-44h52"/>
      <path d="M${w - 26} 122V70c0-24-20-44-44-44h-52"/>
      <path d="M26 ${h - 122}V${h - 70}c0 24 20 44 44 44h52"/>
      <path d="M${w - 26} ${h - 122}V${h - 70}c0 24-20 44-44 44h-52"/>
    </g>
    <g stroke-width=".8" opacity=".6">
      <path d="M54 96c14-1 22 7 24 20-13 2-21-5-24-20ZM54 96c1 14 7 22 20 24-2-13-8-21-20-24Z"/>
      <path d="M${w - 54} 96c-14-1-22 7-24 20 13 2 21-5 24-20ZM${w - 54} 96c-1 14-7 22-20 24 2-13 8-21 20-24Z"/>
    </g>
  </g>`;

const temple = (cx, baseY, scale, color = gold, opacity = 0.55) => `
  <g transform="translate(${cx} ${baseY}) scale(${scale})" fill="none" stroke="${color}" stroke-width="1.2" opacity="${opacity}">
    <path d="M-150 0h300M-132 0V-26h264V0"/>
    <path d="M-104-26v-44h208v44M-84-70v-30h168v30"/>
    <path d="M-58-100l58-58 58 58M-42-100l42-42 42 42"/>
    <path d="M-8-158l8-24 8 24M-26-142l26-34 26 34"/>
    <path d="M-150-26l-14-18h28M150-26l14-18h-28M-132-70l-10-14h20M132-70l10-14h-20"/>
    <path d="M-70-26v-18h20v18M-10-26v-18h20v18M50-26v-18h20v18M-104-70v-18h16v18M88-70v-18h16v18"/>
    <path d="M-30-158v-10M30-158v-10" stroke-linecap="round"/>
  </g>`;

const lotus = (cx, cy, scale, color = gold, opacity = 0.85) => `
  <g transform="translate(${cx} ${cy}) scale(${scale})" fill="none" stroke="${color}" stroke-width="1.3" opacity="${opacity}">
    <path d="M0 12C-12 6-17-2-16-12c6 1 11 4 14 9-1-9 0-16 4-22 4 6 5 13 4 22 3-5 8-8 14-9 1 10-4 18-16 24Z"/>
    <path d="M0 12C-6 5-8-2-7-9c3 2 5 5 7 9 2-4 4-7 7-9 1 7-1 14-7 21Z" opacity=".7"/>
    <path d="M-34 12h68" stroke-linecap="round" opacity=".6"/>
  </g>`;

const sprig = (x, y, scale, rotate = 0, color = gold, opacity = 0.6) => `
  <g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})" fill="none" stroke="${color}" stroke-width="1.2" opacity="${opacity}">
    <path d="M0 0c6-26 6-50 2-74"/>
    <path d="M2-20c-12-3-20-11-24-24 12 1 20 9 24 22M3-42c11-4 18-12 21-24-11 2-18 9-21 22M1-60c-8-4-13-11-15-20 9 2 14 8 16 18"/>
    <ellipse cx="8" cy="-80" rx="5" ry="9" transform="rotate(24 8 -80)"/>
    <ellipse cx="-4" cy="-78" rx="5" ry="8" transform="rotate(-30 -4 -78)" opacity=".7"/>
  </g>`;

const couple = (cx, baseY, scale, options = {}) => {
  const { groomFill = "#2c0c14", brideFill = "#5a1526", line = gold } = options;
  return `
  <g transform="translate(${cx} ${baseY}) scale(${scale})">
    <!-- groom -->
    <g transform="translate(-46 0)">
      <path d="M0 0c-4-34-2-58 4-78 5-16 12-24 22-24s17 8 22 24c6 20 8 44 4 78Z" fill="${groomFill}" stroke="${line}" stroke-width="1.2"/>
      <circle cx="26" cy="-122" r="22" fill="${groomFill}" stroke="${line}" stroke-width="1.2"/>
      <path d="M8-132c4-12 12-18 24-16" stroke="${line}" stroke-width="1" fill="none"/>
      <path d="M10-78l16 10 16-10" stroke="${line}" stroke-width=".9" fill="none" opacity=".8"/>
      <path d="M14-52h24M12-36h28" stroke="${line}" stroke-width=".8" opacity=".5"/>
    </g>
    <!-- bride -->
    <g transform="translate(48 0)">
      <path d="M-8 0c-8-40-12-66-4-88 5-14 13-22 26-22s21 8 26 22c8 22 4 48-4 88Z" fill="${brideFill}" stroke="${line}" stroke-width="1.2"/>
      <path d="M-14-8c-12 4-20 6-28 2 8-12 18-18 32-18" fill="${brideFill}" stroke="${line}" stroke-width="1" opacity=".9"/>
      <circle cx="22" cy="-132" r="21" fill="${brideFill}" stroke="${line}" stroke-width="1.2"/>
      <path d="M6-146c2-10 8-16 18-18 8 6 12 14 11 24" fill="none" stroke="${line}" stroke-width="1"/>
      <path d="M40-146c6-4 10-10 11-17" fill="none" stroke="${line}" stroke-width="1" opacity=".8"/>
      <path d="M4-86l18 12 18-12M8-64h28M6-46h32" stroke="${line}" stroke-width=".8" fill="none" opacity=".55"/>
      <circle cx="22" cy="-68" r="2.4" fill="${line}" opacity=".8"/>
    </g>
  </g>`;
};

const petals = (items) =>
  items
    .map(
      ([x, y, s, r, o]) => `
    <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}" fill="${gold}">
      <path d="M0 0c6-9 12-11 17-7 4 4 2 10-5 14-5 3-9 2-12-1 4 0 8-1 11-4-5 1-9 0-11-2Z"/>
    </g>`,
    )
    .join("");

function write(name, width, height, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">${body}</svg>`;
  writeFileSync(join(OUT, name), svg, "utf8");
  console.log("wrote", name);
}

// ---------------------------------------------------------------------------
// Hero — cinematic ruby courtyard
// ---------------------------------------------------------------------------
write(
  "hero.svg",
  1600,
  1000,
  `${defs({ top: "#3b0f1a", bottom: "#1d0710" })}
  <rect width="1600" height="1000" fill="url(#bg)"/>
  <rect width="1600" height="1000" fill="url(#dots)" opacity=".5"/>
  <circle cx="800" cy="430" r="330" fill="url(#glow)"/>
  <circle cx="800" cy="430" r="230" fill="none" stroke="${gold}" stroke-width=".8" opacity=".28"/>
  <circle cx="800" cy="430" r="260" fill="none" stroke="${gold}" stroke-width=".5" opacity=".18" stroke-dasharray="2 8"/>
  ${temple(800, 720, 2.1, gold, 0.42)}
  <g opacity=".8">${couple(800, 770, 1.75, { groomFill: "#1c070d", brideFill: "#4a1020" })}</g>
  <g fill="none" stroke="${gold}" stroke-width="1" opacity=".35">
    <path d="M0 820c180-40 350-10 480 30M1600 820c-180-40-350-10-480 30"/>
    <path d="M0 880c240-50 480-20 620 30M1600 880c-240-50-480-20-620 30"/>
  </g>
  ${lotus(250, 850, 2.2)}
  ${lotus(1350, 860, 2.6, gold, 0.7)}
  ${lotus(490, 900, 1.5, gold, 0.55)}
  ${lotus(1120, 915, 1.7, gold, 0.5)}
  ${sprig(150, 330, 1.6, -18)}
  ${sprig(1450, 330, 1.6, 18)}
  ${sprig(300, 600, 1.1, -34, gold, 0.4)}
  ${sprig(1300, 600, 1.1, 34, gold, 0.4)}
  ${petals([[420, 380, 1, 20, 0.5], [1180, 300, 0.8, -30, 0.4], [980, 520, 0.7, 60, 0.35], [620, 560, 0.6, -10, 0.4], [1420, 700, 0.9, 40, 0.3]])}
  ${frame(1600, 1000)}`,
);

// ---------------------------------------------------------------------------
// Cover — ivory arch with royal couple
// ---------------------------------------------------------------------------
write(
  "cover.svg",
  1000,
  1400,
  `${defs({ top: "#fbf4e4", bottom: "#f1e2c4" })}
  <rect width="1000" height="1400" fill="url(#bg)"/>
  <rect width="1000" height="1400" fill="url(#dots)" opacity=".7"/>
  <circle cx="500" cy="560" r="330" fill="${gold}" opacity=".08"/>
  <g fill="none" stroke="${gold}" stroke-width="1.4" opacity=".7">
    <path d="M210 1080V520c0-160 130-290 290-290s290 130 290 290v560"/>
    <path d="M232 1080V520c0-148 120-268 268-268s268 120 268 268v560" stroke-width=".6" opacity=".6"/>
    <path d="M210 1080h580" stroke-width="1.2"/>
  </g>
  <g opacity=".92">${couple(500, 1000, 2.4, { groomFill: "#4c1220", brideFill: "#8d2237" })}</g>
  ${lotus(500, 1105, 2.4, "#a86f24", 0.7)}
  ${sprig(170, 560, 2.2, -24, "#a86f24", 0.55)}
  ${sprig(830, 560, 2.2, 24, "#a86f24", 0.55)}
  <g fill="none" stroke="#a86f24" stroke-width="1" opacity=".4">
    <path d="M330 1235h340M355 1260h290"/>
  </g>
  ${petals([[280, 360, 1, 30, 0.35], [710, 300, 0.8, -20, 0.3], [760, 760, 0.7, 50, 0.3], [230, 820, 0.6, -40, 0.3]])}
  ${frame(1000, 1400, "#a86f24")}`,
);

// ---------------------------------------------------------------------------
// Groom portrait
// ---------------------------------------------------------------------------
write(
  "groom.svg",
  900,
  1200,
  `${defs({ top: "#4c1220", bottom: "#25070f" })}
  <rect width="900" height="1200" fill="url(#bg)"/>
  <rect width="900" height="1200" fill="url(#dots)" opacity=".45"/>
  <circle cx="450" cy="560" r="330" fill="url(#glow)"/>
  <circle cx="450" cy="540" r="300" fill="none" stroke="${gold}" stroke-width="1" opacity=".4"/>
  <circle cx="450" cy="540" r="318" fill="none" stroke="${gold}" stroke-width=".6" opacity=".25" stroke-dasharray="1 7"/>
  ${temple(450, 880, 1.2, gold, 0.22)}
  <g transform="translate(450 900) scale(3.1)">
    <path d="M0 0c-4-34-2-58 4-78 5-16 12-24 22-24s17 8 22 24c6 20 8 44 4 78Z" fill="#1c070d" stroke="${gold}" stroke-width=".7"/>
    <circle cx="26" cy="-122" r="22" fill="#1c070d" stroke="${gold}" stroke-width=".7"/>
    <path d="M8-132c4-12 12-18 24-16M10-78l16 10 16-10M14-52h24M12-36h28" stroke="${gold}" stroke-width=".6" fill="none" opacity=".8"/>
  </g>
  ${sprig(180, 700, 1.8, -20)}
  ${sprig(720, 700, 1.8, 20)}
  ${lotus(450, 1055, 1.8, gold, 0.7)}
  ${petals([[250, 380, 0.8, 20, 0.4], [670, 320, 0.6, -30, 0.35], [740, 820, 0.7, 50, 0.3]])}
  ${frame(900, 1200)}`,
);

// ---------------------------------------------------------------------------
// Bride portrait
// ---------------------------------------------------------------------------
write(
  "bride.svg",
  900,
  1200,
  `${defs({ top: "#fdf1f1", bottom: "#f2d3d6" })}
  <rect width="900" height="1200" fill="url(#bg)"/>
  <rect width="900" height="1200" fill="url(#dots)" opacity=".65"/>
  <circle cx="450" cy="540" r="300" fill="#c67c8f" opacity=".12"/>
  <circle cx="450" cy="540" r="300" fill="none" stroke="#a86f24" stroke-width="1" opacity=".45"/>
  <circle cx="450" cy="540" r="318" fill="none" stroke="#a86f24" stroke-width=".6" opacity=".3" stroke-dasharray="1 7"/>
  <g transform="translate(450 900) scale(3.1)">
    <path d="M-8 0c-8-40-12-66-4-88 5-14 13-22 26-22s21 8 26 22c8 22 4 48-4 88Z" fill="#8d2237" stroke="#a86f24" stroke-width=".7"/>
    <path d="M-14-8c-12 4-20 6-28 2 8-12 18-18 32-18" fill="#8d2237" stroke="#a86f24" stroke-width=".6"/>
    <circle cx="22" cy="-132" r="21" fill="#8d2237" stroke="#a86f24" stroke-width=".7"/>
    <path d="M6-146c2-10 8-16 18-18 8 6 12 14 11 24M40-146c6-4 10-10 11-17" fill="none" stroke="#a86f24" stroke-width=".6"/>
    <path d="M4-86l18 12 18-12M8-64h28M6-46h32" stroke="#a86f24" stroke-width=".6" fill="none" opacity=".7"/>
  </g>
  ${sprig(170, 700, 1.8, -24, "#8d4c5e", 0.55)}
  ${sprig(730, 700, 1.8, 24, "#8d4c5e", 0.55)}
  ${lotus(450, 1055, 1.8, "#a86f24", 0.8)}
  ${petals([[250, 380, 0.8, 20, 0.5], [670, 320, 0.6, -30, 0.4], [740, 820, 0.7, 50, 0.4]])}
  ${frame(900, 1200, "#a86f24")}`,
);

// ---------------------------------------------------------------------------
// Gallery — lotus hands
// ---------------------------------------------------------------------------
write(
  "gallery-1.svg",
  1200,
  900,
  `${defs({ top: "#fbf4e4", bottom: "#ecdcc0" })}
  <rect width="1200" height="900" fill="url(#bg)"/>
  <rect width="1200" height="900" fill="url(#dots)" opacity=".6"/>
  <circle cx="600" cy="430" r="300" fill="${gold}" opacity=".1"/>
  <g fill="none" stroke="#8d2237" stroke-width="2" stroke-linecap="round" opacity=".75">
    <path d="M370 700c60-90 120-140 200-150 60-8 120 20 160 70"/>
    <path d="M430 680c-30-50-20-100 20-120 30-16 60 0 70 30M700 640c30-46 20-92-16-114-26-16-56-6-68 24" stroke-width="1.4"/>
    <path d="M500 560c20-40 60-60 100-60s80 20 100 60" stroke-width="1.2" opacity=".5"/>
  </g>
  ${lotus(600, 450, 6, "#8d2237", 0.9)}
  ${sprig(220, 500, 2.2, -28, "#a86f24", 0.6)}
  ${sprig(980, 500, 2.2, 28, "#a86f24", 0.6)}
  ${petals([[350, 250, 1, 20, 0.4], [820, 220, 0.8, -20, 0.35], [930, 720, 0.7, 40, 0.3], [270, 740, 0.6, -30, 0.3]])}
  ${frame(1200, 900, "#a86f24")}`,
);

// ---------------------------------------------------------------------------
// Gallery — temple dusk
// ---------------------------------------------------------------------------
write(
  "gallery-2.svg",
  1200,
  900,
  `${defs({ top: "#3b0f1a", bottom: "#18060c" })}
  <rect width="1200" height="900" fill="url(#bg)"/>
  <rect width="1200" height="900" fill="url(#dots)" opacity=".4"/>
  <circle cx="600" cy="420" r="240" fill="${gold}" opacity=".18"/>
  <circle cx="600" cy="420" r="240" fill="none" stroke="${gold}" stroke-width=".8" opacity=".4"/>
  ${temple(600, 700, 2.6, gold, 0.55)}
  <g fill="none" stroke="${gold}" stroke-width="1" opacity=".3">
    <path d="M0 760c200-30 380-10 540 30M1200 760c-200-30-380-10-540 30"/>
  </g>
  ${lotus(240, 800, 2.4, gold, 0.7)}
  ${lotus(960, 810, 2.1, gold, 0.6)}
  ${sprig(160, 380, 1.6, -20)}
  ${sprig(1040, 380, 1.6, 20)}
  ${petals([[300, 250, 0.8, 20, 0.4], [900, 220, 0.7, -20, 0.35], [980, 620, 0.8, 40, 0.3]])}
  ${frame(1200, 900)}`,
);

// ---------------------------------------------------------------------------
// Gallery — floral mandala
// ---------------------------------------------------------------------------
write(
  "gallery-3.svg",
  900,
  1200,
  `${defs({ top: "#f7efe3", bottom: "#ead6bd" })}
  <rect width="900" height="1200" fill="url(#bg)"/>
  <rect width="900" height="1200" fill="url(#dots)" opacity=".7"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315]
    .map(
      (angle) => `
    <g transform="translate(450 520) rotate(${angle})" fill="none" stroke="#b9846a" stroke-width="1" opacity=".5">
      <path d="M0-40c40-40 90-40 120 0-30 40-80 40-120 0Z"/>
      <circle cx="70" cy="0" r="10"/>
      <path d="M0-130c22 22 22 48 0 70-22-22-22-48 0-70Z"/>
    </g>`,
    )
    .join("")}
  <circle cx="450" cy="520" r="240" fill="none" stroke="#b9846a" stroke-width=".8" opacity=".5"/>
  <circle cx="450" cy="520" r="200" fill="none" stroke="#b9846a" stroke-width="1.4" opacity=".7"/>
  ${lotus(450, 520, 4.6, "#8d4c5e", 0.9)}
  ${sprig(210, 950, 2.2, -20, "#8d4c5e", 0.5)}
  ${sprig(690, 950, 2.2, 20, "#8d4c5e", 0.5)}
  ${petals([[300, 260, 0.8, 20, 0.4], [620, 240, 0.6, -20, 0.35], [760, 820, 0.7, 40, 0.3]])}
  ${frame(900, 1200, "#b9846a")}`,
);

// ---------------------------------------------------------------------------
// Gallery — lanterns
// ---------------------------------------------------------------------------
write(
  "gallery-4.svg",
  1200,
  900,
  `${defs({ top: "#2b1b3d", bottom: "#150c20" })}
  <rect width="1200" height="900" fill="url(#bg)"/>
  <rect width="1200" height="900" fill="url(#dots)" opacity=".4"/>
  <circle cx="600" cy="450" r="330" fill="${gold}" opacity=".025"/>
  <g transform="translate(600 420)" fill="none" stroke="${gold}" stroke-width="1.4" opacity=".7">
    <path d="M0-170v34"/>
    <path d="M-78-70L0 34l78-104L0-148Z"/>
    <path d="M-58-70v64M58-70v64M-38-70v54M38-70v54"/>
    <path d="M-78-70h156M0 34v42"/>
    <circle cx="0" cy="-70" r="26" fill="${gold}" opacity=".14"/>
    <path d="M-16-86l16 32 16-32M-16-54l16-32 16 32" opacity=".55"/>
    <path d="M-46 92h92M-30 104h60" stroke-linecap="round" opacity=".5"/>
  </g>
  ${[
    [300, 180, 22],
    [470, 120, 16],
    [650, 190, 26],
    [850, 140, 18],
    [980, 260, 14],
    [180, 300, 12],
    [540, 300, 12],
    [760, 330, 14],
  ]
    .map(
      ([x, y, r]) => `
    <g transform="translate(${x} ${y})" fill="none" stroke="${gold}" stroke-width="1.1" opacity=".65">
      <path d="M0-${r * 2}v${r}"/>
      <path d="M-${r} ${r * 0.3}l${r} ${r}l${r}-${r}l-${r}-${r}Z"/>
      <path d="M-${r * 0.55} ${r * 0.3}v${r}M${r * 0.55} ${r * 0.3}v${r}"/>
      <path d="M0 ${r * 1.3}v${r * 0.6}" stroke-linecap="round"/>
      <circle cx="0" cy="${r * 0.3}" r="${r * 0.28}" fill="${gold}" opacity=".3"/>
    </g>`,
    )
    .join("")}
  <g fill="none" stroke="${gold}" stroke-width="1" opacity=".3">
    <path d="M0 760c240-40 480-20 660 20M1200 760c-240-40-480-20-660 20"/>
  </g>
  ${lotus(220, 800, 2.2, gold, 0.6)}
  ${lotus(980, 810, 2.5, gold, 0.65)}
  ${sprig(1050, 560, 1.4, 24)}
  ${sprig(150, 560, 1.4, -24)}
  ${frame(1200, 900)}`,
);

// ---------------------------------------------------------------------------
// Thank-you
// ---------------------------------------------------------------------------
write(
  "thanks.svg",
  1600,
  900,
  `${defs({ top: "#fbf4e4", bottom: "#efdfc2" })}
  <rect width="1600" height="900" fill="url(#bg)"/>
  <rect width="1600" height="900" fill="url(#dots)" opacity=".65"/>
  <circle cx="800" cy="400" r="300" fill="${gold}" opacity=".1"/>
  ${temple(800, 640, 1.8, "#a86f24", 0.3)}
  <g opacity=".9">${couple(800, 640, 1.2, { groomFill: "#4c1220", brideFill: "#8d2237" })}</g>
  ${lotus(330, 740, 2.6, "#a86f24", 0.6)}
  ${lotus(1270, 750, 2.2, "#a86f24", 0.55)}
  ${sprig(230, 380, 1.8, -26, "#a86f24", 0.5)}
  ${sprig(1370, 380, 1.8, 26, "#a86f24", 0.5)}
  ${petals([[500, 220, 0.8, 20, 0.35], [1100, 200, 0.7, -20, 0.3], [1250, 560, 0.7, 40, 0.3]])}
  ${frame(1600, 900, "#a86f24")}`,
);
