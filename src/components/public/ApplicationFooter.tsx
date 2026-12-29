"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type ReactNode } from "react";

import { PORTAL_TRANSPARENCY_FOOTER } from "@/core/institution/transparencyFooter";

import { SiteFooterCredits } from "./SiteFooterCredits";
import { SiteFooterExpandedContent } from "./SiteFooterExpandedContent";

const SWIPE_UP_THRESHOLD_PX = 48;
const SWIPE_DOWN_COLLAPSE_PX = 56;

type ApplicationFooterProps = {
  className?: string;
  topSlot?: ReactNode;
};

export function ApplicationFooter({
  className = "",
  topSlot,
}: ApplicationFooterProps) {
  const transparency = PORTAL_TRANSPARENCY_FOOTER;
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const touchStartY = useRef<number | null>(null);

  const onTouchStart = useCallback((event: React.TouchEvent) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
  }, []);

  const onTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      const startY = touchStartY.current;
      const endY = event.changedTouches[0]?.clientY;
      touchStartY.current = null;
      if (startY == null || endY == null) return;
      const delta = startY - endY;
      if (delta >= SWIPE_UP_THRESHOLD_PX) {
        setMobileExpanded(true);
        return;
      }
      if (delta <= -SWIPE_DOWN_COLLAPSE_PX && mobileExpanded) {
        setMobileExpanded(false);
      }
    },
    [mobileExpanded],
  );

  const expandedDataAttr = mobileExpanded ? "true" : "false";

  return (
    <footer
      className={`group/app-footer text-sm text-[var(--muted)] ${className}`}
      data-footer-expanded={expandedDataAttr}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {topSlot ? (
        <div className="border-t border-[var(--border)] bg-[var(--card)] px-4 py-8">
          <div className="mx-auto max-w-6xl">{topSlot}</div>
        </div>
      ) : null}

      <div
        id="site-footer-expanded-panel"
        data-expanded={expandedDataAttr}
        className="max-h-0 overflow-hidden opacity-0 transition-[max-height,opacity] duration-300 ease-out max-md:data-[expanded=true]:max-h-[2000px] max-md:data-[expanded=true]:opacity-100 md:group-hover/app-footer:max-h-[2000px] md:group-hover/app-footer:opacity-100"
      >
        <SiteFooterExpandedContent />
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--card)] px-4 py-2">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <p className="m-0 text-sm font-medium text-[var(--foreground)]">
              {transparency.title}
            </p>
            <p className="mt-1 text-sm tabular-nums text-[var(--muted)]">
              <span className="text-[var(--muted)]">{transparency.cnpjLabel}:</span>{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {transparency.cnpj}
              </span>
            </p>
            <p className="mt-1 flex items-center gap-1 text-[0.7rem] leading-snug text-[var(--muted)] md:hidden">
              <span className="material-icons text-base" aria-hidden>
                keyboard_arrow_up
              </span>
              Arraste para cima para ver documentos legais
            </p>
            <p className="hidden text-[0.7rem] leading-snug text-[var(--muted)] md:mt-0.5 md:block">
              Passe o mouse aqui para ver documentos legais
            </p>
          </div>
          <Link
            href={transparency.href}
            className="btn-outline-primary inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 px-3.5 text-sm font-semibold no-underline hover:no-underline sm:w-auto"
          >
            <span className="material-icons text-lg" aria-hidden>
              visibility
            </span>
            {transparency.linkLabel}
          </Link>
        </div>
      </div>

      <SiteFooterCredits />
    </footer>
  );
}