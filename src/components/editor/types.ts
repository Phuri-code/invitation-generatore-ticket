import type { Invitation } from "@/types/invitation";

export type CategoryId =
  | "general"
  | "couple"
  | "datetime"
  | "location"
  | "program"
  | "photos"
  | "music"
  | "colors"
  | "typography"
  | "animations"
  | "language"
  | "rsvp"
  | "qr"
  | "publish"
  | "sections";

export type EditorUpdate = (patch: Partial<Invitation>, coalesceKey?: string) => void;

export interface PanelProps {
  invitation: Invitation;
  update: EditorUpdate;
  saveNow: () => Promise<Invitation | null>;
  category: CategoryId;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
  group: "Content" | "Design" | "Experience" | "Publish";
}
