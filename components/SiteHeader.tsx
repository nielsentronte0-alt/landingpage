"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nav, studio } from "@/lib/content";
import { Arrow } from "./Drawing";

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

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

  return (
    <header className={overlay ? "absolute inset-x-0 top-0 z-30" : "relative z-30"}>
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
        className="menu-panel on-ink fixed inset-0 z-50 overflow-y-auto text-bone"
      >
        <div className="grid-12 h-16 items-center border-b border-[var(--color-hairline-inv)]">
          <span className="col-span-6 text-[15px] font-medium tracking-[0.18em]">{studio.wordmark}</span>
          <div className="col-span-6 flex justify-end">
            <button
              type="button"
              className="mono -mr-3 flex min-h-11 items-center px-3"
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
              }}
            >
              Close
            </button>
          </div>
        </div>
        <nav aria-label="Primary" className="grid-12 pt-10 pb-16 md:pt-16">
          <ol className="col-span-12 md:col-span-8 md:col-start-3">
            {nav.map((item, i) => (
              <li key={item.href} className="overflow-hidden border-b border-[var(--color-hairline-inv)]">
                <span className="menu-link-in" style={{ "--i": i } as React.CSSProperties}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-6 py-4 md:py-5"
                  >
                    <span className="mono text-stone transition-colors duration-500 group-hover:text-bone">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[clamp(2rem,5vw,3.5rem)] leading-none tracking-[-0.03em] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4">
                      {item.label}
                    </span>
                  </Link>
                </span>
              </li>
            ))}
          </ol>
          <div className="menu-foot col-span-12 mt-10 flex flex-wrap items-center justify-between gap-6 md:col-span-8 md:col-start-3">
            <a href={`mailto:${studio.email}`} className="mono text-link">
              {studio.email}
            </a>
            <Link href="/#contact" className="btn" onClick={() => setOpen(false)}>
              Start a project <Arrow />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
