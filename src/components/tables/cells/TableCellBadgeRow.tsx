"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { isTableCellContentTruncated } from "./tableCellOverflowLabel";

/** Badges em célula: uma linha, recorte na largura da coluna (sem flex-wrap). */
export function TableCellBadgeRow({
  children,
  tooltipLabel,
}: {
  children: ReactNode;
  tooltipLabel: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState<string | undefined>();

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const syncTooltip = () => {
      const truncated =
        content.scrollWidth > viewport.clientWidth + 1 ||
        isTableCellContentTruncated(viewport);
      const label = tooltipLabel.trim();
      setTitle(truncated && label ? label : undefined);
    };

    syncTooltip();

    const resizeObserver = new ResizeObserver(() => syncTooltip());
    resizeObserver.observe(viewport);
    resizeObserver.observe(content);
    return () => resizeObserver.disconnect();
  }, [tooltipLabel, children]);

  return (
    <div
      ref={viewportRef}
      title={title}
      className="min-w-0 max-w-full overflow-hidden"
    >
      <div
        ref={contentRef}
        className="flex w-max min-w-0 flex-nowrap items-center gap-1.5"
      >
        {children}
      </div>
    </div>
  );
}