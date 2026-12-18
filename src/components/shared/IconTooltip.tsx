"use client";

import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { createPortal } from "react-dom";

const TOOLTIP_MAX_WIDTH_PX = 256;
const VIEWPORT_MARGIN_PX = 8;

function mergeHandlers<E extends SyntheticEvent>(
  theirs: ((event: E) => void) | undefined,
  ours: (event: E) => void,
) {
  return (event: E) => {
    theirs?.(event);
    if (!event.defaultPrevented) {
      ours(event);
    }
  };
}

export function IconTooltip({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor || typeof window === "undefined") {
      return;
    }
    const rect = anchor.getBoundingClientRect();
    let left = rect.left;
    const maxLeft =
      window.innerWidth - VIEWPORT_MARGIN_PX - TOOLTIP_MAX_WIDTH_PX;
    left = Math.min(left, maxLeft);
    left = Math.max(VIEWPORT_MARGIN_PX, left);
    setPosition({
      top: rect.bottom + 6,
      left,
    });
  }, []);

  const show = useCallback(() => {
    updatePosition();
    setOpen(true);
  }, [updatePosition]);

  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const reposition = () => updatePosition();
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open, updatePosition]);

  const trigger =
    isValidElement(children) ?
      cloneElement(
        children as ReactElement<{
          "aria-describedby"?: string;
          onMouseEnter?: (event: SyntheticEvent) => void;
          onMouseLeave?: (event: SyntheticEvent) => void;
          onFocus?: (event: SyntheticEvent) => void;
          onBlur?: (event: SyntheticEvent) => void;
        }>,
        {
          "aria-describedby":
            [
              (children as ReactElement<{ "aria-describedby"?: string }>).props[
                "aria-describedby"
              ],
              tooltipId,
            ]
              .filter(Boolean)
              .join(" ") || undefined,
          onMouseEnter: mergeHandlers(
            (children as ReactElement<{ onMouseEnter?: (event: SyntheticEvent) => void }>)
              .props.onMouseEnter,
            show,
          ),
          onMouseLeave: mergeHandlers(
            (children as ReactElement<{ onMouseLeave?: (event: SyntheticEvent) => void }>)
              .props.onMouseLeave,
            hide,
          ),
          onFocus: mergeHandlers(
            (children as ReactElement<{ onFocus?: (event: SyntheticEvent) => void }>)
              .props.onFocus,
            show,
          ),
          onBlur: mergeHandlers(
            (children as ReactElement<{ onBlur?: (event: SyntheticEvent) => void }>)
              .props.onBlur,
            hide,
          ),
        },
      )
    : children;

  return (
    <>
      <span
        ref={anchorRef}
        className={`inline-flex shrink-0 ${className}`}
      >
        {trigger}
      </span>
      {open && typeof document !== "undefined"
        ? createPortal(
            <span
              id={tooltipId}
              role="tooltip"
              style={{
                position: "fixed",
                top: position.top,
                left: position.left,
                zIndex: 9_999,
                maxWidth: TOOLTIP_MAX_WIDTH_PX,
              }}
              className="w-max rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-left text-xs leading-snug text-[var(--foreground)] shadow-[var(--shadow-soft)]"
            >
              {label}
            </span>,
            document.body,
          )
        : null}
    </>
  );
}