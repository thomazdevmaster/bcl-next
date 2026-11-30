// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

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
});
