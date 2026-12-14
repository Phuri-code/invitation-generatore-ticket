"use client";

import { useRef, useState } from "react";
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
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImagePlus, Loader2, Star, Trash2, Upload } from "lucide-react";
import type { GalleryPhoto } from "@/types/invitation";
import { deleteUploadedFile, uploadToServer } from "@/lib/client-upload";
import { cn } from "@/lib/utils";

interface PhotoManagerProps {
  photos: GalleryPhoto[];
  coverPhoto: string;
  onChange: (photos: GalleryPhoto[]) => void;
  onSetCover: (url: string) => void;
}

function SortablePhoto({
  photo,
  onCaption,
  onFocalPoint,
  onDelete,
  onReplace,
  onSetCover,
  isCover,
}: {
  photo: GalleryPhoto;
  onCaption: (caption: string) => void;
  onFocalPoint: (focalPoint: GalleryPhoto["focalPoint"]) => void;
  onDelete: () => void;
  onReplace: (url: string) => void;
  onSetCover: () => void;
  isCover: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: photo.id,
  });
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);

  const replace = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadToServer(file, "image");
      onReplace(uploaded.url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group relative rounded-xl border border-black/[0.08] bg-white p-1.5",
        isDragging && "z-20 opacity-70 shadow-lift",
      )}
    >
      <div className="relative overflow-hidden rounded-lg bg-black/5">
        <img src={photo.url} alt={photo.caption || "Gallery photograph"} className="aspect-square w-full object-cover" />
        <div className="absolute inset-0 flex items-start justify-between p-1.5 opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="flex h-6 w-6 cursor-grab items-center justify-center rounded-md bg-black/50 text-white active:cursor-grabbing"
            aria-label="Drag to reorder photograph"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onSetCover}
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-md",
              isCover ? "bg-gold-400 text-[#2a2113]" : "bg-black/50 text-white hover:bg-black/70",
            )}
            title="Set as cover photograph"
          >
            <Star className={cn("h-3.5 w-3.5", isCover && "fill-current")} />
          </button>
        </div>
        {isCover && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-gold-400 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-[#2a2113]">
            Cover
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Loader2 className="h-5 w-5 animate-spin text-white" />
          </span>
        )}
      </div>

      <input
        value={photo.caption}
        onChange={(event) => onCaption(event.target.value)}
        placeholder="Caption (optional)"
        maxLength={240}
        className="mt-1.5 w-full rounded-md border-0 bg-transparent px-1 py-0.5 text-[10px] text-ink/70 outline-none placeholder:text-ink/25 focus:bg-black/[0.03]"
      />

      <select
        value={photo.focalPoint ?? "center"}
        onChange={(event) => onFocalPoint(event.target.value as GalleryPhoto["focalPoint"])}
        className="mt-0.5 w-full rounded-md border border-black/[0.06] bg-[#faf8f4] px-1.5 py-1 text-[9px] text-ink/55 outline-none"
        aria-label={`Image position for ${photo.caption || "photograph"}`}
      >
        <option value="center">Position · centre</option>
        <option value="top">Position · top</option>
        <option value="bottom">Position · bottom</option>
      </select>

      <div className="mt-1 flex gap-1">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex flex-1 items-center justify-center gap-1 rounded-md border border-black/10 py-1 text-[9px] font-medium text-ink/55 hover:bg-black/[0.03]"
        >
          <Upload className="h-3 w-3" /> Replace
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex flex-1 items-center justify-center gap-1 rounded-md border border-black/10 py-1 text-[9px] font-medium text-wine-700 hover:bg-wine-50"
        >
          <Trash2 className="h-3 w-3" /> Delete
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => void replace(event.target.files?.[0])}
      />
    </div>
  );
}

export function PhotoManager({ photos, coverPhoto, onChange, onSetCover }: PhotoManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const ordered = [...photos].sort((a, b) => a.order - b.order);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    const additions: GalleryPhoto[] = [];
    try {
      for (const file of Array.from(files).slice(0, 20)) {
        if (photos.length + additions.length >= 60) {
          setError("You can add up to 60 photographs.");
          break;
        }
        const uploaded = await uploadToServer(file, "image");
        additions.push({
          id: crypto.randomUUID(),
          url: uploaded.url,
          caption: "",
          order: ordered.length + additions.length,
        });
      }
      if (additions.length) onChange([...ordered, ...additions].map((photo, index) => ({ ...photo, order: index })));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ordered.findIndex((photo) => photo.id === active.id);
    const newIndex = ordered.findIndex((photo) => photo.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onChange(arrayMove(ordered, oldIndex, newIndex).map((photo, index) => ({ ...photo, order: index })));
  };

  const update = (id: string, patch: Partial<GalleryPhoto>) => {
    onChange(ordered.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)));
  };

  const remove = async (photo: GalleryPhoto) => {
    if (!window.confirm("Remove this photograph from the invitation?")) return;
    onChange(ordered.filter((item) => item.id !== photo.id).map((item, index) => ({ ...item, order: index })));
    // Let auto-save persist the removal first, then clean up the file safely.
    setTimeout(() => void deleteUploadedFile(photo.url), 2200);
  };

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void uploadFiles(event.dataTransfer.files);
        }}
        className={cn(
          "rounded-2xl border border-dashed p-5 text-center transition",
          dragging ? "border-gold-500 bg-gold-50" : "border-black/15 bg-[#faf7f1]",
        )}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center gap-1.5"
        >
          {busy ? (
            <Loader2 className="h-6 w-6 animate-spin text-gold-700" />
          ) : (
            <ImagePlus className="h-6 w-6 text-gold-700" />
          )}
          <span className="text-xs font-semibold text-ink/70">
            {busy ? "Uploading your photographs…" : "Drop photographs here, or browse"}
          </span>
          <span className="text-[10px] text-ink/35">JPG, PNG, WEBP · up to 8 MB each · multiple allowed</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(event) => void uploadFiles(event.target.files)}
        />
      </div>

      {error && <p className="mt-2 rounded-lg bg-wine-50 px-3 py-2 text-[10px] text-wine-700">{error}</p>}

      {ordered.length > 0 && (
        <>
          <p className="mt-3 text-[10px] text-ink/40">
            Drag the handle to reorder. The star sets your cover photograph.
          </p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={ordered.map((photo) => photo.id)} strategy={rectSortingStrategy}>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {ordered.map((photo) => (
                  <SortablePhoto
                    key={photo.id}
                    photo={photo}
                    isCover={coverPhoto === photo.url}
                    onCaption={(caption) => update(photo.id, { caption })}
                    onFocalPoint={(focalPoint) => update(photo.id, { focalPoint })}
                    onDelete={() => void remove(photo)}
                    onReplace={(url) => update(photo.id, { url })}
                    onSetCover={() => onSetCover(photo.url)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </>
      )}
    </div>
  );
}
