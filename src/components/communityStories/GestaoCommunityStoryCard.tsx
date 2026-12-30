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

export function GestaoCommunityStoryCard({
  story,
}: {
  story: CommunityStory;
}) {
  const submittedLabel = story.submittedAt
    ? new Date(story.submittedAt).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : null;

  const href = `/gestao/communityStories/${story.id}`;

  return (
    <article className={communityStoryCardShellClass}>
      <div className="flex flex-wrap items-center gap-2">
        <CommunityStoryStatusBadge status={story.status} />
        {submittedLabel ? (
          <span className="text-sm text-[var(--muted-foreground)]">
            Enviado em {submittedLabel}
          </span>
        ) : null}
      </div>
      <h2 className="text-lg font-semibold leading-snug">
        <Link href={href} className={communityStoryCardTitleLinkClass}>
          {story.title}
        </Link>
      </h2>
      <p className="text-sm text-[var(--muted)]">
        {story.authorName ?? `Autor #${story.authorUserId}`}
        {story.curatorName ? ` · Curadoria: ${story.curatorName}` : ""}
      </p>
      <p className={communityStoryCardExcerptClass}>{story.excerpt}</p>
      <Link href={href} className={communityStoryCardActionLinkClass}>
        Analisar
        <span className={communityStoryCardActionIconClass} aria-hidden>
          arrow_forward
        </span>
      </Link>
    </article>
  );
}