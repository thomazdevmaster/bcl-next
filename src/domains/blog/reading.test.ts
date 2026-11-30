import { describe, expect, it } from 'vitest';

import type { MediaPost, PostBlock } from '@/domains/media/types';

import {
  adjacentBlogPosts,
  filterBlogPosts,
  outlinePostBlocks,
  readingMinutes,
  readingTimeLabel,
  relatedBlogPosts,
} from './reading';

function post(id: number, overrides: Partial<MediaPost> = {}): MediaPost {
  const publishedAt = `202${id}-01-01T00:00:00.000Z`;
  return {
    id,
    title: `Post ${id}`,
    slug: `post-${id}`,
    excerpt: '',
    body: '',
    kind: 'article',
    status: 'published',
    createdAt: publishedAt,
    updatedAt: publishedAt,
    publishedAt,
    ...overrides,
  };
}

describe('readingMinutes', () => {
  it('estimatesAtLeastOneMinuteFromTheTextBlocks', () => {
    const words = Array.from({ length: 600 }, () => 'música').join(' ');
    expect(readingMinutes(post(1, { blocks: [{ id: 'b1', type: 'text', text: `<p>${words}</p>` }] }))).toBe(3);
    expect(readingMinutes(post(2, { blocks: [{ id: 'b1', type: 'text', text: '' }] }))).toBe(1);
    expect(readingTimeLabel(3)).toBe('3 min de leitura');
  });
});

describe('filterBlogPosts', () => {
  const posts = [
    post(1, { title: 'Concerto de Natal', excerpt: 'Apresentação na praça', kind: 'article' }),
    post(2, { title: 'Fotos da procissão', excerpt: 'Galeria completa', kind: 'photo' }),
    post(3, { title: 'Ensaio aberto', excerpt: 'Vídeo do ensaio', kind: 'video' }),
  ];

  it('filtersByKindAndAccentInsensitiveSearchOnTitleAndExcerpt', () => {
    expect(filterBlogPosts(posts, 'photo', '').map(({ id }) => id)).toEqual([2]);
    expect(filterBlogPosts(posts, 'all', 'apresentacao').map(({ id }) => id)).toEqual([1]);
    expect(filterBlogPosts(posts, 'all', 'ENSAIO video').map(({ id }) => id)).toEqual([3]);
    expect(filterBlogPosts(posts, 'article', 'ensaio')).toEqual([]);
    expect(filterBlogPosts(posts, 'all', '   ')).toHaveLength(3);
  });
});

describe('relatedBlogPosts', () => {
  it('prefersTheSameKindThenNewestAndExcludesTheCurrentPost', () => {
    const current = post(1, { kind: 'photo' });
    const posts = [current, post(2), post(3, { kind: 'photo' }), post(4), post(5)];
    expect(relatedBlogPosts(current, posts).map(({ id }) => id)).toEqual([3, 5, 4]);
  });
});

describe('adjacentBlogPosts', () => {
  it('returnsTheNewerAndOlderNeighboursByPublicationDate', () => {
    const posts = [post(1), post(3), post(2)];
    expect(adjacentBlogPosts(posts[2], posts)).toEqual({ newer: posts[1], older: posts[0] });
    expect(adjacentBlogPosts(posts[1], posts)).toEqual({ newer: null, older: posts[2] });
    expect(adjacentBlogPosts(post(9), posts)).toEqual({ newer: null, older: null });
  });
});

describe('outlinePostBlocks', () => {
  it('addsUniqueAnchorsToHeadingsAcrossBlocksAndListsThemInOrder', () => {
    const blocks: PostBlock[] = [
      { id: 'b1', type: 'text', text: '<h2>História &amp; memória</h2><p>Texto</p><h3><strong>Detalhe</strong></h3>' },
      { id: 'b2', type: 'image', src: '/a.jpg', alt: '', caption: '', size: 'medium' },
      { id: 'b3', type: 'section', layout: 'text-image', text: '<h2>História &amp; memória</h2>', src: '', alt: '', caption: '', size: 'medium' },
    ];

    const { html, headings } = outlinePostBlocks(blocks);

    expect(headings).toEqual([
      { id: 'secao-historia-memoria', text: 'História & memória', level: 2 },
      { id: 'secao-detalhe', text: 'Detalhe', level: 3 },
      { id: 'secao-historia-memoria-2', text: 'História & memória', level: 2 },
    ]);
    expect(html.get('b1')).toContain('<h2 id="secao-historia-memoria">');
    expect(html.get('b3')).toContain('<h2 id="secao-historia-memoria-2">');
    expect(html.has('b2')).toBe(false);
  });

  it('keepsSanitizingUnsafeMarkupBeforeAnchoring', () => {
    const { html } = outlinePostBlocks([{ id: 'b1', type: 'text', text: '<h2 onclick="x()">Título</h2><script>alert(1)</script>' }]);
    expect(html.get('b1')).toBe('<h2 id="secao-titulo">Título</h2>');
  });
});
