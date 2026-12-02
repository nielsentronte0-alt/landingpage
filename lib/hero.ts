// Hero house: how each part moves when the house comes apart, and every
// number in the scroll timeline. The GSAP timeline, the reduced-motion CSS and
// the README read these. Part images and positions come from
// lib/kit.generated.ts (scripts/kit.mjs).
//
// At rest every part sits exactly where it is in the render, so the page opens
// on the built house. Scrolling moves each part from there (0) to the exploded
// transform below; scrolling back brings it to 0 again.

import { kitPieces } from "./kit.generated";

export type KitPieceId = (typeof kitPieces)[number]["id"];

export type KitMotion = {
  id: KitPieceId;
  name: string;
  /** Exploded transform at the reference stage width. px / deg. */
  x: number;
  y: number;
  z: number;
  rx?: number;
  ry?: number;
  rz?: number;
  /** Order the part lands in on load, and leaves in on scroll (0 first). */
  enter: number;
  label?: { text: string; ax: number; ay: number; side: "left" | "right" };
};

// DOM order = paint order at rest. The parts don't overlap, so it only
// matters while they move; the floor slab is first, the glazed tower last.
export const kitMotion: KitMotion[] = [
  {
    id: "base",
    name: "Floor slab",
    x: 0,
    y: 132,
    z: -70,
    enter: 5,
    label: { text: "03 Floor slab", ax: 92, ay: 50, side: "right" },
  },
  { id: "ground-left", name: "Ground floor and planter", x: -186, y: 26, z: 70, ry: 12, enter: 3 },
  { id: "ground-right", name: "Concrete ground floor", x: 186, y: 26, z: 70, ry: -12, enter: 4 },
  {
    id: "upper-left",
    name: "Mono-pitch timber module",
    x: -205,
    y: -150,
    z: -50,
    rz: -3,
    enter: 1,
    label: { text: "01 Mono-pitch module", ax: 24, ay: 58, side: "left" },
  },
  {
    id: "upper-right",
    name: "Timber box module",
    x: 205,
    y: -150,
    z: -50,
    rz: 3,
    enter: 2,
    label: { text: "02 Timber box", ax: 56, ay: -6, side: "right" },
  },
  {
    id: "tower",
    name: "Glazed entrance tower",
    x: 0,
    y: -6,
    z: 160,
    enter: 0,
  },
];

export const heroTimeline = {
  pin: { desktop: "+=240%", mobile: "+=180%", scrub: 0.9 },
  /** The glass card dissolves and rises. */
  intro: { start: 0, end: 0.14, textY: -36 },
  /** Parts come apart (tower first, slab last). */
  explode: { start: 0.06, end: 0.64, stagger: 0.032, ease: "power3.inOut" },
  /** Camera: tilt into an axonometric and pull back so the exploded drawing fits. */
  camera: { start: 0.08, end: 0.56, rotateX: 18, rotateY: -13, scaleDesktop: 0.7, scaleMobile: 0.9 },
  labels: { start: 0.46, end: 0.66 },
  hold: { start: 0.72, end: 0.95, scaleDesktop: 0.74, scaleMobile: 0.92 },
  caption: { start: 0.95, end: 1 },
  /** Desktop fit: the exploded drawing (house height + vertical spread, × slack
   *  for perspective) must fit the hero height minus `reserve` px (nav 84 +
   *  bottom bar 80 + 16 above and below). The camera pulls back further if not. */
  fit: { reserve: 196, slack: 1.03 },
  /** How far above the middle (× house height) the house settles as it explodes. */
  centreLift: 0.02,
  /** Displacements are written for a 740 px stage. */
  refWidth: 740,
  /** Cap on the desktop displacement multiplier (the stage is large now). */
  desktopMax: 1.6,
  /** Below 1024: little sideways travel, vertical travel × screen height / 760
   *  (0.6–1.3, capped at yMax), side rotations softened to 40%, depth halved. */
  mobile: { x: 0.22, y: 1.6, yMax: 1.3, turn: 0.4, z: 0.45 },
} as const;
