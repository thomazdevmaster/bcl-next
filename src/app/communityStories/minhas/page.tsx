"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MyCommunityStoryCard } from "@/components/communityStories/MyCommunityStoryCard";
import {
  CommunityStoriesActionBar,
  CommunityStoriesAlert,
  CommunityStoriesPortalPage,
} from "@/components/communityStories/CommunityStoriesLayout";
import { communityStoryEmptyStateClass } from "@/components/communityStories/communityStoryCardStyles";
import { MusicLoader } from "@/components/MusicLoader";
import { PortalPageHeader } from "@/components/public/PortalPageHeader";
import { useAuth } from "@/contexts/AuthContext";
import { listMyCommunityStories } from "@/domains/communityStories/api";
import type { CommunityStory } from "@/domains/communityStories/types";
import { failureMessage } from "@/lib/userMessages";

export default function MyCommunityStoriesPage() {
  const { isHydrated, isLoggedIn } = useAuth();
  const [items, setItems] = useState<CommunityStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) return;
    listMyCommunityStories()
      .then(setItems)
      .catch((caught: unknown) =>
        setError(
          failureMessage(caught, "Não foi possível carregar seus relatos."),
        ),
      )
      .finally(() => setLoading(false));
  }, [isHydrated, isLoggedIn]);

  if (!isHydrated) {
    return (
      <CommunityStoriesPortalPage>
        <MusicLoader label="Carregando…" />
      </CommunityStoriesPortalPage>
    );
  }

  if (!isLoggedIn) {
    return (
      <CommunityStoriesPortalPage>
        <PortalPageHeader
          eyebrow="Comunidade"
          eyebrowTone="accent"
          title="Meus relatos"
          description="Entre na sua conta para ver seus envios e o andamento na curadoria."
        />
        <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center shadow-sm sm:p-8">
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Você precisa estar autenticado para acessar esta página.
          </p>
          <Link
            href={`/login?voltar=${encodeURIComponent("/communityStories/minhas")}`}
            className="btn-primary mt-6 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold no-underline hover:no-underline"
          >
            Entrar
          </Link>
        </div>
      </CommunityStoriesPortalPage>
    );
  }

  return (
    <CommunityStoriesPortalPage>
      <PortalPageHeader
        eyebrow="Comunidade"
        eyebrowTone="accent"
        title="Meus relatos"
        description="Meus envios e andamento na curadoria."
      />
      <CommunityStoriesActionBar
        className="mb-8 mt-8"
        summary={
          items.length === 0 && !loading ? (
            <span className="text-[var(--muted)]">
              Você ainda não enviou nenhum relato.
            </span>
          ) : (
            <>
              <span className="tabular-nums text-[var(--portal-link)]">
                {items.length}
              </span>
              <span className="text-[var(--muted)]">
                {" "}
                envio{items.length === 1 ? "" : "s"} seu
                {items.length === 1 ? "" : "s"}
              </span>
            </>
          )
        }
        actions={
          <>
            <Link
              href="/communityStories"
              className="btn-outline-secondary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold no-underline hover:no-underline"
            >
              Relatos públicos
            </Link>
            <Link
              href="/communityStories/contar"
              className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold no-underline hover:no-underline"
            >
              <span className="material-icons text-lg" aria-hidden>
                add
              </span>
              Novo relato
            </Link>
          </>
        }
      />
      {loading ? (
        <MusicLoader label="Carregando relatos…" />
      ) : error ? (
        <CommunityStoriesAlert>{error}</CommunityStoriesAlert>
      ) : items.length === 0 ? (
        <div className={communityStoryEmptyStateClass}>
          <p className="text-base font-medium text-[var(--foreground)]">
            Nenhum relato enviado ainda
          </p>
          <p className="mt-2 text-sm text-[color-mix(in_srgb,var(--foreground)_78%,var(--muted))]">
            Conte um momento vivido com a banda e acompanhe a curadoria por
            aqui.
          </p>
          <Link
            href="/communityStories/contar"
            className="btn-primary mt-6 inline-flex min-h-11 items-center justify-center gap-2 px-5 text-sm font-semibold no-underline hover:no-underline"
          >
            <span className="material-icons text-lg" aria-hidden>
              record_voice_over
            </span>
            Enviar primeiro relato
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => (
            <MyCommunityStoryCard key={item.id} story={item} />
          ))}
        </div>
      )}
    </CommunityStoriesPortalPage>
  );
}