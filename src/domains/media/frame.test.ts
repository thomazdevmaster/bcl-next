// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { readBlocks } from './blocks';
import { clampFrame, framesForDrag, framesFromMeasure, moveFrame, readFrame, resizeFrame, unstackFrames, withoutFrames } from './frame';
import type { PostBlock } from './types';

describe('block frame', () => {
  it('keeps a block inside the canvas and at least a fifth of the width', () => {
    expect(clampFrame({ x: -10, y: -4, w: 5 })).toEqual({ x: 0, y: 0, w: 20 });
    expect(clampFrame({ x: 90, y: 140, w: 40 })).toEqual({ x: 60, y: 140, w: 40 });
  });

  it('moves and resizes from the current box', () => {
    expect(moveFrame({ x: 10, y: 20, w: 30 }, 5, -4)).toEqual({ x: 15, y: 16, w: 30 });
    expect(resizeFrame({ x: 10, y: 20, w: 30 }, 15)).toEqual({ x: 10, y: 20, w: 45 });
  });

  it('drops a frame that is not a complete position', () => {
    expect(readFrame({ x: 10, y: 20 })).toBeUndefined();
    expect(readFrame({ x: 10, y: 20, w: Number.NaN })).toBeUndefined();
    expect(readFrame({ x: 10, y: 12, w: 40 })).toEqual({ x: 10, y: 12, w: 40 });
  });

  it('measures the visible content before the blocks are placed', () => {
    const canvas = document.createElement('div');
    const slot = document.createElement('div');
    const content = document.createElement('div');
    slot.dataset.blockId = 'foto';
    content.dataset.frameContent = '';
    slot.append(content);
    canvas.append(slot);
    canvas.getBoundingClientRect = () => rect(0, 0, 200, 400);
    slot.getBoundingClientRect = () => rect(0, 0, 200, 80);
    content.getBoundingClientRect = () => rect(50, 20, 100, 60);

    expect(framesFromMeasure(canvas).get('foto')).toEqual({ x: 25, y: 10, w: 50 });

    canvas.dataset.placed = 'true';
    expect(framesFromMeasure(canvas).get('foto')).toEqual({ x: 0, y: 0, w: 100 });
  });

  it('pushes a covered block below the one above and keeps side by side blocks', () => {
    const frames = unstackFrames(
      [
        { id: 'topo', frame: { x: 0, y: 0, w: 45 }, height: 50 },
        { id: 'coberto', frame: { x: 0, y: 10, w: 45 }, height: 40 },
        { id: 'lado', frame: { x: 55, y: 0, w: 40 }, height: 30 },
      ],
      100,
    );

    expect(frames.get('coberto')?.y).toBe(53);
    expect(frames.get('lado')?.y).toBe(0);
    expect(frames.get('topo')).toEqual({ x: 0, y: 0, w: 45 });
  });

  it('closes a gap left when the block above becomes shorter', () => {
    const frames = unstackFrames(
      [
        { id: 'foto', frame: { x: 0, y: 0, w: 100 }, height: 40 },
        { id: 'texto', frame: { x: 0, y: 180, w: 100 }, height: 30 },
      ],
      100,
    );

    expect(frames.get('texto')?.y).toBe(43);
  });

  it('keeps the saved position when a later drag measures a different box', () => {
    const blocks: PostBlock[] = [
      { id: 'foto', type: 'image', src: '/sede.jpg', alt: 'Sede', caption: '', size: 'small', frame: { x: 18, y: 40, w: 24 } },
    ];
    const measured = new Map([['foto', { x: 0, y: 0, w: 47 }]]);
    expect(framesForDrag(blocks, measured).get('foto')).toEqual({ x: 18, y: 40, w: 24 });
  });

  it('keeps a saved frame on the block and can return the post to flow', () => {
    const blocks = readBlocks({
      body: '',
      videoUrl: '',
      blocks: [
        {
          id: 'foto',
          type: 'image',
          src: '/sede.jpg',
          alt: 'Sede',
          caption: 'Fachada',
          size: 'medium',
          frame: { x: 12, y: 30, w: 48 },
        },
      ],
    });

    expect(blocks[0]?.frame).toEqual({ x: 12, y: 30, w: 48 });
    expect(withoutFrames(blocks)[0]?.frame).toBeUndefined();
  });
});

function rect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  };
}
