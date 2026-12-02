import Link from "next/link";
import { featured, materials, process, projects, studio } from "@/lib/content";
import { Arrow, RevisionDots, ScaleBar, Sheet } from "./Drawing";
import { Mask, Parallax, ProcessRule } from "./Motion";

// Images are drawing plates from /public/projects. Each one is a stand-in for
// the photograph the brief asks for — swap the file (same name, or update the
// src in lib/content.ts) when photography arrives. See README → Assets.

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/* ------------------------------------------------------------ featured */
export function FeaturedProject() {
  const p = projects.find((x) => x.slug === featured.slug)!;
  const facts: [string, string][] = [
    ["Location", p.location],
    ["Year", String(p.year)],
    ["Area", p.area],
    ["Status", p.status],
    // FACT-CHECK: no photographer yet — the plate is a drawing.
    ["Photographer", p.photographer ?? "Drawing by the studio"],
  ];

  return (
    <section id="featured" aria-labelledby="featured-title" className="py-12 md:py-20">
      <div className="mx-auto max-w-[calc(1440px+2*var(--margin))] px-[var(--margin)]">
        {/* The image is the backdrop; a glass tag sits on it like a sheet label.
            Below lg the elevation is too wide to crop, so it reads as a full plate. */}
        <div className="rounded-[var(--r-lg)] shadow-[var(--neu-raised)]">
        <div
          className="relative w-full overflow-hidden rounded-[var(--r-lg)] bg-paper lg:h-[88svh] lg:min-h-[420px]"
          data-reveal="clip"
        >
          <Parallax>
            <picture>
              <source media="(min-width: 1024px)" srcSet={featured.image.src} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.plate.src}
                alt={`${p.name} — drawing of the house, its rooms and the site.`}
                width={p.plate.width}
                height={p.plate.height}
                loading="lazy"
                className="h-auto w-full lg:absolute lg:inset-0 lg:h-full lg:object-cover"
              />
            </picture>
          </Parallax>
          <div className="glass crop mx-3 mt-3 mb-3 !rounded-[var(--r-md)] px-5 py-4 lg:absolute lg:bottom-8 lg:left-8 lg:m-0 lg:max-w-[calc(100%-4rem)] lg:px-6 lg:py-5">
            <p className="mono text-stone-ink">A-03 / Featured project</p>
            <p className="mt-2 text-h3">{p.name}</p>
            <p className="mono mt-2 text-graphite">
              {p.location} — {p.year}
            </p>
          </div>
        </div>
        </div>
      </div>

      <div className="grid-12 gap-y-12 pt-16 md:pt-24">
        <div className="col-span-12 md:col-span-4" data-reveal="up">
          <Sheet code="A-03" title="Featured project" />
        </div>
        <div className="col-span-12 md:col-span-8" />

        <div className="col-span-12 md:col-span-7">
          <h2 id="featured-title" className="text-h2" data-reveal="mask">
            <Mask>{p.name}</Mask>
          </h2>
          <p className="mt-8 max-w-[52ch] text-lead leading-lead text-graphite" data-reveal="up" style={d(150)}>
            {p.description}
          </p>
          <p className="editorial mt-8 text-[1.375rem] leading-snug text-graphite" data-reveal="up" style={d(250)}>
            The roof lifts where the view opens.
          </p>
          <div data-reveal="up" style={d(350)}>
            <Link href={`/work/${p.slug}`} className="btn mt-10">
              Drawings and data <Arrow />
            </Link>
          </div>
        </div>

        <div className="col-span-12 self-end md:col-span-4 md:col-start-9" data-reveal="up" style={d(200)}>
          <dl className="neu rows px-6 py-3 md:px-7">
            {facts.map(([k, v], i) => (
              <div key={k} className="grid grid-cols-2 gap-4 py-4" data-reveal="rule" style={d(i * 90)}>
                <dt className="mono text-stone-ink">{k}</dt>
                <dd className="mono text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- process */
export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="py-24 md:py-36">
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-4" data-reveal="up">
          <Sheet code="A-04" title="How we work" />
        </div>
        <div className="col-span-12 md:col-span-8">
          <h2 id="process-title" className="text-h2" data-reveal="mask">
            <Mask>The drawing is the promise.</Mask>
          </h2>
        </div>

        <figure className="col-span-12 md:sticky md:top-24 md:col-span-4 md:self-start">
          <div className="mount" data-reveal="up">
            <div className="mount-in" data-reveal="clip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/projects/detail-eaves-1-5.svg"
                alt="Detail drawing at 1:5 of an eaves junction: zinc standing-seam roof, ventilated batten zone, wood-fibre insulation and the lime-rendered wall head."
                width={1000}
                height={1250}
                loading="lazy"
                className="w-full"
              />
            </div>
            <figcaption className="mono flex items-center justify-between px-2 pt-3 pb-1 text-stone-ink">
              <span>D-14 / Eaves junction / 1:5</span>
              <RevisionDots count={3} filled={2} />
            </figcaption>
          </div>
        </figure>

        <div className="relative col-span-12 md:col-span-7 md:col-start-6 md:pl-10">
          <ProcessRule targetId="process-steps" />
          <ol id="process-steps" className="flex flex-col gap-5">
            {process.map((s, i) => (
              <li
                key={s.n}
                className="process-step neu-sm grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 p-5 sm:items-start sm:gap-x-5 md:gap-x-8 md:p-8"
                data-reveal="up"
                style={d(i * 80)}
              >
                <span className="step-no mono">{s.n}</span>
                <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 sm:pt-2.5">
                  <h3 className="step-title text-h3">{s.title}</h3>
                  <span className="mono text-stone-ink">{s.duration}</span>
                </div>
                <p className="col-span-2 max-w-[48ch] text-graphite sm:col-span-1 sm:col-start-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- materials */
export function Materials() {
  return (
    <section
      id="materials"
      aria-labelledby="materials-title"
      className="flex min-h-svh flex-col justify-center py-24 md:py-32"
    >
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-4" data-reveal="up">
          <Sheet code="A-05" title="Material schedule" />
        </div>
        <div className="col-span-12 md:col-span-8">
          <h2 id="materials-title" className="text-h2" data-reveal="mask">
            <Mask>Few materials, used well.</Mask>
          </h2>
        </div>

        <div className="col-span-12 md:col-span-6">
          <div className="mount" data-reveal="up">
            <div className="mount-in" data-reveal="clip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/projects/material-samples.svg"
                alt="Sample board drawn at full size: lime render, oak end grain, a bronze sill profile and a zinc standing seam."
                width={1200}
                height={1000}
                loading="lazy"
                className="w-full transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-5 md:col-start-8 md:self-center" data-reveal="up" style={d(150)}>
          <ul className="neu rows p-2 md:p-3">
            {materials.map((m, i) => (
              <li
                key={m.name}
                className="material-row grid grid-cols-[52px_1fr] gap-x-5 px-3 py-5 md:px-4"
                data-reveal="rule"
                style={d(i * 90)}
              >
                <span className="swatch-well" aria-hidden="true">
                  <span className="swatch" style={{ background: m.swatch }} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="text-[1.25rem] leading-tight tracking-[-0.02em]">{m.name}</h3>
                    <span className="mono text-stone-ink">{m.origin}</span>
                  </div>
                  <p className="mt-2 text-graphite">{m.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- studio */
export function Studio() {
  const facts = [
    [String(studio.people), "people"],
    [String(studio.builtWorks), "built works"],
    [String(studio.countries), "countries"],
  ];
  return (
    <section id="studio" aria-labelledby="studio-title" className="flex min-h-svh flex-col justify-center py-24 md:py-32">
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-4" data-reveal="up">
          <Sheet code="A-06" title="The studio" />
        </div>
        <div className="col-span-12 md:col-span-8">
          <h2 id="studio-title" className="text-h2" data-reveal="mask">
            <Mask>A small practice, on purpose.</Mask>
          </h2>
        </div>

        <figure className="col-span-12 md:col-span-7">
          <div className="mount" data-reveal="up">
            <div className="mount-in" data-reveal="clip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/projects/studio-plan.svg"
                alt="Plan of the studio at Refshaleøen: one long room with nine desks along the windows, a model table and a pin-up wall."
                width={1600}
                height={1000}
                loading="lazy"
                className="w-full"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 px-2 pt-3 pb-1 text-stone-ink">
              <span className="mono">Studio, {studio.address}</span>
              <ScaleBar label="1:200" />
            </figcaption>
          </div>
        </figure>

        <div className="col-span-12 flex flex-col justify-between gap-10 md:col-span-4 md:col-start-9">
          <p className="text-lead leading-lead text-graphite" data-reveal="up" style={d(150)}>
            Nine people, one studio, no branch offices. Every project is drawn by the people who will visit the site. We
            take on six to eight projects a year, which is as many as we can do properly.
          </p>
          <dl className="grid grid-cols-3 gap-3 md:gap-4">
            {facts.map(([n, l], i) => (
              <div key={l} className="neu-sm px-4 pt-5 pb-4 md:px-5" data-reveal="mask" style={d(200 + i * 120)}>
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span className="mask">
                    <span className="mask-in text-[clamp(2.25rem,3.4vw,3.25rem)] leading-none tracking-[-0.04em]">
                      {n}
                    </span>
                  </span>
                  <span className="mono mt-3 block text-stone-ink" aria-hidden="true">
                    {l}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
