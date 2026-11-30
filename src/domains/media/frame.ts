import type { BlockFrame, PostBlock } from './types';

const MIN_WIDTH = 20;

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function between(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampFrame(frame: BlockFrame): BlockFrame {
  const w = between(frame.w, MIN_WIDTH, 100);
  return {
    x: round(between(frame.x, 0, 100 - w)),
    y: round(Math.max(0, frame.y)),
    w: round(w),
  };
}

export function readFrame(value: unknown): BlockFrame | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const raw = value as Record<string, unknown>;
  if (typeof raw.x !== 'number' || typeof raw.y !== 'number' || typeof raw.w !== 'number') return undefined;
  if (![raw.x, raw.y, raw.w].every(Number.isFinite)) return undefined;
  return clampFrame({ x: raw.x, y: raw.y, w: raw.w });
}

export function moveFrame(frame: BlockFrame, dx: number, dy: number): BlockFrame {
  return clampFrame({ x: frame.x + dx, y: frame.y + dy, w: frame.w });
}

export function resizeFrame(frame: BlockFrame, dw: number): BlockFrame {
  return clampFrame({ x: frame.x, y: frame.y, w: frame.w + dw });
}

function boxesOverlap(
  x: number,
  y: number,
  w: number,
  h: number,
  other: { x: number; y: number; w: number; h: number },
): boolean {
  const horizontal = x < other.x + other.w - 0.5 && other.x < x + w - 0.5;
  const vertical = y < other.y + other.h - 0.5 && other.y < y + h - 0.5;
  return horizontal && vertical;
}

/** Encosta cada bloco no de cima da mesma coluna. Reduzir a foto sobe os blocos seguintes. */
export function unstackFrames(
  items: { id: string; frame: BlockFrame; height: number }[],
  canvasWidth: number,
  gap = 3,
): Map<string, BlockFrame> {
  const width = canvasWidth > 0 ? canvasWidth : 1;
  const ordered = [...items].sort(
    (a, b) => a.frame.y - b.frame.y || a.frame.x - b.frame.x || a.id.localeCompare(b.id),
  );
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  const result = new Map<string, BlockFrame>();
  for (const item of ordered) {
    const h = (Math.max(0, item.height) / width) * 100;
    let y = 0;
    for (let guard = 0; guard < ordered.length; guard += 1) {
      const hit = placed.find((other) => boxesOverlap(item.frame.x, y, item.frame.w, h, other));
      if (!hit) break;
      y = hit.y + hit.h + gap;
    }
    const frame = clampFrame({ x: item.frame.x, y, w: item.frame.w });
    result.set(item.id, frame);
    placed.push({ x: frame.x, y: frame.y, w: frame.w, h });
  }
  return result;
}

/** Na primeira arrastada mede o fluxo. Depois, a posição já gravada é a origem, para o quadro não saltar. */
export function framesForDrag(blocks: PostBlock[], measured: Map<string, BlockFrame>): Map<string, BlockFrame> {
  const frames = new Map<string, BlockFrame>();
  for (const block of blocks) {
    const frame = block.frame ?? measured.get(block.id);
    if (frame) frames.set(block.id, clampFrame(frame));
  }
  return frames;
}

export function withFrames(blocks: PostBlock[], frames: Map<string, BlockFrame>): PostBlock[] {
  return blocks.map((block) => {
    const frame = frames.get(block.id);
    return frame ? { ...block, frame } : block;
  });
}

export function withoutFrames(blocks: PostBlock[]): PostBlock[] {
  return blocks.map((block) => {
    if (!block.frame) return block;
    const next = { ...block };
    delete next.frame;
    return next;
  });
}

/** Mede cada bloco em relação à largura da tela. Antes de posicionar, usa a caixa visível do conteúdo. */
export function framesFromMeasure(canvas: HTMLElement): Map<string, BlockFrame> {
  const bounds = canvas.getBoundingClientRect();
  const width = bounds.width || 1;
  const placed = canvas.dataset.placed === 'true';
  const frames = new Map<string, BlockFrame>();
  for (const node of canvas.querySelectorAll<HTMLElement>('[data-block-id]')) {
    const id = node.dataset.blockId;
    if (!id) continue;
    const content = node.querySelector<HTMLElement>('[data-frame-content]');
    const target = !placed && content ? content : node;
    const box = target.getBoundingClientRect();
    frames.set(
      id,
      clampFrame({
        x: ((box.left - bounds.left) / width) * 100,
        y: ((box.top - bounds.top) / width) * 100,
        w: (box.width / width) * 100,
      }),
    );
  }
  return frames;
}
