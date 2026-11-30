// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { MediaPost } from '@/domains/media/types';
import { apiFetch } from '@/lib/api';

const session = vi.hoisted(() => ({
  isHydrated: true,
  roles: ['public'] as string[],
  permissions: null as string[] | null,
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => session,
}));
vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useParams: () => ({ slug: 'post-2' }) }));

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

const current = post(2, {
  title: 'Cem anos de música',
  blocks: [{ id: 'b1', type: 'text', text: '<h2>Origem</h2><p>Início.</p><h2>Sede</h2><p>Casa.</p><h2>Hoje</h2><p>Agora.</p>' }],
});

async function renderPost() {
  const { default: BlogPostPage } = await import('./page');
  render(<BlogPostPage />);
}

describe('BlogPostPage', () => {
  beforeEach(() => {
    vi.mocked(apiFetch).mockReset();
    session.isHydrated = true;
    session.roles = ['public'];
    session.permissions = null;
  });
  afterEach(cleanup);

  it('rendersTheArticleHeaderBreadcrumbAndTableOfContents', async () => {
    vi.mocked(apiFetch).mockResolvedValue([post(1), current, post(3)]);
    await renderPost();

    expect(await screen.findByRole('heading', { level: 1, name: 'Cem anos de música' })).toBeTruthy();
    const breadcrumb = screen.getByRole('navigation', { name: 'Trilha de navegação' });
    expect(within(breadcrumb).getByRole('link', { name: 'Blog' }).getAttribute('href')).toBe('/blog');
    expect(within(breadcrumb).getByText('Cem anos de música').getAttribute('aria-current')).toBe('page');
    expect(screen.getByText(/Publicado em/)).toBeTruthy();
    expect(screen.getAllByText('1 min de leitura').length).toBeGreaterThan(0);

    const toc = screen.getByRole('navigation', { name: 'Nesta publicação' });
    expect(within(toc).getByRole('link', { name: 'Sede' }).getAttribute('href')).toBe('#secao-sede');
    expect(screen.getByRole('heading', { level: 2, name: 'Sede' }).id).toBe('secao-sede');
    await waitFor(() => {
      expect(document.title).toBe('Cem anos de música · Banda Carmelitana Luminarense');
    });
    expect(screen.queryByRole('link', { name: 'Editar post' })).toBeNull();
  });

  it('showsTheEditLinkOnlyWhenTheSessionCanUpdatePosts', async () => {
    vi.mocked(apiFetch).mockResolvedValue([current]);
    session.roles = ['maestro'];
    await renderPost();

    const edit = await screen.findByRole('link', { name: 'Editar post' });
    expect(edit.getAttribute('href')).toBe('/gestao/midias/2');
    cleanup();

    session.roles = ['musico'];
    session.permissions = ['media:update'];
    vi.mocked(apiFetch).mockResolvedValue([current]);
    await renderPost();
    expect((await screen.findByRole('link', { name: 'Editar post' })).getAttribute('href')).toBe('/gestao/midias/2');
    cleanup();

    session.isHydrated = false;
    vi.mocked(apiFetch).mockResolvedValue([current]);
    await renderPost();
    expect(await screen.findByRole('heading', { level: 1, name: 'Cem anos de música' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Editar post' })).toBeNull();
  });

  it('linksToAdjacentAndRelatedPublishedPostsOnly', async () => {
    vi.mocked(apiFetch).mockResolvedValue([post(1), current, post(3), post(4, { status: 'draft' })]);
    await renderPost();

    const adjacent = await screen.findByRole('navigation', { name: 'Outras publicações' });
    expect(within(adjacent).getByRole('link', { name: /Publicação anterior/ }).getAttribute('href')).toBe('/blog/post-1');
    expect(within(adjacent).getByRole('link', { name: /Próxima publicação/ }).getAttribute('href')).toBe('/blog/post-3');

    const related = screen.getByRole('region', { name: 'Leia também' });
    expect(within(related).getAllByRole('heading', { level: 3 }).map((item) => item.textContent)).toEqual(['Post 3', 'Post 1']);
    expect(screen.queryByText('Post 4')).toBeNull();
  });

  it('showsNotFoundForDraftsAndARetryableError', async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce([{ ...current, status: 'draft' }]);
    await renderPost();
    expect(await screen.findByRole('heading', { name: 'Conteúdo não encontrado' })).toBeTruthy();
    cleanup();

    vi.mocked(apiFetch).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    vi.mocked(apiFetch).mockResolvedValueOnce([current]);
    await renderPost();
    const alert = await screen.findByRole('alert');
    fireEvent.click(within(alert).getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Cem anos de música' })).toBeTruthy();
  });
});
