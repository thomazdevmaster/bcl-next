import Image from "next/image";
import Link from "next/link";

import type { PublicCommunityStory } from "@/domains/communityStories/types";
import { postMediaSrc } from "@/lib/postMediaSrc";
import { portalImageShouldUnoptimize } from "@/lib/portalImageSrc";

import { CommunityStoryAuthorLine } from "./CommunityStoryAuthorLine";
import {
  communityStoryCardActionIconClass,
  communityStoryCardActionLinkClass,
  communityStoryCardExcerptClass,
  communityStoryCardShellClass,
  communityStoryCardTitleLinkClass,
} from "./communityStoryCardStyles";

const storyHref = (slug: string) =>
  `/communityStories/${encodeURIComponent(slug)}`;

export function CommunityStoryCard({
  story,
}: {
  story: PublicCommunityStory;
}) {
  const publishedLabel = story.publishedAt
    ? new Date(story.publishedAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  const href = storyHref(story.slug);
  const cover = story.coverUrl?.trim();
  const coverSrc = cover ? postMediaSrc(cover) : null;

  return (
    <article className={communityStoryCardShellClass}>
      {coverSrc ? (
        <div className="relative -mx-5 -mt-5 aspect-[16/10] overflow-hidden rounded-t-2xl border-b border-[var(--border)]">
          <Image
            src={coverSrc}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={portalImageShouldUnoptimize(coverSrc)}
          />
        </div>
      ) : null}
      <CommunityStoryAuthorLine
        name={story.authorDisplayName}
        photoUrl={story.authorPhotoUrl}
        publishedLabel={publishedLabel}
      />
      <h2 className="text-lg font-semibold leading-snug">
        <Link href={href} className={communityStoryCardTitleLinkClass}>
          {story.title}
        </Link>
      </h2>
      <p className={communityStoryCardExcerptClass}>{story.excerpt}</p>
      <Link href={href} className={communityStoryCardActionLinkClass}>
        Ler relato da comunidade
        <span className={communityStoryCardActionIconClass} aria-hidden>
          arrow_forward
        </span>
      </Link>
    </article>
  );
}