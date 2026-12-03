"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { studio } from "@/lib/content";
import { Arrow } from "./Drawing";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Watches every [data-reveal] element and sets data-in once it scrolls into
 * view. The visual states live in globals.css. Mounted once in the layout and
 * re-scanned on every route change.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    // A clip-revealed element is clipped to nothing until it reveals, and
    // IntersectionObserver counts that clip, so it would never fire. Watch the
    // parent instead and reveal the clipped child with it.
    const targets = new Map<Element, HTMLElement[]>();
    for (const el of els) {
      const target = el.dataset.reveal === "clip" ? (el.parentElement ?? el) : el;
      const list = targets.get(target);
      if (list) list.push(el);
      else targets.set(target, [el]);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          for (const el of targets.get(e.target) ?? [e.target as HTMLElement]) el.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    targets.forEach((_, target) => io.observe(target));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}

/** Text wrapped in a mask so it can rise into place (use inside data-reveal="mask"). */
export function Mask({ children }: { children: React.ReactNode }) {
  return (
    <span className="mask">
      <span className="mask-in">{children}</span>
    </span>
  );
}

/**
 * Slow drift on a large image while its section passes: scale 1.16 → 1 and a
 * small vertical travel. Scrubbed, so it follows the scrollbar exactly.
 */
export function Parallax({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { scale: 1.16, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, []);
  return (
    <div ref={ref} className={`h-full w-full will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Vertical progress rule beside the process steps; each step's number turns
 * ink as the rule reaches it.
 */
export function ProcessRule({ targetId }: { targetId: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const fill = ref.current;
    const list = document.getElementById(targetId);
    if (!fill || !list) return;
    const steps = Array.from(list.querySelectorAll<HTMLElement>(".process-step"));
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: list,
            start: "top 70%",
            end: "bottom 60%",
            scrub: 0.6,
            onUpdate: (self) => {
              steps.forEach((s, i) => {
                s.dataset.active = String(self.progress >= i / steps.length - 0.001 && self.progress > 0);
              });
            },
          },
        },
      );
      return () => steps.forEach((s) => delete s.dataset.active);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      steps.forEach((s) => (s.dataset.active = "true"));
    });
    return () => mm.revert();
  }, [targetId]);
  return (
    <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 hidden w-px bg-[var(--color-hairline)] md:block">
      <span ref={ref} className="absolute inset-0 origin-top bg-clay" style={{ transform: "scaleY(0)" }} />
    </span>
  );
}

/**
 * Compact bar that slides in once the hero is behind you: hides while you
 * scroll down, returns when you scroll up. Carries the primary action and a
 * page-progress hairline.
 */
export function StickyBar() {
  const [show, setShow] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const hero = document.querySelector(".pin-spacer") ?? document.querySelector(".hero");
      const past = hero ? y > (hero as HTMLElement).offsetHeight - 80 : y > 600;
      const up = y < lastY - 2;
      const down = y > lastY + 2;
      if (!past) setShow(false);
      else if (up) setShow(true);
      else if (down) setShow(false);
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? (y / max).toFixed(4) : 0})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="sticky-bar glass !rounded-[var(--r-md)]" data-show={show} aria-hidden={!show} inert={!show}>
      <div className="flex h-14 items-center justify-between gap-4 pr-2 pl-5">
        <a href="#top" className="flex min-h-11 items-center text-[14px] font-medium tracking-[0.18em]">
          {studio.wordmark}
        </a>
        <Link href="#contact" className="btn btn-solid !min-h-11 !py-3">
          Start a project <Arrow />
        </Link>
      </div>
      <span ref={progress} className="progress" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
