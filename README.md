# Your Business Name â€” studio site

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
app/                   layout, pages, template (page fade), API route, globals.css, icon
components/Hero.tsx    the hero villa and its scroll timeline
components/Motion.tsx  reveal observer, Mask, Parallax, ProcessRule, StickyBar
components/            WorkIndex, Sections, Contact, SiteHeader, SiteFooter, Drawing
lib/content.ts         every piece of copy and every fact â€” edit here
lib/villa.ts           hero timeline constants
lib/villa.generated.ts part positions (written by scripts/villa-kit.mjs â€” don't edit)
lib/inquiry.ts         form validation, shared by the form and the API route
public/hero/villa/     one cut-out WebP and one cut-face sprite per part, plus the poster
public/projects/       drawing plates (stand-ins for photography, see below)
scripts/villa-kit.mjs  npm run villa:kit â€” cuts the villa render into its parts
scripts/plates.mjs     npm run plates â€” builds public/projects/*.svg
source/                original render + the exploded-view reference
```

Facts that are working values from the brief, not verified, are marked
`FACT-CHECK` in `lib/content.ts` and the pages. Search for it before launch.

## Look: glass, neumorphism, drawing set

Two materials, each used for one job (tokens and utilities at the top of
`app/globals.css`):

- **Glass** (`.glass`) â€” frosted panels that sit over imagery: the hero card
  over the villa, the nav, the hero's bottom bar, the sticky bar, the tag on the
  featured image and the menu (dark glass). Blur 22 px,
  56% bone, a white hairline edge and a soft drop. Where `backdrop-filter` is
  missing, or the visitor asks for reduced transparency, they turn solid.
- **Neumorphic bone** (`.neu`, `.neu-sm`, `.neu-inset`, `.mount`) â€” soft
  surfaces pressed out of, or into, the bone page: buttons (raised, pressed in
  on click), form fields (inset), the work index and material schedule panels,
  the process tiles with inset grid bubbles that ink in as you reach them, the
  fact tiles, swatch wells, sheet-code wells, and `mount`: drawings mounted on
  a raised board. Every neumorphic surface is bone on a bone page â€” that's the
  only way the double shadow reads.

What keeps it architectural: a faint 96 px drafting grid behind the whole
page, sheet codes (A-01â€¦A-07) in pressed-in wells, crop marks on the corners of
the main panels, mono annotations, a north arrow, and the contact details set as a drawing's ink **title
block** (`.title-block`, also used for the footer slab).

## The hero: villa â†’ exploded drawing

The villa render is the hero's backdrop: centred, as large as the screen allows
(up to 92% of the width, 1520 px, on desktop), with the glass card over its left
side. The page opens on the complete house. Scrolling pins it and takes it apart
into 29 architectural parts â€” roof and soffit, the two upper volumes, the stone
spine, the timber screens, every window and glazing assembly, the balcony rail
and glass, both ground-floor volumes, the doors, the columns, the floor band,
the foundations, the planters, the stairs and the terrace. Scrolling back puts
every part back exactly.

### How the parts are made (`npm run villa:kit`)

`source/villa.png` (1672Ã—941) is processed by `scripts/villa-kit.mjs`:

1. **Background.** The studio backdrop is a smooth vignette; it is modelled as a
   3rd-order polynomial fitted to the border and removed. The photo's ground
   shadow is dropped (the page draws its own). A rough interior polygon keeps
   the white walls solid where their colour is close to the backdrop.
2. **Regions.** 29 rectangles/polygons in source pixels, painted back to front:
   walls first, then openings (windows, doors, slats), then the slabs and
   soffits in front of them, then the loose parts. A pixel belongs to the last
   region that claims it, so a wall keeps a window-shaped hole when the window
   separates. The regions tile the house exactly, so the parts recompose to the
   original pixel for pixel.
3. **Cut faces.** Each part's alpha silhouette is extruded 6â€“20 px downward,
   tinted with the part's own average material colour and shadowed; it fades in
   as the part leaves. This is what gives the parts thickness instead of paper.
4. **Poster.** A single flat cut-out (`poster.webp`) is the first paint while
   the 29 parts load; it fades as the pin starts.
5. **Export.** Tightly cropped WebP q88; `lib/villa.generated.ts` records each
   part's box (% of the stage) and its exploded move. Total â‰ˆ 250 KB.

`.villa-map.png` (git-ignored) tints every part by owner with its id, for
checking cut lines after changing the rects.

**Replacing the render.** Put the new image at `source/villa.png`, re-measure
`STAGE` and the piece rects at the top of `scripts/villa-kit.mjs` (source px),
then run `npm run villa:kit`.

### Scroll timeline (`lib/villa.ts`)

The pin runs `+=260%` (`+=200%` below 1024) with `scrub: 0.9`. Every part has
its own start and duration in the generated data, so nothing moves together.

| Range | What happens |
| --- | --- |
| 0.00â€“0.10 | The glass card fades and rises; the flat poster gives way to the parts. |
| 0.05â€“0.50 | Parts separate in construction order: balcony rail and glass, doors and windows, stone and timber screens, walls, roof and soffit, then foundations, planters, stairs and terrace. |
| 0.04â€“0.52 | Camera tilts to 12Â° / âˆ’7Â° and pulls back to the fit scale. |
| 0.64â€“0.82 | Labels â€” solid bone chips on bronze leaders â€” fade in. |
| 0.80â€“0.95 | Hold, a small push; the scroll cue becomes â€œExploded elevation â€” A-01â€. |

Moves are stored as fractions of the stage, so the drawing scales with the
viewport. Depth is multiplied Ã—2 on desktop and Ã—1.4 on mobile. Below 1024 the
side spread is compressed, the vertical spread opened to Ã—1.7 and the whole
drawing lifted 14% of the screen, so it uses the middle of the phone rather
than sitting under the card.

**Fit.** `camScale()` measures the exploded bounds (including depth slack),
caps at 0.84, and keeps every part inside 90% of the hero width and the hero
height minus 190 px (nav + bottom bar + air). Nothing is cropped at any size.

**Labels** are not inside the 3D scene: they live in a screen-space overlay
above it and are positioned from each part's projected box on every scroll
tick, so they stay upright, legible and unoccluded by other parts.

**Reduced motion:** no pin and no scrub. The same timeline is built paused; the
bottom bar toggles it between built (0) and fully exploded (1), including the
camera, the poster, the labels and the card.

**Hover** (fine pointers): a part lifts 6 px, the others dim, and its name shows
in bronze at the top right of the sheet. The stage has no `will-change` (it
would freeze the camera's raster); each part is promoted to its own layer so
the 29 large images move without re-rasterising every frame.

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

**First visit.** A full-bleed ink title sheet rises letter by letter and lifts
away before the hero (`components/Intro.tsx`). The inline script in
`app/layout.tsx` decides before first paint: home page only, once per tab
session, no hash target, no reduced motion; a 6 s failsafe releases the scroll
lock if hydration fails.

Also: buttons lift on hover and press in on click; link underlines draw in
from the left and leave to the right; in the work index the hovered row lifts
out of the panel (the rules beside it step aside), the others dim and the name
slides, with a glass-edged preview that trails the cursor and leans into its
speed; the featured image drifts with the scroll (scrubbed) under its glass
tag; a vertical rule tracks progress through the process steps and inks each
step's bubble as it arrives; material swatches grow in their wells on hover;
a floating glass bar with â€œStart a projectâ€ and a bronze page-progress line
slides in when you scroll back up past the hero; the menu wipes down in dark
glass with staggered links; pages fade in on navigation
(`app/template.tsx`, opacity only so it never disturbs the pin).
`prefers-reduced-motion` switches all of it off.

## Project imagery â€” needs photography

No photographs were supplied, so every image slot holds an architectural
drawing plate generated by `scripts/plates.mjs`. Replace them:

| Slot | Current file | Wanted |
| --- | --- | --- |
| Work index previews + project pages | `*-plan.svg`, `the-long-room-section.svg` | One photograph per project, 4:3 |
| Featured, full bleed | `house-on-a-slope-section.svg` | House on a Slope, landscape, â‰¥ 2400 px wide |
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
the inquiry on the server â€” fine for development, **not for production**. Copy
`.env.example` to `.env.local`.

## Performance notes

- The 29 hero parts total â‰ˆ 250 KB, plus a â‰ˆ 98 KB flat poster that is
  preloaded for the first paint.
- Fonts are self-hosted by `next/font` with size-adjusted fallbacks.
- Plates are lazy-loaded SVGs with explicit dimensions.
- Don't add `scroll-behavior: smooth` to `html`; it fights ScrollTrigger's
  refresh measurements.
