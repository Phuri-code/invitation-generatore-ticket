import { TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/types/invitation";

/** Resolve a template id from untrusted query input, falling back to Royal Khmer. */
export function resolveTemplateId(value: string | undefined | null): TemplateId {
  return TEMPLATES.find((item) => item.id === value)?.id ?? "royal-khmer";
}
