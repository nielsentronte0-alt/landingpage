import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Newsreader, Onest } from "next/font/google";
import { RevealObserver } from "@/components/Motion";
import { Intro } from "@/components/Intro";
import "./globals.css";

// next/font downloads these at build time and serves them from this origin.
const onest = Onest({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-onest",
  display: "swap",
});
const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-newsreader",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://meridian.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Meridian — Architecture & Interiors, Copenhagen",
    template: "%s — Meridian",
  },
  description:
    "Houses, interiors and small public buildings across Northern Europe. Drawn slowly, detailed properly, made to last.",
  openGraph: {
    type: "website",
    siteName: "Meridian",
    title: "Meridian — Architecture & Interiors, Copenhagen",
    description:
      "Houses, interiors and small public buildings across Northern Europe. Drawn slowly, detailed properly, made to last.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Front elevation of a two-storey modular house: timber upper modules, a glazed entrance tower and a concrete ground floor." }],
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#EDE9E1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${onest.variable} ${newsreader.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Reveal states only apply when JS runs; without it everything is visible.
            The same pre-paint script decides whether the intro sheet plays: front
            door only, once per session, no hash target, no reduced motion. It also
            unlocks the page when the sheet finishes lifting, with a failsafe. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');(function(){var d=document.documentElement;try{if(location.pathname!=='/'||location.hash||document.visibilityState!=='visible'||sessionStorage.getItem('meridian:intro')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;sessionStorage.setItem('meridian:intro','1');d.classList.add('intro-on');document.addEventListener('animationend',function(e){if(e.animationName==='intro-sheet')d.classList.remove('intro-on')});setTimeout(function(){d.classList.remove('intro-on')},6000)}catch(e){}})()",
          }}
        />
      </head>
      <body>
        <Intro />
        <RevealObserver />
        <a href="#main" className="skip-link btn">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
