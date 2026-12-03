"use client";

import { useEffect, useRef, useState } from "react";
import { heroIntro } from "@/lib/hybrid";

const PANELS = [
  { id: "top", code: "A-01", label: "Cover" },
  { id: "work", code: "A-02", label: "Selected work" },
  { id: "featured", code: "A-03", label: "Featured" },
  { id: "process", code: "A-04", label: "Process" },
  { id: "materials", code: "A-05", label: "Materials" },
  { id: "studio", code: "A-06", label: "Studio" },
  { id: "contact", code: "A-07", label: "Contact" },
  { id: "colophon", code: "A-08", label: "Colophon" },
] as const;

const MIDDLE = PANELS.slice(1, 6).map((panel) => panel.id as string);

/** Right-hand sheet index for the hybrid desktop layout. */
export function HorizontalRail() {
  const fillRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const scrollRaf = useRef(0);
  const [active, setActive] = useState(0);

  const bandInfo = () => {
    const band = document.querySelector<HTMLElement>(".h-band");
    const spacer = band?.closest<HTMLElement>(".pin-spacer") ?? band;
    const top = spacer ? spacer.getBoundingClientRect().top + window.scrollY : 0;
    const height = band?.offsetHeight ?? window.innerHeight;
    const travel = spacer && band ? Math.max(0, spacer.offsetHeight - height) : 0;
    return { top, travel };
  };

  useEffect(() => {
    const fill = fillRef.current;
    const dot = dotRef.current;
    const pct = pctRef.current;
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (fill) fill.style.transform = `translateX(-50%) scaleY(${progress})`;
      if (dot) dot.style.top = `${progress * 100}%`;
      if (pct) pct.textContent = `${String(Math.round(progress * 100)).padStart(2, "0")}%`;

      const { top, travel } = bandInfo();
      const intro = heroIntro();
      const trackTravel = Math.max(0, travel - intro);
      const contact = document.getElementById("contact");
      const footer = document.getElementById("colophon");
      const focus = y + window.innerHeight * 0.42;
      let index = 0;

      if (focus >= top && contact && focus < contact.offsetTop) {
        const bandScroll = y - top;
        if (bandScroll < intro) {
          index = 0;
        } else {
          const trackProgress = Math.min(1, Math.max(0, (bandScroll - intro) / trackTravel));
          index = 1 + Math.round(trackProgress * 4);
        }
      } else if (contact && focus >= contact.offsetTop) {
        index = 6;
      }
      if (footer && focus >= footer.offsetTop) index = 7;

      setActive(index);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const go = (id: string) => {
    const { top, travel } = bandInfo();
    const intro = heroIntro();
    const trackTravel = Math.max(0, travel - intro);
    const contact = document.getElementById("contact");
    const footer = document.getElementById("colophon");
    let target = 0;

    if (id === "top") {
      target = top;
    } else if (MIDDLE.includes(id)) {
      const i = MIDDLE.indexOf(id);
      target = top + intro + (i / (MIDDLE.length - 1)) * trackTravel;
    } else if (id === "contact" && contact) {
      target = contact.offsetTop;
    } else if (id === "colophon" && footer) {
      target = footer.offsetTop;
    }

    cancelAnimationFrame(scrollRaf.current);
    const from = window.scrollY;
    const started = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - started) / 760);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      window.scrollTo(0, from + (target - from) * eased);
      if (t < 1) scrollRaf.current = requestAnimationFrame(step);
    };
    scrollRaf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(scrollRaf.current), []);

  const current = PANELS[active] ?? PANELS[0];

  return (
    <aside className="scroll-rail" aria-label="Sheet index">
      <div className="scroll-rail-readout" aria-hidden="true">
        <span className="scroll-rail-code">{current.code}</span>
        <span className="scroll-rail-name">{current.label}</span>
      </div>

      <nav className="scroll-rail-track" aria-label="Sheets">
        <span className="scroll-rail-line" aria-hidden="true" />
        <span ref={fillRef} className="scroll-rail-fill" aria-hidden="true" />
        <span ref={dotRef} className="scroll-rail-dot" aria-hidden="true" />
        {PANELS.map((panel, i) => (
          <button
            key={panel.id}
            type="button"
            className="scroll-rail-tick"
            style={{ top: `${(i / (PANELS.length - 1)) * 100}%` }}
            aria-label={`Go to ${panel.code} ${panel.label}`}
            aria-current={i === active ? "location" : undefined}
            onClick={() => go(panel.id)}
          />
        ))}
      </nav>

      <span ref={pctRef} className="scroll-rail-pct" aria-hidden="true">
        00%
      </span>
    </aside>
  );
}
