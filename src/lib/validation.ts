import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .max(2000)
  .optional()
  .transform((v) => (v ? v : null));

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .refine((v) => !v || v.startsWith("/") || /^https?:\/\//.test(v), "Must be a URL starting with http(s):// or /")
  .transform((v) => (v ? v : null));

const optionalInt = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? Number(v.replace(/[,_\s₹]/g, "")) : null))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 0), "Must be a whole number");

const checkbox = z
  .string()
  .optional()
  .transform((v) => v === "on" || v === "true");

const hex = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #ff5a36")
  .default("#ff5a36");

const slug = z
  .string()
  .trim()
  .max(80)
  .regex(/^[a-z0-9-]*$/, "Lowercase letters, numbers and dashes only")
  .optional();

const order = z
  .string()
  .optional()
  .transform((v) => (v ? Number.parseInt(v, 10) || 0 : 0));

export const talentSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(120),
    slug,
    category: z.string().trim().min(2, "Category is required").max(60),
    headline: z.string().trim().min(5, "Add a short headline").max(160),
    bio: z.string().trim().min(20, "Bio should be at least 20 characters").max(5000),
    imageUrl: optionalUrl,
    coverUrl: optionalUrl,
    location: optionalText,
    languages: optionalText,
    reach: optionalInt.transform((v) => v ?? 0),
    offerings: z.string().trim().max(2000).default(""),
    instagram: optionalUrl,
    youtube: optionalUrl,
    x: optionalUrl,
    website: optionalUrl,
    startingPrice: optionalInt,
    accent: hex,
    consent: checkbox,
    consentNote: optionalText,
    featured: checkbox,
    published: checkbox,
    order,
  })
  .refine((d) => !d.published || d.consent, {
    message: "You can only publish a profile after the talent has agreed to be listed (tick consent).",
    path: ["published"],
  });

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  slug,
  category: z.enum(["talent", "software", "content"]),
  summary: z.string().trim().min(10, "Add a one-line summary").max(240),
  description: z.string().trim().min(20, "Description should be at least 20 characters").max(8000),
  features: z.string().trim().max(4000).default(""),
  tags: z.string().trim().max(2000).default(""),
  icon: z.string().trim().max(40).default("sparkles"),
  startingPrice: optionalInt,
  priceNote: optionalText,
  featured: checkbox,
  published: checkbox,
  order,
});

export const workSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(140),
  slug,
  client: z.string().trim().min(1, "Client is required").max(120),
  category: z.enum(["talent", "software", "content"]),
  year: z.coerce.number().int().min(2000).max(2100),
  summary: z.string().trim().min(10, "Add a short summary").max(300),
  problem: z.string().trim().max(5000).default(""),
  solution: z.string().trim().max(5000).default(""),
  result: z.string().trim().max(5000).default(""),
  coverUrl: optionalUrl,
  gallery: z.string().trim().max(5000).default(""),
  tags: z.string().trim().max(2000).default(""),
  metrics: z.string().trim().max(2000).default(""),
  liveUrl: optionalUrl,
  accent: hex,
  featured: checkbox,
  published: checkbox,
  order,
});

export const videoSchema = z
  .object({
    title: z.string().trim().min(2, "Title is required").max(140),
    slug,
    client: z.string().trim().max(120).default(""),
    category: z.enum(["reels", "youtube", "ads", "podcast", "motion"]),
    format: z.enum(["vertical", "horizontal", "square"]),
    videoUrl: optionalUrl,
    embedUrl: optionalUrl,
    posterUrl: optionalUrl,
    beforeUrl: optionalUrl,
    description: z.string().trim().max(4000).default(""),
    tools: z.string().trim().max(1000).default(""),
    duration: optionalText,
    views: optionalInt.transform((v) => v ?? 0),
    accent: hex,
    featured: checkbox,
    published: checkbox,
    order,
  })
  .refine((d) => d.videoUrl || d.embedUrl, {
    message: "Upload a video file or paste a YouTube / Vimeo link.",
    path: ["videoUrl"],
  });

export const enquirySchema = z.object({
  type: z.enum(["talent", "service", "general"]),
  name: z.string().trim().min(2, "Please tell us your name").max(120),
  email: z.email("Enter a valid email").trim().max(200),
  phone: z
    .string()
    .trim()
    .max(30)
    .optional()
    .refine((v) => !v || /^[+\d][\d\s-]{6,}$/.test(v), "Enter a valid phone number")
    .transform((v) => (v ? v : null)),
  company: optionalText,
  budget: optionalText,
  eventDate: optionalText,
  message: z.string().trim().min(10, "A few more details please (10+ characters)").max(4000),
  talentId: optionalText,
  serviceId: optionalText,
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(0).optional(),
});

export const enquiryStatuses = ["new", "contacted", "won", "lost"] as const;

export type FieldErrors = Record<string, string[] | undefined>;
export type FormState = { ok: boolean; message?: string; errors?: FieldErrors } | null;

/** Turn a Zod error into { field: [messages] } for inline form errors. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}

// ---------- Site settings (/admin/settings) ----------
const text = (max: number) => z.string().trim().max(max).optional().default("");
const socialUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .default("")
  .refine((v) => !v || /^https:\/\//.test(v), "Paste the full link, starting with https://");

export const settingsSchema = z.object({
  name: z.string().trim().min(1, "Business name is required").max(60),
  tagline: text(220),
  city: text(60),
  email: z.union([z.literal(""), z.email("Enter a valid email").max(120)]).optional().default(""),
  phone: text(30).refine((v) => !v || /^[+\d][\d\s()-]{6,}$/.test(v), "Enter a valid phone number"),
  whatsapp: text(20)
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => !v || (v.length >= 10 && v.length <= 15), "Digits with country code, e.g. 919876543210"),
  address: text(300),
  instagram: socialUrl,
  youtube: socialUrl,
  linkedin: socialUrl,
  x: socialUrl,
  facebook: socialUrl,
});
