"use client";

import type { ReactNode } from "react";

import { useTableCellOverflowTitle } from "./useTableCellOverflowTitle";

interface TableCellTruncatedContentProps {
  children: ReactNode;
  className?: string;
  /** Rótulo do tooltip quando o conteúdo transborda; se omitido, deriva do texto da célula. */
  tooltipLabel?: string;
}

export function TableCellTruncatedContent({
  children,
  className = "",
  tooltipLabel,
}: TableCellTruncatedContentProps) {
  const { ref, title } = useTableCellOverflowTitle(tooltipLabel, children);

  return (
    <div
      ref={ref}
      title={title}
      className={`min-w-0 max-w-full truncate whitespace-nowrap ${className}`.trim()}
    >
      {children}
    </div>
  );
}