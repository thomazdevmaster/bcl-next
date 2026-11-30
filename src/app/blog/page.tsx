'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { MusicLoader } from '@/components/MusicLoader';
import { BlogPostCard } from '@/components/public/BlogPostCard';
import { PortalPageHeader } from '@/components/public/PortalPageHeader';
import { blogSection, defaultBlogPage, parseBlogPage, type BlogPageDocument } from '@/domains/blog/layout';
import { filterBlogPosts } from '@/domains/blog/reading';
import type { MediaKind, MediaPost } from '@/domains/media/types';
import { apiFetch } from '@/lib/api';
import { failureMessage } from '@/lib/userMessages';
import { mediaKindIcon, publishedMediaPosts } from '@/lib/publicPortal';

type KindFilter = 'all' | MediaKind;

const FILTERS: { id: KindFilter; label: string; icon: string }[] = [
  { id: 'all', label: 'Tudo', icon: 'apps' },
  { id: 'article', label: 'Matérias', icon: mediaKindIcon('article') },
  { id: 'photo', label: 'Galerias', icon: mediaKindIcon('photo') },
  { id: 'video', label: 'Vídeos', icon: mediaKindIcon('video') },
];

const SECONDARY_COUNT = 3;
const PAGE_SIZE = 9;

function publicationCount(total: number): string {
  if (total === 0) return 'Nenhuma publicação encontrada';
  return total === 1 ? '1 publicação' : `${total} publicações`;
}

export default function BlogPage() {
  const [posts, setPosts] = useState<MediaPost[]>([]);
  const [layout, setLayout] = useState<BlogPageDocument>(defaultBlogPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<KindFilter>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    Promise.all([apiFetch<MediaPost[]>('/media'), apiFetch<unknown>('/blogpage')])
      .then(([items, page]) => {
        const nextLayout = parseBlogPage(page);
        setLayout(nextLayout);
        setPosts(publishedMediaPosts(items, nextLayout.postOrder));
      })
      .catch((caught: unknown) => setError(failureMessage(caught, 'Não foi possível carregar o blog.')))
      .finally(() => setLoading(false));
  }, [attempt]);

  const header = blogSection(layout, 'header');
  const showFilters = Boolean(blogSection(layout, 'filters'));
  const showFeatured = Boolean(blogSection(layout, 'featured'));
  const showList = Boolean(blogSection(layout, 'list'));
  const cta = blogSection(layout, 'cta');

  const filtering = filter !== 'all' || query.trim() !== '';
  const highlighted = showFeatured && !filtering ? posts.slice(0, 1 + SECONDARY_COUNT) : [];
  const [lead, ...secondary] = highlighted;

  const listPosts = useMemo(() => {
    if (filtering) return filterBlogPosts(posts, filter, query);
    return showFeatured ? posts.slice(1 + SECONDARY_COUNT) : posts;
  }, [filter, filtering, posts, query, showFeatured]);

  const visiblePosts = listPosts.slice(0, visibleCount);

  const retry = () => {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  };

  const changeFilter = (next: KindFilter) => {
    setFilter(next);
    setVisibleCount(PAGE_SIZE);
  };

  const changeQuery = (next: string) => {
    setQuery(next);
    setVisibleCount(PAGE_SIZE);
  };

  const clearFilters = () => {
    setFilter('all');
    setQuery('');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="mx-auto w-[85%] max-w-6xl py-6 sm:py-10 md:py-12">
      {header ? (
        <PortalPageHeader
          eyebrow={header.eyebrow}
          title={header.title}
          description={header.description}
          actions={
            <Link href="/" className="btn-outline-primary inline-flex min-h-11 items-center gap-1 px-4 text-sm">
              <span className="material-icons text-lg" aria-hidden>home</span>
              Início
            </Link>
          }
        />
      ) : null}

      {error ? (
        <div role="alert" className="mt-8 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[var(--destructive)]">{error}</p>
          <button type="button" className="btn-outline-primary min-h-11 shrink-0 px-4 text-sm" onClick={retry}>
            Tentar novamente
          </button>
        </div>
      ) : null}
      {loading ? <MusicLoader label="Carregando publicações…" className="mt-10" /> : null}

      {!loading && !error && posts.length === 0 ? (
        <p className="mt-10 text-[var(--muted)]">Em breve novas publicações.</p>
      ) : null}

      {!loading && !error && lead ? (
        <section aria-label="Destaques" className="mt-8 md:mt-10">
          <BlogPostCard post={lead} featured />
          {secondary.length > 0 ? (
            <div className="mt-8">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">Mais recentes</h2>
              <ul className="mt-2 grid divide-y divide-[var(--border)] md:grid-cols-3 md:gap-8 md:divide-y-0">
                {secondary.map((post) => (
                  <li key={post.id} className="md:border-t md:border-[var(--border)]">
                    <BlogPostCard post={post} compact />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {!loading && !error && showList && posts.length > 0 ? (
        <section aria-labelledby="todas-publicacoes" className="mt-12 md:mt-16">
          <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 id="todas-publicacoes" className="text-2xl font-semibold tracking-tight">
                {filtering ? 'Resultados' : lead ? 'Mais publicações' : 'Todas as publicações'}
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]" role="status" aria-live="polite">
                {filtering ? publicationCount(listPosts.length) : `${publicationCount(posts.length)} no total`}
              </p>
            </div>
            {showFilters ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:pb-0" role="group" aria-label="Filtrar por tipo">
                  {FILTERS.map((item) => {
                    const active = filter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[var(--foreground)] text-[var(--background)]'
                            : 'border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)]'
                        }`}
                        onClick={() => changeFilter(item.id)}
                      >
                        <span className="material-icons text-base" aria-hidden>
                          {item.icon}
                        </span>
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <label className="relative block sm:w-64">
                  <span className="sr-only">Buscar publicações</span>
                  <span className="material-icons pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xl text-[var(--muted)]" aria-hidden>
                    search
                  </span>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => changeQuery(event.target.value)}
                    placeholder="Buscar publicações"
                    className="min-h-11 w-full rounded-full! border border-[var(--border)] bg-[var(--input)] pr-4! pl-10! text-base text-[var(--foreground)] outline-none focus-visible:border-[var(--ring)] focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                  />
                </label>
              </div>
            ) : null}
          </div>

          {filtering && listPosts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-[var(--border)] p-8 text-center">
              <span className="material-icons text-4xl text-[var(--muted)]" aria-hidden>
                manage_search
              </span>
              <p className="mt-2 text-[var(--muted)]">Nenhuma publicação corresponde aos filtros.</p>
              <button type="button" className="btn-outline-primary mt-4 min-h-11 px-4 text-sm" onClick={clearFilters}>
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post) => (
                <BlogPostCard key={post.id} post={post} />
              ))}
            </div>
          )}

          {listPosts.length > visibleCount ? (
            <div className="mt-10 flex justify-center">
              <button type="button" className="btn-outline-primary min-h-11 px-6" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
                Carregar mais publicações
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {cta ? (
        <section className="mt-16 flex flex-col gap-6 overflow-hidden rounded-3xl bg-[var(--header-bg)] p-8 text-[var(--header-fg)] md:flex-row md:items-center md:justify-between md:p-10">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--header-fg)]">{cta.title}</h2>
            <p className="mt-2 text-base leading-relaxed opacity-80">{cta.description}</p>
          </div>
          <Link href={cta.href} className="btn-primary inline-flex min-h-11 shrink-0 items-center gap-2 self-start px-5 md:self-auto">
            {cta.linkLabel}
            <span className="material-icons text-lg" aria-hidden>
              arrow_forward
            </span>
          </Link>
        </section>
      ) : null}
    </div>
  );
}
