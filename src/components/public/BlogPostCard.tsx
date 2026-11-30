import Image from 'next/image';
import Link from 'next/link';
import { PostMeta } from '@/components/blog/PostMeta';
import { formatPublishedDate, mediaKindIcon, mediaKindLabel } from '@/lib/publicPortal';
import type { MediaPost } from '@/domains/media/types';

interface BlogPostCardProps {
  post: MediaPost;
  featured?: boolean;
  /** Linha enxuta com miniatura, para listas secundárias. */
  compact?: boolean;
  layout?: 'default' | 'home';
  headingLevel?: 'h2' | 'h3';
}

export function BlogPostCard({ post, featured = false, compact = false, layout = 'default', headingLevel }: BlogPostCardProps) {
  if (layout === 'home') return <HomeBlogPostCard post={post} featured={featured} />;
  if (featured) return <LeadBlogPostCard post={post} headingLevel={headingLevel ?? 'h2'} />;
  if (compact) return <CompactBlogPostCard post={post} headingLevel={headingLevel ?? 'h3'} />;
  return <GridBlogPostCard post={post} headingLevel={headingLevel ?? 'h3'} />;
}

const cardLinkClass =
  'group no-underline hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)]';

const coverImageClass =
  'object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100';

function CoverPlaceholder({ post, iconClass }: { post: MediaPost; iconClass: string }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--accent)] to-[var(--card-secondary)] text-[var(--color-brand-strong)]"
      aria-hidden
    >
      <span className={`material-icons ${iconClass}`}>{mediaKindIcon(post.kind)}</span>
    </div>
  );
}

function KindBadge({ post }: { post: MediaPost }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--card)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)] shadow-sm">
      <span className="material-icons text-sm text-[var(--color-brand-strong)]" aria-hidden>
        {mediaKindIcon(post.kind)}
      </span>
      {mediaKindLabel(post.kind)}
    </span>
  );
}

function LeadBlogPostCard({ post, headingLevel: Heading }: { post: MediaPost; headingLevel: 'h2' | 'h3' }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`${cardLinkClass} grid overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]`}
    >
      <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[26rem]">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill className={coverImageClass} sizes="(max-width: 1024px) 100vw, 60vw" priority />
        ) : (
          <CoverPlaceholder post={post} iconClass="text-7xl" />
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--primary)] px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--primary-foreground)]">
            Destaque
          </span>
          <KindBadge post={post} />
        </div>
        <Heading className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)] sm:text-3xl lg:text-4xl">
          {post.title}
        </Heading>
        {post.excerpt ? (
          <p className="mt-4 line-clamp-4 text-base leading-relaxed text-[var(--muted)] lg:text-lg">{post.excerpt}</p>
        ) : null}
        <PostMeta post={post} className="mt-5 text-sm" />
        <span className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)]">
          Ler publicação
          <span className="material-icons text-lg transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden>
            arrow_forward
          </span>
        </span>
      </div>
    </Link>
  );
}

function GridBlogPostCard({ post, headingLevel: Heading }: { post: MediaPost; headingLevel: 'h2' | 'h3' }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`${cardLinkClass} flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)] transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--primary)] motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill className={coverImageClass} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" />
        ) : (
          <CoverPlaceholder post={post} iconClass="text-5xl" />
        )}
        <div className="absolute top-3 left-3">
          <KindBadge post={post} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Heading className="line-clamp-3 text-lg font-semibold leading-snug text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)]">
          {post.title}
        </Heading>
        {post.excerpt ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">{post.excerpt}</p> : null}
        <PostMeta post={post} className="mt-auto pt-4 text-xs" />
      </div>
    </Link>
  );
}

function CompactBlogPostCard({ post, headingLevel: Heading }: { post: MediaPost; headingLevel: 'h2' | 'h3' }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`${cardLinkClass} grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-4 rounded-xl py-4`}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-brand-strong)]">{mediaKindLabel(post.kind)}</p>
        <Heading className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)]">
          {post.title}
        </Heading>
        <PostMeta post={post} className="mt-1.5 text-xs" />
      </div>
      <div className="relative aspect-square overflow-hidden rounded-xl">
        {post.coverUrl ? (
          <Image src={post.coverUrl} alt="" fill className={coverImageClass} sizes="88px" />
        ) : (
          <CoverPlaceholder post={post} iconClass="text-3xl" />
        )}
      </div>
    </Link>
  );
}

function HomeBlogPostCard({ post, featured }: { post: MediaPost; featured: boolean }) {
  const published = formatPublishedDate(post.publishedAt ?? post.createdAt);

  if (featured) {
    return (
      <Link
        href={`/blog/${post.slug}`}
        className={`${cardLinkClass} grid overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)]`}
      >
        <div className="relative aspect-[16/10] min-h-52 overflow-hidden bg-[var(--accent)] md:aspect-auto md:min-h-[24rem]">
          {post.coverUrl ? (
            <Image
              src={post.coverUrl}
              alt=""
              fill
              className={coverImageClass}
              sizes="(max-width: 768px) 100vw, 58vw"
              priority
            />
          ) : (
            <CoverPlaceholder post={post} iconClass="text-7xl" />
          )}
        </div>
        <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--primary)] px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--primary-foreground)]">
              Última publicação
            </span>
            <KindBadge post={post} />
          </div>
          <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)] sm:text-3xl lg:text-4xl">
            {post.title}
          </h2>
          {post.excerpt ? (
            <p className="mt-4 line-clamp-4 text-base leading-relaxed text-[var(--muted)]">{post.excerpt}</p>
          ) : null}
          <PostMeta post={post} className="mt-5 text-sm" />
          <span className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)]">
            Ler publicação
            <span className="material-icons text-lg transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden>
              arrow_forward
            </span>
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid min-h-[138px] grid-cols-[minmax(0,1fr)_108px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-soft)] no-underline hover:no-underline md:grid-cols-[minmax(0,1fr)_minmax(104px,32%)]"
    >
      {post.coverUrl ? (
        <div className="relative col-start-2 row-start-1 h-full min-h-[138px] w-full shrink-0">
          <Image
            src={post.coverUrl}
            alt=""
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      ) : (
        <div className="col-start-2 row-start-1 flex h-full min-h-[138px] items-center justify-center bg-[var(--accent)] text-[var(--color-brand-strong)]" aria-hidden>
          <span className="material-icons text-5xl">article</span>
        </div>
      )}
      <div className="col-start-1 row-start-1 flex min-w-0 flex-col justify-center p-[15px]">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-brand-strong)]">
          {mediaKindLabel(post.kind)}
          {published ? ` · ${published}` : ''}
        </p>
        <h3 className="mt-2 text-xl font-semibold leading-snug text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)]">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-[var(--muted)]">{post.excerpt}</p>
      </div>
    </Link>
  );
}
