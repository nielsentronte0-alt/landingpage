// Builds the hero house from source/house-built-original.webp (1138×640 render
// of the built house on a pale studio backdrop), cut into its parts along the
// building's own lines so they can come apart on scroll and go back together.
//
//   public/hero/kit/<piece>.webp                 one tightly cropped image per piece
//   source/house-cutout.png                      whole house, transparent, lossless
//   lib/kit.generated.ts                         piece positions in % of the stage
//   public/og.jpg                                1200×630 social image
//
// 1. Background: the backdrop is a smooth vignette, so it is modelled as a
//    4th-order polynomial surface per channel, fitted to pixels known to be
//    backdrop, then refitted once using everything that matched the first fit.
// 2. Mask: pixels that differ from that surface, closed, with enclosed holes
//    (glass, white interior walls) filled. Soft alpha on the edge, colours
//    un-mixed from the backdrop so edges sit cleanly on any page colour.
// 3. Pieces: connected components, assigned to named pieces by the rectangles
//    below (source px). Where two pieces touch, pixels go to the first rect in
//    PIECES order that contains them.
//
// Run: npm run hero:kit

import sharp from "sharp";
import { mkdirSync, statSync, writeFileSync } from "node:fs";

const SRC = process.env.HERO_SRC || "source/house-built-original.webp";
const SCALE = 2; // the house is ~875 px in the render; 2× covers retina at the size it is shown
// Stage canvas: the part of the render the pieces live in (source px).
const CANVAS = { x: 130, y: 50, w: 875, h: 468 };
// Below this line is only the floor and the ground shadow (redrawn in CSS).
const FLOOR_Y = 517;

// [id, region] — a rect [x0,y0,x1,y1] or a polygon [[x,y],…], in source px.
// Order = priority where regions overlap. Ids starting with "_" are discarded
// (backdrop the mask picked up between modules).
// Cut lines follow the building: the top of the floor slab (y 500), the top
// step (y 463), the first-floor soffits (y 308 left, y 279 right) and the
// edges of the glazed tower (x 514 and x 641). The entrance steps go with the
// slab; the potted plant and the planting stay with the ground floor they
// stand in front of.
const PIECES = [
  // ground floor + planting, including the potted plant traced to its outline
  ["ground-left", [
    [126, 308], [514, 308], [514, 408], [521, 410], [529, 413], [536, 418], [539, 424], [538, 432],
    [532, 437], [522, 439], [522, 448], [528, 449], [529, 458], [527, 467], [521, 471], [514, 471],
    [514, 500], [126, 500],
  ]],
  // slab + entrance steps (cut at the tower's left edge line)
  ["base", [[126, 500], [514, 500], [514, 463], [648, 463], [648, 500], [1009, 500], [1009, 521], [126, 521]]],
  ["tower", [514, 146, 641, 463]],
  ["ground-right", [641, 279, 1009, 500]],
  ["upper-right", [636, 118, 912, 279]],
  ["upper-left", [126, 50, 514, 308]],
];

// Areas a part needs filled because another part stands in front of it there
// (source px): the tower's glazing behind the potted plant. Glass and frames
// run vertically, so each column is carried straight down from above.
const FILLS = {
  tower: [[514, 404, 540, 463]],
};

const { data: src, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const at = (x, y, c) => src[(y * W + x) * 3 + c];

// ---- 1. background surface ----------------------------------------------
const terms = (x, y) => {
  const u = x / W - 0.5, v = y / H - 0.5, t = [];
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4 - i; j++) t.push(u ** i * v ** j);
  return t;
};
const NT = terms(0, 0).length;

function fit(samples) {
  // least squares via normal equations, one solve per channel
  const coef = [];
  for (let c = 0; c < 3; c++) {
    const A = Array.from({ length: NT }, () => new Float64Array(NT + 1));
    for (const [x, y] of samples) {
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
    coef.push(A.map((row, i) => row[NT] / row[i]));
  }
  return coef;
}
const bgAt = (coef, x, y) => {
  const t = terms(x, y);
  return [0, 1, 2].map((c) => t.reduce((s, v, i) => s + v * coef[c][i], 0));
};

const inRect = (x, y, r) => {
  if (Array.isArray(r[0])) {
    let inside = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const [x0, y0, x1, y1] = r;
  return x >= x0 && x <= x1 && y >= y0 && y <= y1;
};
const EXCLUDE = [[124, 44, 1011, FLOOR_Y + 4], [140, FLOOR_Y, 1060, 630]]; // house + floor shadow
let samples = [];
for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (!EXCLUDE.some((r) => inRect(x, y, r))) samples.push([x, y]);
let coef = fit(samples);

const bg = new Float32Array(W * H * 3);
const fillBg = () => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = bgAt(coef, x, y);
    bg.set(b, (y * W + x) * 3);
  }
};
const residual = new Float32Array(W * H);
const computeResidual = () => {
  for (let i = 0; i < W * H; i++) {
    let m = 0;
    for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(src[i * 3 + c] - bg[i * 3 + c]));
    residual[i] = m;
  }
};
fillBg();
computeResidual();
// refit with every quiet pixel outside the shadow, gaps between pieces included
samples = [];
for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
  if (inRect(x, y, EXCLUDE[1]) && !inRect(x, y, EXCLUDE[0])) continue;
  if (residual[y * W + x] < 5) samples.push([x, y]);
}
coef = fit(samples);
fillBg();
computeResidual();

// ---- 2. mask --------------------------------------------------------------
const T_HARD = 13;
let mask = new Uint8Array(W * H);
for (let y = CANVAS.y; y < Math.min(FLOOR_Y, CANVAS.y + CANVAS.h); y++)
  for (let x = CANVAS.x; x < CANVAS.x + CANVAS.w; x++) if (residual[y * W + x] > T_HARD) mask[y * W + x] = 1;

const morph = (m, r, grow) => {
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let hit = grow ? 0 : 1;
    for (let dy = -r; dy <= r && (grow ? !hit : hit); dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      const v = nx >= 0 && ny >= 0 && nx < W && ny < H ? m[ny * W + nx] : 0;
      if (grow && v) { hit = 1; break; }
      if (!grow && !v) { hit = 0; break; }
    }
    out[y * W + x] = hit;
  }
  return out;
};
mask = morph(morph(mask, 1, true), 1, false); // close hairline gaps
// fill holes: anything the backdrop can't reach from the border is solid
{
  const reach = new Uint8Array(W * H), stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (reach[i] || mask[i]) continue;
    reach[i] = 1;
    const x = i % W, y = (i / W) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1) stack.push(i + W);
  }
  for (let i = 0; i < W * H; i++) if (!reach[i]) mask[i] = 1;
}

// soft alpha on the boundary band, then un-mix the backdrop from edge colours
const alpha = new Float32Array(W * H);
const edge = morph(mask, 1, true);
for (let i = 0; i < W * H; i++) {
  if (!edge[i]) continue;
  const interior = mask[i] && (() => {
    const x = i % W, y = (i / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!mask[(y + dy) * W + x + dx]) return false;
    return true;
  })();
  alpha[i] = interior ? 1 : Math.min(1, Math.max(0, (residual[i] - 3) / (T_HARD + 4 - 3)));
  if (mask[i] && !interior) alpha[i] = Math.max(alpha[i], 0.35);
}
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const a = alpha[i];
  if (a <= 0) continue;
  for (let c = 0; c < 3; c++) {
    const v = a >= 1 ? src[i * 3 + c] : (src[i * 3 + c] - (1 - a) * bg[i * 3 + c]) / a;
    rgba[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v)));
  }
  rgba[i * 4 + 3] = Math.round(a * 255);
}

// ---- 3. pieces --------------------------------------------------------------
const owner = new Int16Array(W * H).fill(-1);
// pixels of components shared by several pieces: their ownership is re-decided
// at output resolution so cut-lines stay smooth instead of stepping per source px
const splitPx = new Uint8Array(W * H);
{
  // components on the solid mask
  const comp = new Int32Array(W * H).fill(-1), comps = [], pending = [];
  for (let s = 0; s < W * H; s++) {
    if (!(alpha[s] > 0) || comp[s] >= 0) continue;
    const id = comps.length, px = [], stack = [s];
    comp[s] = id;
    while (stack.length) {
      const i = stack.pop();
      px.push(i);
      const x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, j = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || comp[j] >= 0 || !(alpha[j] > 0)) continue;
        comp[j] = id;
        stack.push(j);
      }
    }
    comps.push(px);
  }
  for (const px of comps) {
    if (px.length < 12) continue; // dust
    // which rects hold this component?
    const counts = PIECES.map(([, r]) => px.filter((i) => inRect(i % W, (i / W) | 0, r)).length);
    const best = counts.indexOf(Math.max(...counts));
    const whole = counts[best] >= px.length * 0.97 && counts.filter((c) => c > px.length * 0.03).length === 1;
    for (const i of px) {
      if (whole) { owner[i] = best; continue; }
      splitPx[i] = 1;
      const x = i % W, y = (i / W) | 0;
      owner[i] = PIECES.findIndex(([, r]) => inRect(x, y, r)); // -1 = decide below
      if (owner[i] < 0) pending.push(i);
    }
  }
  // edge pixels outside every region: give them to the nearest piece
  const resolved = [];
  for (const i of pending) {
    const x = i % W, y = (i / W) | 0;
    let bestD = Infinity, bestO = -1;
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const o = owner[ny * W + nx], d = dx * dx + dy * dy;
      if (o >= 0 && d < bestD) { bestD = d; bestO = o; }
    }
    resolved.push([i, bestO]);
  }
  for (const [i, o] of resolved) owner[i] = o;
}

// ---- 4. export ---------------------------------------------------------------
mkdirSync("public/hero/kit", { recursive: true });

// a) Colour bleed: give transparent pixels the colour of the nearest solid
//    pixel, so upscaling never drags backdrop grey (a halo) into the edges.
const bled = Buffer.from(rgba);
{
  let frontier = [];
  const done = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if (rgba[i * 4 + 3] > 0) done[i] = 1;
  for (let pass = 0; pass < 6; pass++) {
    frontier = [];
    for (let i = 0; i < W * H; i++) {
      if (done[i]) continue;
      const x = i % W, y = (i / W) | 0;
      let r = 0, g = 0, b = 0, n = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (!done[j]) continue;
        r += bled[j * 4]; g += bled[j * 4 + 1]; b += bled[j * 4 + 2]; n++;
      }
      if (n) frontier.push([i, r / n, g / n, b / n]);
    }
    for (const [i, r, g, b] of frontier) {
      bled[i * 4] = r; bled[i * 4 + 1] = g; bled[i * 4 + 2] = b; done[i] = 1;
    }
  }
}

// b) Colour: Lanczos ×SCALE, then sharpen. libvips sharpens the L channel
//    only, so edges get crisper without colour fringing.
const rgbBig = await sharp(bled, { raw: { width: W, height: H, channels: 4 } })
  .removeAlpha()
  .resize(W * SCALE, H * SCALE, { kernel: "lanczos3" })
  .sharpen({ sigma: 1.1, m1: 0.9, m2: 2.4, x1: 2, y2: 12, y3: 24 })
  .raw()
  .toBuffer();

// c) Alpha: upscaled on its own, softened a touch, then pushed back to a
//    steep ramp — smooth anti-aliased outlines instead of 3-px stair steps.
//    The ramp is centred slightly inside the edge to drop the last fringe.
const alphaSrc = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) alphaSrc[i] = rgba[i * 4 + 3];
const alphaBig = await sharp(alphaSrc, { raw: { width: W, height: H, channels: 1 } })
  .resize(W * SCALE, H * SCALE, { kernel: "lanczos3" })
  .blur(0.45 * SCALE)
  .linear(2.6, -2.6 * 168 + 128) // centred inside the edge: trims the last pale fringe
  .extractChannel(0) // sharp outputs 1-channel raw input as sRGB; keep one channel
  .raw({ depth: "uchar" }) // linear() works in float; bring it back to 8-bit
  .toBuffer();

const BW = W * SCALE;
const big = Buffer.alloc(BW * H * SCALE * 4);
for (let i = 0; i < BW * H * SCALE; i++) {
  big[i * 4] = rgbBig[i * 3];
  big[i * 4 + 1] = rgbBig[i * 3 + 1];
  big[i * 4 + 2] = rgbBig[i * 3 + 2];
  big[i * 4 + 3] = alphaBig[i];
}

const out = [];
let total = 0;
for (let k = 0; k < PIECES.length; k++) {
  const [id] = PIECES[k];
  if (id.startsWith("_")) continue;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let i = 0; i < W * H; i++) if (owner[i] === k) {
    const x = i % W, y = (i / W) | 0;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x1 < 0) { console.warn("empty piece", id); continue; }
  x0 -= 1; y0 -= 1; x1 += 2; y1 += 2; // pad for the soft edge
  const w = (x1 - x0) * SCALE, h = (y1 - y0) * SCALE;
  const buf = Buffer.alloc(w * h * 4);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const sx = Math.floor(x0 + xx / SCALE), sy = Math.floor(y0 + yy / SCALE);
    // a big pixel belongs to this piece if its source pixel (or a neighbour, for the edge) does
    let mine = false;
    for (let dy = -1; dy <= 1 && !mine; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = (sy + dy) * W + sx + dx;
      if (owner[j] === k && (dx === 0 && dy === 0 || owner[sy * W + sx] < 0)) { mine = true; break; }
    }
    if (mine && splitPx[sy * W + sx]) {
      // sub-pixel region test along cut-lines between touching pieces
      const fx = x0 + (xx + 0.5) / SCALE - 0.5, fy = y0 + (yy + 0.5) / SCALE - 0.5;
      const k2 = PIECES.findIndex(([, r]) => inRect(fx, fy, r));
      if (k2 >= 0 && k2 !== k) mine = false;
    } else if (!mine && splitPx[sy * W + sx]) {
      const fx = x0 + (xx + 0.5) / SCALE - 0.5, fy = y0 + (yy + 0.5) / SCALE - 0.5;
      if (PIECES.findIndex(([, r]) => inRect(fx, fy, r)) === k) mine = true;
    }
    if (!mine) continue;
    const bi = ((y0 * SCALE + yy) * BW + x0 * SCALE + xx) * 4;
    big.copy(buf, (yy * w + xx) * 4, bi, bi + 4);
  }
  // Fill areas hidden behind a part in front (see FILLS): each column carries
  // the last solid pixel above the area straight down through it.
  for (const [fx0, fy0, fx1, fy1] of FILLS[id] ?? []) {
    const bx0 = Math.max(0, (fx0 - x0) * SCALE), bx1 = Math.min(w, (fx1 - x0) * SCALE);
    const by0 = Math.max(0, (fy0 - y0) * SCALE), by1 = Math.min(h, (fy1 - y0) * SCALE);
    for (let xx = bx0; xx < bx1; xx++) {
      let src = -1;
      for (let yy = by0 - 1; yy >= 0; yy--) if (buf[(yy * w + xx) * 4 + 3] >= 250) { src = yy; break; }
      if (src < 0) continue;
      for (let yy = by0; yy < by1; yy++) {
        const o = (yy * w + xx) * 4;
        if (buf[o + 3] >= 250) { src = yy; continue; } // keep the part's own pixels, carry them on
        buf.copy(buf, o, (src * w + xx) * 4, (src * w + xx) * 4 + 3);
        buf[o + 3] = 255;
      }
    }
  }

  // Drop stray islands (bits of a neighbour picked up along a cut-line):
  // anything under 4% of the piece's largest solid area goes, with its halo.
  {
    const lab = new Int32Array(w * h).fill(-1), sizes = [];
    for (let s0 = 0; s0 < w * h; s0++) {
      if (buf[s0 * 4 + 3] <= 24 || lab[s0] >= 0) continue;
      const id2 = sizes.length, stack = [s0];
      lab[s0] = id2;
      let n = 0;
      while (stack.length) {
        const i = stack.pop();
        n++;
        const x = i % w, y = (i / w) | 0;
        for (const [ddx, ddy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + ddx, ny = y + ddy, j = ny * w + nx;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || lab[j] >= 0 || buf[j * 4 + 3] <= 24) continue;
          lab[j] = id2;
          stack.push(j);
        }
      }
      sizes.push(n);
    }
    const keepMin = Math.max(...sizes) * 0.04;
    const kept = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (lab[i] >= 0 && sizes[lab[i]] >= keepMin) kept[i] = 1;
    const R = 3;
    const near = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!kept[y * w + x]) continue;
      for (let ddy = -R; ddy <= R; ddy++) for (let ddx = -R; ddx <= R; ddx++) {
        const nx = x + ddx, ny = y + ddy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h) near[ny * w + nx] = 1;
      }
    }
    for (let i = 0; i < w * h; i++) if (!kept[i] && !(near[i] && buf[i * 4 + 3] <= 24)) buf[i * 4 + 3] = 0;
  }

  const file = `public/hero/kit/${id}.webp`;
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 90, alphaQuality: 100, smartSubsample: true, effort: 6 }).toFile(file);
  total += statSync(file).size;
  const pct = (v, d) => +((v / d) * 100).toFixed(4);
  out.push({
    id,
    src: `/hero/kit/${id}.webp`,
    w,
    h,
    left: pct(x0 - CANVAS.x, CANVAS.w),
    top: pct(y0 - CANVAS.y, CANVAS.h),
    width: pct(x1 - x0, CANVAS.w),
    height: pct(y1 - y0, CANVAS.h),
  });
  console.log(id.padEnd(10), `${w}×${h}`, `${(statSync(file).size / 1024).toFixed(1)} KB`);
}

// the whole kit on one transparent canvas (lossless copy + OG image)
const poster = sharp(big, { raw: { width: BW, height: H * SCALE, channels: 4 } }).extract({
  left: CANVAS.x * SCALE, top: CANVAS.y * SCALE, width: CANVAS.w * SCALE, height: CANVAS.h * SCALE,
});
const posterBuf = await poster.png().toBuffer();
await sharp(posterBuf).toFile("source/house-cutout.png");
console.log(`total ${(total / 1024).toFixed(1)} KB`);

// social image
const og = await sharp(posterBuf).resize(1080).png().toBuffer();
const ogMeta = await sharp(og).metadata();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#EDE9E1" } })
  .composite([{ input: og, left: 60, top: Math.round((630 - ogMeta.height) / 2) }])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile("public/og.jpg");

writeFileSync(
  "lib/kit.generated.ts",
  `// Generated by scripts/kit.mjs — do not edit by hand.\n` +
    `// Positions are % of the stage (the ${CANVAS.w}×${CANVAS.h} source canvas).\n\n` +
    `export const KIT_ASPECT = ${CANVAS.w} / ${CANVAS.h};\n\n` +
    `export const kitPieces = ${JSON.stringify(out, null, 2)} as const;\n`,
);

// debug sheet: every piece tinted on the backdrop
if (process.argv.includes("--debug")) {
  const dbg = Buffer.alloc(W * H * 3);
  const hues = [[230, 60, 60], [60, 160, 60], [60, 90, 230], [220, 150, 30], [160, 60, 200], [30, 180, 190], [200, 200, 40], [240, 110, 170], [120, 120, 120], [90, 60, 20], [20, 100, 60], [250, 90, 20]];
  for (let i = 0; i < W * H; i++) {
    const o = owner[i];
    for (let c = 0; c < 3; c++) dbg[i * 3 + c] = o < 0 ? Math.round(src[i * 3 + c] * 0.35 + 160) : Math.round(src[i * 3 + c] * 0.5 + hues[o % hues.length][c] * 0.5);
  }
  await sharp(dbg, { raw: { width: W, height: H, channels: 3 } }).resize(1600).png().toFile(process.argv[process.argv.indexOf("--debug") + 1]);
}
