// All copy and facts live here. Replace with the client's real details.
// Anything marked FACT-CHECK is a working value from the brief, not a verified fact.

export const studio = {
  name: "Meridian", // FACT-CHECK: working name — replace with the client's real name.
  wordmark: "MERIDIAN",
  practice: "Architecture & Interiors",
  city: "Copenhagen",
  established: 2011,
  email: "studio@meridian.example", // FACT-CHECK: replace with the real inbox.
  address: "Refshaleøen, Copenhagen",
  hours: ["Mon–Thu 09:00–17:00", "Fri 09:00–15:00"],
  replyTime: "We reply within three working days.",
  people: 9,
  builtWorks: 34,
  countries: 6,
} as const;

export type Project = {
  slug: string;
  name: string;
  location: string;
  year: number;
  program: string;
  area: string;
  status: string;
  photographer: string | null;
  /** Drawing plate used as the index preview and on the project page. */
  plate: { src: string; alt: string; width: number; height: number };
  description?: string;
};

export const projects: Project[] = [
  {
    slug: "house-on-a-slope",
    name: "House on a Slope",
    location: "Skoven",
    year: 2024,
    program: "Private house",
    area: "210 m²",
    status: "Completed 2024", // FACT-CHECK
    photographer: null, // FACT-CHECK: credit the photographer once photography is supplied.
    plate: {
      src: "/projects/house-on-a-slope-plan.svg",
      alt: "Plan of House on a Slope: a long, narrow house with the living room at the east end and three bedrooms set half a level down.",
      width: 1200,
      height: 900,
    },
    description:
      "A long, low house set into a south-facing slope. The roof lifts at the living end; the bedrooms sit half a level below the meadow. The concrete base does the work, so the house can be quiet above it.",
  },
  {
    slug: "courtyard-house",
    name: "Courtyard House",
    location: "Aarhus",
    year: 2022,
    program: "Private house",
    area: "185 m²",
    status: "Completed 2022", // FACT-CHECK
    photographer: null,
    plate: {
      src: "/projects/courtyard-house-plan.svg",
      alt: "Plan of Courtyard House: four wings of rooms arranged around a square planted courtyard.",
      width: 1200,
      height: 900,
    },
    description:
      "Four low wings around a planted courtyard, so every room looks into the same garden. The brick is local, the roof is one continuous plane, and the courtyard does the work of a second living room.",
  },
  {
    slug: "lime-and-oak",
    name: "Lime & Oak",
    location: "Copenhagen",
    year: 2021,
    program: "Apartment",
    area: "140 m²",
    status: "Completed 2021", // FACT-CHECK
    photographer: null,
    plate: {
      src: "/projects/lime-and-oak-plan.svg",
      alt: "Plan of Lime & Oak: a city apartment with an oak joinery wall running the length of the living room.",
      width: 1200,
      height: 900,
    },
    description:
      "An apartment stripped back to its frame, then lined in lime render and one long oak wall. The joinery holds the kitchen, the books and the bed, so the rooms stay quiet.",
  },
  {
    slug: "the-long-room",
    name: "The Long Room",
    location: "Malmö",
    year: 2019,
    program: "Gallery",
    area: "620 m²",
    status: "Completed 2019", // FACT-CHECK
    photographer: null,
    plate: {
      src: "/projects/the-long-room-section.svg",
      alt: "Long section of The Long Room: a single top-lit gallery with a sawtooth roof over its full length.",
      width: 1200,
      height: 900,
    },
    description:
      "A single top-lit gallery under a sawtooth roof. Services run in the floor, the walls stay blank, and the light moves across the room all day.",
  },
];

export const featured = {
  slug: "house-on-a-slope",
  image: {
    src: "/projects/house-on-a-slope-section.svg",
    alt: "Section through House on a Slope: the concrete base cut into the hillside, bedrooms half a level below the meadow, and the roof lifting over the living room.",
    width: 2400,
    height: 1100,
  },
};

export const process = [
  {
    n: "01",
    title: "Site & brief",
    duration: "6–8 weeks",
    text: "We walk the site, measure the light, and write down what the house must do. No drawings yet.",
  },
  {
    n: "02",
    title: "Concept & planning",
    duration: "3–4 months",
    text: "One clear idea, tested in section. We take it through planning before it hardens.",
  },
  {
    n: "03",
    title: "Detail & tender",
    duration: "4–6 months",
    text: "Junctions at 1:5, materials in hand, contractors priced against the same drawings.",
  },
  {
    n: "04",
    title: "Construction",
    duration: "12–18 months",
    text: "We stay on site. The drawing is checked against the building, not the other way around.",
  },
] as const;

export const materials = [
  {
    name: "Lime render",
    origin: "Gotland, Sweden",
    text: "Breathable, repairable, softer than concrete.",
    swatch: "#E3DDD1",
  },
  {
    name: "European oak",
    origin: "Jutland, Denmark",
    text: "FSC-certified, left unlacquered so it can grey.",
    swatch: "#A57E57",
  },
  {
    name: "Bronze",
    origin: "Copenhagen",
    text: "One alloy for handles, sills and the kitchen edge.",
    swatch: "#9A6B43",
  },
  {
    name: "Zinc",
    origin: "Rheinzink, Germany",
    text: "Standing seam, no fixings through the face.",
    swatch: "#7F7E79",
  },
] as const;

export const projectTypes = [
  "New house",
  "Extension or renovation",
  "Interior",
  "Small public or cultural building",
  "Other",
] as const;

export const budgetRanges = [
  "Under DKK 5 million",
  "DKK 5–10 million",
  "DKK 10–20 million",
  "Over DKK 20 million",
  "Not decided yet",
] as const;

export const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#process", label: "Process" },
  { href: "/#materials", label: "Materials" },
  { href: "/#studio", label: "Studio" },
  { href: "/#contact", label: "Contact" },
] as const;
