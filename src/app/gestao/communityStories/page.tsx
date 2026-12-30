"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CommunityStoriesCurationCatalogTable } from "@/components/communityStories/CommunityStoriesCurationCatalogTable";
import {
  CommunityStoriesActionBar,
  CommunityStoriesAlert,
  CommunityStoriesGestaoHeader,
  CommunityStoriesGestaoPage,
} from "@/components/communityStories/CommunityStoriesLayout";
import { GestaoCommunityStoryCard } from "@/components/communityStories/GestaoCommunityStoryCard";
import { communityStoryEmptyStateClass } from "@/components/communityStories/communityStoryCardStyles";
import { DomainGuard } from "@/components/domain/DomainGuard";
import { MusicLoader } from "@/components/MusicLoader";
import { ResponsiveTabs } from "@/components/shared/ResponsiveTabs";
import { listCurationCommunityStories } from "@/domains/communityStories/api";
import type { CommunityStory } from "@/domains/communityStories/types";
import { failureMessage } from "@/lib/userMessages";

const TAB_OPTIONS = [
  {
    value: "fila" as const,
    label: "Fila de curadoria",
    icon: "inbox" as const,
    tabId: "tab-fila",
    panelId: "panel-fila",
  },
  {
    value: "catalogo" as const,
    label: "Todos os relatos",
    icon: "table_rows" as const,
    tabId: "tab-catalogo",
    panelId: "panel-catalogo",
  },
];

export default function GestaoCommunityStoriesPage() {
  const [tab, setTab] = useState<(typeof TAB_OPTIONS)[number]["value"]>("fila");
  const [queue, setQueue] = useState<CommunityStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tab !== "fila") return;
    setLoading(true);
    listCurationCommunityStories("all")
      .then(setQueue)
      .catch((caught: unknown) =>
        setError(failureMessage(caught, "Não foi possível carregar a fila.")),
      )
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <DomainGuard resource="community_stories" action="read">
      <CommunityStoriesGestaoPage>
        <CommunityStoriesGestaoHeader
          title="Curadoria"
          description="Curadoria de relatos enviados pelo público."
        />
        <ResponsiveTabs
          label="Seções de curadoria"
          options={TAB_OPTIONS}
          value={tab}
          onChange={setTab}
        >
          {tab === "fila" ? (
            <section
              id="panel-fila"
              role="tabpanel"
              aria-labelledby="tab-fila"
              className="flex flex-col gap-4"
            >
              <CommunityStoriesActionBar
                className="mt-0"
                summary={
                  loading ? (
                    <span className="text-[var(--muted)]">Carregando fila…</span>
                  ) : queue.length === 0 ? (
                    <span className="text-[var(--muted)]">
                      Nenhum relato na fila neste momento.
                    </span>
                  ) : (
                    <>
                      <span className="tabular-nums text-[var(--portal-link)]">
                        {queue.length}
                      </span>
                      <span className="text-[var(--muted)]">
                        {" "}
                        na fila de curadoria
                      </span>
                    </>
                  )
                }
                actions={
                  <Link
                    href="/communityStories"
                    className="btn-outline-secondary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold no-underline hover:no-underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver portal público
                  </Link>
                }
              />
              {loading ? (
                <MusicLoader label="Carregando fila…" />
              ) : error ? (
                <CommunityStoriesAlert>{error}</CommunityStoriesAlert>
              ) : queue.length === 0 ? (
                <div className={communityStoryEmptyStateClass}>
                  <p className="text-base font-medium text-[var(--foreground)]">
                    Fila vazia
                  </p>
                  <p className="mt-2 text-sm text-[color-mix(in_srgb,var(--foreground)_78%,var(--muted))]">
                    Quando houver relatos enviados, eles aparecerão aqui para
                    análise.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {queue.map((item) => (
                    <GestaoCommunityStoryCard key={item.id} story={item} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section
              id="panel-catalogo"
              role="tabpanel"
              aria-labelledby="tab-catalogo"
              className="mt-4"
            >
              <CommunityStoriesCurationCatalogTable />
            </section>
          )}
        </ResponsiveTabs>
      </CommunityStoriesGestaoPage>
    </DomainGuard>
  );
}