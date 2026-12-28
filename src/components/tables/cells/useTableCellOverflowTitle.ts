"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import {
  isTableCellContentTruncated,
  readTableCellOverflowLabel,
} from "./tableCellOverflowLabel";

export function useTableCellOverflowTitle(
  fullLabel: string | undefined,
  dependencyKey?: unknown,
): { ref: RefObject<HTMLDivElement | null>; title: string | undefined } {
  const ref = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState<string | undefined>();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const syncTooltip = () => {
      const truncated = isTableCellContentTruncated(element);
      const label = fullLabel?.trim() || readTableCellOverflowLabel(element);
      setTitle(truncated && label ? label : undefined);
    };

    syncTooltip();

    const resizeObserver = new ResizeObserver(() => syncTooltip());
    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, [fullLabel, dependencyKey]);

  return { ref, title };
}