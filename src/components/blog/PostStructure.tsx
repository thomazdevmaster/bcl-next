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
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type ReactNode } from "react";

import { plainTextFromHtml } from "@/domains/media/richText";
import type { PostBlock } from "@/domains/media/types";

export function blockKindLabel(type: PostBlock["type"]): string {
  if (type === "text") return "Texto";
  if (type === "section") return "Seção";
  if (type === "image") return "Foto";
  if (type === "album") return "Álbum";
  if (type === "video") return "Vídeo";
  return "Áudio";
}

export function blockSummary(block: PostBlock): string {
  const text = (() => {
    if (block.type === "text") return plainTextFromHtml(block.text);
    if (block.type === "section") {
      return block.caption || block.alt || plainTextFromHtml(block.text);
    }
    if (block.type === "image") return block.caption || block.alt;
    if (block.type === "album") {
      return block.caption || (block.images.length ? `${block.images.length} fotos` : "");
    }
    if (block.type === "video") {
      return block.caption || (block.youtubeId ? "YouTube" : block.src ? "Arquivo de vídeo" : "");
    }
    return block.title;
  })().replace(/\s+/g, " ").trim();
  return text || "Vazio";
}

export function PostStructure({
  blocks,
  openId,
  onOpen,
  onReorder,
  onRemove,
  children,
}: {
  blocks: PostBlock[];
  openId: string | null;
  onOpen: (id: string | null) => void;
  onReorder: (blocks: PostBlock[]) => void;
  onRemove: (id: string) => void;
  children: (block: PostBlock) => ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = blocks.findIndex((block) => block.id === active.id);
    const to = blocks.findIndex((block) => block.id === over.id);
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(blocks, from, to));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
        <ol className="space-y-2" aria-label="Estrutura do post">
          {blocks.map((block, index) => (
            <StructureRow
              key={block.id}
              block={block}
              index={index}
              total={blocks.length}
              open={block.id === openId}
              onOpen={() => onOpen(block.id === openId ? null : block.id)}
              onMove={(direction) => {
                const target = index + direction;
                if (target < 0 || target >= blocks.length) return;
                onReorder(arrayMove(blocks, index, target));
              }}
              onRemove={() => onRemove(block.id)}
            >
              {children(block)}
            </StructureRow>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function StructureRow({
  block,
  index,
  total,
  open,
  onOpen,
  onMove,
  onRemove,
  children,
}: {
  block: PostBlock;
  index: number;
  total: number;
  open: boolean;
  onOpen: () => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const kind = blockKindLabel(block.type);
  const name = `${kind} ${index + 1}`;
  const summary = blockSummary(block);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 ${isDragging ? "z-10 opacity-80" : ""}`}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 cursor-grab items-center justify-center rounded-xl text-[var(--muted)] touch-none active:cursor-grabbing"
          aria-label={`Arrastar ${name}`}
          {...attributes}
          {...listeners}
        >
          <span className="material-icons" aria-hidden>
            drag_indicator
          </span>
        </button>
        <button
          type="button"
          className="min-h-11 min-w-0 flex-1 rounded-xl px-2 py-1 text-left"
          aria-expanded={open}
          onClick={onOpen}
        >
          <span className="block text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            {index + 1} · {kind}
          </span>
          <span className="block truncate text-sm" title={summary}>
            {summary}
          </span>
        </button>
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center"
          aria-label={`Subir ${name}`}
          disabled={index === 0}
          onClick={() => onMove(-1)}
        >
          <span className="material-icons" aria-hidden>
            arrow_upward
          </span>
        </button>
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center"
          aria-label={`Descer ${name}`}
          disabled={index === total - 1}
          onClick={() => onMove(1)}
        >
          <span className="material-icons" aria-hidden>
            arrow_downward
          </span>
        </button>
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--destructive)]"
          aria-label={`Remover ${name}`}
          disabled={total <= 1}
          onClick={onRemove}
        >
          <span className="material-icons" aria-hidden>
            delete
          </span>
        </button>
      </div>
      {open ? <div className="mt-2 border-t border-[var(--border)] px-2 pt-3">{children}</div> : null}
    </li>
  );
}
