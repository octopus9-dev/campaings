// Campaign-request landing page: options, validation and submission.
// TEMPORARY SUBMISSION WORKFLOW
// ------------------------------------------------------------------
// This MVP has no backend wired up, so a submitted request is saved in the
// visitor's browser (localStorage) and treated as a successful capture. That
// keeps the form genuinely functional for demos without inventing a fake
// "sent" state.
//
// To receive leads for real (email / database / CRM), set a submit endpoint:
//   - add VITE_LEADS_ENDPOINT to the frontend environment, pointing at a URL
//     that accepts a POST with a JSON body, OR
//   - replace the fetch block in `submitLead` with a call to your own API.
// If an endpoint IS configured and the request fails, submitLead throws and
// the UI shows an error instead of a success screen (never a fake success).

import { z } from "zod";

export const INDUSTRIES = [
  "Food & Beverage",
  "Retail & E-commerce",
  "Fashion & Beauty",
  "Health & Wellness",
  "Hospitality & Tourism",
  "Technology",
  "Education",
  "Real Estate",
  "Professional Services",
  "Events & Entertainment",
  "Non-Profit",
  "Other",
] as const;

export const CAMPAIGN_TYPES = [
  "Product Launch",
  "Service Promotion",
  "Event Promotion",
  "Christmas / Seasonal Campaign",
  "Brand Awareness",
  "Social Media Campaign",
  "Digital Advertising Campaign",
  "Special Offer / Promotion",
  "Business Launch",
  "Rebranding",
  "Lead Generation",
  "Sales Campaign",
  "Content Creation",
  "Other",
] as const;

export const CAMPAIGN_GOALS = [
  "Increase Sales",
  "Generate Leads",
  "Increase Brand Awareness",
  "Promote an Event",
  "Launch a Product or Service",
  "Increase Social Media Engagement",
  "Drive Website Traffic",
  "Other",
] as const;

export const TIMINGS = [
  "Within 24 Hours",
  "Within 48 Hours",
  "Within 3–5 Days",
  "Within a Week",
  "Flexible",
] as const;

// Common international dialling codes for the phone field.
export const DIAL_CODES: { code: string; label: string }[] = [
  { code: "+1", label: "US / Canada (+1)" },
  { code: "+44", label: "United Kingdom (+44)" },
  { code: "+353", label: "Ireland (+353)" },
  { code: "+61", label: "Australia (+61)" },
  { code: "+64", label: "New Zealand (+64)" },
  { code: "+49", label: "Germany (+49)" },
  { code: "+33", label: "France (+33)" },
  { code: "+34", label: "Spain (+34)" },
  { code: "+39", label: "Italy (+39)" },
  { code: "+31", label: "Netherlands (+31)" },
  { code: "+32", label: "Belgium (+32)" },
  { code: "+41", label: "Switzerland (+41)" },
  { code: "+43", label: "Austria (+43)" },
  { code: "+45", label: "Denmark (+45)" },
  { code: "+46", label: "Sweden (+46)" },
  { code: "+47", label: "Norway (+47)" },
  { code: "+351", label: "Portugal (+351)" },
  { code: "+352", label: "Luxembourg (+352)" },
  { code: "+971", label: "United Arab Emirates (+971)" },
  { code: "+966", label: "Saudi Arabia (+966)" },
  { code: "+974", label: "Qatar (+974)" },
  { code: "+973", label: "Bahrain (+973)" },
  { code: "+965", label: "Kuwait (+965)" },
  { code: "+968", label: "Oman (+968)" },
  { code: "+91", label: "India (+91)" },
  { code: "+65", label: "Singapore (+65)" },
  { code: "+852", label: "Hong Kong (+852)" },
  { code: "+27", label: "South Africa (+27)" },
  { code: "+234", label: "Nigeria (+234)" },
  { code: "+254", label: "Kenya (+254)" },
  { code: "+20", label: "Egypt (+20)" },
  { code: "+55", label: "Brazil (+55)" },
  { code: "+52", label: "Mexico (+52)" },
  { code: "+81", label: "Japan (+81)" },
];

const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i;

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || URL_RE.test(v), "Enter a full link, e.g. https://example.com")
  .optional()
  .or(z.literal(""))
  .default("");

export const leadSchema = z.object({
  // Section 1 — Personal
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  dialCode: z.string().trim().min(1, "Select a country code"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .refine((v) => {
      const digits = v.replace(/[^0-9]/g, "");
      return digits.length >= 6 && digits.length <= 15;
    }, "Enter a valid phone number"),

  // Section 2 — Company
  company: z.string().trim().min(1, "Company name is required").max(120),
  mainSocial: z
    .string()
    .trim()
    .min(1, "Add at least one company link")
    .refine((v) => URL_RE.test(v), "Enter a full link, e.g. https://instagram.com/yourbrand"),
  socials: z
    .object({
      instagram: optionalUrl,
      facebook: optionalUrl,
      linkedin: optionalUrl,
      tiktok: optionalUrl,
      website: optionalUrl,
      other: optionalUrl,
    })
    .default({ instagram: "", facebook: "", linkedin: "", tiktok: "", website: "", other: "" }),
  industry: z.string().min(1, "Select an industry"),

  // Section 3 — Campaign
  campaignType: z.string().min(1, "Select what you're campaigning for"),
  about: z
    .string()
    .trim()
    .min(20, "Tell us a little more — at least 20 characters")
    .max(2000),
  goal: z.string().optional().default(""),
  timing: z.string().min(1, "Choose when you need it ready"),
});

export type LeadValues = z.infer<typeof leadSchema>;

export interface StoredLead extends LeadValues {
  id: string;
  createdAt: string;
}

const LEADS_KEY = "campaigners.leads.v1";

export function readLeads(): StoredLead[] {
  try {
    return JSON.parse(localStorage.getItem(LEADS_KEY) || "[]") as StoredLead[];
  } catch {
    return [];
  }
}

const newId = () =>
  "REQ-" +
  Date.now().toString(36).toUpperCase().slice(-5) +
  Math.random().toString(36).slice(2, 5).toUpperCase();

/**
 * Submit a campaign request.
 * - If VITE_LEADS_ENDPOINT is set, POSTs the lead there; a non-OK response
 *   throws so the UI can show an error (never a fake success).
 * - Otherwise saves the lead to localStorage (the temporary demo workflow).
 */
export async function submitLead(values: LeadValues): Promise<StoredLead> {
  const lead: StoredLead = {
    ...values,
    id: newId(),
    createdAt: new Date().toISOString(),
  };

  const endpoint = import.meta.env.VITE_LEADS_ENDPOINT as string | undefined;

  if (endpoint) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
    });
    if (!res.ok) {
      throw new Error(`Submission failed (${res.status})`);
    }
    return lead;
  }

  // Temporary workflow: persist in the browser so the request is captured.
  const all = readLeads();
  all.unshift(lead);
  localStorage.setItem(LEADS_KEY, JSON.stringify(all));
  return lead;
}

export const STEP_FIELDS: (keyof LeadValues | string)[][] = [
  ["firstName", "lastName", "email", "dialCode", "phone"],
  [
    "company",
    "mainSocial",
    "socials.instagram",
    "socials.facebook",
    "socials.linkedin",
    "socials.tiktok",
    "socials.website",
    "socials.other",
    "industry",
  ],
  ["campaignType", "about", "goal", "timing"],
];
