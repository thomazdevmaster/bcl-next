'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { framesForDrag, framesFromMeasure, moveFrame, resizeFrame, unstackFrames, withFrames } from '@/domains/media/frame';
import type { BlockFrame, PostBlock } from '@/domains/media/types';

const KIND: Record<PostBlock['type'], string> = {
  text: 'texto',
  section: 'seção',
  image: 'imagem',
  album: 'álbum',
  video: 'vídeo',
  audio: 'áudio',
};

interface Drag {
  pointerId: number;
  id: string;
  mode: 'move' | 'resize';
  startX: number;
  startY: number;
  origin: BlockFrame;
  frames: Map<string, BlockFrame>;
}

function fitCanvas(canvas: HTMLElement) {
  const bounds = canvas.getBoundingClientRect();
  let bottom = 0;
  for (const node of canvas.querySelectorAll<HTMLElement>('[data-block-id]')) {
    bottom = Math.max(bottom, node.getBoundingClientRect().bottom - bounds.top);
  }
  canvas.style.height = `${Math.ceil(bottom + 16)}px`;
}

function separateCanvas(canvas: HTMLElement, blocks: PostBlock[], onArrange?: (blocks: PostBlock[]) => void) {
  const width = canvas.clientWidth || canvas.getBoundingClientRect().width || 1;
  const items = blocks.flatMap((block) => {
    if (!block.frame) return [];
    const node = [...canvas.querySelectorAll<HTMLElement>('[data-block-id]')].find((item) => item.dataset.blockId === block.id);
    if (!node) return [];
    return [{ id: block.id, frame: block.frame, height: node.getBoundingClientRect().height }];
  });
  if (items.length === 0) return;
  const separated = unstackFrames(items, width);
  for (const item of items) {
    const next = separated.get(item.id);
    const node = [...canvas.querySelectorAll<HTMLElement>('[data-block-id]')].find((entry) => entry.dataset.blockId === item.id);
    if (node && next) node.style.top = `${next.y}cqw`;
  }
  const changed = items.some((item) => {
    const next = separated.get(item.id);
    return next !== undefined && Math.abs(next.y - item.frame.y) > 0.4;
  });
  if (changed && onArrange) onArrange(withFrames(blocks, separated));
  fitCanvas(canvas);
}

export function FreeformCanvas({
  blocks,
  arrange = false,
  onArrange,
  children,
}: {
  blocks: PostBlock[];
  arrange?: boolean;
  onArrange?: (blocks: PostBlock[]) => void;
  children: (block: PostBlock, fitted: boolean, controls: ReactNode) => ReactNode;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const blocksRef = useRef(blocks);
  const onArrangeRef = useRef(onArrange);
  const [activeId, setActiveId] = useState<string | null>(null);
  const placed = blocks.some((block) => block.frame);
  const fitted = placed;

  useLayoutEffect(() => {
    blocksRef.current = blocks;
    onArrangeRef.current = onArrange;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!placed) {
      canvas.style.height = '';
      return;
    }
    const fit = () => {
      if (dragRef.current?.mode === 'move') return;
      separateCanvas(canvas, blocksRef.current, onArrangeRef.current);
    };
    fit();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    for (const node of canvas.querySelectorAll<HTMLElement>('[data-block-id]')) observer?.observe(node);
    window.addEventListener('resize', fit);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [placed, blocks, onArrange]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      const canvas = canvasRef.current;
      const apply = onArrangeRef.current;
      if (!drag || !canvas || !apply || event.pointerId !== drag.pointerId) return;
      const width = canvas.clientWidth || 1;
      const dx = ((event.clientX - drag.startX) / width) * 100;
      const dy = ((event.clientY - drag.startY) / width) * 100;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
      const next = new Map(drag.frames);
      if (drag.mode === 'move') {
        next.set(drag.id, moveFrame(drag.origin, dx, dy));
      } else {
        const current = blocksRef.current.find((block) => block.id === drag.id)?.frame ?? drag.origin;
        next.set(drag.id, resizeFrame({ x: current.x, y: current.y, w: drag.origin.w }, dx));
      }
      apply(withFrames(blocksRef.current, next));
    };
    const end = (event: PointerEvent) => {
      if (dragRef.current?.pointerId !== event.pointerId) return;
      dragRef.current = null;
      setActiveId(null);
      const canvas = canvasRef.current;
      if (!canvas) return;
      window.requestAnimationFrame(() => {
        if (dragRef.current) return;
        separateCanvas(canvas, blocksRef.current, onArrangeRef.current);
      });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, []);

  const applyFrames = (id: string, mode: 'move' | 'resize', dx: number, dy: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !onArrange) return;
    const frames = framesForDrag(blocks, framesFromMeasure(canvas));
    const origin = frames.get(id);
    if (!origin) return;
    const next = new Map(frames);
    next.set(id, mode === 'move' ? moveFrame(origin, dx, dy) : resizeFrame(origin, dx));
    onArrange(withFrames(blocks, next));
  };

  const begin = (event: React.PointerEvent<HTMLButtonElement>, id: string, mode: 'move' | 'resize') => {
    const canvas = canvasRef.current;
    if (!canvas || !onArrange) return;
    event.preventDefault();
    event.stopPropagation();
    const frames = framesForDrag(blocks, framesFromMeasure(canvas));
    const origin = frames.get(id);
    if (!origin) return;
    dragRef.current = {
      pointerId: event.pointerId,
      id,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      origin,
      frames,
    };
    setActiveId(id);
    onArrange(withFrames(blocks, frames));
  };

  const onKey = (event: React.KeyboardEvent<HTMLButtonElement>, id: string, mode: 'move' | 'resize') => {
    const step = event.shiftKey ? 8 : 2;
    if (mode === 'resize') {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      applyFrames(id, mode, event.key === 'ArrowRight' ? step : -step, 0);
      return;
    }
    const delta =
      event.key === 'ArrowLeft' ? [-step, 0] : event.key === 'ArrowRight' ? [step, 0] : event.key === 'ArrowUp' ? [0, -step] : event.key === 'ArrowDown' ? [0, step] : null;
    if (!delta) return;
    event.preventDefault();
    applyFrames(id, mode, delta[0], delta[1]);
  };

  return (
    <div
      ref={canvasRef}
      data-placed={placed ? 'true' : undefined}
      className={placed ? 'relative mt-8' : 'mt-8 space-y-8'}
      style={placed ? { containerType: 'inline-size' } : undefined}
    >
      {blocks.map((block, index) => {
        const order = blocks.slice(0, index).filter((item) => item.type === block.type).length + 1;
        const label = `${KIND[block.type]} ${order}`;
        const frame = block.frame;
        return (
          <div
            key={block.id}
            data-block-id={block.id}
            className={placed ? `absolute min-w-0 ${activeId === block.id ? 'z-30 ring-2 ring-[var(--primary)] ring-offset-2' : 'z-10'}` : 'relative'}
            data-frame-y={placed && frame ? frame.y : undefined}
            style={
              placed && frame
                ? { left: `${frame.x}%`, top: `${frame.y}cqw`, width: `${frame.w}%` }
                : undefined
            }
          >
            {children(
              block,
              fitted,
              arrange ? (
                <>
                  <button
                    type="button"
                    className="absolute top-0 left-1/2 z-20 inline-flex h-11 w-11 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-[var(--shadow-soft)] touch-none active:cursor-grabbing"
                    aria-label={`Mover ${label}`}
                    onPointerDown={(event) => begin(event, block.id, 'move')}
                    onKeyDown={(event) => onKey(event, block.id, 'move')}
                  >
                    <span className="material-icons text-lg" aria-hidden>
                      open_with
                    </span>
                  </button>
                  <button
                    type="button"
                    className="absolute right-0 bottom-0 z-20 inline-flex h-11 w-11 cursor-nwse-resize items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-[var(--shadow-soft)] touch-none"
                    aria-label={`Redimensionar ${label}`}
                    onPointerDown={(event) => begin(event, block.id, 'resize')}
                    onKeyDown={(event) => onKey(event, block.id, 'resize')}
                  >
                    <span className="material-icons text-lg" aria-hidden>
                      open_in_full
                    </span>
                  </button>
                </>
              ) : null,
            )}
          </div>
        );
      })}
    </div>
  );
}
