// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MediaPost } from '@/domains/media/types';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

function post(id: number, overrides: Partial<MediaPost> = {}): MediaPost {
  const publishedAt = new Date(Date.UTC(2026, 0, id)).toISOString();
  return {
    id,
    title: `Post ${id}`,
    slug: `post-${id}`,
    excerpt: `Resumo ${id}`,
    body: '',
    kind: 'article',
    status: 'published',
    createdAt: publishedAt,
    updatedAt: publishedAt,
    publishedAt,
    ...overrides,
  };
}

function mockBlog(posts: MediaPost[], page: unknown = {}) {
  vi.mocked(apiFetch).mockImplementation(async (path: string) => {
    if (path === '/media') return posts as never;
    if (path === '/blogpage') return page as never;
    throw new Error(`unexpected ${path}`);
  });
}

async function renderBlog() {
  const { default: BlogPage } = await import('./page');
  render(<BlogPage />);
}

describe('BlogPage', () => {
  beforeEach(() => {
    vi.mocked(apiFetch).mockReset();
  });
  afterEach(cleanup);

  it('showsTheLeadStoryThenRecentPostsThenTheRemainingGrid', async () => {
    mockBlog([...Array.from({ length: 6 }, (_, index) => post(index + 1)), post(99, { status: 'draft' })]);
    await renderBlog();

    const highlights = await screen.findByRole('region', { name: 'Destaques' });
    expect(within(highlights).getByRole('heading', { level: 2, name: 'Post 6' })).toBeTruthy();
    expect(within(highlights).getAllByRole('heading', { level: 3 }).map((item) => item.textContent)).toEqual(['Post 5', 'Post 4', 'Post 3']);

    const list = screen.getByRole('region', { name: 'Mais publicações' });
    expect(within(list).getAllByRole('heading', { level: 3 }).map((item) => item.textContent)).toEqual(['Post 2', 'Post 1']);
    expect(screen.getByText('6 publicações no total')).toBeTruthy();
    expect(screen.queryByText('Post 99')).toBeNull();
  });

  it('filtersByKindAndSearchHidingHighlightsAndAllowsClearing', async () => {
    mockBlog([
      post(1, { title: 'Concerto de Natal' }),
      post(2, { title: 'Fotos da procissão', kind: 'photo' }),
      post(3, { title: 'Ensaio aberto', kind: 'video' }),
    ]);
    await renderBlog();
    await screen.findByRole('region', { name: 'Destaques' });

    fireEvent.click(screen.getByRole('button', { name: /Galerias/ }));
    expect(screen.getByRole('button', { name: /Galerias/ }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('region', { name: 'Destaques' })).toBeNull();
    const results = screen.getByRole('region', { name: 'Resultados' });
    expect(within(results).getAllByRole('heading', { level: 3 }).map((item) => item.textContent)).toEqual(['Fotos da procissão']);
    expect(screen.getByText('1 publicação')).toBeTruthy();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar publicações' }), { target: { value: 'natal' } });
    expect(screen.getByText('Nenhuma publicação corresponde aos filtros.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(screen.getByRole('region', { name: 'Destaques' })).toBeTruthy();
    expect((screen.getByRole('searchbox', { name: 'Buscar publicações' }) as HTMLInputElement).value).toBe('');
  });

  it('paginatesTheGridWithLoadMore', async () => {
    mockBlog(Array.from({ length: 15 }, (_, index) => post(index + 1)));
    await renderBlog();

    const list = await screen.findByRole('region', { name: 'Mais publicações' });
    expect(within(list).getAllByRole('heading', { level: 3 })).toHaveLength(9);

    fireEvent.click(screen.getByRole('button', { name: 'Carregar mais publicações' }));
    expect(within(list).getAllByRole('heading', { level: 3 })).toHaveLength(11);
    expect(screen.queryByRole('button', { name: 'Carregar mais publicações' })).toBeNull();
  });

  it('respectsTheSectionsConfiguredInBlogOrganization', async () => {
    mockBlog([post(1), post(2)], {
      id: 'blog',
      postOrder: ['1'],
      sections: [
        { type: 'header', enabled: true, eyebrow: 'Notícias', title: 'Diário da banda', description: 'Tudo da BCL.' },
        { type: 'filters', enabled: false },
        { type: 'featured', enabled: false },
        { type: 'list', enabled: true },
        { type: 'cta', enabled: true, title: 'Venha ouvir', description: 'Veja as datas.', linkLabel: 'Abrir agenda', href: '/agenda' },
      ],
    });
    await renderBlog();

    expect(await screen.findByRole('heading', { level: 1, name: 'Diário da banda' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Destaques' })).toBeNull();
    expect(screen.queryByRole('searchbox')).toBeNull();
    const list = screen.getByRole('region', { name: 'Todas as publicações' });
    expect(within(list).getAllByRole('heading', { level: 3 }).map((item) => item.textContent)).toEqual(['Post 1', 'Post 2']);
    expect(screen.getByRole('link', { name: /Abrir agenda/ }).getAttribute('href')).toBe('/agenda');
  });

  it('showsARetryableErrorWhenTheApiFails', async () => {
    mockBlog([post(1)]);
    vi.mocked(apiFetch).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await renderBlog();

    const alert = await screen.findByRole('alert');
    fireEvent.click(within(alert).getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByRole('heading', { level: 2, name: 'Post 1' })).toBeTruthy();
  });
});

