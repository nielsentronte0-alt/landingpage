import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, ScaleBar, Sheet } from "@/components/Drawing";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { projects, studio } from "@/lib/content";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const description =
    p.description ?? `${p.name}, ${p.location}, ${p.year}. ${p.program}, ${p.area}. Architecture and interiors by ${studio.name}.`;
  return {
    title: p.name,
    description,
    openGraph: { title: `${p.name} — ${studio.name}`, description },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  const facts: [string, string][] = [
    ["Location", p.location],
    ["Year", String(p.year)],
    ["Programme", p.program],
    ["Area", p.area],
    ["Status", p.status],
    // FACT-CHECK: add the photographer once photography is supplied.
    ["Photographer", p.photographer ?? "Drawing by the studio"],
  ];

  return (
    <>
      <SiteHeader />
      <main id="main" className="pb-24 md:pb-32">
        <div className="grid-12 gap-y-10 pt-10 md:pt-16">
          <div className="col-span-12 flex items-center justify-between md:col-span-4">
            <Sheet code={`W-0${index + 1}`} title="Selected work" />
          </div>
          <div className="col-span-12 md:col-span-8">
            <h1 className="text-h2">{p.name}</h1>
            <p className="mono mt-4 text-stone-ink">
              {p.location}, {p.year}
            </p>
          </div>

          <figure className="mount col-span-12 self-start md:col-span-8">
            <div className="mount-in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.plate.src}
                alt={p.plate.alt}
                width={p.plate.width}
                height={p.plate.height}
                fetchPriority="high"
                className="w-full"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 px-2 pt-3 pb-1 text-stone-ink">
              <span className="mono">{p.name}</span>
              <ScaleBar label="1:200" />
            </figcaption>
          </figure>

          <div className="col-span-12 flex flex-col gap-10 md:col-span-4">
            <dl className="neu px-6 py-2">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-2 gap-4 py-3.5 hairline-b last:border-b-0">
                  <dt className="mono text-stone-ink">{k}</dt>
                  <dd className="mono">{v}</dd>
                </div>
              ))}
            </dl>
            {p.description ? (
              <p className="text-lead leading-lead text-graphite">{p.description}</p>
            ) : (
              // FACT-CHECK: no project text supplied yet — neutral line until the client provides it.
              <p className="text-graphite">Drawings and photographs of this project are available on request.</p>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href="/#contact" className="btn btn-solid">
                Start a project <Arrow />
              </Link>
            </div>
          </div>

          <nav aria-label="Projects" className="col-span-12 mt-10 flex flex-wrap items-center justify-between gap-6 hairline-t pt-6">
            <Link href="/#work" className="mono text-link">
              All work
            </Link>
            <Link href={`/work/${next.slug}`} className="mono text-link gap-3">
              Next: {next.name} <Arrow />
            </Link>
          </nav>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
