import Link from "next/link";

import type { CommunityStory } from "@/domains/communityStories/types";

import { CommunityStoryStatusBadge } from "./CommunityStoryStatusBadge";
import {
  communityStoryCardActionIconClass,
  communityStoryCardActionLinkClass,
  communityStoryCardExcerptClass,
  communityStoryCardShellClass,
  communityStoryCardTitleLinkClass,
} from "./communityStoryCardStyles";

type StoryAction = {
  href: string;
  label: string;
};

function primaryAction(item: CommunityStory): StoryAction | null {
  if (item.status === "draft") {
    return {
      href: `/communityStories/minhas/${item.id}/editar`,
      label: "Continuar rascunho",
    };
  }
  if (item.status === "revision_requested") {
    return {
      href: `/communityStories/minhas/${item.id}/editar`,
      label: "Ajustar e reenviar",
    };
  }
  if (item.status === "awaiting_author") {
    return {
      href: `/communityStories/minhas/${item.id}/aprovar`,
      label: "Revisar e aprovar publicação",
    };
  }
  if (item.status === "published" && item.slug) {
    return {
      href: `/communityStories/${encodeURIComponent(item.slug)}`,
      label: "Ver publicada",
    };
  }
  return null;
}

export function MyCommunityStoryCard({ story }: { story: CommunityStory }) {
  const action = primaryAction(story);
  const publicHref =
    story.status === "published" && story.slug
      ? `/communityStories/${encodeURIComponent(story.slug)}`
      : null;
  const updatedLabel = story.updatedAt
    ? new Date(story.updatedAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <article className={communityStoryCardShellClass}>
      <div className="flex flex-wrap items-center gap-2">
        <CommunityStoryStatusBadge status={story.status} />
        {updatedLabel ? (
          <span className="text-sm text-[var(--muted-foreground)]">
            Atualizado em {updatedLabel}
          </span>
        ) : null}
      </div>
      <h2 className="text-lg font-semibold leading-snug">
        {publicHref ? (
          <Link href={publicHref} className={communityStoryCardTitleLinkClass}>
            {story.title}
          </Link>
        ) : (
          <span className="text-[var(--foreground)]">{story.title}</span>
        )}
      </h2>
      <p className={communityStoryCardExcerptClass}>{story.excerpt}</p>
      {story.rejectionReason ? (
        <p
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm leading-relaxed text-[var(--muted)]"
          role="note"
        >
          <span className="font-medium text-[var(--foreground)]">Motivo: </span>
          {story.rejectionReason}
        </p>
      ) : null}
      {action ? (
        <Link href={action.href} className={communityStoryCardActionLinkClass}>
          {action.label}
          <span className={communityStoryCardActionIconClass} aria-hidden>
            arrow_forward
          </span>
        </Link>
      ) : null}
    </article>
  );
}