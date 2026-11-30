import { bodyFromBlocks, readBlocks, slugifyTitle } from '@/domains/media/blocks';
import { plainTextFromHtml, toEditorHtml } from '@/domains/media/richText';
import type { MediaKind, MediaPost, PostBlock } from '@/domains/media/types';

const WORDS_PER_MINUTE = 200;

export function readingMinutes(post: Pick<MediaPost, 'body' | 'videoUrl' | 'blocks'>): number {
  const text = bodyFromBlocks(readBlocks(post));
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function readingTimeLabel(minutes: number): string {
  return `${minutes} min de leitura`;
}

function normalized(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterBlogPosts(posts: MediaPost[], kind: 'all' | MediaKind, query: string): MediaPost[] {
  const terms = normalized(query).split(/\s+/).filter(Boolean);
  return posts.filter((post) => {
    if (kind !== 'all' && post.kind !== kind) return false;
    if (terms.length === 0) return true;
    const haystack = normalized(`${post.title} ${post.excerpt}`);
    return terms.every((term) => haystack.includes(term));
  });
}

function publishedTime(post: MediaPost): number {
  return new Date(post.publishedAt ?? post.createdAt).getTime();
}

/** Mesmo tipo primeiro; dentro de cada grupo, os mais recentes. */
export function relatedBlogPosts(current: MediaPost, posts: MediaPost[], limit = 3): MediaPost[] {
  return posts
    .filter((post) => String(post.id) !== String(current.id))
    .sort((a, b) => {
      const sameKind = Number(b.kind === current.kind) - Number(a.kind === current.kind);
      return sameKind || publishedTime(b) - publishedTime(a);
    })
    .slice(0, limit);
}

export interface AdjacentBlogPosts {
  newer: MediaPost | null;
  older: MediaPost | null;
}

export function adjacentBlogPosts(current: MediaPost, posts: MediaPost[]): AdjacentBlogPosts {
  const sorted = [...posts].sort((a, b) => publishedTime(b) - publishedTime(a));
  const index = sorted.findIndex((post) => String(post.id) === String(current.id));
  if (index === -1) return { newer: null, older: null };
  return { newer: sorted[index - 1] ?? null, older: sorted[index + 1] ?? null };
}

export interface PostHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface PostOutline {
  html: Map<string, string>;
  headings: PostHeading[];
}

/** Gera âncoras estáveis para h2/h3 dos blocos de texto; o sumário e a renderização usam o mesmo resultado. */
export function outlinePostBlocks(blocks: PostBlock[]): PostOutline {
  const html = new Map<string, string>();
  const headings: PostHeading[] = [];
  const used = new Set<string>();

  for (const block of blocks) {
    if (block.type !== 'text' && block.type !== 'section') continue;
    if (!block.text.trim()) continue;
    const anchored = toEditorHtml(block.text).replace(
      /<(h2|h3)>([\s\S]*?)<\/\1>/g,
      (_match, tag: 'h2' | 'h3', inner: string) => {
        const text = plainTextFromHtml(inner).replace(/\s+/g, ' ');
        if (!text) return `<${tag}>${inner}</${tag}>`;
        const base = `secao-${slugifyTitle(text) || 'topico'}`;
        let id = base;
        for (let suffix = 2; used.has(id); suffix += 1) id = `${base}-${suffix}`;
        used.add(id);
        headings.push({ id, text, level: tag === 'h2' ? 2 : 3 });
        return `<${tag} id="${id}">${inner}</${tag}>`;
      },
    );
    html.set(block.id, anchored);
  }

  return { html, headings };
}
