import { studio } from "@/lib/content";

/**
 * First-visit title sheet. A server component, so it paints with the HTML and
 * its entrance is pure CSS — no waiting for hydration. The head script in
 * layout.tsx decides whether it plays; globals.css runs it and lifts it away.
 */
export function Intro() {
  const wordmarkDivisor = 4.6 * (studio.wordmark.length / 8);
  const meta = [
    "A-00 / Title sheet",
    `${studio.wordmark} — ${studio.city}`,
    studio.address,
    studio.email,
  ];

  return (
    <div className="intro" aria-hidden="true">
      <div
        data-intro-inner
        className="mx-auto flex h-full w-full max-w-[calc(1440px+2*var(--margin))] flex-col px-[var(--margin)] pt-5 pb-[var(--margin)]"
      >
        <div className="mono flex flex-wrap items-start justify-between gap-6 text-stone">
          <p data-intro-meta>{meta[0]}</p>
          <p data-intro-meta className="text-right">
            {meta[1]}
          </p>
        </div>

        <div className="flex flex-1 flex-col justify-center">
          <p
            className="overflow-hidden pt-[0.04em] leading-[0.8] font-medium tracking-[-0.05em] select-none"
            style={{ fontSize: `calc(min(100vw - 2 * var(--margin), 1440px) / ${wordmarkDivisor})` }}
          >
            {studio.wordmark.split("").map((ch, i) => (
              <span key={i} data-intro-letter style={{ "--i": i } as React.CSSProperties}>
                {ch}
              </span>
            ))}
          </p>

          <div aria-hidden="true" className="mt-5 h-px w-full bg-[var(--color-hairline-inv)] md:mt-7">
            <span data-intro-rule className="block h-px w-full origin-left bg-bronze" />
          </div>

          <div className="mono mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 text-stone">
            <p data-intro-sub>{studio.practice}</p>
            <p data-intro-sub>Est. {studio.established}</p>
          </div>
        </div>

        <div className="mono flex flex-wrap items-end justify-between gap-6 text-stone">
          <p data-intro-meta>{meta[2]}</p>
          <p data-intro-meta className="text-right">
            {meta[3]}
          </p>
        </div>
      </div>
    </div>
  );
}
