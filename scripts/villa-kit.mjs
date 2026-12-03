// Builds the hero villa from source/villa.png: cuts the render into its
// architectural parts along the building's own lines, so the hero can take
// the house apart on scroll and put it back together.
//
//   public/hero/villa/<id>.webp        one tightly cropped transparent part
//   public/hero/villa/<id>-edge.webp   the part's cut face, for thickness
//   lib/villa.generated.ts             positions + motion for the hero
//   .villa-map.png                     dev check: every part in its own colour
//
// Run: npm run villa:kit

import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const SRC = "source/villa.png";
const OUT = "public/hero/villa";
const MAP = ".villa-map.png";
/**
 * The stage: the part of the render the pieces live in, with room around the
 * house for the explosion. Everything else is transparent.
 */
const STAGE = { x: 300, y: 110, w: 1140, h: 670 };
const ASPECT = STAGE.w / STAGE.h;
/** The photo's own ground shadow is dropped; the page adds its own. */
const FLOOR_Y = 739;

mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- background
// Light-grey studio backdrop, modelled as a 3rd-order polynomial fitted to the
// border, so the cut-out edges are clean without keying the white walls.
const { data: src, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const at = (x, y, c) => src[(y * W + x) * 3 + c];

const terms = (x, y) => {
  const u = x / W - 0.5, v = y / H - 0.5, t = [];
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3 - i; j++) t.push(u ** i * v ** j);
  return t;
};
const NT = terms(0, 0).length;
const border = [];
for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
  if (x < 60 || x > W - 61 || y < 60 || y > H - 61) border.push([x, y]);
}
const coef = [];
for (let c = 0; c < 3; c++) {
  const A = Array.from({ length: NT }, () => new Float64Array(NT + 1));
  for (const [x, y] of border) {
    const t = terms(x, y), z = at(x, y, c);
    for (let i = 0; i < NT; i++) {
      for (let j = 0; j < NT; j++) A[i][j] += t[i] * t[j];
      A[i][NT] += t[i] * z;
    }
  }
  for (let i = 0; i < NT; i++) {
    let p = i;
    for (let r = i + 1; r < NT; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < NT; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let k = i; k <= NT; k++) A[r][k] -= f * A[i][k];
    }
  }
  coef.push(Array.from({ length: NT }, (_, i) => A[i][NT] / A[i][i]));
}
const bgAt = (x, y, c) => {
  const t = terms(x, y);
  let s = 0;
  for (let i = 0; i < NT; i++) s += t[i] * coef[c][i];
  return s;
};

/** Rough interior polygon: keeps the white walls solid where they match the
 *  backdrop. The outer 10–30 px rely on the keyed edge instead. */
const INTERIOR = [
  [450, 268], [1035, 268], [1035, 255], [1320, 255], [1320, 655], [1035, 655],
  [1035, 668], [450, 668], [450, 470], [415, 470], [415, 380], [440, 380], [440, 268],
];
function inPoly(x, y, poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const alpha = Buffer.alloc(W * H);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (y > FLOOR_Y) continue;
    // the studio shadow spreads wider than the building near the base
    if (y > 655 && (x < 378 || x > 1352)) continue;
    let d = 0;
    for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(at(x, y, c) - bgAt(x, y, c)));
    let a = Math.min(1, Math.max(0, (d - 10) / 16));
    if (inPoly(x, y, INTERIOR)) a = Math.max(a, 0.98);
    alpha[y * W + x] = Math.round(a * 255);
  }
}

// ------------------------------------------------------------------- pieces
// Paint order, back to front. A pixel belongs to the last piece that claims it,
// so walls get window-shaped holes when the window is separated.
const pieces = [
  { id: "roof", name: "Roof and fascia", rect: [395, 140, 1355, 252], enter: 0.44, dur: 0.22, move: { x: 0, y: -0.2, z: -60 }, label: { text: "01 Roof", ax: 26, ay: 62, side: "left" } },
  { id: "soffit", name: "Eaves soffit", rect: [432, 238, 1346, 282], enter: 0.40, dur: 0.2, move: { x: 0, y: -0.145, z: -30 } },
  { id: "upper-left", name: "Upper floor, left", rect: [405, 248, 900, 460], enter: 0.24, dur: 0.24, move: { x: -0.045, y: -0.02, z: -10 } },
  { id: "upper-right", name: "Upper floor, right", rect: [1032, 232, 1345, 460], enter: 0.26, dur: 0.24, move: { x: 0.05, y: -0.02, z: -10 } },
  { id: "ground-left", name: "Ground floor, left", rect: [423, 488, 965, 668], enter: 0.3, dur: 0.24, move: { x: -0.055, y: 0.03, z: 0 } },
  { id: "ground-right", name: "Ground floor, right", rect: [1030, 486, 1345, 668], enter: 0.32, dur: 0.24, move: { x: 0.055, y: 0.03, z: 0 } },
  { id: "base", name: "Foundation platform", rect: [382, 655, 1352, 739], enter: 0.5, dur: 0.2, move: { x: 0, y: 0.155, z: -50 }, label: { text: "04 Foundation", ax: 78, ay: 55, side: "right" } },
  { id: "floor-band", name: "Floor slab band", rect: [393, 448, 1348, 504], enter: 0.3, dur: 0.24, move: { x: 0, y: 0.015, z: 0 } },
  { id: "upper-stone", name: "Stone spine", rect: [893, 233, 978, 460], enter: 0.18, dur: 0.22, move: { x: 0.085, y: -0.005, z: 50, ry: 4 }, label: { text: "02 Stone spine", ax: 50, ay: 18, side: "right" } },
  { id: "upper-slats", name: "Timber screen", rect: [975, 233, 1042, 460], enter: 0.2, dur: 0.22, move: { x: 0.16, y: -0.01, z: 20, ry: 6 } },
  { id: "right-slats", name: "Timber screen, right", rect: [1252, 232, 1325, 460], enter: 0.22, dur: 0.22, move: { x: 0.265, y: -0.01, z: 10, ry: 6 } },
  { id: "right-window", name: "Upper window", rect: [1100, 265, 1262, 378], enter: 0.12, dur: 0.22, move: { x: 0.2, y: -0.03, z: 70 } },
  { id: "corner-window", name: "Corner glazing", rect: [426, 260, 528, 378], enter: 0.14, dur: 0.22, move: { x: -0.2, y: -0.03, z: 60, ry: -6 } },
  { id: "main-window", name: "Upper window frame", rect: [548, 268, 832, 380], enter: 0.1, dur: 0.22, move: { x: -0.09, y: -0.025, z: 80 }, label: { text: "03 Glazing", ax: 8, ay: 12, side: "left" } },
  { id: "main-glazing", name: "Upper glazing", rect: [558, 278, 822, 370], enter: 0.08, dur: 0.2, move: { x: -0.115, y: -0.035, z: 100 } },
  { id: "balcony-glass", name: "Balcony glass", rect: [410, 386, 940, 454], enter: 0.07, dur: 0.2, move: { x: -0.1, y: 0.015, z: 110 } },
  { id: "balcony-rail", name: "Balcony rail", rect: [410, 371, 940, 389], enter: 0.05, dur: 0.2, move: { x: -0.1, y: -0.005, z: 130 } },
  { id: "left-glazing", name: "Ground glazing frame", rect: [488, 500, 778, 660], enter: 0.12, dur: 0.22, move: { x: -0.22, y: 0.05, z: 70 } },
  { id: "left-panes", name: "Ground glazing", rect: [498, 510, 768, 650], enter: 0.1, dur: 0.2, move: { x: -0.245, y: 0.06, z: 90 } },
  { id: "column-1", name: "Column", rect: [434, 495, 459, 658], enter: 0.06, dur: 0.2, move: { x: -0.33, y: 0.035, z: 100 } },
  { id: "column-2", name: "Column", rect: [462, 495, 487, 658], enter: 0.08, dur: 0.2, move: { x: -0.29, y: 0.035, z: 110 } },
  { id: "wood-door", name: "Entrance door", rect: [824, 492, 899, 662], enter: 0.09, dur: 0.2, move: { x: -0.055, y: 0.055, z: 90 }, label: { text: "05 Entrance", ax: 50, ay: 55, side: "right" } },
  { id: "dark-door", name: "Side door", rect: [899, 496, 946, 662], enter: 0.07, dur: 0.2, move: { x: 0.045, y: 0.055, z: 110 } },
  { id: "ground-stone", name: "Ground stone wall", rect: [960, 486, 1037, 666], enter: 0.16, dur: 0.22, move: { x: 0.12, y: 0.05, z: 60, ry: 3 } },
  { id: "right-glazing", name: "Ground window", rect: [1092, 502, 1270, 658], enter: 0.11, dur: 0.22, move: { x: 0.23, y: 0.065, z: 90 } },
  { id: "planter-left", name: "Planter, left", rect: [398, 600, 722, 712], plant: [398, 596, 722, 666], enter: 0.46, dur: 0.2, move: { x: -0.2, y: 0.165, z: 20 } },
  { id: "planter-right", name: "Planter, right", rect: [952, 610, 1155, 712], plant: [952, 606, 1155, 670], enter: 0.48, dur: 0.2, move: { x: 0.2, y: 0.165, z: 20 } },
  { id: "stairs", name: "Entrance stairs", rect: [698, 658, 955, 740], enter: 0.44, dur: 0.2, move: { x: 0, y: 0.175, z: 50 } },
  { id: "terrace", name: "Terrace", rect: [1138, 678, 1352, 734], enter: 0.5, dur: 0.2, move: { x: 0.28, y: 0.16, z: 10 } },
];

// Paint order, back to front, as the building is constructed: walls first, then
// openings, then the slabs and soffits in front of them, then the loose parts.
const ORDER = [
  "roof", "upper-left", "upper-right", "ground-left", "ground-right", "base",
  "right-window", "corner-window", "main-window", "main-glazing", "right-glazing",
  "left-glazing", "left-panes", "column-1", "column-2", "wood-door", "dark-door",
  "ground-stone", "floor-band", "soffit", "upper-stone", "upper-slats", "right-slats",
  "balcony-glass", "balcony-rail", "planter-left", "planter-right", "stairs", "terrace",
];
// Composition tuning: keep the entrance core together and fan the two volumes
// outward, so the final drawing reads as a house opened up, not debris.
const TUNE = {
  "upper-left": { x: -0.09, y: -0.05 },
  "upper-right": { x: 0.09, y: -0.05 },
  "upper-stone": { x: 0.01 },
  "upper-slats": { x: 0.05 },
  "right-slats": { x: 0.1 },
  "main-window": { x: -0.12, y: -0.01 },
  "main-glazing": { x: -0.14, y: -0.015 },
  "corner-window": { x: -0.22, y: -0.01 },
  "right-window": { x: 0.1 },
  "balcony-glass": { x: -0.12, y: 0.025 },
  "balcony-rail": { x: -0.12, y: 0.005 },
  "floor-band": { x: 0 },
  "ground-left": { x: -0.09, y: 0.04 },
  "left-glazing": { x: -0.23, y: 0.06 },
  "left-panes": { x: -0.255, y: 0.07 },
  "column-1": { x: -0.31, y: 0.05 },
  "column-2": { x: -0.27, y: 0.05 },
  "wood-door": { x: -0.01, y: 0.06 },
  "dark-door": { x: 0.02, y: 0.06 },
  "ground-stone": { x: 0.05, y: 0.05 },
  "ground-right": { x: 0.09, y: 0.04 },
  "right-glazing": { x: 0.12, y: 0.065 },
  "planter-left": { x: -0.2, y: 0.17 },
  "planter-right": { x: 0.2, y: 0.17 },
  "stairs": { x: 0, y: 0.18 },
  "terrace": { x: 0.22, y: 0.16 },
  base: { x: 0, y: 0.16 },
  roof: { y: -0.2 },
  soffit: { y: -0.15 },
};
for (const p of pieces) if (TUNE[p.id]) p.move = { ...p.move, ...TUNE[p.id] };

pieces.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

// Claim pixels, back to front.
const owner = new Int16Array(W * H).fill(-1);
const inRect = (r, x, y) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
pieces.forEach((p, i) => {
  const [x0, y0, x1, y1] = p.rect;
  for (let y = y0; y < y1 && y < H; y++) {
    for (let x = x0; x < x1 && x < W; x++) {
      if (!alpha[y * W + x]) continue;
      // planters also claim the green planting above the stone box
      if (p.plant && inRect(p.plant, x, y)) {
        const r = at(x, y, 0), g = at(x, y, 1), b = at(x, y, 2);
        const green = g > r + 4 && g > b + 16;
        if (!green) continue;
      }
      owner[y * W + x] = i;
    }
  }
});

// Coverage check.
let holes = 0, holeBox = [W, H, 0, 0];
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (alpha[y * W + x] > 40 && owner[y * W + x] < 0) {
    holes++;
    holeBox = [Math.min(holeBox[0], x), Math.min(holeBox[1], y), Math.max(holeBox[2], x), Math.max(holeBox[3], y)];
  }
}
console.log("unclaimed pixels:", holes, holes ? holeBox : "");

// --------------------------------------------------------------- piece files
const outPieces = [];
for (let i = 0; i < pieces.length; i++) {
  const p = pieces[i];
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (owner[y * W + x] !== i) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < x0) { console.warn("empty piece", p.id); continue; }
  const pw = x1 - x0 + 1, ph = y1 - y0 + 1;
  const buf = Buffer.alloc(pw * ph * 4);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const sx = x0 + x, sy = y0 + y;
    if (owner[sy * W + sx] !== i) continue;
    const si = (sy * W + sx) * 3, di = (y * pw + x) * 4;
    buf[di] = src[si]; buf[di + 1] = src[si + 1]; buf[di + 2] = src[si + 2];
    buf[di + 3] = alpha[sy * W + sx];
  }
  await sharp(buf, { raw: { width: pw, height: ph, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 92, effort: 5 })
    .toFile(`${OUT}/${p.id}.webp`);

  // Cut face: silhouette carried down, tinted with the part's own material,
  // plus a 1px rim around the whole part so white walls read on the page.
  const depth = Math.max(6, Math.min(20, Math.round(Math.min(pw, ph) * 0.08)));
  let r = 0, g = 0, b = 0, wsum = 0;
  for (let k = 0; k < pw * ph; k++) {
    const a = buf[k * 4 + 3]; if (!a) continue;
    r += buf[k * 4] * a; g += buf[k * 4 + 1] * a; b += buf[k * 4 + 2] * a; wsum += a;
  }
  const cr = Math.round((r / wsum) * 0.45), cg = Math.round((g / wsum) * 0.42), cb = Math.round((b / wsum) * 0.38);
  const pad = 1;
  const ew = pw + pad * 2;
  const eh = ph + depth + pad * 2;
  const edge = Buffer.alloc(ew * eh * 4);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const a = buf[(y * pw + x) * 4 + 3];
    if (!a) continue;
    for (let k = 0; k <= depth; k++) {
      const oy = y + pad + k; if (oy >= eh) break;
      const di = (oy * ew + (x + pad)) * 4;
      if (edge[di + 3] >= a) continue;
      const shade = 1 - 0.3 * (k / depth);
      edge[di] = Math.round(cr * shade); edge[di + 1] = Math.round(cg * shade); edge[di + 2] = Math.round(cb * shade);
      edge[di + 3] = a;
    }
  }
  const rim = Buffer.from(edge);
  for (let y = 1; y < eh - 1; y++) for (let x = 1; x < ew - 1; x++) {
    if (edge[(y * ew + x) * 4 + 3]) continue;
    const n =
      edge[((y - 1) * ew + x) * 4 + 3] || edge[((y + 1) * ew + x) * 4 + 3] ||
      edge[(y * ew + x - 1) * 4 + 3] || edge[(y * ew + x + 1) * 4 + 3];
    if (!n) continue;
    const di = (y * ew + x) * 4;
    rim[di] = 23; rim[di + 1] = 22; rim[di + 2] = 18; rim[di + 3] = 92;
  }
  await sharp(rim, { raw: { width: ew, height: eh, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 90, effort: 4 })
    .toFile(`${OUT}/${p.id}-edge.webp`);

  outPieces.push({
    id: p.id,
    name: p.name,
    src: `/hero/villa/${p.id}.webp`,
    w: pw, h: ph,
    left: +(((x0 - STAGE.x) / STAGE.w) * 100).toFixed(3),
    top: +(((y0 - STAGE.y) / STAGE.h) * 100).toFixed(3),
    width: +((pw / STAGE.w) * 100).toFixed(3),
    height: +((ph / STAGE.h) * 100).toFixed(3),
    enter: p.enter,
    dur: p.dur,
    move: p.move,
    ...(p.label ? { label: p.label } : {}),
  });
}

// ------------------------------------------------------------------ poster
// One flat cut-out of the whole house, so the first paint is complete while
// the 29 parts are still arriving. It fades out as the pin starts.
{
  const buf = Buffer.alloc(STAGE.w * STAGE.h * 4);
  for (let y = 0; y < STAGE.h; y++) for (let x = 0; x < STAGE.w; x++) {
    const sx = STAGE.x + x, sy = STAGE.y + y;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const di = (y * STAGE.w + x) * 4, si = (sy * W + sx) * 3;
    buf[di] = src[si]; buf[di + 1] = src[si + 1]; buf[di + 2] = src[si + 2];
    buf[di + 3] = alpha[sy * W + sx];
  }
  await sharp(buf, { raw: { width: STAGE.w, height: STAGE.h, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 92, effort: 5 })
    .toFile(`${OUT}/poster.webp`);
}

// ------------------------------------------------------------------ manifest
const banner = `// Generated by scripts/villa-kit.mjs — do not edit by hand.
// Source: source/villa.png. Positions are % of the ${STAGE.w}x${STAGE.h} stage.

export const VILLA_ASPECT = ${ASPECT.toFixed(6)};
export const VILLA_POSTER = "/hero/villa/poster.webp";

export type VillaPiece = {
  id: string;
  name: string;
  src: string;
  w: number;
  h: number;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Timeline start (0–1 of the pin) and move duration. */
  enter: number;
  dur: number;
  /** Exploded transform, relative to the stage. y/rotation at stage size. */
  move: { x: number; y: number; z: number; rx?: number; ry?: number; rz?: number };
  label?: { text: string; ax: number; ay: number; side: "left" | "right" };
};

export const villaPieces: VillaPiece[] = `;
writeFileSync("lib/villa.generated.ts", banner + JSON.stringify(outPieces, null, 2) + ";\n");

// ---------------------------------------------------------------- check map
const map = Buffer.alloc(W * H * 3);
const hue = (i) => {
  const h = (i * 137.508) % 360, s = 0.55, l = 0.55;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r + m, g + m, b + m].map((v) => Math.round(v * 255));
};
const tint = pieces.map((_, i) => hue(i));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = owner[y * W + x], k = (y * W + x) * 3;
  if (i < 0 || alpha[y * W + x] < 10) { map[k] = 250; map[k + 1] = 250; map[k + 2] = 250; continue; }
  const t = tint[i];
  map[k] = Math.round(src[k] * 0.45 + t[0] * 0.55);
  map[k + 1] = Math.round(src[k + 1] * 0.45 + t[1] * 0.55);
  map[k + 2] = Math.round(src[k + 2] * 0.45 + t[2] * 0.55);
}
const labels = outPieces.map((p, i) => {
  const cx = ((p.left + p.width / 2) / 100) * STAGE.w + STAGE.x;
  const cy = ((p.top + p.height / 2) / 100) * STAGE.h + STAGE.y;
  return { input: Buffer.from(`<svg width="180" height="16"><text x="0" y="12" font-size="12" font-family="Arial" fill="#111" stroke="#fff" stroke-width="3" paint-order="stroke">${p.id}</text></svg>`), left: Math.round(cx - 20), top: Math.round(cy) };
});
await sharp(map, { raw: { width: W, height: H, channels: 3 } }).composite(labels).png().toFile(MAP);
console.log(`pieces: ${outPieces.length}, stage ${STAGE.w}x${STAGE.h}, map ${MAP}`);
