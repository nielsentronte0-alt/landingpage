import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { SiteFooter } from "@/components/SiteFooter";
import { StickyBar } from "@/components/Motion";
import { FeaturedProject, Materials, Process, Studio } from "@/components/Sections";
import { WorkIndex } from "@/components/WorkIndex";

export function VerticalSite() {
  return (
    <>
      <StickyBar />
      <Hero simple />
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
