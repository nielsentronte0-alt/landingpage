import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Newsreader, Onest } from "next/font/google";
import { RevealObserver } from "@/components/Motion";
import { Intro } from "@/components/Intro";
import { studio } from "@/lib/content";
import { siteDescription, siteName, siteTitle, siteUrl } from "@/lib/site";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  category: "architecture",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName,
    title: siteTitle,
    description: siteDescription,
    locale: "en_GB",
    url: "/",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: `${siteName} — Built quiet. Built once.`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#EDE9E1",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: studio.name,
  description: siteDescription,
  url: siteUrl,
  email: studio.email,
  image: `${siteUrl}/og.jpg`,
  address: {
    "@type": "PostalAddress",
    addressLocality: studio.city,
    addressCountry: "DK",
  },
  areaServed: "Northern Europe",
  knowsAbout: ["Architecture", "Interiors", "Residential design"],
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
              "document.documentElement.classList.add('js');(function(){var d=document.documentElement;try{if(location.pathname!=='/'||location.hash||document.visibilityState!=='visible'||sessionStorage.getItem('yourbusiness:intro')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;sessionStorage.setItem('yourbusiness:intro','1');d.classList.add('intro-on');document.addEventListener('animationend',function(e){if(e.animationName==='intro-sheet')d.classList.remove('intro-on')});setTimeout(function(){d.classList.remove('intro-on')},6000)}catch(e){}})()",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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
