import { readingMinutes, readingTimeLabel } from '@/domains/blog/reading';
import type { MediaPost } from '@/domains/media/types';
import { formatPublishedDate } from '@/lib/publicPortal';

interface PostMetaProps {
  post: MediaPost;
  className?: string;
  withPublishedLabel?: boolean;
}

export function PostMeta({ post, className = '', withPublishedLabel = false }: PostMetaProps) {
  const iso = post.publishedAt ?? post.createdAt;
  const published = formatPublishedDate(iso);
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[var(--muted)] ${className}`}>
      {published ? (
        <>
          <span>
            {withPublishedLabel ? 'Publicado em ' : null}
            <time dateTime={iso}>{published}</time>
          </span>
          <span aria-hidden>·</span>
        </>
      ) : null}
      <span>{readingTimeLabel(readingMinutes(post))}</span>
    </p>
  );
}
