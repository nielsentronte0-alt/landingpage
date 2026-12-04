import { studio } from "@/lib/content";

// Canonical site URL. Vercel provides the deployment host at build time; a
// custom domain can be set with NEXT_PUBLIC_SITE_URL.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (vercelHost ? `https://${vercelHost}` : "https://yourbusiness.example")
).replace(/\/+$/, "");

export const siteName = studio.name;
export const siteTitle = `${studio.name} — Architecture & Interiors, Copenhagen`;
export const siteDescription =
  "Houses, interiors and small public buildings across Northern Europe. Drawn slowly, detailed properly, made to last.";
