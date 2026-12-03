"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Contact } from "@/components/Contact";
import { Hero, type HeroHandle } from "@/components/Hero";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { FeaturedProject, Materials, Process, Studio } from "@/components/Sections";
import { WorkIndex } from "@/components/WorkIndex";
import { heroIntro } from "@/lib/hybrid";

/**
 * Desktop "hybrid": the cover and the five middle sheets live in one sideways
 * band. The cover holds while the villa explodes, then the sheets travel right.
 * The inquiry and colophon return to normal vertical scrolling.
 */
export function HorizontalSite() {
  const bandRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HeroHandle>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("hybrid-mode");
    const band = bandRef.current;
    const track = trackRef.current;

    if (!band || !track) {
      return () => document.documentElement.classList.remove("hybrid-mode");
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const travel = () => track.scrollWidth - window.innerWidth;

    let targetHero = 0;
    let targetTrack = 0;
    let currentHero = 0;
    let currentTrack = 0;
    let sentHero = -1;
    let sentTrack = -1;
    let frame = 0;

    // A small trailing ease keeps the villa and the band from snapping with
    // the wheel, and gives the sideways travel a weighted feel.
    const render = () => {
      frame = requestAnimationFrame(render);
      const heroEase = reduce ? 1 : 0.075;
      const trackEase = reduce ? 1 : 0.1;
      currentHero += (targetHero - currentHero) * heroEase;
      currentTrack += (targetTrack - currentTrack) * trackEase;
      if (Math.abs(targetHero - currentHero) < 0.0004) currentHero = targetHero;
      if (Math.abs(targetTrack - currentTrack) < 0.0004) currentTrack = targetTrack;
      if (Math.abs(currentHero - sentHero) > 0.0004) {
        sentHero = currentHero;
        heroRef.current?.setProgress(currentHero);
      }
      if (Math.abs(currentTrack - sentTrack) > 0.0004) {
        sentTrack = currentTrack;
        gsap.set(track, { x: -travel() * currentTrack });
      }
    };
    frame = requestAnimationFrame(render);

    const st = ScrollTrigger.create({
      trigger: band,
      start: "top top",
      end: () => `+=${heroIntro() + travel()}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const y = self.scroll() - self.start;
        const intro = heroIntro();
        targetHero = Math.min(1, Math.max(0, y / intro));
        targetTrack = Math.min(1, Math.max(0, (y - intro) / travel()));
      },
    });

    // The footer wordmark is not part of the forced-reveal band: let its
    // letters rise again when the colophon enters.
    const footerReveal = ScrollTrigger.create({
      trigger: "#colophon",
      start: "top 84%",
      once: true,
      onEnter: () => {
        document.querySelector('#colophon [data-reveal="letters"]')?.setAttribute("data-in", "");
      },
    });

    let anchorRaf = 0;
    const smoothTo = (target: number) => {
      cancelAnimationFrame(anchorRaf);
      const from = window.scrollY;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 760);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        window.scrollTo(0, from + (target - from) * eased);
        if (t < 1) anchorRaf = requestAnimationFrame(step);
      };
      anchorRaf = requestAnimationFrame(step);
    };

    const onAnchor = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!anchor) return;
      const url = new URL(anchor.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();

      let target = el.offsetTop;
      const panel = el.closest<HTMLElement>(".h-panel");
      const panelIndex = panel ? Array.from(track.children).indexOf(panel) : -1;
      if (panelIndex >= 0) {
        target = band.offsetTop + (panelIndex === 0 ? 0 : heroIntro() + ((panelIndex - 1) / 4) * travel());
      }
      if (anchor.classList.contains("skip-link")) el.focus({ preventScroll: true });
      history.pushState(null, "", url.hash);
      smoothTo(target);
    };
    document.addEventListener("click", onAnchor);

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(anchorRaf);
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onAnchor);
      st.kill();
      footerReveal.kill();
      document.documentElement.classList.remove("hybrid-mode");
    };
  }, []);

  return (
    <>
      <SiteHeader overlay />

      <main id="main">
        <div ref={bandRef} className="h-band">
          <div ref={trackRef} className="h-track">
            <div className="h-panel h-panel-hero">
              <Hero ref={heroRef} horizontal chrome={false} />
            </div>
            <div className="h-panel h-panel-work">
              <WorkIndex />
            </div>
            <div className="h-panel h-panel-featured">
              <FeaturedProject />
            </div>
            <div className="h-panel h-panel-process">
              <Process />
            </div>
            <div className="h-panel h-panel-materials">
              <Materials />
            </div>
            <div className="h-panel h-panel-studio">
              <Studio />
            </div>
          </div>
        </div>
        <Contact />
      </main>

      <SiteFooter />
    </>
  );
}
