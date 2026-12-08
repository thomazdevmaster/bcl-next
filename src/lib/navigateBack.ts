export function canNavigateBack(): boolean {
  if (typeof window === "undefined") return false;
  const idx = (window.history.state as { idx?: number } | null)?.idx;
  if (typeof idx === "number" && idx > 0) return true;
  return window.history.length > 1;
}

type NavigateBackRouter = {
  back: () => void;
  push: (href: string) => void;
  replace?: (href: string) => void;
};

/** Volta à rota anterior no App Router; se não houver histórico na sessão, usa o fallback. */
export function navigateBackOr(
  router: NavigateBackRouter,
  fallbackHref: string,
  options?: { replaceFallback?: boolean },
): void {
  if (canNavigateBack()) {
    router.back();
    return;
  }
  if (options?.replaceFallback && router.replace) {
    router.replace(fallbackHref);
    return;
  }
  router.push(fallbackHref);
}