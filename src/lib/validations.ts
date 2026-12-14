import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address");

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(80),
  email: emailSchema,
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(200)
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(200),
});

export const accountSchema = z
  .object({
    fullName: z.string().trim().min(2).max(80),
    email: emailSchema,
    currentPassword: z.string().max(200).optional().or(z.literal("")),
    newPassword: z
      .string()
      .max(200)
      .optional()
      .or(z.literal(""))
      .refine((value) => !value || value.length >= 8, "Use at least 8 characters"),
  })
  .refine((value) => !value.newPassword || Boolean(value.currentPassword), {
    message: "Enter your current password to set a new one",
    path: ["currentPassword"],
  });

const languageSchema = z.enum(["km", "en", "zh"]);

const personSchema = z.object({
  name: z.string().max(120),
  nameKm: z.string().max(120),
  parents: z.string().max(240),
  bio: z.string().max(800),
  photo: z.string().max(2000),
});

const eventSchema = z.object({
  id: z.string().max(60),
  title: z.string().max(120),
  titleKm: z.string().max(120),
  date: z.string().max(20),
  time: z.string().max(10),
  location: z.string().max(240),
  description: z.string().max(500),
  icon: z.enum(["rings", "lotus", "temple", "dinner", "sparkles"]),
});

const photoSchema = z.object({
  id: z.string().max(60),
  url: z.string().max(2000),
  caption: z.string().max(240),
  order: z.number().int().min(0).max(999),
  focalPoint: z.enum(["center", "top", "bottom"]).optional(),
});

const sectionSchema = z.object({
  id: z.string().max(60),
  type: z.enum([
    "cover",
    "couple",
    "message",
    "countdown",
    "gallery",
    "schedule",
    "location",
    "rsvp",
    "qr",
    "thanks",
  ]),
  title: z.string().max(160),
  body: z.string().max(3000),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(99),
});

const themeSchema = z.object({
  primary: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  secondary: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  surface: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  ink: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  accentText: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour"),
  headingFont: z.enum(["serif", "sans", "khmer-serif", "koulen"]),
  bodyFont: z.enum(["serif", "sans", "khmer-serif"]),
});

const musicSchema = z.object({
  url: z.string().max(2000),
  name: z.string().max(200),
  loop: z.boolean(),
  volume: z.number().min(0).max(1),
  startAt: z.number().min(0).max(86_400),
  endAt: z.number().min(0).max(86_400).nullable(),
});

const animationsSchema = z.object({
  enabled: z.boolean(),
  style: z.enum(["soft", "cinematic", "playful"]),
  speed: z.enum(["slow", "normal", "fast"]),
  petals: z.boolean(),
  goldDust: z.boolean(),
});

const rsvpSchema = z.object({
  enabled: z.boolean(),
  allowPlusOnes: z.boolean(),
  maxAttendees: z.number().int().min(1).max(20),
  phoneRequired: z.boolean(),
  thankYou: z.string().max(600),
});

const qrSchema = z.object({
  showInvitationQr: z.boolean(),
  paymentImage: z.string().max(2000),
  paymentLabel: z.string().max(160),
});

export const invitationSchema = z.object({
  title: z.string().trim().min(1, "Give your invitation a title").max(120),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  templateId: z.enum([
    "royal-khmer",
    "luxury-floral",
    "modern-minimal",
    "pink-romance",
    "royal-purple",
    "cinematic",
  ]),
  status: z.enum(["draft", "published"]).optional(),
  language: languageSchema,
  weddingDate: z.string().min(10).max(40),
  timezone: z.string().min(1).max(60),
  groom: personSchema,
  bride: personSchema,
  hashtag: z.string().max(80),
  coverPhoto: z.string().max(2000),
  thankYouPhoto: z.string().max(2000),
  messages: z.object({ km: z.string().max(4000), en: z.string().max(4000), zh: z.string().max(4000) }),
  seo: z
    .object({
      title: z.string().max(160),
      description: z.string().max(320),
    })
    .optional(),
  theme: themeSchema,
  music: musicSchema.nullable(),
  animations: animationsSchema,
  galleryLayout: z.enum(["masonry", "grid", "slideshow", "carousel", "cinematic"]),
  location: z.object({
    venue: z.string().max(200),
    venueKm: z.string().max(200),
    address: z.string().max(400),
    mapUrl: z.string().max(2000),
  }),
  events: z.array(eventSchema).max(20),
  photos: z.array(photoSchema).max(60),
  sections: z.array(sectionSchema).max(20),
  rsvp: rsvpSchema,
  qr: qrSchema,
});

export const invitationPatchSchema = invitationSchema.partial().strict();

export type InvitationPatchInput = z.infer<typeof invitationPatchSchema>;

export const createInvitationSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  groom: z.string().trim().min(1, "Groom's name is required").max(80),
  bride: z.string().trim().min(1, "Bride's name is required").max(80),
  weddingDate: z.string().min(10, "Choose a wedding date"),
  templateId: z.enum([
    "royal-khmer",
    "luxury-floral",
    "modern-minimal",
    "pink-romance",
    "royal-purple",
    "cinematic",
  ]),
  language: languageSchema.optional(),
});

export const guestSchema = z.object({
  name: z.string().trim().min(1, "Guest name is required").max(120),
  phone: z.string().trim().max(40).optional().default(""),
  email: z.string().trim().max(160).optional().default(""),
  invitationStatus: z.enum(["pending", "sent", "opened"]).optional().default("pending"),
  note: z.string().trim().max(400).optional().default(""),
});

export const guestPatchSchema = guestSchema.partial();

export const rsvpSchemaInput = z.object({
  invitationId: z.string().min(1),
  guestId: z.string().max(60).optional().nullable(),
  guestName: z.string().trim().min(2, "Please tell us your name").max(120),
  phone: z.string().trim().max(40).optional().default(""),
  attendanceStatus: z.enum(["attending", "not_attending", "maybe"]),
  attendeeCount: z.number().int().min(0).max(20).default(1),
  message: z.string().trim().max(600).optional().default(""),
});

export const publishSchema = z.object({
  status: z.enum(["draft", "published"]),
});
