import type { Metadata } from "next";
import Link from "next/link";
import { Sheet } from "@/components/Drawing";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Photography credits",
  description: "Credits for the images and drawings on this site.",
};

// FACT-CHECK: list each photographer here once photography replaces the drawing plates.
const credits: [string, string][] = [
  ["Front elevation, A-01", "Rendered elevation of a modular house, cut into its parts by the studio"],
  ["House on a Slope — plan and section", "Drawn by the studio"],
  ["Courtyard House — plan", "Drawn by the studio"],
  ["Lime & Oak — plan", "Drawn by the studio"],
  ["The Long Room — section", "Drawn by the studio"],
  ["Eaves junction, 1:5", "Drawn by the studio"],
  ["Material samples", "Drawn by the studio"],
  ["Studio plan", "Drawn by the studio"],
];

export default function CreditsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="min-h-[70svh] pb-24 md:pb-32">
        <div className="grid-12 gap-y-10 pt-10 md:pt-16">
          <div className="col-span-12 md:col-span-4">
            <Sheet code="Z-01" title="Credits" />
          </div>
          <div className="col-span-12 md:col-span-8">
            <h1 className="text-h2">Photography credits</h1>
            <dl className="neu mt-12 px-6 py-2">
              {credits.map(([k, v]) => (
                <div key={k} className="grid gap-2 py-4 hairline-b last:border-b-0 md:grid-cols-2 md:gap-6">
                  <dt>{k}</dt>
                  <dd className="mono text-stone-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href="/" className="mono text-link mt-8">
              Back to the studio
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
