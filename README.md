# Meridian — studio site

Single-page site for an architecture and interiors practice in Copenhagen, plus
static project pages. Next.js 15 (App Router), TypeScript, Tailwind v4, GSAP +
ScrollTrigger.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Node 20+ recommended (built and checked on Node 24). Run one dev server at a
time: two `next dev` processes sharing `.next/` corrupt each other's chunks
(the symptom is `Cannot read properties of undefined (reading 'call')`).

## Routes

| Route | What it is |
| --- | --- |
| `/` | The page: hero, work index, featured project, process, materials, studio, contact |
| `/work/[slug]` | One static page per project in `lib/content.ts` (`generateStaticParams`) |
| `/credits` | Image credits (linked from the footer) |
| `/api/inquiry` | `POST` endpoint for the inquiry form |

## Where things live

```
app/                   layout, pages, template (page fade), API route, globals.css
components/Hero.tsx    the hero house and its scroll timeline
components/Motion.tsx  reveal observer, Mask, Parallax, ProcessRule, StickyBar
components/            WorkIndex, Sections, Contact, SiteHeader, SiteFooter, Drawing
lib/content.ts         every piece of copy and every fact — edit here
lib/hero.ts            part motion, labels and every timeline value
lib/kit.generated.ts   part positions (written by scripts/kit.mjs — don't edit)
lib/inquiry.ts         form validation, shared by the form and the API route
public/hero/kit/       one cut-out WebP per part of the house
public/projects/       drawing plates (stand-ins for photography, see below)
scripts/kit.mjs        npm run hero:kit — cuts the house render into its parts
scripts/plates.mjs     npm run plates — builds public/projects/*.svg
source/                original renders and lossless cutouts
```

Facts that are working values from the brief, not verified, are marked
`FACT-CHECK` in `lib/content.ts` and the pages. Search for it before launch.

## Look: glass, neumorphism, drawing set

Two materials, each used for one job (tokens and utilities at the top of
`app/globals.css`):

- **Glass** (`.glass`) — frosted panels that sit over imagery: the hero card
  over the house, the nav, the hero's bottom bar, the sticky bar, the tag on the
  featured image, the menu (dark glass) and the exploded-view labels. Blur 22 px,
  56% bone, a white hairline edge and a soft drop. Where `backdrop-filter` is
  missing, or the visitor asks for reduced transparency, they turn solid.
- **Neumorphic bone** (`.neu`, `.neu-sm`, `.neu-inset`, `.mount`) — soft
  surfaces pressed out of, or into, the bone page: buttons (raised, pressed in
  on click), form fields (inset), the work index and material schedule panels,
  the process tiles with inset grid bubbles that ink in as you reach them, the
  fact tiles, swatch wells, sheet-code wells, and `mount`: drawings mounted on
  a raised board. Every neumorphic surface is bone on a bone page — that's the
  only way the double shadow reads.

What keeps it architectural: a faint 96 px drafting grid behind the whole
page, sheet codes (A-01…A-07) in pressed-in wells, crop marks on the corners of
the main panels, mono annotations, setting-out axes and a ground line under the
house, a north arrow, and the contact details set as a drawing's ink **title
block** (`.title-block`, also used for the footer slab).

## The hero: built house → exploded elevation

The house is the hero's backdrop: as large as the screen allows (up to 84% of
the width, 1360 px, on desktop; edge to edge under the card on phones), with
the glass card over its left side.

The page opens on the built house — a two-storey modular house: a mono-pitch
timber module and a timber box on the upper floor, a glazed entrance tower
between them, a planted ground floor and a concrete ground floor on a floor
slab. Scrolling pins the page and takes the house apart into those six parts;
scrolling back up puts it together again exactly.

### How the parts are made (`npm run hero:kit`)

`source/house-built-original.webp` (1138×640; the house itself is about
855×455 px of it, on a pale studio backdrop) is processed by `scripts/kit.mjs`:

1. **Background removal.** The backdrop is a smooth vignette, so it's modelled
   as a 4th-order polynomial surface per channel and everything that differs
   from it is the house. Enclosed areas (glass) are filled, edges get a soft
   alpha and the backdrop colour is un-mixed from them. The floor shadow is
   dropped and redrawn in CSS.
2. **Parts.** The house is cut along its own lines — the top of the floor slab
   (y 500), the top step (y 463), the first-floor soffits (y 308 left, y 279
   right) and the edges of the glazed tower (x 514, x 641). The entrance steps
   go with the slab; the planter, the low walls and the potted plant (traced
   to its outline) stay with the ground floor they stand in front of.
3. **Fills.** The only thing hidden behind another part is a strip of the
   tower's glazing behind the potted plant. `FILLS` carries the tower's own
   glass and frames straight down through it, so when the parts separate there
   is no hole anywhere.
4. **Export at 2×** (the source is already detailed; 2× covers retina at the
   size it's shown). Colour is bled outward under the edges (no grey halo),
   upscaled with Lanczos and sharpened on luminance only; alpha is upscaled on
   its own and re-thresholded for smooth outlines; stray islands are dropped;
   WebP q90. Each part is its own tightly cropped image, and
   `lib/kit.generated.ts` records where it sits (% of the stage), so the parts
   recompose exactly into the built house.

| Part | File |
| --- | --- |
| Floor slab + entrance steps | `base.webp` |
| Ground floor, planter, low wall, potted plant | `ground-left.webp` |
| Concrete ground floor + right low wall | `ground-right.webp` |
| Mono-pitch timber module | `upper-left.webp` |
| Timber box module | `upper-right.webp` |
| Glazed entrance tower | `tower.webp` |
| **All six** | **≈ 296 KB** |

`public/og.jpg` (1200×630) and `source/house-cutout.png` (lossless) come from
the same script.

**Replacing the render.** Put the new image at
`source/house-built-original.webp` (or point `HERO_SRC` at it). If the
composition changes, re-measure `CANVAS`, `FLOOR_Y`, `EXCLUDE`, `PIECES`
and `FILLS` at the top of `scripts/kit.mjs` (source px), then run
`npm run hero:kit`. Add `--debug out.png` for a sheet with every part tinted
by owner. (`source/house-built-small.webp` is the earlier, low-res render.)

### Scroll timeline (`lib/hero.ts`)

At rest every part has no transform at all — it sits exactly where it is in
the built house, before any JavaScript runs. The timeline animates each part
from that 0 state to its exploded transform, so scrolling back returns it to 0.

**Pin:** trigger `.hero`, start `top top`, end `+=240%` (`+=180%` below 1024),
`scrub: 0.9`, `anticipatePin: 1`, `invalidateOnRefresh: true`.

| Range | What happens |
| --- | --- |
| 0.00–0.14 | The glass card fades and rises 36 px. |
| 0.00–0.30 | The house glides from its backdrop position to the centre of the hero (`centreLift` 0.02 × house height above it). |
| 0.08 | “Start a project” fades into the bottom glass bar and stays for the whole pin (“Contact” below 380 px). |
| 0.08–0.70 | The house comes apart (`power3.inOut`, stagger 0.02): tower first, then the upper modules, the ground floors, the slab. |
| 0.10–0.62 | Camera: rotateX 0→8°, rotateY 0→−9° (×0.4 below 1024), scale 1→0.72 desktop / 0.9 below 1024. Setting-out axes and sheet title fade out. |
| 0.48–0.70 | (desktop) Labels — glass chips on bronze leaders — draw in: 01 Mono-pitch module, 02 Timber box, 03 Floor slab. |
| 0.72–0.95 | Hold, slow push to 0.75 desktop / 0.92 below 1024. |
| 0.95–1.00 | “Scroll to disassemble” hands over to “Exploded elevation — A-01” (“Exploded view” below 768). |

**Exploded transforms** (px at a 740 px stage, the house at 1440×900):

| Part | x | y | z | rotation |
| --- | --- | --- | --- | --- |
| Glazed entrance tower | 0 | −16 | 170 | |
| Mono-pitch timber module | −150 | −118 | −30 | rZ −4° |
| Timber box module | 150 | −108 | −30 | rZ 3° |
| Ground floor + planting | −168 | 34 | 40 | rY 10° |
| Concrete ground floor | 168 | 34 | 40 | rY −10° |
| Floor slab + steps | 0 | 118 | −40 | |

Desktop multiplies every x/y/z by `k = clamp(stage / 740, 0.6, 1.6)`. The
camera then pulls back to 0.72 — or further, if the exploded drawing (house
height + vertical spread, ×1.03 for perspective) wouldn't fit the hero height
minus 196 px (nav + bottom bar + 16 px each side): short, wide screens such as
1280×720 settle at ≈0.59. Below 1024 the house nearly fills the width, so
sideways travel is ×0.22, vertical and depth travel ×1.6 × (screen height /
760, 0.6–1.3), capped at 1.3, and side rotations are softened to 40%.

Checked at 1920×1080, 1440×900, 1280×720, 1024×768, 768×1024, 390×844,
375×667 and 320×568: at rest every part has zero offset; the exploded drawing
— and on desktop its labels — stays clear of the nav and the bottom bar and
inside the page width at every point of the scroll; scrolling back to the top
returns every part, the house and the camera to zero offset. On phones the
card sits above the house (below 620 px tall the sub-line is dropped so it
clears it).

**Load-in** (CSS only, plays from first paint, no JS needed): the glass card
unrolls top to bottom (clip-path), headline lines rise out of a mask, the
setting-out lines draw across, then the parts land one by one, tower first
(1.6 s, `cubic-bezier(0.16, 1, 0.3, 1)`, 90 ms apart). None of the load-ins
touch a property the scroll timeline animates on the same element (the card
and drawing use clip-path/translate; the parts animate an inner wrapper), so
scrolling during the load-in never fights it.

**Hover** (fine pointers): a part lifts 6 px, the others dim, and its name
shows in bronze at the top right of the sheet.

**Reduced motion:** no pin, no scrub, no load-in. The house stays built and the
bottom bar shows “View exploded drawing”, which toggles the exploded state with
a 700 ms transition.

**Sharpness while moving:** no `will-change: transform` on the stage or parts,
so Chrome re-rasters them at the scale they're shown at.

## Motion system (rest of the site)

All scroll reveals are opt-in attributes, observed by `RevealObserver`
(`components/Motion.tsx`) and styled in `globals.css`. Hidden states only apply
when `html.js` is set, so without JavaScript everything is visible.

| Attribute | Effect |
| --- | --- |
| `data-reveal="mask"` + `<Mask>` | Headline rises out of a mask (1.2 s) |
| `data-reveal="up"` | Fade and rise 28 px |
| `data-reveal="clip"` | Image wipes up from the bottom while settling from 114% scale |
| `data-reveal="rule"` | Row separator draws across, then the row's content rises |
| `data-reveal="letters"` | Footer wordmark letters rise one by one; each lifts on hover |

`style={{ "--d": "150ms" }}` staggers any of them.

Also: buttons lift on hover and press in on click; link underlines draw in
from the left and leave to the right; in the work index the hovered row lifts
out of the panel (the rules beside it step aside), the others dim and the name
slides, with a glass-edged preview that trails the cursor and leans into its
speed; the featured image drifts with the scroll (scrubbed) under its glass
tag; a vertical rule tracks progress through the process steps and inks each
step's bubble as it arrives; material swatches grow in their wells on hover;
a floating glass bar with “Start a project” and a bronze page-progress line
slides in when you scroll back up past the hero; the menu wipes down in dark
glass with staggered links; pages fade in on navigation
(`app/template.tsx`, opacity only so it never disturbs the pin).
`prefers-reduced-motion` switches all of it off.

## Project imagery — needs photography

No photographs were supplied, so every image slot holds an architectural
drawing plate generated by `scripts/plates.mjs`. Replace them:

| Slot | Current file | Wanted |
| --- | --- | --- |
| Work index previews + project pages | `*-plan.svg`, `the-long-room-section.svg` | One photograph per project, 4:3 |
| Featured, full bleed | `house-on-a-slope-section.svg` | House on a Slope, landscape, ≥ 2400 px wide |
| Process | `detail-eaves-1-5.svg` | One construction detail photograph, 4:5 |
| Materials | `material-samples.svg` | One macro photograph of the materials |
| Studio | `studio-plan.svg` | Black-and-white photograph of the studio, 16:10 |

Change the `src` (and `width`/`height`, `alt`) in `lib/content.ts` for project
images, or in `components/Sections.tsx` for the others. Use WebP or AVIF, keep
each under ~250 KB, then credit photographers on `/credits`.

## Inquiry form

`components/Contact.tsx` validates on submit (then on change), focuses the
first invalid field, and posts JSON to `/api/inquiry`. The success state only
shows after a 2xx response. The route re-validates, drops honeypot submissions,
and forwards the inquiry to `INQUIRY_WEBHOOK_URL` (Formspree, a Slack/Teams
incoming webhook, Zapier, or your own API). Without that variable it only logs
the inquiry on the server — fine for development, **not for production**. Copy
`.env.example` to `.env.local`.

## Performance notes

- The six hero parts total ≈ 296 KB; the tower and upper-left module are preloaded with high priority.
- Fonts are self-hosted by `next/font` with size-adjusted fallbacks.
- Plates are lazy-loaded SVGs with explicit dimensions.
- Don't add `scroll-behavior: smooth` to `html`; it fights ScrollTrigger's
  refresh measurements.
