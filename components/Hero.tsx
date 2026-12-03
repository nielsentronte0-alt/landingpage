"use client";

import Link from "next/link";
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VILLA_ASPECT, VILLA_POSTER, villaPieces } from "@/lib/villa.generated";
import { villaTimeline as T } from "@/lib/villa";
import { studio } from "@/lib/content";
import { Arrow, NorthArrow } from "./Drawing";
import { SiteHeader } from "./SiteHeader";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type HeroHandle = { setProgress: (progress: number) => void };

export const Hero = forwardRef<
  HeroHandle,
  { horizontal?: boolean; chrome?: boolean; simple?: boolean }
>(function Hero({ horizontal = false, chrome = true, simple = false }, ref) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const staticTl = useRef<gsap.core.Timeline | null>(null);
  const positionRef = useRef<() => void>(() => {});
  const [reduced, setReduced] = useState(false);
  const [exploded, setExploded] = useState(false);

  // Reduced motion: build the same explosion once, then step it with the button.
  useEffect(() => {
    if (!staticTl.current) return;
    staticTl.current.progress(exploded ? 1 : 0);
    document.querySelectorAll<HTMLElement>(".hero-label").forEach((el) => el.toggleAttribute("data-in", exploded));
    positionRef.current();
  }, [exploded]);

  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const hero = heroRef.current;
    const stage = stageRef.current;
    if (!hero || !stage) return;

    const q = gsap.utils.selector(hero);
    const mm = gsap.matchMedia();

    // Scroll velocity → Gaussian blur on the scene: the city and the villa
    // soften while the page is moving and settle sharp when it stops. Labels,
    // header and controls sit outside the blurred layer and stay crisp.
    const scene = sceneRef.current;
    let detachBlur = () => {};
    if (scene && !horizontal && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const blur = { v: 0 };
      const apply = () => {
        scene.style.filter = blur.v > 0.05 ? `blur(${blur.v.toFixed(2)}px)` : "none";
      };
      const to = gsap.quickTo(blur, "v", { duration: 0.45, ease: "power3.out", onUpdate: apply });
      let lastY = window.scrollY;
      let lastT = performance.now();
      let settle = 0;
      const onScroll = () => {
        const now = performance.now();
        const y = window.scrollY;
        const dt = Math.max(8, now - lastT);
        const speed = (Math.abs(y - lastY) / dt) * 1000; // px per second
        to(Math.min(5, speed / 900));
        lastY = y;
        lastT = now;
        window.clearTimeout(settle);
        settle = window.setTimeout(() => to(0), 120);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      detachBlur = () => {
        window.removeEventListener("scroll", onScroll);
        window.clearTimeout(settle);
        gsap.killTweensOf(blur);
        scene.style.filter = "";
      };
    }

    /** Labels live above the 3D scene (never occluded), pinned to their part. */
    const labels = Array.from(hero.querySelectorAll<HTMLElement>("[data-label]"));
    const positionLabels = () => {
      const hr = hero.getBoundingClientRect();
      const next = labels.map((el) => {
        const piece = hero.querySelector<HTMLElement>(`[data-piece="${el.dataset.label}"]`);
        if (!piece) return null;
        const r = piece.getBoundingClientRect();
        return {
          el,
          left: r.left - hr.left + (Number(el.dataset.ax) / 100) * r.width,
          top: r.top - hr.top + (Number(el.dataset.ay) / 100) * r.height,
        };
      });
      for (const n of next) {
        if (!n) continue;
        n.el.style.left = `${n.left}px`;
        n.el.style.top = `${n.top}px`;
      }
    };
    positionRef.current = positionLabels;

    /** Scale that keeps every exploded part inside the hero. */
    const camBounds = (mobile: boolean) => {
      const xm = mobile ? T.mobile.x : 1;
      const ym = mobile ? T.mobile.y : 1;
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of villaPieces) {
        const x0 = p.left / 100 + p.move.x * xm;
        const x1 = (p.left + p.width) / 100 + p.move.x * xm;
        const y0 = p.top / 100 + p.move.y * ym;
        const y1 = (p.top + p.height) / 100 + p.move.y * ym;
        if (x0 < minX) minX = x0; if (x1 > maxX) maxX = x1;
        if (y0 < minY) minY = y0; if (y1 > maxY) maxY = y1;
      }
      return { minX, maxX, minY, maxY };
    };
    const camScale = (mobile: boolean) => {
      const b = camBounds(mobile);
      const spanW = (b.maxX - b.minX) * stage.offsetWidth * T.fit.slack;
      const spanH = (b.maxY - b.minY) * stage.offsetHeight * T.fit.slack;
      const availW = hero.offsetWidth * 0.9;
      const availH = hero.offsetHeight - T.fit.reserve;
      return Math.min(T.camera.scaleDesktop, availW / spanW, availH / spanH);
    };
    /** Shift the stage so the exploded drawing is centred, not the built house. */
    const camX = (mobile: boolean) => {
      const b = camBounds(mobile);
      return (0.5 - (b.minX + b.maxX) / 2) * stage.offsetWidth * camScale(mobile);
    };

    /** Every part's own trip; shared by the scroll pin and reduced motion. */
    const buildExplosion = (tl: gsap.core.Timeline, mobile: boolean) => {
      const xm = mobile ? T.mobile.x : 1;
      const ym = mobile ? T.mobile.y : 1;
      const zm = mobile ? T.mobile.z : 1;
      // The masthead leaves in a short stagger while the studio light drifts.
      tl.to(q(".hero-kicker"), { autoAlpha: 0, y: -8, duration: 0.03, ease: "power2.in" }, T.intro.start);
      tl.to(q(".hero-title"), { autoAlpha: 0, y: T.intro.textY * 0.55, duration: 0.05, ease: "power2.in" }, T.intro.start);
      tl.to(q(".hero-sub"), { autoAlpha: 0, y: T.intro.textY * 0.4, duration: 0.045, ease: "power2.in" }, T.intro.start + 0.012);
      tl.to(q(".hero-card > div:last-child"), { autoAlpha: 0, y: T.intro.textY * 0.25, duration: 0.04, ease: "power2.in" }, T.intro.start + 0.024);
      tl.to(q(".hero-card"), { autoAlpha: 0, duration: 0.01, ease: "none" }, T.intro.start + 0.05);
      tl.fromTo(
        q(".hero-light"),
        { opacity: 0.7, backgroundPosition: "30% 30%" },
        { opacity: 1, backgroundPosition: "60% 48%", duration: 0.5, ease: "sine.inOut" },
        0,
      );
      tl.to(q("[data-poster]"), { autoAlpha: 0, duration: T.poster.duration, ease: "none" }, T.poster.at);
      for (const p of villaPieces) {
        const el = q(`[data-piece="${p.id}"]`)[0];
        if (!el) continue;
        tl.fromTo(
          el,
          { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0 },
          {
            x: () => p.move.x * xm * stage.offsetWidth,
            y: () => p.move.y * ym * stage.offsetHeight,
            z: () => p.move.z * zm * (mobile ? T.depth.mobile : T.depth.desktop),
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            duration: p.dur,
            ease: "power3.inOut",
          },
          p.enter,
        );
        const edge = q(`[data-piece="${p.id}"] .kit-edge`)[0];
        if (edge) {
          tl.fromTo(edge, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: "none" }, p.enter);
        }
      }
      tl.fromTo(
        q(".hero-city"),
        { yPercent: 0, scale: 1.03, opacity: 0.9 },
        { yPercent: -3, scale: 1.01, opacity: 0.55, duration: 0.6, ease: "none" },
        0,
      );
      tl.fromTo(
        q(".hero-city-blur"),
        { yPercent: 0, scale: 1.03, opacity: 0 },
        { yPercent: -3, scale: 1.01, opacity: 1, duration: 0.6, ease: "none" },
        0,
      );
      tl.fromTo(
        stage,
        { rotationX: 0, rotationY: 0, scale: 1, y: 0, x: 0 },
        {
          rotationX: T.camera.rotateX,
          rotationY: T.camera.rotateY,
          scale: () => camScale(mobile),
          x: () => camX(mobile),
          y: () => (mobile ? -T.mobile.lift * hero.offsetHeight : 0),
          duration: T.camera.end - T.camera.start,
          ease: "power2.inOut",
        },
        T.camera.start,
      );
      tl.to(
        stage,
        {
          scale: () => camScale(mobile) * (T.hold.scaleDesktop / T.camera.scaleDesktop),
          duration: T.hold.end - T.hold.start,
          ease: "sine.inOut",
        },
        T.hold.start,
      );
    };

    // Horizontal desktop or simple mobile: no pin. Build the house once and
    // let the existing reduced-motion button step it; the page just scrolls.
    if (horizontal || simple) {
      setReduced(true);
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      buildExplosion(tl, window.innerWidth < 1024);
      staticTl.current = tl;
      tl.progress(0);
      positionLabels();
      return () => {
        tl.kill();
        staticTl.current = null;
        setReduced(false);
        setExploded(false);
        detachBlur();
      };
    }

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
          const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
          buildExplosion(tl, window.innerWidth < 1024);
          staticTl.current = tl;
          tl.progress(0);
          positionLabels();
          return () => {
            tl.kill();
            staticTl.current = null;
            setReduced(false);
            setExploded(false);
          };
        }

        const progress = q("[data-progress]")[0];
        const parts = q("[data-parts]")[0];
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
            onRefresh: positionLabels,
            onUpdate: (self) => {
              if (progress) progress.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              if (parts) {
                let n = 0;
                for (const p of villaPieces) if (p.enter <= self.progress) n++;
                parts.textContent = `${String(n).padStart(2, "0")} / ${villaPieces.length}`;
              }
              labels.forEach((el, i) => el.toggleAttribute("data-in", self.progress >= T.labels.start + i * 0.018));
              positionLabels();
            },
          },
        });

        // The glass card is faded by buildExplosion; the pin CTA joins it.
        tl.fromTo(q("[data-pin-cta]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.08);

        buildExplosion(tl, !!mobile);

        // Caption replaces the scroll cue at the end of the pin.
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
        };
      },
    );

    return () => {
      detachBlur();
      mm.revert();
    };
  }, []);

  const setProgress = (progress: number) => {
    const tl = staticTl.current;
    const hero = heroRef.current;
    if (!tl || !hero) return;
    const p = gsap.utils.clamp(0, 1, progress);
    tl.progress(p);
    hero.querySelectorAll<HTMLElement>("[data-label]").forEach((el, i) => {
      el.toggleAttribute("data-in", p >= T.labels.start + i * 0.018);
    });
    positionRef.current();
  };

  useImperativeHandle(ref, () => ({ setProgress }), []);

  return (
    <section ref={heroRef} className="hero" aria-labelledby="hero-title" id="top">
      <div className="hero-light" aria-hidden="true" />
      <div ref={sceneRef} className="hero-scene">
      <div className="hero-city" aria-hidden="true" />
      <div className="hero-city-blur" aria-hidden="true" />

      {/* The villa: the hero's backdrop */}
      <div className="kit-frame">
        <div className="kit-box" style={{ "--aspect": VILLA_ASPECT } as React.CSSProperties}>
          <div ref={stageRef} className="kit-stage">
            {/* Flat cut-out: the first paint is complete before the 29 parts load. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-poster src={VILLA_POSTER} alt="" aria-hidden="true" draggable={false} className="kit-poster" />
            <div className="kit-shadow" aria-hidden="true" />

            {villaPieces.map((p) => (
              <div
                key={p.id}
                className="kit-piece"
                data-piece={p.id}
                style={
                  {
                    left: `${p.left}%`,
                    top: `${p.top}%`,
                    width: `${p.width}%`,
                    height: `${p.height}%`,
                    "--x": p.move.x,
                    "--y": p.move.y,
                    "--z": p.move.z,
                  } as React.CSSProperties
                }
              >
                <div className="kit-in">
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
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="sr-only">
            Front elevation of a modern two-storey villa: a pitched roof over a glazed upper floor, a stone spine,
            timber screens, a balcony, a rendered ground floor with sliding glass, timber and dark-metal doors, stone
            cladding, entrance steps and planted stone boxes. Scrolling takes the house apart into these parts.
          </p>
        </div>
      </div>
      </div>

      {/* Part labels: screen space and always above the 3D scene. */}
      <div className="hero-labels">
        {villaPieces.filter((p) => p.label).map((p) => (
          <span
            key={p.id}
            className="hero-label"
            data-label={p.id}
            data-ax={p.label!.ax}
            data-ay={p.label!.ay}
            data-side={p.label!.side}
            aria-hidden="true"
          >
            <span className="dot" />
            <span className="leader" />
            <span className="mono text-ink">{p.label!.text}</span>
          </span>
        ))}
      </div>

      {chrome && <SiteHeader overlay />}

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
            aria-label="Built quiet. Built once."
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
          {!reduced && (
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
                <span data-progress className="absolute inset-x-0 top-1/2 h-px origin-left bg-clay" style={{ transform: "scaleX(0)" }} />
              </span>
              <span data-parts className="mono whitespace-nowrap text-clay-deep">
                00 / {villaPieces.length}
              </span>
            </div>
          )}
        </div>
        <Link
          href="#contact"
          data-pin-cta
          className={`mono invisible min-h-11 items-center gap-2 whitespace-nowrap text-clay-deep opacity-0 ${reduced ? "hidden" : "flex"}`}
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
});
