import { budgetRanges, projectTypes } from "./content";

export type Inquiry = {
  name: string;
  email: string;
  site: string;
  projectType: string;
  budget: string;
  message: string;
};

export type InquiryErrors = Partial<Record<keyof Inquiry, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared by the form (client) and the API route (server). */
export function validateInquiry(input: Partial<Record<keyof Inquiry, unknown>>): {
  data: Inquiry;
  errors: InquiryErrors;
} {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const data: Inquiry = {
    name: s(input.name),
    email: s(input.email),
    site: s(input.site),
    projectType: s(input.projectType),
    budget: s(input.budget),
    message: s(input.message),
  };
  const errors: InquiryErrors = {};

  if (data.name.length < 2) errors.name = "Please give your name.";
  else if (data.name.length > 120) errors.name = "Please shorten your name to 120 characters.";

  if (!data.email) errors.email = "Please give an email address we can reply to.";
  else if (!EMAIL.test(data.email) || data.email.length > 200) errors.email = "That email address doesn’t look right.";

  if (data.site.length < 2) errors.site = "Where is the site? A town or region is enough.";
  else if (data.site.length > 200) errors.site = "Please shorten this to 200 characters.";

  if (!(projectTypes as readonly string[]).includes(data.projectType)) errors.projectType = "Choose the closest type.";
  if (!(budgetRanges as readonly string[]).includes(data.budget)) errors.budget = "Choose a range, or “Not decided yet”.";

  if (data.message.length < 20) errors.message = "A few sentences, please — at least 20 characters.";
  else if (data.message.length > 4000) errors.message = "Please keep it under 4,000 characters.";

  return { data, errors };
}
