import { preload } from "react-dom";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { StickyBar } from "@/components/Motion";
import { FeaturedProject, Materials, Process, Studio } from "@/components/Sections";
import { SiteFooter } from "@/components/SiteFooter";
import { WorkIndex } from "@/components/WorkIndex";
import { VILLA_POSTER } from "@/lib/villa.generated";

export default function HomePage() {
  // The flat cut-out: one file that makes the first paint complete.
  preload(VILLA_POSTER, { as: "image", fetchPriority: "high", type: "image/webp" });

  return (
    <>
      <StickyBar />
      <Hero />
      <main id="main">
        <WorkIndex />
        <FeaturedProject />
        <Process />
        <Materials />
        <Studio />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
