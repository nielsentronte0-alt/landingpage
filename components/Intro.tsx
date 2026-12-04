import { studio } from "@/lib/content";

/**
 * First-visit title sheet. A server component, so it paints with the HTML and
 * its entrance is pure CSS — no waiting for hydration. The head script in
 * layout.tsx decides whether it plays; globals.css runs it and lifts it away.
 */
export function Intro() {
  const wordmarkDivisor = 4.6 * (studio.wordmark.length / 8);

  return (
    <div className="intro" aria-hidden="true">
      <div
        data-intro-inner
        className="mx-auto flex h-full w-full max-w-[calc(1440px+2*var(--margin))] flex-col px-[var(--margin)] pt-5 pb-[var(--margin)]"
      >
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

          <div className="mono mt-4 flex flex-wrap items-baseline justify-end gap-x-8 gap-y-2 text-stone">
            <p data-intro-sub>Est. {studio.established}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
