"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CommunityStoryCard } from "@/components/communityStories/CommunityStoryCard";
import {
  CommunityStoriesActionBar,
  CommunityStoriesAlert,
  CommunityStoriesPortalPage,
} from "@/components/communityStories/CommunityStoriesLayout";
import { MusicLoader } from "@/components/MusicLoader";
import { PortalPageHeader } from "@/components/public/PortalPageHeader";
import { useAuth } from "@/contexts/AuthContext";
import { listPublicCommunityStories } from "@/domains/communityStories/api";
import type { PublicCommunityStory } from "@/domains/communityStories/types";
import { failureMessage } from "@/lib/userMessages";

export default function CommunityStoriesPage() {
  const { isLoggedIn, isHydrated } = useAuth();
  const [stories, setStories] = useState<PublicCommunityStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listPublicCommunityStories()
      .then(setStories)
      .catch((caught: unknown) =>
        setError(
          failureMessage(caught, "Não foi possível carregar os relatos."),
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const tellHref = isHydrated
    ? isLoggedIn
      ? "/communityStories/contar"
      : `/login?voltar=${encodeURIComponent("/communityStories/contar")}`
    : "/communityStories/contar";

  return (
    <CommunityStoriesPortalPage>
      <PortalPageHeader
        eyebrow="Comunidade"
        eyebrowTone="accent"
        title="Relatos da comunidade"
        description="Relatos de quem viveu momentos com a Banda Carmelitana Luminarense."
      />
      <CommunityStoriesActionBar
        className="mb-8 mt-8"
        summary={
          stories.length === 0 && !loading ? (
            <span className="text-[var(--muted)]">
              Ainda não há relatos publicados.
            </span>
          ) : (
            <>
              <span className="tabular-nums text-[var(--portal-link)]">
                {stories.length}
              </span>
              <span className="text-[var(--muted)]">
                {" "}
                relato{stories.length === 1 ? "" : "s"} publicado
                {stories.length === 1 ? "" : "s"}
              </span>
            </>
          )
        }
        actions={
          <>
            {isHydrated && isLoggedIn ? (
              <Link
                href="/communityStories/minhas"
                className="btn-outline-secondary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold no-underline hover:no-underline"
              >
                Meus relatos
              </Link>
            ) : null}
            <Link
              href={tellHref}
              className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold no-underline hover:no-underline"
            >
              <span className="material-icons text-lg" aria-hidden>
                record_voice_over
              </span>
              Enviar relato
            </Link>
          </>
        }
      />
      {loading ? (
        <MusicLoader label="Carregando relatos da comunidade…" />
      ) : error ? (
        <CommunityStoriesAlert>{error}</CommunityStoriesAlert>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {stories.map((story) => (
            <CommunityStoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </CommunityStoriesPortalPage>
  );
}