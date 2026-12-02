"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { kitPieces, KIT_ASPECT } from "@/lib/kit.generated";
import { heroTimeline as T, kitMotion } from "@/lib/hero";
import { studio } from "@/lib/content";
import { Arrow, NorthArrow } from "./Drawing";
import { SiteHeader } from "./SiteHeader";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const pieces = kitMotion.map((m) => ({ ...m, ...kitPieces.find((p) => p.id === m.id)! }));
const centre = (id: string) => {
  const p = pieces.find((x) => x.id === id)!;
  return p.left + p.width / 2;
};
// Setting-out axes (A–C) through the three bays of the house, in % of the stage.
const AXES = [centre("ground-left"), centre("tower"), centre("ground-right")];

/** Displacement multipliers for the current stage: [horizontal, vertical/depth]. */
function factors(stageWidth: number, mobile: boolean): [number, number] {
  const k = stageWidth / T.refWidth;
  if (!mobile) {
    const kd = Math.min(T.desktopMax, Math.max(0.6, k));
    return [kd, kd];
  }
  // Below 1024 the house runs nearly edge to edge: little sideways travel.
  // Phones are tall, so the parts spread vertically, more on taller screens.
  const tall = Math.min(1.3, Math.max(0.6, window.innerHeight / 760));
  return [k * T.mobile.x, Math.min(T.mobile.yMax, k * T.mobile.y * tall)];
}

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const hero = heroRef.current;
    const box = boxRef.current;
    const stage = stageRef.current;
    if (!hero || !box || !stage) return;

    const q = gsap.utils.selector(hero);
    const mm = gsap.matchMedia();
    const setK = (mobile: boolean) => {
      const [kx, ky] = factors(stage.offsetWidth, mobile);
      stage.style.setProperty("--kx", kx.toFixed(3));
      stage.style.setProperty("--ky", ky.toFixed(3));
      return [kx, ky] as const;
    };

    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { desktop, mobile, reduce } = ctx.conditions as Record<string, boolean>;

        if (reduce) {
          setReduced(true);
          const onResize = () => setK(window.innerWidth < 1024);
          onResize();
          window.addEventListener("resize", onResize);
          return () => {
            window.removeEventListener("resize", onResize);
            setReduced(false);
            setExploded(false);
          };
        }

        let [kx, ky] = setK(!!mobile);
        const piece = (id: string) => q(`[data-piece="${id}"]`)[0];
        const progress = q("[data-progress]")[0];
        // Where the house has to travel to sit in the middle of the hero
        // (layout positions, so transforms already applied don't skew them).
        const frame = box.offsetParent as HTMLElement;
        const toCentreX = () => hero.offsetWidth / 2 - (frame.offsetLeft + box.offsetLeft + box.offsetWidth / 2);
        // The parts spread further down (slab) than up, so the target sits a
        // little above the middle to keep the exploded drawing balanced.
        const toCentreY = () =>
          hero.offsetHeight / 2 - (frame.offsetTop + box.offsetTop + box.offsetHeight / 2) - box.offsetHeight * T.centreLift;

        // Camera pull-back. Desktop: far enough that the whole exploded drawing
        // fits between the nav and the bottom bar — short, wide screens need
        // more than the default.
        const maxY = Math.max(...pieces.map((p) => Math.abs(p.y)));
        const camScale = () => {
          if (!desktop) return T.camera.scaleMobile;
          const span = (stage.offsetHeight + 2 * maxY * ky) * T.fit.slack;
          return Math.min(T.camera.scaleDesktop, (hero.offsetHeight - T.fit.reserve) / span);
        };
        const holdScale = () =>
          desktop ? camScale() * (T.hold.scaleDesktop / T.camera.scaleDesktop) : T.hold.scaleMobile;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: desktop ? T.pin.desktop : T.pin.mobile,
            pin: true,
            scrub: T.pin.scrub,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              [kx, ky] = setK(!!mobile);
            },
            onUpdate: (self) => {
              if (progress) progress.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            },
          },
        });

        // 0.00–0.14  the glass card dissolves. Explicit start values: the CSS
        // intro may still be running when this is recorded.
        const id = T.intro.end - T.intro.start;
        tl.fromTo(
          q("[data-fade]"),
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: T.intro.textY, duration: id, ease: "power2.in" },
          T.intro.start,
        );

        // 0.00–0.30  the house glides to the middle of the hero
        tl.fromTo(
          box,
          { x: 0, y: 0 },
          { x: toCentreX, y: toCentreY, duration: T.camera.start + 0.2, ease: "power2.inOut" },
          0,
        );

        // 0.08–0.70  the built house comes apart. Every part starts from 0 —
        // exactly where it sits in the built house — so scrolling back up puts
        // it back together precisely.
        const order = [...pieces].sort((a, b) => a.enter - b.enter);
        const d = T.explode.end - T.explode.start - T.explode.stagger * (order.length - 1);
        order.forEach((p, i) => {
          const at = T.explode.start + i * T.explode.stagger;
          // The cut face fades in as the part leaves its neighbours.
          tl.fromTo(
            q(`[data-piece="${p.id}"] .kit-edge`),
            { autoAlpha: 0, y: -7 },
            { autoAlpha: 1, y: 0, duration: 0.1, ease: "none" },
            at,
          );
          tl.fromTo(
            piece(p.id),
            { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0 },
            {
              x: () => p.x * kx,
              y: () => p.y * ky,
              z: () => p.z * ky * (mobile ? T.mobile.z : 1),
              rotationX: p.rx ?? 0,
              rotationY: (p.ry ?? 0) * (mobile ? T.mobile.turn : 1),
              rotationZ: p.rz ?? 0,
              duration: d,
              ease: T.explode.ease,
            },
            at,
          );
        });

        // 0.10–0.62  camera: tilt into an axonometric and pull back so the
        // whole exploded drawing fits on screen
        tl.fromTo(
          stage,
          { rotationX: 0, rotationY: 0, scale: 1 },
          {
            rotationX: T.camera.rotateX,
            rotationY: T.camera.rotateY * (mobile ? T.mobile.turn : 1),
            scale: camScale,
            duration: T.camera.end - T.camera.start,
            ease: "power2.inOut",
          },
          T.camera.start,
        );
        tl.fromTo(q("[data-drawing]"), { opacity: 1 }, { opacity: 0, duration: 0.3 }, T.camera.start);
        tl.fromTo(q("[data-sheet]"), { opacity: 1 }, { opacity: 0, duration: 0.12 }, T.camera.start);
        // the card's button leaves with it; this one holds for the whole pin
        tl.fromTo(q("[data-pin-cta]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.08);

        // 0.48–0.70  labels and assembly drops draw in (desktop)
        if (desktop) {
          const ld = T.labels.end - T.labels.start;
          tl.fromTo(q(".kit-drop"), { opacity: 0 }, { opacity: 1, duration: 0.18, stagger: 0.015, ease: "none" }, T.labels.start - 0.05);
          tl.fromTo(q(".hero-label"), { opacity: 0 }, { opacity: 1, duration: ld * 0.5, stagger: ld * 0.16 }, T.labels.start);
          tl.fromTo(
            q(".hero-label .leader"),
            { scaleX: 0 },
            { scaleX: 1, duration: ld * 0.5, stagger: ld * 0.16, ease: "power3.out" },
            T.labels.start,
          );
        }

        // 0.72–0.95  hold, a slow push
        tl.to(
          stage,
          {
            scale: holdScale,
            duration: T.hold.end - T.hold.start,
            ease: "sine.inOut",
          },
          T.hold.start,
        );

        // 0.95–1.00  caption replaces the scroll cue
        const cd = T.caption.end - T.caption.start;
        tl.fromTo(q("[data-scroll-cue]"), { opacity: 1 }, { opacity: 0, duration: cd }, T.caption.start);
        tl.fromTo(q("[data-caption]"), { opacity: 0 }, { opacity: 1, duration: cd }, T.caption.start);

        // Arriving on /#contact: re-anchor once the pin spacer exists.
        const reanchor = () => {
          ScrollTrigger.removeEventListener("refresh", reanchor);
          const target = decodeURIComponent(window.location.hash.slice(1));
          const el = target ? document.getElementById(target) : null;
          if (el && !hero.contains(el)) el.scrollIntoView();
        };
        ScrollTrigger.addEventListener("refresh", reanchor);
        const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          cancelAnimationFrame(raf);
          ScrollTrigger.removeEventListener("refresh", reanchor);
          stage.style.removeProperty("--kx");
          stage.style.removeProperty("--ky");
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={heroRef} className="hero" aria-labelledby="hero-title" id="top">
      <div className="hero-light" aria-hidden="true" />

      {/* The house: the hero's backdrop */}
      <div className="kit-frame">
        <div ref={boxRef} className="kit-box" style={{ "--aspect": KIT_ASPECT } as React.CSSProperties}>
          <div className="pointer-events-none absolute -top-8 right-0 hidden flex-col items-end gap-1 text-right lg:flex">
            <p data-sheet className="mono whitespace-nowrap text-stone-ink">
              A-01 / Front elevation / 1:100
            </p>
            <p
              className="mono hidden whitespace-nowrap text-bronze transition-opacity duration-300 [@media(hover:hover)]:block"
              style={{ opacity: hovered ? 1 : 0 }}
              aria-hidden="true"
            >
              {hovered ?? " "}
            </p>
          </div>

          <div
            ref={stageRef}
            className={`kit-stage${reduced ? " is-static" : ""}${exploded ? " is-exploded" : ""}`}
            onPointerLeave={() => setHovered(null)}
          >
            <DrawingUnderlay />
            <div className="kit-shadow" aria-hidden="true" />

            {pieces.map((p) => (
              <div
                key={p.id}
                className="kit-piece"
                data-piece={p.id}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(p.name)}
                style={
                  {
                    left: `${p.left}%`,
                    top: `${p.top}%`,
                    width: `${p.width}%`,
                    height: `${p.height}%`,
                    "--x": `${p.x}px`,
                    "--y": `${p.y}px`,
                    "--z": `${p.z}px`,
                    "--rx": `${p.rx ?? 0}deg`,
                    "--ry": `${p.ry ?? 0}deg`,
                    "--rz": `${p.rz ?? 0}deg`,
                    "--enter": p.enter,
                  } as React.CSSProperties
                }
              >
                <div className="kit-in">
                  {/* Extruded cut face, revealed as the part leaves the house. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="kit-edge"
                    src={p.src.replace(/\.webp$/, "-edge.webp")}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    decoding="async"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="kit-front"
                    src={p.src}
                    width={p.w}
                    height={p.h}
                    alt=""
                    draggable={false}
                    decoding="async"
                    fetchPriority={p.id === "tower" || p.id === "upper-left" ? "high" : "auto"}
                  />
                </div>
                {p.id !== "base" && <span aria-hidden="true" className="kit-drop" />}
                {p.label && (
                  <span
                    className="hero-label"
                    data-side={p.label.side}
                    style={{ left: `${p.label.ax}%`, top: `${p.label.ay}%` }}
                    aria-hidden="true"
                  >
                    <span className="dot" />
                    <span className="leader" />
                    <span className="mono text-ink">{p.label.text}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
          <p className="sr-only">
            Front elevation of a two-storey modular house: a mono-pitch timber module and a timber box on the upper
            floor, a glazed entrance tower between them, a planted ground floor and a concrete ground floor on a floor
            slab. Scrolling takes the house apart into these parts.
          </p>
        </div>
      </div>

      <SiteHeader overlay />

      {/* Glass card over the house */}
      <div className="hero-card-wrap">
        <div data-fade className="hero-card glass crop">
          <p className="hero-kicker mono mb-4 flex items-center gap-3 text-stone-ink lg:mb-6">
            <span aria-hidden="true" className="h-px w-6 bg-[var(--color-bronze)]" />
            <span className="intro-line" style={{ "--i": 0 } as React.CSSProperties}>
              {studio.city} — {studio.practice}
            </span>
          </p>
          <h1
            id="hero-title"
            className="hero-title text-[clamp(2.6rem,10.5vw,3.5rem)] leading-[0.95] font-normal tracking-[-0.035em] lg:text-[clamp(3.25rem,4.4vw,5rem)]"
          >
            <span className="mask">
              <span className="intro-line" style={{ "--i": 1 } as React.CSSProperties}>
                Built quiet.
              </span>
            </span>
            <span className="mask">
              <span className="intro-line" style={{ "--i": 2 } as React.CSSProperties}>
                Built once.
              </span>
            </span>
          </h1>
          <p className="hero-sub mt-4 max-w-[36ch] text-small text-graphite lg:mt-6 lg:text-lead lg:leading-lead">
            Houses, interiors and small public buildings across Northern Europe. Drawn slowly, detailed properly,
            made to last.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-8">
            <Link href="#contact" className="btn btn-solid">
              Start a project <Arrow />
            </Link>
            <Link href="#work" className="btn hidden lg:inline-flex">
              Selected work <Arrow dir="down" />
            </Link>
            <Link href="#work" className="hero-secondary mono text-link lg:hidden">
              Selected work
            </Link>
          </div>
        </div>
      </div>

      {/* Glass strip along the bottom */}
      <div className="hero-bar glass">
        <div className="relative flex h-full min-w-0 items-center">
          <p data-caption className="mono absolute inset-y-0 left-0 flex items-center whitespace-nowrap text-ink opacity-0">
            <span className="md:hidden">Exploded view</span>
            <span className="hidden md:inline">Exploded elevation — A-01</span>
          </p>
          {reduced ? (
            <button
              type="button"
              className="btn !min-h-11 !py-3"
              aria-pressed={exploded}
              onClick={() => setExploded((v) => !v)}
            >
              {exploded ? "View built house" : "View exploded drawing"}
            </button>
          ) : (
            <div data-scroll-cue className="flex items-center gap-4">
              <span className="mono whitespace-nowrap text-stone-ink">
                <span className="md:hidden">Scroll</span>
                <span className="hidden md:inline">Scroll to disassemble</span>
              </span>
              <span className="relative hidden h-[9px] w-40 md:block" aria-hidden="true">
                <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--color-hairline)]" />
                {[0, 25, 50, 75, 100].map((t) => (
                  <span key={t} className="absolute top-0 h-[9px] w-px bg-stone" style={{ left: `${t}%` }} />
                ))}
                <span
                  data-progress
                  className="absolute inset-x-0 top-1/2 h-px origin-left bg-ink"
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </div>
          )}
        </div>
        {/* Fades in during the pin; with reduced motion the card's own button never leaves. */}
        <Link
          href="#contact"
          data-pin-cta
          className={`mono invisible min-h-11 items-center gap-2 whitespace-nowrap text-ink opacity-0 ${reduced ? "hidden" : "flex"}`}
        >
          <span className="min-[380px]:hidden">Contact</span>
          <span className="hidden min-[380px]:inline">Start a project</span> <Arrow />
        </Link>
        <div className="hidden items-center gap-4 md:flex">
          <span className="mono whitespace-nowrap text-stone-ink">Est. {studio.established}</span>
          <NorthArrow className="text-ink" />
        </div>
      </div>
    </section>
  );
}

/** Setting-out axes with bubbles and a ground line, drawn under the house. */
function DrawingUnderlay() {
  const W = 1000;
  const H = 1000 / KIT_ASPECT;
  const g = H * 0.972; // ground line, under the floor slab
  const letters = "ABC";
  const xs = AXES.map((pct) => (pct / 100) * W);
  return (
    <svg
      data-drawing
      className="kit-drawing pointer-events-none absolute inset-0 h-full w-full overflow-visible text-ink"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {xs.map((x, i) => (
        <g key={i}>
          <line
            x1={x}
            y1={-H * 0.06}
            x2={x}
            y2={g + 16}
            stroke="currentColor"
            strokeOpacity="0.1"
            strokeWidth="0.6"
            strokeDasharray="6 3 1.5 3"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx={x} cy={g + 24} r="8" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.7" />
          <text x={x} y={g + 27.2} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="currentColor">
            {letters[i]}
          </text>
        </g>
      ))}
      <line x1={-40} y1={g} x2={W + 40} y2={g} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
