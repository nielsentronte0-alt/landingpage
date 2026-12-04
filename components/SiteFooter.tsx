import Link from "next/link";
import { nav, studio } from "@/lib/content";
import { NorthArrow } from "./Drawing";

export function SiteFooter() {
  const wordmarkDivisor = 4.52 * (studio.wordmark.length / 8);
  return (
    <footer id="colophon" className="px-[var(--margin)] pb-[var(--margin)]">
      <div className="title-block on-ink overflow-hidden">
        <div className="grid-12 gap-y-12 pt-10 pb-8 md:pt-14">
          <nav aria-label="Footer" className="col-span-12 md:col-span-7">
            <ul className="inline-flex flex-wrap gap-x-6 gap-y-0 rounded-[var(--r-md)] border border-white/10 bg-white/[0.04] px-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="mono text-link">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-12 flex items-start justify-between gap-6 md:col-span-5">
            <a href={`mailto:${studio.email}`} className="mono text-link [overflow-wrap:anywhere]">
              {studio.email}
            </a>
            <NorthArrow className="shrink-0 text-bone" />
          </div>

          <p
            aria-hidden="true"
            data-reveal="letters"
            className="col-span-12 overflow-hidden pt-[0.04em] leading-[0.8] font-medium tracking-[-0.05em] select-none"
            // Sized so the wordmark spans the grid exactly inside the slab; the divisor scales with
            // the wordmark length so a longer business name still fits. The slab and the grid each
            // take one margin per side.
            style={{ fontSize: `calc(min(100vw - 4 * var(--margin), 1440px) / ${wordmarkDivisor})` }}
          >
            {studio.wordmark.split("").map((ch, i) => (
              <span key={i} className="letter" style={{ "--i": i } as React.CSSProperties}>
                {ch}
              </span>
            ))}
          </p>

        </div>

        <div className="border-t border-[var(--color-hairline-inv)] bg-forest">
          <div className="grid-12 mono flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-5 text-bone/75">
            <span>© 2026 {studio.name}</span>
            <Link href="/credits" className="text-link">
              Photography credits
            </Link>
            <span>Built in {studio.city}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
