import type {
  Invitation,
  InvitationSection,
  Language,
  Person,
  SectionType,
  TemplateId,
} from "@/types/invitation";
import { DEFAULT_MESSAGES, SECTION_ORDER, getTemplate } from "@/lib/templates";

export const DEMO_IMAGES = {
  hero: "/images/demo/hero.svg",
  cover: "/images/demo/cover.svg",
  groom: "/images/demo/groom.svg",
  bride: "/images/demo/bride.svg",
  gallery1: "/images/demo/gallery-1.svg",
  gallery2: "/images/demo/gallery-2.svg",
  gallery3: "/images/demo/gallery-3.svg",
  gallery4: "/images/demo/gallery-4.svg",
  thanks: "/images/demo/thanks.svg",
};

export const DEMO_MUSIC = "/audio/khmer-dreams.wav";

export function defaultSections(): InvitationSection[] {
  return SECTION_ORDER.map((type, index) => ({
    id: `section-${type}`,
    type,
    title: "",
    body: "",
    isVisible: true,
    displayOrder: index,
  }));
}

export function defaultSectionTitle(type: SectionType): string {
  const titles: Record<SectionType, string> = {
    cover: "Open Invitation",
    couple: "The Bride & Groom",
    message: "With joyful hearts",
    countdown: "Counting down to forever",
    gallery: "Our Moments",
    schedule: "Wedding Programme",
    location: "Where we celebrate",
    rsvp: "Will you join us?",
    qr: "Share the invitation",
    thanks: "Thank you",
  };
  return titles[type];
}

export function emptyPerson(name = "", nameKm = ""): Person {
  return { name, nameKm, parents: "", bio: "", photo: "" };
}

export interface NewInvitationOptions {
  userId: string;
  title: string;
  groom: string;
  bride: string;
  weddingDate: string;
  templateId?: TemplateId;
  language?: Language;
  timezone?: string;
  status?: "draft" | "published";
}

/** Create a fully-formed invitation document with elegant defaults. */
export function createInvitationDocument(options: NewInvitationOptions): Invitation {
  const template = getTemplate(options.templateId ?? "royal-khmer");
  const now = new Date().toISOString();
  const groom = options.groom || "Sok Dara";
  const bride = options.bride || "Srey Neang";

  return {
    id: crypto.randomUUID(),
    userId: options.userId,
    title: options.title || `${groom} & ${bride}`,
    slug: "",
    templateId: template.id,
    status: options.status ?? "draft",
    language: options.language ?? "km",
    weddingDate: options.weddingDate,
    timezone: options.timezone ?? "Asia/Phnom_Penh",
    groom: emptyPerson(groom, ""),
    bride: emptyPerson(bride, ""),
    hashtag: "#ForeverTogether",
    coverPhoto: "",
    thankYouPhoto: "",
    messages: {
      km: DEFAULT_MESSAGES.km(groom, bride),
      en: DEFAULT_MESSAGES.en(groom, bride),
      zh: DEFAULT_MESSAGES.zh(groom, bride),
    },
    seo: { title: "", description: "" },
    theme: { ...template.theme },
    music: null,
    animations: { ...template.animations },
    galleryLayout: "masonry",
    location: {
      venue: "",
      venueKm: "",
      address: "",
      mapUrl: "",
    },
    events: [],
    photos: [],
    sections: defaultSections(),
    rsvp: {
      enabled: true,
      allowPlusOnes: true,
      maxAttendees: 5,
      phoneRequired: false,
      thankYou: "Thank you for celebrating with us. We cannot wait to see you!",
    },
    qr: {
      showInvitationQr: true,
      paymentImage: "",
      paymentLabel: "Wedding gift · ABA",
    },
    visits: 0,
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
}

/** Rich, fictional demonstration wedding used across the marketing site. */
export function createDemoInvitation(userId: string): Invitation {
  const base = createInvitationDocument({
    userId,
    title: "Sok Dara & Srey Neang",
    groom: "Sok Dara",
    bride: "Srey Neang",
    weddingDate: "2027-12-20T17:00",
    templateId: "royal-khmer",
    language: "km",
    status: "published",
  });

  return {
    ...base,
    id: "inv_demo_khmer_royal",
    slug: "sok-dara-and-srey-neang",
    groom: {
      name: "Sok Dara",
      nameKm: "សុខ ដារ៉ា",
      parents: "Son of Mr. Sok Vibol & Mrs. Chan Sreymom",
      bio: "An architect who believes every home begins with a good story — and he found his favourite one in Srey Neang.",
      photo: DEMO_IMAGES.groom,
    },
    bride: {
      name: "Srey Neang",
      nameKm: "ស្រី នាង",
      parents: "Daughter of Mr. Chea Rithy & Mrs. Kong Bopha",
      bio: "A pastry chef with a love for Khmer flowers, quiet mornings, and a certain architect's terrible jokes.",
      photo: DEMO_IMAGES.bride,
    },
    hashtag: "#DaraAndNeang2027",
    coverPhoto: DEMO_IMAGES.cover,
    thankYouPhoto: DEMO_IMAGES.thanks,
    messages: {
      km: DEFAULT_MESSAGES.km("សុខ ដារ៉ា", "ស្រី នាង"),
      en: DEFAULT_MESSAGES.en("Sok Dara", "Srey Neang"),
      zh: DEFAULT_MESSAGES.zh("Sok Dara", "Srey Neang"),
    },
    location: {
      venue: "Sokha Siem Reap Resort & Convention Center",
      venueKm: "សណ្ឋាគារសុខាសៀមរាប",
      address: "Road 60, Svay Dangkum, Siem Reap, Cambodia",
      mapUrl: "https://maps.google.com/?q=Sokha+Siem+Reap+Resort+and+Convention+Center",
    },
    galleryLayout: "masonry",
    events: [
      {
        id: "event-1",
        title: "Blessing Ceremony",
        titleKm: "ពិធីចម្រើនពរ",
        date: "2027-12-20",
        time: "07:00",
        location: "Family home, Siem Reap",
        description: "Monks chant blessings for the couple, followed by the traditional hair-cutting ceremony.",
        icon: "lotus",
      },
      {
        id: "event-2",
        title: "Wedding Procession",
        titleKm: "ពិធីដង្ហែកូនកំលោះ",
        date: "2027-12-20",
        time: "15:30",
        location: "Sokha Siem Reap Gardens",
        description: "The groom's procession arrives with drums, gifts, and the ceremonial palm-leaf offerings.",
        icon: "rings",
      },
      {
        id: "event-3",
        title: "Reception Dinner",
        titleKm: "ពិធីជប់លៀង",
        date: "2027-12-20",
        time: "18:00",
        location: "Grand Ballroom, Sokha Siem Reap",
        description: "Dinner, Khmer classical performances, and dancing beneath the chandeliers.",
        icon: "dinner",
      },
    ],
    photos: [
      { id: "photo-1", url: DEMO_IMAGES.gallery1, caption: "The moment we said yes", order: 0 },
      { id: "photo-2", url: DEMO_IMAGES.cover, caption: "Golden hour in Siem Reap", order: 1 },
      { id: "photo-3", url: DEMO_IMAGES.gallery2, caption: "Hand in hand", order: 2 },
      { id: "photo-4", url: DEMO_IMAGES.gallery3, caption: "Lotus blessings", order: 3 },
      { id: "photo-5", url: DEMO_IMAGES.bride, caption: "My beautiful bride", order: 4 },
      { id: "photo-6", url: DEMO_IMAGES.gallery4, caption: "Our families together", order: 5 },
    ],
    music: {
      url: DEMO_MUSIC,
      name: "Khmer Dreams (original demo)",
      loop: true,
      volume: 0.55,
      startAt: 0,
      endAt: null,
    },
    sections: defaultSections().map((section) =>
      section.type === "message" ? { ...section, title: "សារអញ្ជើញដ៏គួរឱ្យគោរព" } : section,
    ),
    rsvp: {
      enabled: true,
      allowPlusOnes: true,
      maxAttendees: 6,
      phoneRequired: false,
      thankYou: "អរគុណយ៉ាងជ្រាលជ្រៅ! យើងខ្ញុំរង់ចាំជួបលោកអ្នកនៅថ្ងៃមង្គលការ។",
    },
    qr: {
      showInvitationQr: true,
      paymentImage: "",
      paymentLabel: "Wedding gift · ABA Bank",
    },
    visits: 428,
    publishedAt: "2026-11-02T09:00:00.000Z",
  };
}
