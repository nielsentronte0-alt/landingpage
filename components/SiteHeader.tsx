"use client";

import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nav, studio } from "@/lib/content";
import { Arrow, NorthArrow } from "./Drawing";

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const booted = useRef(false);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  // Dialog behaviour: lock the page, move focus in, trap Tab, close on Escape.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>("a, button");
    const focusTimer = window.setTimeout(() => first?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && panel) {
        const items = Array.from(panel.querySelectorAll<HTMLElement>("a, button"));
        const a = items[0];
        const z = items[items.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // Panels enter from the right and leave falling away, with separate timelines
  // (the GSAP clear/rebuild pattern) so a quick change of mind never fights a
  // half-finished entrance.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const q = gsap.utils.selector(panel);
    tlRef.current?.kill();

    if (!booted.current) {
      booted.current = true;
      gsap.set(panel, { autoAlpha: 0, pointerEvents: "none" });
      gsap.set(q(".menu-sheet"), { xPercent: 110, yPercent: 0, rotation: 0 });
      gsap.set(q(".menu-backdrop, .menu-topbar"), { autoAlpha: 0 });
      gsap.set(q(".menu-item"), { autoAlpha: 0, x: -16 });
      gsap.set(q(".menu-bar"), { rotation: 0, y: (i) => (i ? 3 : -3) });
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open) {
      const top = panel.querySelector<HTMLElement>(".menu-sheet-top");
      if (top) top.scrollTop = 0;
    }
    const tl = gsap.timeline();
    tlRef.current = tl;

    if (reduced) {
      tl.set(panel, { autoAlpha: open ? 1 : 0, pointerEvents: open ? "auto" : "none" })
        .set(q(".menu-backdrop, .menu-topbar"), { autoAlpha: open ? 1 : 0 })
        .set(q(".menu-sheet"), { xPercent: open ? 0 : 110, yPercent: 0, rotation: 0 })
        .set(q(".menu-item"), { autoAlpha: open ? 1 : 0, x: open ? 0 : -16 })
        .set(q(".menu-bar"), {
          rotation: (i) => (open ? (i ? -45 : 45) : 0),
          y: (i) => (open ? 0 : i ? 3 : -3),
        });
      return;
    }

    if (open) {
      tl.set(panel, { autoAlpha: 1, pointerEvents: "auto" })
        .fromTo(q(".menu-backdrop"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0)
        .fromTo(q(".menu-topbar"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.05)
        .fromTo(
          q(".menu-sheet"),
          { xPercent: 110, yPercent: 0, rotation: 0 },
          { xPercent: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 },
          0,
        )
        .fromTo(
          q(".menu-item"),
          { autoAlpha: 0, x: -16 },
          { autoAlpha: 1, x: 0, duration: 0.9, ease: "expo.out", stagger: 0.035 },
          0.15,
        )
        .fromTo(
          q(".menu-bar"),
          { rotation: 0, y: (i) => (i ? 3 : -3) },
          { rotation: (i) => (i ? -45 : 45), y: 0, duration: 0.35, ease: "power3.out" },
          0.1,
        );
    } else {
      tl.to(q(".menu-bar"), { rotation: 0, y: (i) => (i ? 3 : -3), duration: 0.22, ease: "power3.in" }, 0)
        .to(
          q(".menu-sheet"),
          {
            yPercent: 110,
            rotation: "random(-4, 4)",
            duration: 1,
            ease: "power3.in",
            stagger: { from: "end", each: 0.03 },
          },
          0.05,
        )
        .to(q(".menu-backdrop"), { autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0.1)
        .to(q(".menu-topbar"), { autoAlpha: 0, duration: 0.25, ease: "power2.in" }, 0.15)
        .to(q(".menu-item"), { autoAlpha: 0, duration: 0.15, ease: "power1.in" }, 0)
        .set(panel, { autoAlpha: 0, pointerEvents: "none" })
        .set(q(".menu-sheet"), { xPercent: 110, yPercent: 0, rotation: 0 })
        .set(q(".menu-item"), { autoAlpha: 0, x: -16 });
    }
  }, [open]);

  useEffect(
    () => () => {
      tlRef.current?.kill();
    },
    [],
  );

  return (
    <header className={`site-header ${overlay ? "absolute inset-x-0 top-0 z-30" : "relative z-30"}`}>
      {/* floating glass bar */}
      <div className="mx-auto max-w-[calc(1440px+2*var(--margin))] px-[var(--margin)] pt-3">
        <div className="glass flex h-14 items-center justify-between gap-4 !rounded-[var(--r-md)] pr-2 pl-5">
          <Link href="/" className="flex min-h-11 items-center gap-3">
            <span aria-hidden="true" className="neu-sm grid h-7 w-7 place-items-center !rounded-[8px]">
              <span className="block h-3 w-3 border border-ink" />
            </span>
            <span className="text-[15px] font-medium tracking-[0.18em]">{studio.wordmark}</span>
          </Link>
          <p className="mono hidden text-stone-ink md:block">{studio.practice}</p>
          <p className="mono hidden text-stone-ink lg:block">{studio.city}</p>
          <button
            ref={toggleRef}
            type="button"
            className="btn !min-h-11 gap-3 !px-4 !py-3"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            Menu
            <span aria-hidden="true" className="flex flex-col gap-[4px]">
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
            </span>
          </button>
        </div>
      </div>

      <div
        id="site-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        data-open={open}
        inert={!open}
        className="menu-overlay"
      >
        <div className="menu-backdrop" aria-hidden="true" onClick={close} />

        <div className="menu-topbar">
          <div className="mx-auto max-w-[calc(1440px+2*var(--margin))] px-[var(--margin)] pt-3">
            <div className="glass flex h-14 items-center justify-between gap-4 !rounded-[var(--r-md)] pr-2 pl-5">
              <span className="flex min-h-11 items-center gap-3">
                <span aria-hidden="true" className="neu-sm grid h-7 w-7 place-items-center !rounded-[8px]">
                  <span className="block h-3 w-3 border border-ink" />
                </span>
                <span className="text-[15px] font-medium tracking-[0.18em]">{studio.wordmark}</span>
              </span>
              <p className="mono hidden text-stone-ink md:block">{studio.practice}</p>
              <p className="mono hidden text-stone-ink lg:block">{studio.city}</p>
              <button type="button" className="btn !min-h-11 gap-3 !px-4 !py-3" onClick={close}>
                Close
                <span aria-hidden="true" className="menu-icon">
                  <span className="menu-bar" />
                  <span className="menu-bar" />
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="menu-body">
          <div className="menu-sheet menu-sheet-top">
            <div className="menu-sheet-head">
              <span className="mono text-stone-ink">A-00 / Index</span>
              <span className="mono text-stone-ink">{String(nav.length).padStart(2, "0")} sections</span>
            </div>
            <nav aria-label="Primary" className="menu-nav">
              <ol>
                {nav.map((item, i) => (
                  <li key={item.href} className="menu-item">
                    <Link href={item.href} onClick={close} className="menu-link group">
                      <span className="mono text-stone-ink transition-colors duration-500 group-hover:text-clay-deep">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="menu-link-label">{item.label}</span>
                      <Arrow />
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="menu-sheet-foot">
              <span className="mono text-stone-ink">Escape to close</span>
              <span className="mono text-stone-ink">{studio.city}</span>
            </div>
          </div>

          <div className="menu-sheet menu-sheet-mid on-ink">
            <div className="menu-mid">
              <span className="menu-mid-badge" aria-hidden="true">
                <NorthArrow className="text-bone" />
              </span>
              <div className="menu-mid-copy">
                <p className="mono text-bone/85">Inquiries</p>
                <p className="menu-mid-title">Start a project.</p>
                <p className="menu-mid-desc">
                  A short note is enough. Where it is, what you want it to do, and when you want to start.
                </p>
              </div>
              <div className="menu-mid-actions">
                <Link href="/#contact" onClick={close} className="menu-cta">
                  Send inquiry <Arrow />
                </Link>
              </div>
            </div>
          </div>

          <div className="menu-sheet menu-sheet-bot on-ink">
            <a href={`mailto:${studio.email}`} className="mono text-link [overflow-wrap:anywhere]">
              {studio.email}
            </a>
            <span className="mono text-bone/75">
              {studio.city} · Est. {studio.established}
            </span>
            <span className="mono text-bone/75">A-00 / Menu</span>
          </div>
        </div>
      </div>
    </header>
  );
}
