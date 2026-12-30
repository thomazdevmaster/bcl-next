"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { CommunityStoryCardCoverPicker } from "@/components/communityStories/CommunityStoryCardCoverPicker";
import { CommunityStoryCurationActions } from "@/components/communityStories/CommunityStoryCurationActions";
import { CommunityStoryCuratorPanel } from "@/components/communityStories/CommunityStoryCuratorPanel";
import { CommunityStoryStatusBadge } from "@/components/communityStories/CommunityStoryStatusBadge";
import { CuratorLeaveDialog } from "@/components/communityStories/CuratorLeaveDialog";
import {
  CommunityStoriesAlert,
  CommunityStoriesGestaoHeader,
  CommunityStoriesGestaoPage,
} from "@/components/communityStories/CommunityStoriesLayout";
import {
  communityStoryContentPanelClass,
  communityStoryNotePanelClass,
} from "@/components/communityStories/communityStoryCardStyles";
import { DomainGuard } from "@/components/domain/DomainGuard";
import { MusicLoader } from "@/components/MusicLoader";
import {
  getCurationCommunityStory,
  patchCurationCommunityStory,
  rejectCommunityStory,
  requestAuthorCorrectionCommunityStory,
  sendCommunityStoryForAuthorApproval,
} from "@/domains/communityStories/api";
import {
  coverImageCandidates,
  isCardCoverInCandidates,
  resolveCardCoverForSave,
} from "@/domains/communityStories/cardCover";
import {
  composeCuratedSnapshotContent,
  formatRejectedImagesMessage,
  initialCuratedFromStory,
  syncImageReviewsWithBlocks,
} from "@/domains/communityStories/curatorContent";
import { serializeCuratorFormState } from "@/domains/communityStories/curatorFormState";
import type { CommunityStory, CuratedStoryImage } from "@/domains/communityStories/types";
import type { PostBlock } from "@/domains/media/types";
import { notifyPendenciesChanged } from "@/domains/pendencies/types";
import { failureMessage } from "@/lib/userMessages";

const LIST_HREF = "/gestao/communityStories";

export default function GestaoCommunityStoryDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const storyId = Number(params?.id);
  const [story, setStory] = useState<CommunityStory | null>(null);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [note, setNote] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [correctionMessage, setCorrectionMessage] = useState("");
  const [curatedBlocks, setCuratedBlocks] = useState<PostBlock[]>([]);
  const [curatedImages, setCuratedImages] = useState<CuratedStoryImage[]>([]);
  const [cardCoverSrc, setCardCoverSrc] = useState<string | null>(null);
  const [savedBaseline, setSavedBaseline] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);

  const formSnapshot = useMemo(
    () =>
      serializeCuratorFormState({
        title,
        excerpt,
        note,
        cardCoverSrc,
        curatedBlocks,
        curatedImages,
      }),
    [title, excerpt, note, cardCoverSrc, curatedBlocks, curatedImages],
  );

  const coverCandidates = useMemo(
    () => coverImageCandidates(curatedBlocks, curatedImages),
    [curatedBlocks, curatedImages],
  );

  function buildCuratedSnapshot() {
    const { blocks, mediaReviews } = composeCuratedSnapshotContent(
      curatedBlocks,
      curatedImages,
    );
    const cover = resolveCardCoverForSave(
      curatedBlocks,
      curatedImages,
      cardCoverSrc,
    );
    return {
      title,
      excerpt,
      blocks,
      mediaReviews,
      ...(cover ? { cardCoverSrc: cover } : {}),
    };
  }

  const isDirty = savedBaseline !== "" && formSnapshot !== savedBaseline;

  function applyFormFromStory(row: CommunityStory) {
    const fields = {
      title: row.curatedSnapshot?.title ?? row.title,
      excerpt: row.curatedSnapshot?.excerpt ?? row.excerpt,
      note: row.internalCuratorNote ?? "",
      cardCoverSrc: row.curatedSnapshot?.cardCoverSrc?.trim() || null,
      curatedBlocks: [] as PostBlock[],
      curatedImages: [] as CuratedStoryImage[],
    };
    const curated = initialCuratedFromStory(
      row.authorSnapshot,
      row.curatedSnapshot,
    );
    fields.curatedBlocks = curated.blocks;
    fields.curatedImages = curated.images;
    setTitle(fields.title);
    setExcerpt(fields.excerpt);
    setNote(fields.note);
    setCardCoverSrc(fields.cardCoverSrc);
    setCuratedBlocks(fields.curatedBlocks);
    setCuratedImages(fields.curatedImages);
    setSavedBaseline(serializeCuratorFormState(fields));
  }

  function load() {
    if (!Number.isFinite(storyId)) return Promise.resolve();
    return getCurationCommunityStory(storyId)
      .then((row) => {
        setStory(row);
        applyFormFromStory(row);
      })
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar o relato.")),
      );
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [storyId]);

  async function run(action: () => Promise<CommunityStory>) {
    setBusy(true);
    setError(null);
    try {
      const updated = await action();
      setStory(updated);
      notifyPendenciesChanged();
      return true;
    } catch (caught: unknown) {
      setError(failureMessage(caught, "Não foi possível concluir a ação."));
      return false;
    } finally {
      setBusy(false);
    }
  }

  function validateRejectedPhotos(): boolean {
    const rejectedWithoutReason = curatedImages.find(
      (entry) => entry.rejected && !entry.rejectionReason.trim(),
    );
    if (rejectedWithoutReason) {
      setError("Informe o motivo de cada foto rejeitada antes de continuar.");
      return false;
    }
    return true;
  }

  async function saveCurated(): Promise<boolean> {
    if (!story) return false;
    if (!validateRejectedPhotos()) return false;
    const ok = await run(async () => {
      const updated = await patchCurationCommunityStory(story.id, {
        internalCuratorNote: note,
        curatedSnapshot: buildCuratedSnapshot(),
      });
      applyFormFromStory(updated);
      return updated;
    });
    return ok;
  }

  function requestClose() {
    if (isDirty) {
      setLeaveOpen(true);
      return;
    }
    router.push(LIST_HREF);
  }

  return (
    <DomainGuard resource="community_stories" action="update">
      <CommunityStoriesGestaoPage className="pb-8">
        {loading ? (
          <MusicLoader label="Carregando…" />
        ) : !story ? (
          <>
            <CommunityStoriesGestaoHeader
              title="Relato"
              backHref={LIST_HREF}
              backLabel="Curadoria de relatos"
            />
            <CommunityStoriesAlert>
              {error ?? "Relato não encontrado."}
            </CommunityStoriesAlert>
          </>
        ) : (
          <>
            <CommunityStoriesGestaoHeader
              title={story.title}
              description={story.authorName ?? `Autor #${story.authorUserId}`}
              backHref={LIST_HREF}
              backLabel="Curadoria de relatos"
            />
            <div className="flex flex-wrap items-center gap-2">
              <CommunityStoryStatusBadge status={story.status} />
              {isDirty ? (
                <span className="text-xs font-medium text-[var(--warning)]">
                  Alterações não salvas
                </span>
              ) : null}
            </div>

            {story.authorFeedback ? (
              <p className={communityStoryNotePanelClass}>
                <strong className="text-[var(--foreground)]">
                  {story.status === "revision_requested"
                    ? "Correção pedida ao autor:"
                    : "Pedido do autor:"}
                </strong>{" "}
                <span className="whitespace-pre-wrap">{story.authorFeedback}</span>
              </p>
            ) : null}

            <section
              className={`${communityStoryContentPanelClass} flex flex-col gap-4`}
            >
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                Curadoria
              </h2>
              <label className="text-sm font-medium" htmlFor="curated-title">
                Título
              </label>
              <input
                id="curated-title"
                className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
              <label className="text-sm font-medium" htmlFor="curated-excerpt">
                Resumo
              </label>
              <textarea
                id="curated-excerpt"
                rows={3}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm"
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
              />
              <label className="text-sm font-medium" htmlFor="curator-note">
                Nota interna
              </label>
              <textarea
                id="curator-note"
                rows={2}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <CommunityStoryCuratorPanel
                blocks={curatedBlocks}
                images={curatedImages}
                onBlocksChange={(next) => {
                  setCuratedBlocks(next);
                  setCuratedImages((current) => {
                    const synced = syncImageReviewsWithBlocks(next, current);
                    setCardCoverSrc((cover) =>
                      cover && !isCardCoverInCandidates(cover, next, synced)
                        ? null
                        : cover,
                    );
                    return synced;
                  });
                }}
                onImagesChange={(current) => {
                  setCuratedImages(current);
                  setCardCoverSrc((cover) =>
                    cover &&
                    !isCardCoverInCandidates(cover, curatedBlocks, current)
                      ? null
                      : cover,
                  );
                }}
                onError={setError}
              />
              <CommunityStoryCardCoverPicker
                candidates={coverCandidates}
                value={cardCoverSrc}
                onChange={setCardCoverSrc}
              />
            </section>

            {error ? <CommunityStoriesAlert>{error}</CommunityStoriesAlert> : null}

            <CommunityStoryCurationActions
              status={story.status}
              busy={busy}
              correctionMessage={correctionMessage}
              onCorrectionMessageChange={setCorrectionMessage}
              canSendCorrection={Boolean(correctionMessage.trim())}
              onSave={() => void saveCurated()}
              onSendForApproval={() =>
                void run(() => sendCommunityStoryForAuthorApproval(story.id))
              }
              onSendCorrection={() =>
                void run(async () => {
                  if (!validateRejectedPhotos()) {
                    throw new Error(
                      "Informe o motivo de cada foto rejeitada antes de pedir correção.",
                    );
                  }
                  const curatedSnapshot = buildCuratedSnapshot();
                  await patchCurationCommunityStory(story.id, {
                    internalCuratorNote: note,
                    curatedSnapshot,
                  });
                  const photoNotes = formatRejectedImagesMessage(curatedImages);
                  const base = correctionMessage.trim();
                  const message = photoNotes
                    ? photoNotes + (base ? `\n\n${base}` : "")
                    : base;
                  const updated = await requestAuthorCorrectionCommunityStory(
                    story.id,
                    message,
                    curatedSnapshot.mediaReviews,
                  );
                  setCorrectionMessage("");
                  applyFormFromStory(updated);
                  return updated;
                })
              }
              rejectReason={rejectReason}
              onRejectReasonChange={setRejectReason}
              onReject={() =>
                void run(async () => {
                  const updated = await rejectCommunityStory(
                    story.id,
                    rejectReason.trim(),
                  );
                  setRejectReason("");
                  return updated;
                })
              }
              onClose={requestClose}
            />
          </>
        )}
      </CommunityStoriesGestaoPage>

      <CuratorLeaveDialog
        open={leaveOpen}
        busy={busy}
        onStay={() => setLeaveOpen(false)}
        onDiscard={() => {
          setLeaveOpen(false);
          router.push(LIST_HREF);
        }}
        onSaveAndLeave={() =>
          void (async () => {
            const ok = await saveCurated();
            if (ok) {
              setLeaveOpen(false);
              router.push(LIST_HREF);
            }
          })()
        }
      />
    </DomainGuard>
  );
}