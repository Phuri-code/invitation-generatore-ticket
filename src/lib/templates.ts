import type {
  AnimationSettings,
  InvitationTheme,
  Language,
  SectionType,
  TemplateId,
} from "@/types/invitation";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  khmerName: string;
  category: "Traditional" | "Luxury" | "Modern" | "Romantic";
  tagline: string;
  description: string;
  coverEyebrow: string;
  mood: string[];
  layout: "envelope" | "floral" | "editorial" | "petals" | "ornate" | "cinematic";
  theme: InvitationTheme;
  animations: AnimationSettings;
  swatches: string[];
  decorative: "royal" | "floral" | "minimal" | "lotus" | "purple" | "cinematic";
}

const baseAnimations = (
  style: AnimationSettings["style"],
  petals: boolean,
  goldDust: boolean,
): AnimationSettings => ({
  enabled: true,
  style,
  speed: "normal",
  petals,
  goldDust,
});

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "royal-khmer",
    name: "Royal Khmer",
    khmerName: "ព្រះរាជអភិរម្យ",
    category: "Traditional",
    tagline: "Heirloom gold, deep ruby, timeless Khmer ceremony.",
    description:
      "An opulent tribute to traditional Cambodian weddings. Layered gold filigree, a deep ruby envelope cover, and serif Khmer type create a regal first impression.",
    coverEyebrow: "ពិធីមង្គលការខ្មែរ · Khmer Wedding",
    mood: ["Gold filigree", "Ruby red", "Ceremonial"],
    layout: "envelope",
    theme: {
      primary: "#c9a227",
      secondary: "#8d2237",
      background: "#3b0f1a",
      surface: "#fffaf0",
      ink: "#2a1518",
      accentText: "#f6e7bd",
      headingFont: "khmer-serif",
      bodyFont: "sans",
    },
    animations: baseAnimations("cinematic", false, true),
    swatches: ["#3b0f1a", "#8d2237", "#c9a227", "#f6e7bd"],
    decorative: "royal",
  },
  {
    id: "luxury-floral",
    name: "Luxury Floral",
    khmerName: "ផ្កាមាស",
    category: "Luxury",
    tagline: "Champagne silk, garden roses, soft golden light.",
    description:
      "Romantic florals in champagne and ivory, with delicate rose-gold linework and gentle floating petals. Perfect for garden and hotel celebrations.",
    coverEyebrow: "Together with their families",
    mood: ["Champagne", "Roses", "Soft"],
    layout: "floral",
    theme: {
      primary: "#9a6349",
      secondary: "#b98a6b",
      background: "#f7efe3",
      surface: "#fffaf4",
      ink: "#403128",
      accentText: "#533a2b",
      headingFont: "serif",
      bodyFont: "serif",
    },
    animations: baseAnimations("soft", true, false),
    swatches: ["#f7efe3", "#e7c8b4", "#b9846a", "#6f4a3a"],
    decorative: "floral",
  },
  {
    id: "modern-minimal",
    name: "Modern Minimal",
    khmerName: "សម័យថ្មី",
    category: "Modern",
    tagline: "Editorial whites, clean lines, quiet luxury.",
    description:
      "A refined editorial layout for contemporary couples. Generous white space, large photography, and understated typography keep the focus on your story.",
    coverEyebrow: "The wedding of",
    mood: ["Ivory", "Editorial", "Understated"],
    layout: "editorial",
    theme: {
      primary: "#9a8667",
      secondary: "#d9ccb8",
      background: "#fbfaf7",
      surface: "#ffffff",
      ink: "#2c2a26",
      accentText: "#6d6151",
      headingFont: "serif",
      bodyFont: "sans",
    },
    animations: baseAnimations("soft", false, false),
    swatches: ["#fbfaf7", "#e8e1d6", "#9a8667", "#2c2a26"],
    decorative: "minimal",
  },
  {
    id: "pink-romance",
    name: "Khmer Pink Romance",
    khmerName: "ស្នេហ៍ផ្កាឈូក",
    category: "Romantic",
    tagline: "Lotus pink, rose gold, floating petals.",
    description:
      "Inspired by the lotus ponds of Cambodia. Dusty rose, rose-gold ornaments, and drifting petals give this design a dreamy, feminine elegance.",
    coverEyebrow: "ស្រលាញ់គ្នាអស់មួយជីវិត · A lifetime of love",
    mood: ["Lotus pink", "Rose gold", "Dreamy"],
    layout: "petals",
    theme: {
      primary: "#c67c8f",
      secondary: "#d9a898",
      background: "#fdf1f1",
      surface: "#fff9f8",
      ink: "#4a2b33",
      accentText: "#8d4c5e",
      headingFont: "khmer-serif",
      bodyFont: "sans",
    },
    animations: baseAnimations("playful", true, true),
    swatches: ["#fdf1f1", "#f4cfd2", "#c67c8f", "#8d4c5e"],
    decorative: "lotus",
  },
  {
    id: "royal-purple",
    name: "Royal Purple",
    khmerName: "អភិជនស្វាយ",
    category: "Luxury",
    tagline: "Amethyst velvet, gold ornament, pure drama.",
    description:
      "Deep amethyst paired with gilded ornamental borders. A statement design for evening celebrations and grand ballrooms.",
    coverEyebrow: "A celebration of love",
    mood: ["Amethyst", "Gold", "Ornate"],
    layout: "ornate",
    theme: {
      primary: "#b99654",
      secondary: "#5b3b79",
      background: "#2b1b3d",
      surface: "#fbf7ff",
      ink: "#2a2033",
      accentText: "#e8d8b5",
      headingFont: "serif",
      bodyFont: "sans",
    },
    animations: baseAnimations("cinematic", false, true),
    swatches: ["#2b1b3d", "#5b3b79", "#b99654", "#e8d8b5"],
    decorative: "purple",
  },
  {
    id: "cinematic",
    name: "Cinematic",
    khmerName: "ភាពយន្តស្នេហ៍",
    category: "Modern",
    tagline: "Full-screen film stills, slow fades, a love story.",
    description:
      "A full-bleed photographic experience with cinematic reveals and elegant overlay typography. Built for couples with a story worth watching.",
    coverEyebrow: "A love story",
    mood: ["Cinematic", "Full-bleed", "Editorial"],
    layout: "cinematic",
    theme: {
      primary: "#c9a227",
      secondary: "#7c6748",
      background: "#171412",
      surface: "#fdf9f1",
      ink: "#241f19",
      accentText: "#efe1c4",
      headingFont: "serif",
      bodyFont: "sans",
    },
    animations: baseAnimations("cinematic", false, true),
    swatches: ["#171412", "#453a2c", "#c9a227", "#efe1c4"],
    decorative: "cinematic",
  },
];

export function getTemplate(id: string): TemplateMeta {
  return TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];
}

export const SECTION_LABELS: Record<SectionType, { en: string; km: string }> = {
  cover: { en: "Opening cover", km: "គម្របអញ្ជើញ" },
  couple: { en: "Couple introduction", km: "ការណែនាំគូស្នេហ៍" },
  message: { en: "Wedding message", km: "សារអញ្ជើញ" },
  countdown: { en: "Countdown", km: "ការរាប់ថយក្រោយ" },
  gallery: { en: "Photo gallery", km: "រូបថត" },
  schedule: { en: "Wedding schedule", km: "កម្មវិធីមង្គលការ" },
  location: { en: "Location", km: "ទីតាំង" },
  rsvp: { en: "RSVP", km: "ការឆ្លើយតប" },
  qr: { en: "QR code", km: "កូដ QR" },
  thanks: { en: "Thank you", km: "សេចក្តីអរគុណ" },
};

export const SECTION_ORDER: SectionType[] = [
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
];

export const DEFAULT_MESSAGES: Record<Language, (groom: string, bride: string) => string> = {
  km: (groom, bride) =>
    `ដោយក្តីស្រលាញ់ និងការគោរពយ៉ាងជ្រាលជ្រៅ យើងខ្ញុំ ${groom} និង ${bride} មានកិត្តិយសសូមអញ្ជើញលោកអ្នកមេត្តាអញ្ជើញចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ ដើម្បីចែករំលែកពេលវេលាដ៏ពិសិដ្ឋ និងការចងចាំដ៏ស្រស់ស្អាតទាំងអស់គ្នា។`,
  en: (groom, bride) =>
    `With hearts full of love and gratitude, ${groom} and ${bride} invite you to share in the joy of their wedding day. Your presence would make our celebration complete.`,
  zh: (groom, bride) =>
    `满怀爱与感恩，${groom} 与 ${bride} 诚挚邀请您与我们共同见证这美好的婚礼时刻，分享我们的喜悦与幸福。`,
};
