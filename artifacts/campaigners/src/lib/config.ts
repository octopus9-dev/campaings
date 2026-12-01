// Editable demo configuration. Prices are intentionally NOT final.
export const PRICE_PLACEHOLDER = "To be confirmed";

export type TimelineSlug = "1-day" | "2-days" | "3-days" | "5-plus-days";

export interface Timeline {
  slug: TimelineSlug;
  index: string;
  label: string;
  short: string;
  tag: string;
  headline: string;
  description: string;
  bestFor: string[];
  scope: string;
}

export const TIMELINES: Timeline[] = [
  {
    slug: "1-day",
    index: "01",
    label: "Within 1 Day",
    short: "24 hours",
    tag: "Urgent",
    headline: "When tomorrow is already too late.",
    description:
      "A focused, senior team picks up your brief immediately. Ideal for reactive moments, last-minute launches and opportunities that will not wait.",
    bestFor: ["Reactive social moments", "Last-minute promotions", "Single-channel assets"],
    scope: "Tight scope, one core deliverable set, rapid single feedback round.",
  },
  {
    slug: "2-days",
    index: "02",
    label: "Within 2 Days",
    short: "48 hours",
    tag: "Fast",
    headline: "Fast, with room to think.",
    description:
      "Two days gives the team space for a sharper concept and a cleaner round of revisions, without losing momentum.",
    bestFor: ["Weekend promotions", "Paid ad refreshes", "Event announcements"],
    scope: "Focused concept, multi-format assets, one structured revision round.",
  },
  {
    slug: "3-days",
    index: "03",
    label: "Within 3 Days",
    short: "72 hours",
    tag: "Balanced",
    headline: "The sweet spot between speed and depth.",
    description:
      "Three days balances considered creative direction with quick delivery. Our most requested timeline for multi-channel work.",
    bestFor: ["Multi-channel campaigns", "Product drops", "Brand content series"],
    scope: "Concept options, multi-channel rollout, two revision rounds.",
  },
  {
    slug: "5-plus-days",
    index: "04",
    label: "5+ Days",
    short: "5 days or more",
    tag: "Flexible",
    headline: "Room for the big idea.",
    description:
      "For campaigns that deserve strategy, exploration and craft. Plan ahead and we will build something with real depth.",
    bestFor: ["Brand and identity work", "Full product launches", "Integrated campaigns"],
    scope: "Strategy, concept routes, production and a full revision cycle.",
  },
];

export const getTimeline = (slug?: string | null) => TIMELINES.find((t) => t.slug === slug);

export interface Category {
  id: string;
  name: string;
  blurb: string;
  examples: string;
}

export const CATEGORIES: Category[] = [
  { id: "social", name: "Social Media Campaigns", blurb: "Platform-native content built to be shared.", examples: "Reels, carousels, story sets" },
  { id: "branding", name: "Branding & Creative Campaigns", blurb: "Identity moments that make the brand unmistakable.", examples: "Brand refreshes, visual systems" },
  { id: "digital-ads", name: "Digital Advertising Campaigns", blurb: "Performance creative designed to convert.", examples: "Paid social, display, search assets" },
  { id: "product-launch", name: "Product Launch Campaigns", blurb: "Launch narratives from teaser to release day.", examples: "Teasers, launch kits, landing visuals" },
  { id: "promotional", name: "Promotional Campaigns", blurb: "Offers and seasonal pushes with urgency.", examples: "Sales, seasonal offers, bundles" },
  { id: "event", name: "Event Campaigns", blurb: "Before, during and after the moment.", examples: "Invites, signage, recap content" },
  { id: "content", name: "Content Creation", blurb: "Copy, visuals and motion on demand.", examples: "Copywriting, photography, video" },
  { id: "custom", name: "Custom Campaigns", blurb: "Something else entirely. Tell us.", examples: "Anything outside the list" },
];

export const getCategory = (id?: string | null) => CATEGORIES.find((c) => c.id === id);

export interface PackConfig {
  id: string;
  name: string;
  campaigns: number;
  validityMonths: number;
  price: string;
  summary: string;
  benefits: string[];
  featured?: boolean;
}

// Demo-configured campaign counts. Edit freely.
export const PACKS: PackConfig[] = [
  {
    id: "starter",
    name: "Starter",
    campaigns: 6,
    validityMonths: 12,
    price: PRICE_PLACEHOLDER,
    summary: "For brands running a campaign every other month.",
    benefits: ["6 campaigns over 12 months", "Any timeline, any category", "Member pricing on extra requests", "Request history in one place"],
  },
  {
    id: "growth",
    name: "Growth",
    campaigns: 12,
    validityMonths: 12,
    price: PRICE_PLACEHOLDER,
    summary: "A campaign a month, planned or on the fly.",
    benefits: ["12 campaigns over 12 months", "Priority queue on every request", "Exclusive seasonal packages", "Dedicated account contact"],
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    campaigns: 30,
    validityMonths: 12,
    price: PRICE_PLACEHOLDER,
    summary: "For multi-brand teams with constant output.",
    benefits: ["30 campaigns over 12 months", "Highest priority on urgent work", "Multi-brand management", "Quarterly creative review"],
  },
];

export const MEMBERSHIP_PRICE = PRICE_PLACEHOLDER;
export const STANDARD_REQUEST_PRICE = PRICE_PLACEHOLDER;

export const MEMBERSHIP_BENEFITS = [
  { title: "Annual campaign allowance", body: "Pre-plan a year of campaigns with an annual pack and draw them down whenever you need." },
  { title: "Preferential pricing", body: "Member rates on every individual request beyond your allowance." },
  { title: "Priority requests", body: "Your briefs move to the front of the review queue, especially on urgent timelines." },
  { title: "Exclusive packages", body: "Seasonal and limited packages that are only offered to Campaigners." },
  { title: "Member-only benefits", body: "Early access to new categories, creative reviews and partner perks." },
  { title: "Centralized management", body: "All requests, packs and allowances managed from a single dashboard." },
  { title: "Full campaign history", body: "Every brief, status and note kept on record for easy re-ordering." },
];

export const STATUSES = ["Submitted", "Under Review", "In Progress", "Completed"] as const;
export type RequestStatus = (typeof STATUSES)[number];
