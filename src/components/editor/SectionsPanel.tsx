"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical, RotateCcw } from "lucide-react";
import type { InvitationSection, SectionType } from "@/types/invitation";
import { SECTION_LABELS, SECTION_ORDER } from "@/lib/templates";
import { cn } from "@/lib/utils";

function SortableSection({
  section,
  onToggle,
  onTitle,
}: {
  section: InvitationSection;
  onToggle: () => void;
  onTitle: (title: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });
  const label = SECTION_LABELS[section.type as SectionType] ?? { en: section.type, km: "" };

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "rounded-xl border border-black/[0.08] bg-white p-2.5",
        isDragging && "z-20 opacity-80 shadow-lift",
        !section.isVisible && "opacity-55",
      )}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab rounded p-1 text-ink/25 hover:text-ink/60 active:cursor-grabbing"
          aria-label={`Drag ${label.en} section`}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-ink/80">{label.en}</p>
          <p className="truncate font-khmer text-[9px] text-ink/35">{label.km}</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-full border transition",
            section.isVisible
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-black/10 bg-black/[0.03] text-ink/35",
          )}
          aria-label={section.isVisible ? `Hide ${label.en}` : `Show ${label.en}`}
          title={section.isVisible ? "Visible to guests" : "Hidden"}
        >
          {section.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        </button>
      </div>
      <input
        value={section.title}
        onChange={(event) => onTitle(event.target.value)}
        placeholder={`Custom heading (default: ${label.en})`}
        maxLength={160}
        className="mt-2 w-full rounded-md border border-black/[0.06] bg-[#faf8f4] px-2 py-1.5 text-[10px] text-ink/70 outline-none placeholder:text-ink/25 focus:border-gold-400"
      />
    </div>
  );
}

export function SectionsPanel({
  sections,
  onChange,
}: {
  sections: InvitationSection[];
  onChange: (sections: InvitationSection[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ordered = [...sections].sort((a, b) => a.displayOrder - b.displayOrder);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ordered.findIndex((section) => section.id === active.id);
    const newIndex = ordered.findIndex((section) => section.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onChange(
      arrayMove(ordered, oldIndex, newIndex).map((section, index) => ({
        ...section,
        displayOrder: index,
      })),
    );
  };

  const resetOrder = () => {
    onChange(
      ordered
        .slice()
        .sort(
          (a, b) =>
            SECTION_ORDER.indexOf(a.type) - SECTION_ORDER.indexOf(b.type),
        )
        .map((section, index) => ({ ...section, displayOrder: index })),
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-ink/40">Drag to change the order guests scroll through.</p>
        <button
          type="button"
          onClick={resetOrder}
          className="inline-flex items-center gap-1 rounded-full border border-black/10 px-2.5 py-1 text-[9px] font-medium text-ink/50 hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" /> Default order
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ordered.map((section) => section.id)} strategy={verticalListSortingStrategy}>
          <div className="mt-3 space-y-2">
            {ordered.map((section) => (
              <SortableSection
                key={section.id}
                section={section}
                onToggle={() =>
                  onChange(
                    ordered.map((item) =>
                      item.id === section.id ? { ...item, isVisible: !item.isVisible } : item,
                    ),
                  )
                }
                onTitle={(title) =>
                  onChange(ordered.map((item) => (item.id === section.id ? { ...item, title } : item)))
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
