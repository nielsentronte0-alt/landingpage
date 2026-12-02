import { preload } from "react-dom";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { StickyBar } from "@/components/Motion";
import { FeaturedProject, Materials, Process, Studio } from "@/components/Sections";
import { SiteFooter } from "@/components/SiteFooter";
import { WorkIndex } from "@/components/WorkIndex";

export default function HomePage() {
  // The largest parts of the hero house — fetch them first.
  preload("/hero/kit/upper-left.webp", { as: "image", fetchPriority: "high", type: "image/webp" });
  preload("/hero/kit/tower.webp", { as: "image", fetchPriority: "high", type: "image/webp" });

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
