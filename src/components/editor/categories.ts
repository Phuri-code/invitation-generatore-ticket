import type { CategoryId, CategoryMeta } from "@/components/editor/types";

export const CATEGORIES: CategoryMeta[] = [
  { id: "general", label: "General information", description: "Title, link, template and hashtag.", group: "Content" },
  { id: "couple", label: "Couple information", description: "Names, portraits and family details.", group: "Content" },
  { id: "datetime", label: "Date & time", description: "When the celebration begins.", group: "Content" },
  { id: "location", label: "Wedding location", description: "Venue, address and map.", group: "Content" },
  { id: "program", label: "Wedding programme", description: "Ceremonies and their schedule.", group: "Content" },
  { id: "language", label: "Language & messages", description: "Default language and invitation message.", group: "Content" },
  { id: "photos", label: "Photos & gallery", description: "Upload photographs and choose a layout.", group: "Design" },
  { id: "music", label: "Background music", description: "Upload a song and set playback.", group: "Design" },
  { id: "colors", label: "Colours & theme", description: "Personalise the palette.", group: "Design" },
  { id: "typography", label: "Typography", description: "Heading and body fonts.", group: "Design" },
  { id: "animations", label: "Animations", description: "Motion style, petals and gold dust.", group: "Design" },
  { id: "sections", label: "Sections & order", description: "Show, hide and reorder invitation sections.", group: "Design" },
  { id: "rsvp", label: "Guest RSVP", description: "Response form settings.", group: "Experience" },
  { id: "qr", label: "QR code & gifts", description: "Invitation QR and payment QR.", group: "Experience" },
  { id: "publish", label: "Publish settings", description: "Go live, share and manage your invitation.", group: "Publish" },
];

export function categoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
}
