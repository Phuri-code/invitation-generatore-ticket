"use client";

import { useMemo, useState } from "react";
import { TemplateCard } from "@/components/templates/TemplateArt";
import { TEMPLATES } from "@/lib/templates";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Traditional", "Luxury", "Romantic", "Modern"] as const;

export function TemplateBrowser() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const templates = useMemo(
    () => (category === "All" ? TEMPLATES : TEMPLATES.filter((template) => template.category === category)),
    [category],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-semibold transition",
              category === item
                ? "border-ink bg-ink text-cream"
                : "border-black/10 bg-white text-ink/60 hover:border-ink/30 hover:text-ink",
            )}
          >
            {item}
          </button>
        ))}
        <span className="ml-auto text-xs text-ink/40">{templates.length} designs</span>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
