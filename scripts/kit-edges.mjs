// Builds the hero house's thickness sprites from the cut-out part images, so
// each part reads as a solid panel when the house comes apart instead of a
// paper cut-out. One file per part: <piece>-edge.webp. Run: npm run hero:edges

import sharp from "sharp";
import { readdir } from "node:fs/promises";

const DIR = "public/hero/kit";
const DEPTH = 28; // source px (the parts are cut at 2A-)

const files = (await readdir(DIR)).filter((f) => f.endsWith(".webp") && !f.includes("-edge"));

for (const file of files) {
  const { data, info } = await sharp(`${DIR}/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const outH = H + DEPTH;
  const out = Buffer.alloc(W * outH * 4);

  // The cut face takes the part's own material colour, darkened.
  let r = 0, g = 0, b = 0, weight = 0;
  for (let i = 0; i < W * H; i++) {
    const a = data[i * 4 + 3];
    if (!a) continue;
    r += data[i * 4] * a;
    g += data[i * 4 + 1] * a;
    b += data[i * 4 + 2] * a;
    weight += a;
  }
  const cr = Math.round((r / weight) * 0.5);
  const cg = Math.round((g / weight) * 0.47);
  const cb = Math.round((b / weight) * 0.42);

  // Extrude: the silhouette carried straight down, darker toward the bottom.
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const a = data[(y * W + x) * 4 + 3];
      if (!a) continue;
      for (let k = 0; k <= DEPTH && y + k < outH; k++) {
        const idx = ((y + k) * W + x) * 4;
        if (out[idx + 3] >= a) continue;
        const shade = 1 - 0.3 * (k / DEPTH);
        out[idx] = Math.round(cr * shade);
        out[idx + 1] = Math.round(cg * shade);
        out[idx + 2] = Math.round(cb * shade);
        out[idx + 3] = a;
      }
    }
  }

  const outFile = `${DIR}/${file.replace(".webp", "-edge.webp")}`;
  await sharp(out, { raw: { width: W, height: outH, channels: 4 } })
    .webp({ quality: 80, alphaQuality: 90, effort: 4 })
    .toFile(outFile);
  console.log(`${file} -> ${outFile} (${W}x${outH}, rgb ${cr} ${cg} ${cb})`);
}
