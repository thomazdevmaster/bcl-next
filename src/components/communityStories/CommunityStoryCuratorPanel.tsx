"use client";

import { useMemo, useState } from "react";

import { PostBlockFields } from "@/components/blog/PostBlockFields";
import { PostBlocks } from "@/components/blog/PostBlocks";
import { PostStructure, blockKindLabel } from "@/components/blog/PostStructure";
import {
  communityStoryRejectedSurfaceClass,
  communityStoryRejectedTextClass,
} from "@/domains/communityStories/communityStorySurfaces";
import { availableAuthorPhotosForLayout } from "@/domains/communityStories/curatorContent";
import type { CuratedStoryImage } from "@/domains/communityStories/types";
import { createBlock } from "@/domains/media/blocks";
import { withoutFrames } from "@/domains/media/frame";
import type { PostBlock } from "@/domains/media/types";

export function CommunityStoryCuratorPanel({
  blocks,
  images,
  onBlocksChange,
  onImagesChange,
  onError,
}: {
  blocks: PostBlock[];
  images: CuratedStoryImage[];
  onBlocksChange: (next: PostBlock[]) => void;
  onImagesChange: (next: CuratedStoryImage[]) => void;
  onError: (message: string) => void;
}) {
  const [openBlockId, setOpenBlockId] = useState<string | null>(null);

  const sparePhotos = useMemo(
    () => availableAuthorPhotosForLayout(blocks, images),
    [blocks, images],
  );

  function updateBlocks(next: PostBlock[]) {
    onBlocksChange(next);
  }

  function patchImageReview(blockId: string, patch: Partial<CuratedStoryImage>) {
    onImagesChange(
      images.map((entry) =>
        entry.block.id === blockId ? { ...entry, ...patch } : entry,
      ),
    );
  }

  function imageReviewFor(blockId: string): CuratedStoryImage | undefined {
    return images.find((entry) => entry.block.id === blockId);
  }

  function insertBlock(
    type: PostBlock["type"],
    imageFrom?: CuratedStoryImage,
    asSection = false,
  ) {
    const created =
      type === "image" && imageFrom
        ? { ...imageFrom.block }
        : asSection && imageFrom
          ? {
              ...createBlock("section", blocks),
              src: imageFrom.block.src,
              alt: imageFrom.block.alt,
              caption: imageFrom.block.caption,
              size: imageFrom.block.size,
            }
          : createBlock(type, blocks);
    const openIndex = blocks.findIndex((block) => block.id === openBlockId);
    const at = openIndex >= 0 ? openIndex + 1 : blocks.length;
    const next = blocks.slice();
    next.splice(at, 0, created);
    updateBlocks(next);
    setOpenBlockId(created.id);
  }

  function removeBlock(id: string) {
    if (blocks.length <= 1) return;
    updateBlocks(blocks.filter((block) => block.id !== id));
    if (openBlockId === id) setOpenBlockId(null);
  }

  function reviewFooterFor(block: PostBlock) {
    if (block.type !== "image" && block.type !== "section") return null;
    if (block.type === "section" && !block.src) return null;
    const review = imageReviewFor(block.id);
    if (!review) return null;
    return (
      <CuratorImageReviewFooter
        entry={review}
        onChange={(patch) => patchImageReview(block.id, patch)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm text-[var(--muted)]">
        Organize texto e fotos como no blog: reordene blocos, crie seções com imagem
        e texto lado a lado e use a prévia para diagramar no espaço. Fotos rejeitadas
        saem da publicação, mas o autor recebe o motivo.
      </p>

      <section aria-labelledby="curator-structure-heading">
        <h3 id="curator-structure-heading" className="text-lg font-semibold">
          Estrutura do relato
        </h3>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {blocks.length} {blocks.length === 1 ? "bloco" : "blocos"}. O novo bloco
          entra depois do que estiver aberto.
        </p>
        <div className="mt-3">
          <PostStructure
            blocks={blocks}
            openId={openBlockId}
            onOpen={setOpenBlockId}
            onReorder={updateBlocks}
            onRemove={removeBlock}
          >
            {(block) => (
              <PostBlockFields
                block={block}
                lockMediaSources
                onChange={(next) =>
                  updateBlocks(blocks.map((item) => (item.id === block.id ? next : item)))
                }
                onError={onError}
                footer={reviewFooterFor(block)}
              />
            )}
          </PostStructure>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {(["text", "section"] as const).map((type) => (
          <button
            key={type}
            type="button"
            className="btn-outline-primary min-h-11 px-4 text-sm"
            onClick={() => insertBlock(type)}
          >
            Adicionar {blockKindLabel(type).toLowerCase()}
          </button>
        ))}
        {sparePhotos.length > 0 ? (
          <>
            <PhotoInsertSelect
              label="Inserir foto do relato"
              photos={sparePhotos}
              onPick={(entry) => insertBlock("image", entry)}
            />
            <PhotoInsertSelect
              label="Seção com foto do relato"
              photos={sparePhotos}
              onPick={(entry) => insertBlock("section", entry, true)}
            />
          </>
        ) : null}
      </div>

      {images.some((entry) => entry.rejected) ? (
        <section aria-label="Fotos rejeitadas fora do fluxo" className="rounded-2xl border border-[var(--border)] p-4">
          <h3 className="text-sm font-medium">Fotos rejeitadas</h3>
          <ul className="mt-2 space-y-2 text-sm text-[var(--muted)]">
            {images
              .filter((entry) => entry.rejected)
              .map((entry) => (
                <li key={entry.block.id}>
                  <span className={communityStoryRejectedTextClass}>Rejeitada</span>
                  {": "}
                  {entry.block.alt || entry.block.id}
                  {entry.rejectionReason ? ` — ${entry.rejectionReason}` : null}
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      <section className="border-t border-[var(--border)] pt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">Prévia da publicação</h3>
            <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">
              Arraste blocos para colocá-los lado a lado, como no editor do blog. A
              legenda fica abaixo da imagem.
            </p>
          </div>
          {blocks.some((block) => block.frame) ? (
            <button
              type="button"
              className="btn-outline-primary min-h-11 px-4 text-sm"
              onClick={() => updateBlocks(withoutFrames(blocks))}
            >
              Restaurar fluxo
            </button>
          ) : null}
        </div>
        <PostBlocks blocks={blocks} arrange onArrange={updateBlocks} />
      </section>
    </div>
  );
}

function PhotoInsertSelect({
  label,
  photos,
  onPick,
}: {
  label: string;
  photos: CuratedStoryImage[];
  onPick: (entry: CuratedStoryImage) => void;
}) {
  return (
    <label className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm">
      <span className="font-medium">{label}</span>
      <select
        className="min-h-10 max-w-[14rem] rounded-lg border border-[var(--border)] bg-[var(--input)] px-2"
        defaultValue=""
        aria-label={label}
        onChange={(event) => {
          const src = event.target.value;
          event.target.value = "";
          if (!src) return;
          const entry = photos.find((item) => item.block.src === src);
          if (entry) onPick(entry);
        }}
      >
        <option value="">Selecione…</option>
        {photos.map((entry) => (
          <option key={entry.block.id} value={entry.block.src}>
            {entry.block.alt?.trim() || `Foto ${entry.block.id}`}
          </option>
        ))}
      </select>
    </label>
  );
}

function CuratorImageReviewFooter({
  entry,
  onChange,
}: {
  entry: CuratedStoryImage;
  onChange: (patch: Partial<CuratedStoryImage>) => void;
}) {
  const [draftReason, setDraftReason] = useState(entry.rejectionReason);
  const [editingReject, setEditingReject] = useState(false);

  function confirmReject() {
    const reason = draftReason.trim();
    if (!reason) return;
    onChange({ rejected: true, rejectionReason: reason });
    setEditingReject(false);
  }

  function restore() {
    setDraftReason("");
    setEditingReject(false);
    onChange({ rejected: false, rejectionReason: "" });
  }

  return (
    <div
      className={`mt-4 rounded-xl border p-3 ${
        entry.rejected
          ? communityStoryRejectedSurfaceClass
          : "border-[var(--border)] bg-[var(--surface)]"
      }`}
    >
      {entry.rejected ? (
        <CuratorRejectSummary
          reason={entry.rejectionReason}
          onRestore={restore}
        />
      ) : editingReject ? (
        <CuratorRejectForm
          blockId={entry.block.id}
          draftReason={draftReason}
          onDraftChange={setDraftReason}
          onCancel={() => {
            setEditingReject(false);
            setDraftReason(entry.rejectionReason);
          }}
          onConfirm={confirmReject}
        />
      ) : (
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--destructive)] px-4 text-sm font-medium text-[var(--destructive)]"
          onClick={() => {
            setDraftReason(entry.rejectionReason);
            setEditingReject(true);
          }}
        >
          Rejeitar foto
        </button>
      )}
    </div>
  );
}

function CuratorRejectSummary({
  reason,
  onRestore,
}: {
  reason: string;
  onRestore: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className={`text-sm font-medium ${communityStoryRejectedTextClass}`}>
        Foto rejeitada — não entra na publicação
      </p>
      {reason ? (
        <p className="text-sm text-[var(--muted)]">
          <strong className="text-[var(--foreground)]">Motivo:</strong> {reason}
        </p>
      ) : null}
      <button
        type="button"
        className="inline-flex min-h-11 items-center justify-center self-start rounded-xl border border-[var(--border)] px-4 text-sm font-medium"
        onClick={onRestore}
      >
        Incluir na publicação
      </button>
    </div>
  );
}

function CuratorRejectForm({
  blockId,
  draftReason,
  onDraftChange,
  onCancel,
  onConfirm,
}: {
  blockId: string;
  draftReason: string;
  onDraftChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium" htmlFor={`reject-${blockId}`}>
        Motivo da rejeição
      </label>
      <textarea
        id={`reject-${blockId}`}
        rows={3}
        className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm"
        value={draftReason}
        onChange={(event) => onDraftChange(event.target.value)}
        placeholder="Explique por que esta foto não pode ser publicada."
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-medium"
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={!draftReason.trim()}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--destructive)] px-4 text-sm font-medium text-[var(--destructive)] disabled:opacity-50"
          onClick={onConfirm}
        >
          Confirmar rejeição
        </button>
      </div>
    </div>
  );
}