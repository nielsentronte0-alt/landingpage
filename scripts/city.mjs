// Generates the hero's clay wireframe city backdrop: two layers of line-drawn
// blocks, taller at the edges, low through the centre, floors tightening
// towards the street. One SVG, no watermark. Alphas are tuned for the clay
// stroke so the linework reads over the pale studio.
//
// Run: npm run city:gen

import { mkdirSync, writeFileSync } from "node:fs";

const W = 1920;
const H = 1080;
const GROUND = H * 0.965;

let seed = 20261203;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const n = (v) => v.toFixed(1);
const out = [];

const line = (x1, y1, x2, y2, o, w = 0.7) => {
  if (o <= 0.004) return;
  out.push(
    `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke-opacity="${o.toFixed(3)}" stroke-width="${w}"/>`,
  );
};

function layer({ ground, alpha, gapMin, gapMax, wMin, wMax, dxMin, dxMax, floorMin, floorMax, centreTop }) {
  let x = -80 + rand() * 60;
  while (x < W + 80) {
    const w = wMin + rand() * (wMax - wMin);
    const cx = x + w / 2;
    const edge = Math.min(cx, W - cx) / (W / 2);
    const centre = cx > W * 0.4 && cx < W * 0.6;
    const top = centre
      ? H * (centreTop + rand() * 0.1)
      : H * (0.3 + rand() * 0.36 - edge * 0.15);
    const dx = w * (dxMin + rand() * (dxMax - dxMin));
    const dy = dx * (0.35 + rand() * 0.35);
    const base = (0.11 + rand() * 0.1) * alpha;

    line(x, top, x, ground, base);
    line(x + w, top, x + w, ground, base);
    line(x + w, top, x + w + dx, top - dy, base * 0.85);
    line(x + w, ground, x + w + dx, ground - dy, base * 0.85);
    line(x + w + dx, top - dy, x + w + dx, ground - dy, base * 0.85);
    line(x, top, x + w, top, base * 1.5);
    line(x + w, top, x + w + dx, top - dy, base * 1.5);
    line(x, top, x + dx * 0.5, top - dy * 0.5, base * 0.6);

    let y = top + 3;
    while (y < ground) {
      const p = (y - top) / (ground - top);
      const o = base * (0.4 + p * 1.05);
      line(x, y, x + w, y, o, 0.6);
      line(x + w, y, x + w + dx, y - dy, o * 0.7, 0.6);
      y += p > 0.8 ? 2 + rand() * 1.8 : floorMin + rand() * (floorMax - floorMin);
    }

    const m = Math.floor(rand() * 3);
    for (let i = 1; i <= m; i++) {
      const mx = x + (w * i) / (m + 1);
      line(mx, top, mx, ground, base * 0.3, 0.5);
    }

    x += w + gapMin + rand() * (gapMax - gapMin);
  }
}

// Back layer: taller, fainter, slightly higher ground.
layer({ ground: GROUND - 34, alpha: 1, gapMin: 4, gapMax: 26, wMin: 60, wMax: 190, dxMin: 0.08, dxMax: 0.18, floorMin: 7, floorMax: 13, centreTop: 0.5 });
// Front layer: denser floors, closer spacing.
layer({ ground: GROUND, alpha: 2, gapMin: 2, gapMax: 20, wMin: 42, wMax: 150, dxMin: 0.07, dxMax: 0.16, floorMin: 5, floorMax: 10, centreTop: 0.6 });

line(-40, GROUND, W + 40, GROUND, 0.32, 0.8);

mkdirSync("public/hero", { recursive: true });
writeFileSync(
  "public/hero/city.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke="#b4532b">\n${out.join("\n")}\n</svg>\n`,
);
console.log(`wrote public/hero/city.svg (${out.length} lines)`);
