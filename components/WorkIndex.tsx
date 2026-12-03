"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projects, studio } from "@/lib/content";
import { Arrow, Sheet } from "./Drawing";
import { Mask } from "./Motion";

export function WorkIndex() {
  const previewRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0, r: 0 });
  const raf = useRef(0);
  const [active, setActive] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  // The preview trails the cursor with a little lag and leans into its speed.
  // The loop only runs while the preview is still catching up.
  const tick = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = previewRef.current;
    const p = pos.current;
    const t = target.current;
    const ease = reduce ? 1 : 0.14;
    const dx = t.x - p.x;
    const dy = t.y - p.y;
    p.x += dx * ease;
    p.y += dy * ease;
    p.r += ((reduce ? 0 : Math.max(-8, Math.min(8, dx * 0.06))) - p.r) * 0.12;
    if (el) el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.r.toFixed(2)}deg)`;
    const settled = Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3 && Math.abs(p.r) < 0.05;
    raf.current = settled ? 0 : requestAnimationFrame(tick);
  };
  useEffect(() => setMounted(true), []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const w = 280;
    const h = 210;
    target.current = {
      x: Math.min(e.clientX + 28, window.innerWidth - w - 16),
      y: Math.min(Math.max(e.clientY - h / 2, 16), window.innerHeight - h - 16),
    };
    if (active === null) pos.current = { ...pos.current, x: target.current.x, y: target.current.y + 30 };
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  };

  return (
    <section id="work" aria-labelledby="work-title" className="flex min-h-svh flex-col justify-center py-24 md:py-32">
      <div className="grid-12 gap-y-10">
        <div className="col-span-12 md:col-span-4" data-reveal="up">
          <Sheet code="A-02" title="Index of works" />
        </div>
        <div className="col-span-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:col-span-8">
          <h2 id="work-title" className="text-h2" data-reveal="mask">
            <Mask>Selected work</Mask>
          </h2>
          <p className="mono text-stone-ink" data-reveal="up" style={{ "--d": "200ms" } as React.CSSProperties}>
            {studio.builtWorks} built works since {studio.established}
          </p>
        </div>

        <div className="neu col-span-12 p-2 md:p-3" data-reveal="up">
          <div className="mono hidden grid-cols-12 gap-x-[var(--gutter)] px-6 pt-4 pb-4 text-stone-ink md:grid">
            <span className="col-span-1">No.</span>
            <span className="col-span-4">Project</span>
            <span className="col-span-2">Location</span>
            <span className="col-span-1">Year</span>
            <span className="col-span-4">Programme</span>
          </div>
          <ol className="work-list rows" onPointerMove={move} onPointerLeave={() => setActive(null)}>
            {projects.map((p, i) => (
              <li
                key={p.slug}
                className="work-item"
                data-reveal="rule"
                style={{ "--d": `${i * 110}ms` } as React.CSSProperties}
              >
                <Link
                  href={`/work/${p.slug}`}
                  className="work-row group grid grid-cols-12 items-baseline gap-x-[var(--gutter)] gap-y-1 px-4 py-6 md:px-6 md:py-7"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                  onFocus={() => setActive(null)}
                >
                  <span className="work-no mono col-span-2 text-stone-ink md:col-span-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="col-span-10 md:col-span-4">
                    <span className="work-name text-h3 tracking-[-0.03em]">{p.name}</span>
                  </span>
                  <span className="work-meta mono col-span-10 col-start-3 text-graphite md:col-span-2 md:col-start-auto">
                    {p.location}
                  </span>
                  <span className="work-meta mono col-span-10 col-start-3 text-graphite md:col-span-1 md:col-start-auto">
                    {p.year}
                  </span>
                  <span className="work-meta mono col-span-10 col-start-3 flex items-center justify-between text-graphite md:col-span-4 md:col-start-auto">
                    <span>
                      {p.program}, {p.area}
                    </span>
                    <span className="-translate-x-2 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 max-md:hidden">
                      <Arrow />
                    </span>
                  </span>
                  {/* Touch screens: the drawing sits inline in the row. */}
                  <span className="col-span-10 col-start-3 mt-4 block [@media(hover:hover)_and_(pointer:fine)]:hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.plate.src}
                      alt={p.plate.alt}
                      width={p.plate.width}
                      height={p.plate.height}
                      loading="lazy"
                      className="w-full max-w-[420px] rounded-[var(--r-sm)] border border-[var(--color-hairline)] bg-paper"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Pointer preview: portalled to the body so the horizontal band's
          transform and clipping can never crop it. */}
      {mounted &&
        createPortal(
          <div
            ref={previewRef}
            className="work-preview hidden [@media(hover:hover)_and_(pointer:fine)]:block"
            data-visible={active !== null}
            aria-hidden="true"
          >
            <div className="frame">
              {projects.map((p, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.slug}
                  src={p.plate.src}
                  alt=""
                  width={p.plate.width}
                  height={p.plate.height}
                  loading="lazy"
                  data-active={active === i}
                />
              ))}
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
