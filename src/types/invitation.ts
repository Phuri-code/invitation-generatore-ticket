/**
 * Shared domain types for Khmer Vows.
 * These mirror the Supabase schema in `supabase/schema.sql`.
 */

export type Language = "km" | "en" | "zh";

export type InvitationStatus = "draft" | "published";

export type TemplateId =
  | "royal-khmer"
  | "luxury-floral"
  | "modern-minimal"
  | "pink-romance"
  | "royal-purple"
  | "cinematic";

export type SectionType =
  | "cover"
  | "couple"
  | "message"
  | "countdown"
  | "gallery"
  | "schedule"
  | "location"
  | "rsvp"
  | "qr"
  | "thanks";

export type GalleryLayout =
  | "masonry"
  | "grid"
  | "slideshow"
  | "carousel"
  | "cinematic";

export type AnimationStyle = "soft" | "cinematic" | "playful";
export type AnimationSpeed = "slow" | "normal" | "fast";

export interface Person {
  name: string;
  nameKm: string;
  parents: string;
  bio: string;
  photo: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  titleKm: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location: string;
  description: string;
  icon: "rings" | "lotus" | "temple" | "dinner" | "sparkles";
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  order: number;
  focalPoint?: "center" | "top" | "bottom";
}

export interface SeoSettings {
  title: string;
  description: string;
}

export interface InvitationSection {
  id: string;
  type: SectionType;
  title: string;
  body: string;
  isVisible: boolean;
  displayOrder: number;
}

export interface InvitationTheme {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  ink: string;
  accentText: string;
  headingFont: "serif" | "sans" | "khmer-serif" | "koulen";
  bodyFont: "serif" | "sans" | "khmer-serif";
}

export interface MusicSettings {
  url: string;
  name: string;
  loop: boolean;
  volume: number;
  startAt: number;
  endAt: number | null;
}

export interface AnimationSettings {
  enabled: boolean;
  style: AnimationStyle;
  speed: AnimationSpeed;
  petals: boolean;
  goldDust: boolean;
}

export interface RsvpSettings {
  enabled: boolean;
  allowPlusOnes: boolean;
  maxAttendees: number;
  phoneRequired: boolean;
  thankYou: string;
}

export interface QrSettings {
  showInvitationQr: boolean;
  paymentImage: string;
  paymentLabel: string;
}

export interface Invitation {
  id: string;
  userId: string;
  title: string;
  slug: string;
  templateId: TemplateId;
  status: InvitationStatus;
  language: Language;
  weddingDate: string; // ISO date-time, interpreted in `timezone`
  timezone: string;

  groom: Person;
  bride: Person;

  hashtag: string;
  coverPhoto: string;
  thankYouPhoto: string;
  messages: Record<Language, string>;
  seo?: SeoSettings;

  theme: InvitationTheme;
  music: MusicSettings | null;
  animations: AnimationSettings;
  galleryLayout: GalleryLayout;

  location: {
    venue: string;
    venueKm: string;
    address: string;
    mapUrl: string;
  };

  events: WeddingEvent[];
  photos: GalleryPhoto[];
  sections: InvitationSection[];
  rsvp: RsvpSettings;
  qr: QrSettings;

  visits: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface Guest {
  id: string;
  invitationId: string;
  name: string;
  phone: string;
  email: string;
  invitationStatus: "pending" | "sent" | "opened";
  note: string;
  createdAt: string;
}

export interface RsvpResponse {
  id: string;
  invitationId: string;
  guestId: string | null;
  guestName: string;
  phone: string;
  attendanceStatus: "attending" | "not_attending" | "maybe";
  attendeeCount: number;
  message: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: "user" | "admin";
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface Database {
  users: User[];
  invitations: Invitation[];
  guests: Guest[];
  rsvps: RsvpResponse[];
}

export type InvitationInput = Omit<
  Invitation,
  | "id"
  | "userId"
  | "visits"
  | "createdAt"
  | "updatedAt"
  | "publishedAt"
  | "status"
> & {
  status?: InvitationStatus;
};

export interface RsvpSummary {
  invited: number;
  attending: number;
  notAttending: number;
  maybe: number;
  pending: number;
  expectedGuests: number;
}
