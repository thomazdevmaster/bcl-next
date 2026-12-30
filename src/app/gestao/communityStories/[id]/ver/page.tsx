"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PostBlocks } from "@/components/blog/PostBlocks";
import { CommunityStoryStatusBadge } from "@/components/communityStories/CommunityStoryStatusBadge";
import {
  CommunityStoriesAlert,
  CommunityStoriesGestaoHeader,
  CommunityStoriesGestaoPage,
  CommunityStoriesInlineLink,
} from "@/components/communityStories/CommunityStoriesLayout";
import {
  communityStoryCardActionIconClass,
  communityStoryCardActionLinkClass,
  communityStoryContentPanelClass,
  communityStoryNotePanelClass,
} from "@/components/communityStories/communityStoryCardStyles";
import { DomainGuard } from "@/components/domain/DomainGuard";
import { MusicLoader } from "@/components/MusicLoader";
import { getCurationCommunityStory } from "@/domains/communityStories/api";
import { resolveSnapshotBlocks } from "@/domains/communityStories/curatorContent";
import {
  communityStoryRejectedSurfaceClass,
  communityStoryRejectedTextClass,
} from "@/domains/communityStories/communityStorySurfaces";
import type { CommunityStory } from "@/domains/communityStories/types";
import { readBlocks } from "@/domains/media/blocks";
import { failureMessage } from "@/lib/userMessages";

export default function GestaoCommunityStoryViewPage() {
  const params = useParams<{ id: string }>();
  const storyId = Number(params?.id);
  const [story, setStory] = useState<CommunityStory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isFinite(storyId)) {
      setError("Relato inválido.");
      setLoading(false);
      return;
    }
    getCurationCommunityStory(storyId)
      .then(setStory)
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar o relato.")),
      )
      .finally(() => setLoading(false));
  }, [storyId]);

  const blocks =
    story?.status === "published"
      ? readBlocks({
          body: "",
          blocks: story.curatedSnapshot?.blocks,
        })
      : story
        ? resolveSnapshotBlocks(story.authorSnapshot)
        : [];

  return (
    <DomainGuard resource="community_stories" action="read">
      <CommunityStoriesGestaoPage>
        <CommunityStoriesGestaoHeader
          title={story?.title ?? "Relato"}
          description={
            story
              ? (story.authorName ?? `Autor #${story.authorUserId}`)
              : undefined
          }
          backHref="/gestao/communityStories"
          backLabel="Curadoria de relatos"
        />
        {loading ? (
          <MusicLoader label="Carregando…" />
        ) : !story ? (
          <CommunityStoriesAlert>{error ?? "Relato não encontrado."}</CommunityStoriesAlert>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <CommunityStoryStatusBadge status={story.status} />
            </div>
            {story.authorFeedback ? (
              <p className={communityStoryNotePanelClass}>
                <strong className="text-[var(--foreground)]">
                  Pedido da curadoria ao autor:
                </strong>{" "}
                <span className="whitespace-pre-wrap">{story.authorFeedback}</span>
              </p>
            ) : null}
            {story.rejectionReason ? (
              <p className={`${communityStoryRejectedSurfaceClass} p-4 text-sm`}>
                <strong className={communityStoryRejectedTextClass}>
                  Motivo da não publicação:
                </strong>{" "}
                {story.rejectionReason}
              </p>
            ) : null}
            <article className={communityStoryContentPanelClass}>
              <PostBlocks blocks={blocks} />
            </article>
            {story.status === "published" && story.slug ? (
              <Link
                href={`/communityStories/${story.slug}`}
                className={`${communityStoryCardActionLinkClass} mt-0`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir versão pública
                <span className={communityStoryCardActionIconClass} aria-hidden>
                  open_in_new
                </span>
              </Link>
            ) : null}
            <CommunityStoriesInlineLink
              href={`/gestao/communityStories/${story.id}`}
              className="inline-flex min-h-11 items-center"
            >
              Ir para curadoria
            </CommunityStoriesInlineLink>
          </>
        )}
      </CommunityStoriesGestaoPage>
    </DomainGuard>
  );
}