// Generates the drawing plates in public/projects/*.svg.
// These stand in for photography until the client supplies it (see README).
// Run: node scripts/plates.mjs

import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/projects";
mkdirSync(OUT, { recursive: true });

const INK = "#171612";
const GRAPHITE = "#2B2A25";
const STONE = "#8C8579";
const BRONZE = "#9A6B43";
const PAPER = "#F7F4EE";
const BONE = "#EDE9E1";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";

const defs = `
<defs>
  <pattern id="earth" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="14" stroke="${INK}" stroke-width="1" stroke-opacity="0.35"/>
  </pattern>
  <pattern id="conc" width="22" height="22" patternUnits="userSpaceOnUse">
    <circle cx="4" cy="5" r="1.3" fill="${INK}" fill-opacity="0.45"/>
    <circle cx="15" cy="12" r="1" fill="${INK}" fill-opacity="0.4"/>
    <path d="M8 17 l3 -2 l1 3 z" fill="none" stroke="${INK}" stroke-opacity="0.4" stroke-width="0.8"/>
  </pattern>
  <pattern id="insul" width="24" height="16" patternUnits="userSpaceOnUse">
    <path d="M0 8 C 6 0, 12 0, 12 8 S 18 16, 24 8" fill="none" stroke="${INK}" stroke-opacity="0.45" stroke-width="1"/>
  </pattern>
  <pattern id="timber" width="10" height="40" patternUnits="userSpaceOnUse">
    <path d="M2 0 C 4 10, 0 30, 3 40" fill="none" stroke="${INK}" stroke-opacity="0.35" stroke-width="0.8"/>
  </pattern>
  <pattern id="stipple" width="18" height="18" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="4" r="0.9" fill="${INK}" fill-opacity="0.35"/>
    <circle cx="12" cy="9" r="0.7" fill="${INK}" fill-opacity="0.3"/>
    <circle cx="6" cy="14" r="0.8" fill="${INK}" fill-opacity="0.3"/>
    <circle cx="15" cy="16" r="0.6" fill="${INK}" fill-opacity="0.25"/>
  </pattern>
</defs>`;

const svg = (w, h, body, bg = PAPER) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs}<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>\n`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const t = (x, y, s, { size = 13, anchor = "start", fill = INK, ls = 2, rot = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" letter-spacing="${ls}" text-anchor="${anchor}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}>${esc(s)}</text>`;

const line = (x1, y1, x2, y2, w = 1.5, c = INK, extra = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;

const rect = (x, y, w, h, { fill = "none", stroke = INK, sw = 1.5, extra = "" } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;

// Title block in the bottom-right corner.
const titleBlock = (w, h, code, title, scale) => {
  const bw = 330, bh = 74, x = w - bw - 36, y = h - bh - 36;
  return `<g>
    ${rect(x, y, bw, bh, { sw: 1 })}
    ${line(x + 86, y, x + 86, y + bh, 1)}
    ${line(x + 86, y + 40, x + bw, y + 40, 1)}
    ${t(x + 43, y + 44, code, { size: 16, anchor: "middle" })}
    ${t(x + 100, y + 27, title.toUpperCase(), { size: 11 })}
    ${t(x + 100, y + 61, scale, { size: 11, fill: GRAPHITE })}
    ${t(x + bw - 14, y + 61, "MERIDIAN", { size: 11, anchor: "end", fill: GRAPHITE })}
  </g>`;
};

const north = (x, y, r = 22) => `<g>
  <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="1.2"/>
  <path d="M${x} ${y - r - 8} L${x + r * 0.45} ${y + r * 0.7} L${x} ${y + r * 0.35} L${x - r * 0.45} ${y + r * 0.7} Z" fill="${INK}"/>
  ${t(x, y - r - 14, "N", { size: 12, anchor: "middle", ls: 0 })}
</g>`;

const scaleBar = (x, y, unit, n = 5) => {
  let s = "";
  for (let i = 0; i < n; i++) s += rect(x + i * unit, y, unit, 8, { fill: i % 2 ? "none" : INK, sw: 1 });
  s += t(x, y + 26, "0", { size: 10, ls: 1 }) + t(x + n * unit, y + 26, `${n} M`, { size: 10, ls: 1, anchor: "middle" });
  return s;
};

// Wall with a window gap — helper for plans. Walls drawn as filled poché.
const wall = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${GRAPHITE}"/>`;
const win = (x, y, w, h) =>
  `<g>${rect(x, y, w, h, { fill: PAPER, sw: 1 })}${w > h ? line(x, y + h / 2, x + w, y + h / 2, 1) : line(x + w / 2, y, x + w / 2, y + h, 1)}</g>`;
const door = (x, y, r, rot = 0) =>
  `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x} ${y} L${x + r} ${y} A ${r} ${r} 0 0 0 ${x} ${y - r}" fill="none" stroke="${INK}" stroke-width="1"/>${line(x, y, x, y - r, 1.5)}</g>`;
const label = (x, y, s) => t(x, y, s, { size: 12, anchor: "middle", fill: GRAPHITE });

/* 1. House on a Slope — plan */
{
  const W = 1200, H = 900;
  const x0 = 110, x1 = 1090, y0 = 300, y1 = 560, th = 14;
  let b = "";
  b += rect(x0 - 40, y1, 500, 120, { fill: "url(#conc)", sw: 0, stroke: "none" }) + line(x0 - 40, y1 + 120, x0 + 460, y1 + 120, 1, INK, 'stroke-dasharray="6 6"');
  b += rect(x0 + 640, y1, 340, 150, { fill: BONE, sw: 1 });
  for (let i = x0 + 650; i < x0 + 980; i += 22) b += line(i, y1 + 4, i, y1 + 146, 0.7, STONE);
  b += label(x0 + 810, y1 + 182, "TERRACE");
  b += wall(x0, y0, x1 - x0, th) + wall(x0, y1 - th, x1 - x0, th) + wall(x0, y0, th, y1 - y0) + wall(x1 - th, y0, th, y1 - y0);
  for (const [a, w] of [[x0 + 60, 120], [x0 + 260, 120], [x0 + 460, 90], [x0 + 650, 300]]) b += win(a, y1 - th, w, th);
  for (const [a, w] of [[x0 + 120, 50], [x0 + 560, 60], [x0 + 860, 120]]) b += win(a, y0, w, th);
  b += wall(x0 + 200, y0, 8, 170) + wall(x0 + 400, y0, 8, 170) + wall(x0 + 590, y0, 8, y1 - y0);
  b += wall(x0, y0 + 170, 300, 8) + wall(x0 + 340, y0 + 170, 258, 8);
  b += door(x0 + 300, y0 + 174, 36, 0) + door(x0 + 598, y0 + 210, 40, 90);
  // half-level stair
  for (let i = 0; i < 7; i++) b += line(x0 + 600 + i * 12, y0 + 200, x0 + 600 + i * 12, y0 + 250, 1);
  b += `<path d="M${x0 + 600} ${y0 + 225} L${x0 + 690} ${y0 + 225}" stroke="${INK}" stroke-width="1" marker-end="none"/>`;
  b += t(x0 + 645, y0 + 270, "+0.75", { size: 11, anchor: "middle", fill: GRAPHITE });
  b += label(x0 + 100, y0 + 100, "BED 1") + label(x0 + 300, y0 + 100, "BED 2") + label(x0 + 500, y0 + 100, "BED 3");
  b += label(x0 + 300, y0 + 230, "BATH") + label(x0 + 520, y0 + 230, "HALL");
  b += label(x0 + 820, y0 + 120, "LIVING") + label(x0 + 820, y0 + 210, "KITCHEN");
  b += rect(x0 + 740, y0 + 190, 170, 34, { sw: 1 });
  b += t(x0 + 6, y0 - 20, "−0.75  BEDROOM LEVEL", { size: 11, fill: GRAPHITE }) + t(x1 - 6, y0 - 20, "±0.00  LIVING LEVEL", { size: 11, fill: GRAPHITE, anchor: "end" });
  // section cut line
  b += line(x0 + 760, y0 - 70, x0 + 760, y1 + 220, 1, INK, 'stroke-dasharray="18 6 4 6"') + t(x0 + 760, y0 - 80, "A", { size: 14, anchor: "middle" }) + t(x0 + 760, y1 + 244, "A", { size: 14, anchor: "middle" });
  b += north(110, 110) + scaleBar(170, 110, 30) + titleBlock(W, H, "W-01", "House on a Slope — plan", "1:200");
  writeFileSync(`${OUT}/house-on-a-slope-plan.svg`, svg(W, H, b));
}

/* 2. Courtyard House — plan */
{
  const W = 1200, H = 900;
  const x0 = 330, y0 = 150, s = 560, th = 14, c0 = 520 - 30, cs = 240;
  let b = "";
  b += wall(x0, y0, s, th) + wall(x0, y0 + s - th, s, th) + wall(x0, y0, th, s) + wall(x0 + s - th, y0, th, s);
  // courtyard
  b += rect(x0 + 160, y0 + 160, cs, cs, { fill: BONE, sw: 0, stroke: "none" });
  b += wall(x0 + 160, y0 + 160, cs, 8) + wall(x0 + 160, y0 + 160 + cs - 8, cs, 8) + wall(x0 + 160, y0 + 160, 8, cs) + wall(x0 + 160 + cs - 8, y0 + 160, 8, cs);
  b += win(x0 + 190, y0 + 160, 180, 8) + win(x0 + 190, y0 + 160 + cs - 8, 180, 8) + win(x0 + 160, y0 + 190, 8, 180) + win(x0 + 160 + cs - 8, y0 + 190, 8, 180);
  for (const [cx, cy, r] of [[x0 + 250, y0 + 250, 46], [x0 + 330, y0 + 320, 30]]) {
    b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${cx}" cy="${cy}" r="3" fill="${INK}"/>`;
  }
  b += label(x0 + 280, y0 + 390, "COURT");
  // rooms
  b += wall(x0 + 160, y0, 8, 160) + wall(x0 + 400, y0, 8, 160) + wall(x0, y0 + 400, 160, 8) + wall(x0 + 400, y0 + 400, 160, 8);
  b += label(x0 + 82, y0 + 90, "ENTRY") + label(x0 + 280, y0 + 90, "KITCHEN") + label(x0 + 482, y0 + 90, "DINING");
  b += label(x0 + 82, y0 + 290, "STUDY") + label(x0 + 482, y0 + 290, "LIVING");
  b += label(x0 + 82, y0 + 490, "BED 2") + label(x0 + 280, y0 + 490, "BED 1") + label(x0 + 482, y0 + 490, "BATH");
  b += win(x0 + 200, y0 + s - th, 160, th) + win(x0 + s - th, y0 + 200, th, 160) + win(x0 + 420, y0, 120, th);
  b += door(x0 + 40, y0 + 14, 40, 0);
  b += north(110, 110) + scaleBar(170, 110, 30) + titleBlock(W, H, "W-02", "Courtyard House — plan", "1:200");
  writeFileSync(`${OUT}/courtyard-house-plan.svg`, svg(W, H, b));
}

/* 3. Lime & Oak — apartment plan */
{
  const W = 1200, H = 900;
  const x0 = 170, y0 = 180, w = 860, h = 470, th = 30;
  let b = "";
  b += wall(x0, y0, w, th) + wall(x0, y0 + h - th, w, th) + wall(x0, y0, th, h) + wall(x0 + w - th, y0, th, h);
  for (const a of [x0 + 90, x0 + 300, x0 + 510, x0 + 720]) b += win(a, y0 + h - th, 110, th);
  for (const a of [x0 + 110, x0 + 560]) b += win(a, y0, 100, th);
  // oak joinery wall
  b += rect(x0 + 260, y0 + th, 560, 46, { fill: "url(#timber)", sw: 1.2 });
  b += t(x0 + 540, y0 + th + 72, "OAK JOINERY WALL", { size: 11, anchor: "middle", fill: BRONZE });
  b += wall(x0 + 230, y0, 10, 240) + wall(x0, y0 + 240, 240, 10);
  b += door(x0 + 240, y0 + 200, 38, 90);
  b += label(x0 + 120, y0 + 130, "BED") + label(x0 + 120, y0 + 360, "BATH");
  b += label(x0 + 540, y0 + 230, "LIVING") + label(x0 + 540, y0 + 360, "KITCHEN");
  b += rect(x0 + 420, y0 + 380, 240, 36, { sw: 1 });
  b += t(x0 + w / 2, y0 - 30, "PARTY WALL", { size: 11, anchor: "middle", fill: GRAPHITE });
  b += north(110, 110) + scaleBar(170, 110, 30) + titleBlock(W, H, "W-03", "Lime & Oak — plan", "1:100");
  writeFileSync(`${OUT}/lime-and-oak-plan.svg`, svg(W, H, b));
}

/* 4. The Long Room — long section */
{
  const W = 1200, H = 900;
  const x0 = 90, x1 = 1110, gy = 600, top = 360;
  let b = "";
  b += rect(0, gy, W, 120, { fill: "url(#earth)", sw: 0, stroke: "none" }) + line(0, gy, W, gy, 2.5);
  b += rect(x0, gy - 16, x1 - x0, 16, { fill: GRAPHITE, sw: 0, stroke: "none" });
  b += rect(x0, top, 16, gy - top, { fill: GRAPHITE, sw: 0, stroke: "none" }) + rect(x1 - 16, top, 16, gy - top, { fill: GRAPHITE, sw: 0, stroke: "none" });
  // sawtooth roof
  let p = `M${x0} ${top}`;
  const n = 8, step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * step;
    p += ` L${a} ${top - 90} L${a + step} ${top}`;
  }
  b += `<path d="${p}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * step;
    b += line(a + 4, top - 84, a + 4, top - 4, 1, INK);
    b += line(a + 10, top - 70, a + step * 0.7, gy - 40, 1, STONE, 'stroke-dasharray="4 8"');
  }
  b += line(x0 + 16, top, x1 - 16, top, 1.5);
  // works on the wall (elevation beyond)
  for (const [a, w, h] of [[160, 120, 150], [330, 70, 90], [450, 200, 120], [710, 90, 160], [860, 150, 110]]) {
    b += rect(a, gy - 120 - h, w, h, { sw: 1, stroke: GRAPHITE });
  }
  b += t(x0, top - 120, "NORTH LIGHT, 8 BAYS", { size: 11, fill: GRAPHITE });
  b += line(x0, gy + 22, x1, gy + 22, 1) + line(x0, gy + 14, x0, gy + 30, 1) + line(x1, gy + 14, x1, gy + 30, 1);
  b += scaleBar(90, 110, 30) + titleBlock(W, H, "W-04", "The Long Room — section", "1:200");
  writeFileSync(`${OUT}/the-long-room-section.svg`, svg(W, H, b));
}

/* 5. House on a Slope — section A–A (full-bleed) */
{
  const W = 2400, H = 1100;
  const ground = (x) => 520 + (x / W) * 300; // the slope falls to the south (right)
  const bx0 = 640, bx1 = 1760, split = 1140;
  const fLiv = Math.round(ground(bx1)) - 6; // living floor meets the terrace at grade
  const fBed = fLiv + 45; // bedrooms 0.75 m lower
  const roofLow = Math.round(ground(bx0)) - 10; // bedroom roof at meadow level
  const roofHigh = roofLow - 190; // roof lifts over the living end
  const slab = 34;
  let b = "";
  // sun angles at noon
  b += line(2330, 70, 1560, roofHigh + 40, 1, STONE, 'stroke-dasharray="6 10"') + t(2320, 58, "21 JUN  57°", { size: 15, anchor: "end", fill: GRAPHITE });
  b += line(2390, 420, 1640, roofHigh + 210, 1, STONE, 'stroke-dasharray="6 10"') + t(2380, 406, "21 DEC  11°", { size: 15, anchor: "end", fill: GRAPHITE });
  // earth
  let gp = `M0 ${ground(0)}`;
  for (let x = 40; x <= W; x += 40) gp += ` L${x} ${ground(x)}`;
  b += `<path d="${gp} L${W} ${H} L0 ${H} Z" fill="url(#earth)"/>`;
  // excavation: clear the earth inside the house
  let ex = `M${bx0} ${ground(bx0)}`;
  for (let x = bx0 + 40; x < bx1; x += 40) ex += ` L${x} ${ground(x)}`;
  b += `<path d="${ex} L${bx1} ${ground(bx1)} L${bx1} ${fLiv} L${split} ${fLiv} L${split} ${fBed} L${bx0} ${fBed} Z" fill="${PAPER}"/>`;
  // ground line, interrupted by the house and terrace
  const gline = (xa, xb) => {
    let p = `M${xa} ${ground(xa)}`;
    for (let x = xa + 40; x < xb; x += 40) p += ` L${x} ${ground(x)}`;
    return `<path d="${p} L${xb} ${ground(xb)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  };
  b += gline(0, bx0) + gline(bx1 + 420, W);
  b += rect(bx1, fLiv, 420, slab, { fill: BONE, sw: 1.5 }); // terrace
  // meadow
  for (let x = 16; x < W; x += 24) {
    if (x > bx0 - 10 && x < bx1 + 430) continue;
    const g = ground(x);
    b += line(x, g, x - 4, g - 12 - (x % 3) * 5, 1, INK) + line(x + 7, g, x + 10, g - 9 - (x % 5) * 2, 1, INK);
  }
  // concrete base: retaining wall + two slabs + step
  b += `<path d="M${bx0} ${roofLow} L${bx0 + 46} ${roofLow} L${bx0 + 46} ${fBed} L${split} ${fBed} L${split} ${fLiv} L${bx1} ${fLiv} L${bx1} ${fLiv + slab} L${split + slab} ${fLiv + slab} L${split + slab} ${fBed + slab} L${bx0} ${fBed + slab} Z" fill="url(#conc)" stroke="${INK}" stroke-width="3"/>`;
  // internal wall and south glazing
  b += rect(split - 10, roofLow + 28, 20, fBed - roofLow - 28 - 70, { fill: "none", sw: 1.5 });
  b += line(bx1 - 16, roofHigh + 30, bx1 - 16, fLiv, 1.5) + line(bx1 - 8, roofHigh + 30, bx1 - 8, fLiv, 1.5);
  for (let y = roofHigh + 60; y < fLiv; y += 90) b += line(bx1 - 22, y, bx1 - 2, y, 2);
  // roof: flat over the bedrooms, lifting over living
  b += `<path d="M${bx0 - 60} ${roofLow} L${split} ${roofLow} L${bx1 + 140} ${roofHigh - 20}" fill="none" stroke="${INK}" stroke-width="7"/>`;
  b += `<path d="M${bx0 + 46} ${roofLow + 28} L${split} ${roofLow + 28} L${bx1 - 16} ${roofHigh + 30}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<path d="M${bx0 - 60} ${roofLow} L${bx0 - 60} ${roofLow + 14}" stroke="${INK}" stroke-width="2"/>`;
  // furniture hints
  b += rect(bx0 + 280, fBed - 40, 200, 40, { sw: 1.2 });
  b += rect(split + 200, fLiv - 72, 260, 8, { fill: INK, sw: 0, stroke: "none" }) + line(split + 220, fLiv - 64, split + 220, fLiv, 1.2) + line(split + 440, fLiv - 64, split + 440, fLiv, 1.2);
  // levels + notes
  const lvl = (x, y, s) => `<path d="M${x} ${y} l-10 -14 h20 z" fill="${INK}"/>` + t(x + 18, y - 4, s, { size: 15, fill: GRAPHITE });
  b += lvl(bx0 + 120, fBed, "−0.75  BEDROOMS") + lvl(split + 120, fLiv, "±0.00  LIVING");
  b += t((bx0 + split) / 2 + 40, fBed + slab + 110, "CAST-IN-SITU CONCRETE BASE", { size: 15, anchor: "middle", fill: GRAPHITE });
  b += t(bx1 + 210, fLiv - 24, "TERRACE", { size: 15, anchor: "middle", fill: GRAPHITE });
  b += t(330, ground(330) - 60, "MEADOW", { size: 15, anchor: "middle", fill: GRAPHITE });
  b += t(170, 140, "SECTION A–A", { size: 22 }) + t(170, 172, "HOUSE ON A SLOPE, SKOVEN", { size: 15, fill: GRAPHITE });
  b += scaleBar(170, 210, 60);
  b += t(170, H - 50, "N", { size: 18, anchor: "middle" }) + t(2230, H - 50, "S", { size: 18, anchor: "middle" });
  writeFileSync(`${OUT}/house-on-a-slope-section.svg`, svg(W, H, b).replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" '));
}

/* 6. Eaves junction 1:5 */
{
  const W = 1000, H = 1250;
  const k = 0.2126; // 12° pitch
  const top = (x) => 300 + (940 - x) * k; // roof surface, eaves to the left
  const band = (x0, x1, d0, d1, attrs) =>
    `<path d="M${x0} ${top(x0) + d0} L${x1} ${top(x1) + d0} L${x1} ${top(x1) + d1} L${x0} ${top(x0) + d1} Z" ${attrs}/>`;
  const xr0 = 90, xr1 = 940;
  let b = "";
  b += band(xr0, xr1, 0, 6, `fill="${INK}"`); // zinc
  for (let x = 160; x < xr1; x += 160) b += `<rect x="${x}" y="${top(x) - 14}" width="7" height="16" fill="${INK}"/>`;
  b += band(xr0, xr1, 6, 20, `fill="${GRAPHITE}"`); // deck
  b += band(xr0 + 30, xr1, 20, 58, `fill="url(#timber)" stroke="${INK}" stroke-width="1.2"`); // battens
  b += band(xr0 + 30, xr1, 58, 63, `fill="${INK}"`); // membrane
  b += band(xr0 + 120, xr1, 63, 223, `fill="url(#insul)" stroke="${INK}" stroke-width="1.2"`); // insulation
  b += band(xr0 + 120, xr1, 223, 238, `fill="${GRAPHITE}"`); // ceiling
  // eaves fascia + gutter
  b += `<path d="M${xr0} ${top(xr0)} L${xr0} ${top(xr0) + 70} L${xr0 + 30} ${top(xr0) + 70}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  b += `<path d="M${xr0 - 10} ${top(xr0) + 4} q-10 70 50 70 h40 q24 0 24 -30" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  // wall under the roof
  const wx0 = 560, wx1 = 900, wb = 1080;
  const uy = (x) => top(x) + 238;
  b += `<path d="M${wx0} ${uy(wx0)} L${wx0 + 40} ${uy(wx0 + 40)} L${wx0 + 40} ${wb} L${wx0} ${wb} Z" fill="${GRAPHITE}"/>`;
  b += `<path d="M${wx0 + 40} ${uy(wx0 + 40)} L${wx1 - 28} ${uy(wx1 - 28)} L${wx1 - 28} ${wb} L${wx0 + 40} ${wb} Z" fill="url(#insul)" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<path d="M${wx1 - 28} ${uy(wx1 - 28)} L${wx1} ${uy(wx1)} L${wx1} ${wb} L${wx1 - 28} ${wb} Z" fill="url(#stipple)" stroke="${INK}" stroke-width="1.5"/>`;
  b += line(wx0 - 20, wb, wx1 + 20, wb, 1, INK, 'stroke-dasharray="14 6 3 6"');
  // numbered tags
  const tag = (px, py, tx, ty, n) =>
    `<circle cx="${px}" cy="${py}" r="4" fill="${BRONZE}"/>` + line(px, py, tx, ty, 1, BRONZE) +
    `<circle cx="${tx}" cy="${ty}" r="15" fill="${PAPER}" stroke="${BRONZE}" stroke-width="1.2"/>` + t(tx, ty + 5, n, { size: 13, anchor: "middle", ls: 0 });
  b += tag(330, top(330) + 3, 330, top(330) - 80, "1");
  b += tag(460, top(460) + 40, 460, top(460) - 70, "2");
  b += tag(420, top(420) + 150, 320, top(420) + 260, "3");
  b += tag(wx1 - 14, 860, wx1 + 50, 860, "4");
  b += tag(wx0 + 170, 900, wx0 - 90, 900, "5");
  b += tag(xr0 + 40, top(xr0) + 70, xr0 + 40, top(xr0) + 170, "6");
  // key
  const key = ["ZINC, STANDING SEAM 0.7", "VENTILATED BATTEN ZONE 38", "WOOD-FIBRE INSULATION 160", "LIME RENDER 25", "WALL: STUD + WOOD FIBRE 300", "GUTTER, ZINC"];
  key.forEach((s, i) => (b += t(70, 960 + i * 34, `${i + 1}  ${s}`, { size: 13 })));
  b += t(70, 90, "D-14  EAVES JUNCTION", { size: 18 }) + t(70, 118, "SCALE 1:5", { size: 13, fill: GRAPHITE });
  writeFileSync(`${OUT}/detail-eaves-1-5.svg`, svg(W, H, b));
}

/* 7. Material samples */
{
  const W = 1200, H = 1000;
  const cells = [
    [60, 60, "LIME RENDER — GOTLAND", "#E3DDD1", "url(#stipple)"],
    [620, 60, "EUROPEAN OAK — JUTLAND", "#C7A47E", null],
    [60, 500, "BRONZE — COPENHAGEN", "#B58A62", null],
    [620, 500, "ZINC — RHEINZINK", "#A9A8A2", null],
  ];
  let b = `<clipPath id="oakclip"><rect x="620" y="60" width="520" height="380"/></clipPath>`;
  for (const [x, y, , tone, pat] of cells) {
    b += rect(x, y, 520, 380, { fill: tone, sw: 0, stroke: "none" });
    if (pat) b += rect(x, y, 520, 380, { fill: pat, sw: 0, stroke: "none" });
  }
  // oak end grain: growth rings and medullary rays
  b += `<g clip-path="url(#oakclip)">`;
  for (let r = 18; r < 520; r += 16 + (r % 7)) b += `<ellipse cx="700" cy="470" rx="${r * 1.15}" ry="${r}" fill="none" stroke="${INK}" stroke-opacity="0.22" stroke-width="1"/>`;
  for (let a = -80; a <= -10; a += 9) {
    const rad = (a * Math.PI) / 180;
    b += line(700, 470, 700 + Math.cos(rad) * 600, 470 + Math.sin(rad) * 600, 0.6, INK, 'stroke-opacity="0.18"');
  }
  b += `</g>`;
  // bronze sill profile
  b += `<path d="M120 760 h380 v-40 h-60 v-24 h-320 z" fill="${BRONZE}" stroke="${INK}" stroke-width="1.5"/>`;
  b += line(120, 790, 500, 790, 1) + t(310, 815, "SILL PROFILE 1:1", { size: 11, anchor: "middle", fill: GRAPHITE });
  // zinc standing seams
  for (let x = 680; x < 1140; x += 96) b += `<path d="M${x} 500 v380 M${x + 8} 500 v380" stroke="${INK}" stroke-opacity="0.55" stroke-width="2"/>`;
  for (const [x, y, name] of cells) b += rect(x, y, 520, 380, { sw: 1 }) + t(x, y + 410, name, { size: 13 });
  writeFileSync(`${OUT}/material-samples.svg`, svg(W, H, b, BONE));
}

/* 8. Studio plan */
{
  const W = 1600, H = 1000;
  const x0 = 120, y0 = 200, w = 1360, h = 520, th = 22;
  let b = "";
  b += wall(x0, y0, w, th) + wall(x0, y0 + h - th, w, th) + wall(x0, y0, th, h) + wall(x0 + w - th, y0, th, h);
  for (let a = x0 + 80; a < x0 + w - 160; a += 150) b += win(a, y0 + h - th, 110, th);
  // nine desks along the windows
  for (let i = 0; i < 9; i++) {
    const dx = x0 + 70 + i * 140, dy = y0 + h - th - 150;
    b += rect(dx, dy, 110, 70, { sw: 1.2 });
    b += `<circle cx="${dx + 55}" cy="${dy - 22}" r="16" fill="none" stroke="${INK}" stroke-width="1"/>`;
  }
  // model table and pin-up wall
  b += rect(x0 + 420, y0 + 110, 420, 120, { fill: BONE, sw: 1.5 });
  b += t(x0 + 630, y0 + 178, "MODEL TABLE", { size: 12, anchor: "middle", fill: GRAPHITE });
  b += rect(x0 + 40, y0 + th, 320, 14, { fill: "url(#timber)", sw: 1 }) + t(x0 + 200, y0 + 70, "PIN-UP WALL", { size: 12, anchor: "middle", fill: GRAPHITE });
  b += wall(x0 + 1080, y0, 10, 230) + t(x0 + 1210, y0 + 120, "KITCHEN", { size: 12, anchor: "middle", fill: GRAPHITE });
  b += rect(x0 + 1110, y0 + th, 220, 50, { sw: 1 });
  b += door(x0 + 1090, y0 + 230, 44, 0);
  b += north(110, 110) + scaleBar(170, 110, 30) + titleBlock(W, H, "S-01", "Studio, Refshaleøen", "1:200");
  writeFileSync(`${OUT}/studio-plan.svg`, svg(W, H, b));
}

console.log("plates written to", OUT);
