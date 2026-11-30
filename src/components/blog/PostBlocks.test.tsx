// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { PostBlock } from '@/domains/media/types';

import { PostBlocks } from './PostBlocks';

describe('PostBlocks', () => {
  afterEach(cleanup);

  it('rendersTextHeadingsWithAnchorsUsedByTheTableOfContents', () => {
    const blocks: PostBlock[] = [
      { id: 'b1', type: 'text', text: '<h2>Origem</h2><p>Fundada em 1894.</p>' },
      { id: 'b2', type: 'section', layout: 'image-text', text: '<h2>Sede</h2>', src: '/sede.jpg', alt: 'Sede da banda', caption: 'Fachada', size: 'medium' },
    ];

    render(<PostBlocks blocks={blocks} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Origem' }).id).toBe('secao-origem');
    expect(screen.getByRole('heading', { level: 2, name: 'Sede' }).id).toBe('secao-sede');
    expect(screen.getByText('Fundada em 1894.')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Sede da banda' })).toBeTruthy();
    expect(screen.getByText('Fachada')).toBeTruthy();
  });

  it('skipsEmptyTextBlocksAndKeepsLegacyPlainText', () => {
    const { container } = render(
      <PostBlocks
        blocks={[
          { id: 'b1', type: 'text', text: '   ' },
          { id: 'b2', type: 'text', text: 'Linha um\nLinha dois' },
        ]}
      />,
    );

    expect(container.querySelectorAll('.post-rich-text')).toHaveLength(1);
    expect(screen.getByText('Linha um')).toBeTruthy();
    expect(screen.getByText('Linha dois')).toBeTruthy();
  });

  it('keeps the caption directly under the image and places a saved frame', () => {
    const { container } = render(
      <PostBlocks
        blocks={[
          {
            id: 'foto',
            type: 'image',
            src: '/sede.jpg',
            alt: 'Sede da banda',
            caption: 'Fachada',
            size: 'small',
            frame: { x: 12, y: 30, w: 40 },
          },
        ]}
      />,
    );

    const image = screen.getByRole('img', { name: 'Sede da banda' });
    expect(image.nextElementSibling?.tagName).toBe('FIGCAPTION');
    expect(image.nextElementSibling?.textContent).toBe('Fachada');
    expect(image.className).toContain('object-contain');
    expect(image.className).not.toContain('object-cover');
    const placed = container.querySelector<HTMLElement>('[data-block-id="foto"]');
    expect(placed?.style.left).toBe('12%');
    expect(placed?.style.width).toBe('40%');
    expect(placed?.dataset.frameY).toBe('30');
    expect(placed?.className).toContain('absolute');
  });

  it('starts free placement from the preview handles', () => {
    const onArrange = vi.fn();
    const blocks: PostBlock[] = [
      { id: 'foto', type: 'image', src: '/sede.jpg', alt: 'Sede', caption: 'Fachada', size: 'medium' },
    ];
    render(<PostBlocks blocks={blocks} arrange onArrange={onArrange} />);

    expect(screen.getByRole('img', { name: 'Sede' }).className).not.toContain('object-contain');

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Mover imagem 1' }), {
      pointerId: 1,
      clientX: 10,
      clientY: 20,
    });

    const placed = onArrange.mock.calls.at(-1)?.[0] as PostBlock[];
    expect(placed[0]?.frame).toEqual({ x: 0, y: 0, w: 20 });

    fireEvent.keyDown(screen.getByRole('button', { name: 'Mover imagem 1' }), { key: 'ArrowRight' });
    const moved = onArrange.mock.calls.at(-1)?.[0] as PostBlock[];
    expect(moved[0]?.frame).toEqual({ x: 2, y: 0, w: 20 });

    fireEvent.keyDown(screen.getByRole('button', { name: 'Redimensionar imagem 1' }), { key: 'ArrowRight' });
    const resized = onArrange.mock.calls.at(-1)?.[0] as PostBlock[];
    expect(resized[0]?.frame?.w).toBe(22);
  });
});
