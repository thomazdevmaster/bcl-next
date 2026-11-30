// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { MediaPost } from '@/domains/media/types';

import { BlogPostCard } from './BlogPostCard';

const post: MediaPost = {
  id: 1,
  title: 'Retreta na praça',
  slug: 'retreta-na-praca',
  excerpt: 'A banda tocou para a comunidade.',
  body: '',
  kind: 'photo',
  status: 'published',
  createdAt: '2026-05-10T12:00:00.000Z',
  updatedAt: '2026-05-10T12:00:00.000Z',
  publishedAt: '2026-05-10T12:00:00.000Z',
  blocks: [{ id: 'b1', type: 'text', text: '<p>Texto curto</p>' }],
};

describe('BlogPostCard', () => {
  afterEach(cleanup);

  it('rendersTheBlogLeadStoryWithHighlightMetadataAndReadingTime', () => {
    render(<BlogPostCard post={post} featured />);

    expect(screen.getByRole('link').getAttribute('href')).toBe('/blog/retreta-na-praca');
    expect(screen.getByRole('heading', { level: 2, name: post.title })).toBeTruthy();
    expect(screen.getByText('Destaque')).toBeTruthy();
    expect(screen.getByText('Galeria')).toBeTruthy();
    expect(screen.getByText('1 min de leitura')).toBeTruthy();
    expect(screen.getByText('Ler publicação')).toBeTruthy();
  });

  it('rendersGridCardsWithMachineReadableDateAndLevelThreeHeading', () => {
    const { container } = render(<BlogPostCard post={post} />);

    expect(screen.getByRole('heading', { level: 3, name: post.title })).toBeTruthy();
    expect(container.querySelector('time')?.getAttribute('dateTime')).toBe(post.publishedAt);
    expect(screen.queryByText('Destaque')).toBeNull();
  });

  it('rendersCompactRowsWithoutExcerpt', () => {
    render(<BlogPostCard post={post} compact />);

    expect(screen.getByRole('heading', { level: 3, name: post.title })).toBeTruthy();
    expect(screen.queryByText(post.excerpt)).toBeNull();
  });

  it('givesTheHomeLeadTheLatestPostTreatment', () => {
    const { rerender } = render(<BlogPostCard post={post} featured layout="home" />);

    expect(screen.getByRole('heading', { level: 2, name: post.title })).toBeTruthy();
    expect(screen.getByText('Última publicação')).toBeTruthy();
    expect(screen.getByText('Ler publicação')).toBeTruthy();
    expect(screen.getByText('1 min de leitura')).toBeTruthy();
    expect(screen.queryByText('Destaque')).toBeNull();

    rerender(<BlogPostCard post={post} layout="home" />);
    expect(screen.getByRole('heading', { level: 3, name: post.title })).toBeTruthy();
    expect(screen.getByText(post.excerpt)).toBeTruthy();
    expect(screen.queryByText('Última publicação')).toBeNull();
  });
});
