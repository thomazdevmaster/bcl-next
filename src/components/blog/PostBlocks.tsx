import type { ReactNode } from 'react';
import { AlbumBlock } from '@/components/blog/AlbumBlock';
import { FreeformCanvas } from '@/components/blog/FreeformCanvas';
import { outlinePostBlocks } from '@/domains/blog/reading';
import type { MediaSize, PostBlock, SectionLayout } from '@/domains/media/types';
import { postMediaSrc } from '@/lib/postMediaSrc';

const IMAGE_LIMIT: Record<MediaSize, string> = {
  small: 'max-h-56 max-w-xs',
  medium: 'max-h-80 max-w-xl',
  large: 'max-h-[32rem] max-w-4xl',
};

const proseClass =
  'post-rich-text min-w-0 text-[1.0625rem] leading-[1.75] text-[var(--foreground)] md:text-lg [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:scroll-mt-24 [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:tracking-tight [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:scroll-mt-24 [&_h3]:text-xl [&_h3]:leading-snug [&_p]:mb-5 [&_li]:mb-1.5 [&>:first-child]:mt-0';

const readingColumnClass = 'mx-auto w-full max-w-[68ch]';

const naturalImageClass = 'mx-auto block h-auto w-auto max-w-full rounded-2xl shadow-[var(--shadow-soft)]';

const fittedImageClass = 'block h-auto w-full min-w-0 rounded-2xl object-contain shadow-[var(--shadow-soft)]';

const captionClass = 'mt-2 block w-0 min-w-full text-sm text-[var(--muted)]';

function sectionColumns(layout: SectionLayout, size: MediaSize): string {
  if (layout === 'stack-image' || layout === 'stack-text') return 'grid-cols-1';
  if (layout === 'text-image') {
    if (size === 'large') return 'md:grid-cols-[1fr_2fr]';
    if (size === 'small') return 'md:grid-cols-[2fr_1fr]';
    return 'md:grid-cols-2';
  }
  if (size === 'large') return 'md:grid-cols-[2fr_1fr]';
  if (size === 'small') return 'md:grid-cols-[1fr_2fr]';
  return 'md:grid-cols-2';
}

function SectionBlock({
  block,
  html,
  fitted = false,
  controls = null,
}: {
  block: Extract<PostBlock, { type: 'section' }>;
  html: string;
  fitted?: boolean;
  controls?: ReactNode;
}) {
  const imageFirst = block.layout === 'image-text' || block.layout === 'stack-image';
  const stacked = fitted || block.layout === 'stack-image' || block.layout === 'stack-text';
  const text = html ? (
    <div className={stacked && !fitted ? `${readingColumnClass} ${proseClass}` : proseClass} dangerouslySetInnerHTML={{ __html: html }} />
  ) : null;
  const image = block.src ? (
    <figure className={`m-0 min-w-0 ${fitted ? 'w-full' : stacked ? 'mx-auto w-fit max-w-full' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- URLs definidos no post */}
      <img
        src={postMediaSrc(block.src)}
        alt={block.alt}
        className={
          fitted
            ? fittedImageClass
            : stacked
              ? `${naturalImageClass} ${IMAGE_LIMIT[block.size]}`
              : 'h-auto max-h-80 w-full rounded-2xl object-cover object-center shadow-[var(--shadow-soft)]'
        }
      />
      {block.caption ? <figcaption className={`${captionClass}${stacked ? ' text-center' : ''}`}>{block.caption}</figcaption> : null}
    </figure>
  ) : null;

  return (
    <section data-frame-content className={`relative ${fitted ? 'w-full' : 'mx-auto w-full max-w-4xl'}`}>
      <div className={`grid items-center gap-6 ${fitted ? 'grid-cols-1' : sectionColumns(block.layout, block.size)}`}>
        {imageFirst ? (
          <>
            {image}
            {text}
          </>
        ) : (
          <>
            {text}
            {image}
          </>
        )}
      </div>
      {controls}
    </section>
  );
}

function VideoFigure({ block, controls = null }: { block: Extract<PostBlock, { type: 'video' }>; controls?: ReactNode }) {
  if (block.youtubeId) {
    return (
      <figure data-frame-content className="relative m-0 min-w-0">
        <div className="aspect-video overflow-hidden rounded-2xl bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${block.youtubeId}`}
            title={block.caption || 'Vídeo'}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {block.caption ? <figcaption className={captionClass}>{block.caption}</figcaption> : null}
        {controls}
      </figure>
    );
  }
  if (!block.src) return null;
  return (
    <figure data-frame-content className="relative m-0 min-w-0">
      <video src={postMediaSrc(block.src)} controls className="aspect-video w-full rounded-2xl bg-black object-contain" />
      {block.caption ? <figcaption className={captionClass}>{block.caption}</figcaption> : null}
      {controls}
    </figure>
  );
}

export function PostBlocks({
  blocks,
  arrange = false,
  onArrange,
}: {
  blocks: PostBlock[];
  arrange?: boolean;
  onArrange?: (blocks: PostBlock[]) => void;
}) {
  const { html } = outlinePostBlocks(blocks);
  const placed = blocks.some((block) => block.frame);
  if (arrange || placed) {
    return (
      <FreeformCanvas blocks={blocks} arrange={arrange} onArrange={onArrange}>
        {(block, fitted, controls) => <SingleBlock block={block} html={html.get(block.id) ?? ''} fitted={fitted} controls={controls} />}
      </FreeformCanvas>
    );
  }

  const rendered: ReactNode[] = [];
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (block.type !== 'video') {
      rendered.push(<SingleBlock key={block.id} block={block} html={html.get(block.id) ?? ''} />);
      continue;
    }
    const videos: Extract<PostBlock, { type: 'video' }>[] = [];
    while (index < blocks.length && blocks[index].type === 'video') {
      videos.push(blocks[index] as Extract<PostBlock, { type: 'video' }>);
      index += 1;
    }
    index -= 1;
    rendered.push(
      <div key={videos[0].id} className={`grid gap-4 ${videos.length > 1 ? 'sm:grid-cols-2' : 'mx-auto w-full max-w-3xl'}`}>
        {videos.map((video) => (
          <VideoFigure key={video.id} block={video} />
        ))}
      </div>,
    );
  }

  return <div className="mt-8 space-y-8">{rendered}</div>;
}

function SingleBlock({
  block,
  html,
  fitted = false,
  controls = null,
}: {
  block: PostBlock;
  html: string;
  fitted?: boolean;
  controls?: ReactNode;
}) {
  if (block.type === 'text') {
    if (!html) return null;
    return (
      <div data-frame-content className={`relative ${fitted ? 'w-full' : readingColumnClass}`}>
        <div className={proseClass} dangerouslySetInnerHTML={{ __html: html }} />
        {controls}
      </div>
    );
  }

  if (block.type === 'section') {
    if (!html && !block.src) return null;
    return <SectionBlock block={block} html={html} fitted={fitted} controls={controls} />;
  }

  if (block.type === 'image') {
    if (!block.src) return null;
    return (
      <figure data-frame-content className={`relative m-0 ${fitted ? 'w-full' : 'mx-auto w-fit max-w-full'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- URLs definidos no post */}
        <img src={postMediaSrc(block.src)} alt={block.alt} className={fitted ? fittedImageClass : `${naturalImageClass} ${IMAGE_LIMIT[block.size]}`} />
        {block.caption ? <figcaption className={`${captionClass} text-center`}>{block.caption}</figcaption> : null}
        {controls}
      </figure>
    );
  }

  if (block.type === 'album') {
    return (
      <div data-frame-content className={`relative ${fitted ? 'w-full' : 'mx-auto w-full max-w-4xl'}`}>
        <AlbumBlock
          images={block.images.map((image) => ({
            ...image,
            src: postMediaSrc(image.src),
          }))}
          layout={block.layout}
          caption={block.caption}
        />
        {controls}
      </div>
    );
  }

  if (block.type === 'video') {
    return (
      <div className={fitted ? 'w-full' : 'mx-auto w-full max-w-3xl'}>
        <VideoFigure block={block} controls={controls} />
      </div>
    );
  }

  if (!block.src) return null;
  return (
    <figure data-frame-content className={`relative m-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 ${fitted ? 'w-full' : readingColumnClass}`}>
      {block.title ? <figcaption className="mb-2 text-sm font-medium">{block.title}</figcaption> : null}
      <audio src={postMediaSrc(block.src)} controls className="w-full" />
      {controls}
    </figure>
  );
}
