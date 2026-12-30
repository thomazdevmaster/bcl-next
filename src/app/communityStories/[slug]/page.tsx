"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PostBlocks } from "@/components/blog/PostBlocks";
import {
  CommunityStoriesAlert,
  CommunityStoriesInlineLink,
  CommunityStoriesPortalPage,
  CommunityStoriesBackLink,
} from "@/components/communityStories/CommunityStoriesLayout";
import { MusicLoader } from "@/components/MusicLoader";
import { CommunityStoryAuthorLine } from "@/components/communityStories/CommunityStoryAuthorLine";
import { communityStoryContentPanelClass } from "@/components/communityStories/communityStoryCardStyles";
import { getPublicCommunityStoryBySlug } from "@/domains/communityStories/api";
import type { PublicCommunityStory } from "@/domains/communityStories/types";
import { readBlocks } from "@/domains/media/blocks";
import { failureMessage } from "@/lib/userMessages";

export default function CommunityStoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [story, setStory] = useState<PublicCommunityStory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    getPublicCommunityStoryBySlug(slug)
      .then((row) => {
        if (!row) {
          setError("Relato não encontrado.");
          return;
        }
        setStory(row);
      })
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar o relato.")),
      )
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <CommunityStoriesPortalPage>
        <MusicLoader label="Carregando relato…" />
      </CommunityStoriesPortalPage>
    );
  }

  if (error || !story) {
    return (
      <CommunityStoriesPortalPage className="py-16 text-center">
        <CommunityStoriesAlert>{error ?? "Relato não encontrado."}</CommunityStoriesAlert>
        <CommunityStoriesInlineLink
          href="/communityStories"
          className="mt-4 inline-flex min-h-11 items-center"
        >
          Voltar aos relatos da comunidade
        </CommunityStoriesInlineLink>
      </CommunityStoriesPortalPage>
    );
  }

  const blocks = readBlocks({
    body: "",
    videoUrl: undefined,
    blocks: story.blocks,
  });

  const publishedLabel = story.publishedAt
    ? new Date(story.publishedAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <CommunityStoriesPortalPage>
      <CommunityStoriesBackLink href="/communityStories">
        Relatos da comunidade
      </CommunityStoriesBackLink>
      <header className="border-b border-[var(--border)] pb-8">
        <CommunityStoryAuthorLine
          name={story.authorDisplayName}
          photoUrl={story.authorPhotoUrl}
          publishedLabel={publishedLabel}
        />
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[var(--foreground)] sm:text-4xl">
          {story.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[color-mix(in_srgb,var(--foreground)_80%,var(--muted))]">
          {story.excerpt}
        </p>
      </header>
      <div className={`${communityStoryContentPanelClass} mt-8`}>
        <PostBlocks blocks={blocks} />
      </div>
    </CommunityStoriesPortalPage>
  );
}