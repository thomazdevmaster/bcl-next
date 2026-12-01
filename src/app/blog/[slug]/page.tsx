'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PostBlocks } from '@/components/blog/PostBlocks';
import { PostMeta } from '@/components/blog/PostMeta';
import { PostTableOfContents } from '@/components/blog/PostTableOfContents';
import { ReadingProgress } from '@/components/blog/ReadingProgress';
import { ShareButtons } from '@/components/blog/ShareButtons';
import { MusicLoader } from '@/components/MusicLoader';
import { BlogPostCard } from '@/components/public/BlogPostCard';
import { PageThemeAudio } from '@/components/public/PageThemeAudio';
import { useAuth } from '@/contexts/AuthContext';
import { can } from '@/core/auth/permissions';
import { adjacentBlogPosts, outlinePostBlocks, relatedBlogPosts } from '@/domains/blog/reading';
import { readBlocks } from '@/domains/media/blocks';
import { apiFetch } from '@/lib/api';
import { latestPublishedMediaPosts, mediaKindIcon, mediaKindLabel } from '@/lib/publicPortal';
import { failureMessage } from '@/lib/userMessages';
import type { MediaPost } from '@/domains/media/types';

const postShellClass = 'mx-auto w-[85%] py-16';
const ARTICLE_ID = 'post-article';

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const { isHydrated, roles, permissions } = useAuth();
  const canEditPost = isHydrated && can(roles, 'media', 'update', permissions);
  const [posts, setPosts] = useState<MediaPost[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const slug = params?.slug;

  useEffect(() => {
    if (!slug) return;
    apiFetch<MediaPost[]>('/media')
      .then((items) => setPosts(latestPublishedMediaPosts(items)))
      .catch(() => setLoadError(true));
  }, [slug, attempt]);

  const post = posts ? (posts.find((item) => item.slug === slug) ?? null) : undefined;
  const blocks = useMemo(() => (post ? readBlocks(post) : []), [post]);
  const { headings } = useMemo(() => outlinePostBlocks(blocks), [blocks]);

  useEffect(() => {
    if (post) document.title = `${post.title} · Banda Carmelitana Luminarense`;
  }, [post]);

  if (loadError) {
    return (
      <div className={postShellClass}>
        <div role="alert">
          <p className="text-[var(--muted)]">{failureMessage(undefined, 'Não foi possível carregar o post.')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-primary min-h-11 px-4 text-sm"
              onClick={() => {
                setLoadError(false);
                setAttempt((value) => value + 1);
              }}
            >
              Tentar novamente
            </button>
            <Link href="/blog" className="btn-outline-primary inline-flex min-h-11 items-center px-4 text-sm">
              Voltar ao blog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (post === undefined || !posts) {
    return (
      <div className={postShellClass}>
        <MusicLoader label="Carregando publicação…" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className={postShellClass}>
        <h1 className="text-2xl font-semibold">Conteúdo não encontrado</h1>
        <Link href="/blog" className="mt-4 inline-flex min-h-11 items-center text-[var(--color-brand-strong)]">
          Voltar ao blog
        </Link>
      </div>
    );
  }

  const related = relatedBlogPosts(post, posts);
  const { newer, older } = adjacentBlogPosts(post, posts);

  return (
    <>
      <PageThemeAudio src={post.themeAudioUrl} />
      <ReadingProgress targetId={ARTICLE_ID} />
      <article id={ARTICLE_ID} className="mx-auto w-[85%] max-w-6xl py-6 pb-28 md:py-10">
        {canEditPost ? (
          <div className="mb-4 flex justify-end">
            <Link
              href={`/gestao/midias/${encodeURIComponent(String(post.id))}`}
              className="btn-outline-primary inline-flex min-h-11 items-center gap-2 px-4 text-sm"
            >
              <span className="material-icons text-lg" aria-hidden>
                edit
              </span>
              Editar post
            </Link>
          </div>
        ) : null}
        <nav aria-label="Trilha de navegação">
          <ol className="flex min-w-0 items-center gap-1 text-sm text-[var(--muted)]">
            <li className="shrink-0">
              <Link href="/" className="inline-flex min-h-11 items-center text-[var(--muted)] hover:text-[var(--color-brand-strong)]">
                Início
              </Link>
            </li>
            <li className="shrink-0" aria-hidden>
              <span className="material-icons text-base">chevron_right</span>
            </li>
            <li className="shrink-0">
              <Link href="/blog" className="inline-flex min-h-11 items-center text-[var(--muted)] hover:text-[var(--color-brand-strong)]">
                Blog
              </Link>
            </li>
            <li className="shrink-0" aria-hidden>
              <span className="material-icons text-base">chevron_right</span>
            </li>
            <li className="min-w-0 truncate text-[var(--foreground)]" aria-current="page">
              {post.title}
            </li>
          </ol>
        </nav>

        <header className="mx-auto mt-4 max-w-3xl text-center md:mt-8">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--accent-foreground)]">
            <span className="material-icons text-base text-[var(--color-brand-strong)]" aria-hidden>
              {mediaKindIcon(post.kind)}
            </span>
            {mediaKindLabel(post.kind)}
          </p>
          <h1 className="mt-4 text-3xl leading-[1.15] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">{post.title}</h1>
          {post.excerpt ? (
            <p className="mt-5 text-lg leading-relaxed text-pretty text-[var(--muted)] md:text-xl">{post.excerpt}</p>
          ) : null}
          <div className="mt-8 flex flex-col items-center gap-4 border-y border-[var(--border)] py-4 text-left sm:flex-row sm:justify-between">
            <div className="flex items-center gap-3">
              <Image src="/assets/logo.png" alt="" width={44} height={44} className="h-11 w-11 rounded-full bg-[var(--card)] object-contain p-1 ring-1 ring-[var(--border)]" />
              <div>
                <p className="text-sm font-semibold">Banda Carmelitana Luminarense</p>
                <PostMeta post={post} withPublishedLabel className="text-xs" />
              </div>
            </div>
            <ShareButtons title={post.title} text={post.excerpt} compact />
          </div>
        </header>

        {post.coverUrl ? (
          <div className="relative mx-auto mt-8 aspect-[16/9] max-w-5xl overflow-hidden rounded-2xl shadow-[var(--shadow-soft)] md:rounded-3xl">
            <Image src={post.coverUrl} alt="" fill className="object-cover" sizes="(max-width: 1024px) 85vw, 1024px" priority />
          </div>
        ) : null}

        <PostTableOfContents headings={headings} />

        <div className="mt-4">
          <PostBlocks blocks={blocks} />
        </div>

        <footer className="mx-auto mt-14 max-w-[68ch] border-t border-[var(--border)] pt-8">
          <p className="font-semibold">Gostou? Compartilhe com quem acompanha a banda.</p>
          <ShareButtons title={post.title} text={post.excerpt} className="mt-3" />
        </footer>

        {newer || older ? (
          <nav aria-label="Outras publicações" className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
            {older ? <AdjacentLink post={older} direction="older" /> : null}
            {newer ? <AdjacentLink post={newer} direction="newer" /> : null}
          </nav>
        ) : null}
      </article>

      {related.length > 0 ? (
        <section aria-labelledby="leia-tambem" className="mt-6 border-t border-[var(--border)] bg-[var(--card-secondary)] py-12 md:py-16">
          <div className="mx-auto w-[85%] max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="leia-tambem" className="text-2xl font-semibold tracking-tight">
                Leia também
              </h2>
              <Link href="/blog" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--color-brand-strong)]">
                Todas as publicações
                <span className="material-icons text-lg" aria-hidden>
                  arrow_forward
                </span>
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogPostCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

function AdjacentLink({ post, direction }: { post: MediaPost; direction: 'older' | 'newer' }) {
  const older = direction === 'older';
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex min-h-11 flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 no-underline transition-colors hover:border-[var(--primary)] hover:no-underline ${older ? 'text-left' : 'text-right sm:col-start-2'}`}
    >
      <span className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[var(--muted)] ${older ? '' : 'justify-end'}`}>
        {older ? (
          <span className="material-icons text-base" aria-hidden>
            arrow_back
          </span>
        ) : null}
        {older ? 'Publicação anterior' : 'Próxima publicação'}
        {older ? null : (
          <span className="material-icons text-base" aria-hidden>
            arrow_forward
          </span>
        )}
      </span>
      <span className="line-clamp-2 font-semibold text-[var(--foreground)] group-hover:text-[var(--color-brand-strong)]">{post.title}</span>
    </Link>
  );
}
