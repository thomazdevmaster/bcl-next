"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

function gestaoModeFromQuery(value: string | null): "edit" | "view" {
  if (value === "ver" || value === "view") return "view";
  return "edit";
}

type Options = {
  param: string | null;
  items: Record<string, unknown>[];
  loading: boolean;
  /** Quando o id não está na tabela (ex.: conta aguardando aprovação). */
  resolveMissing?: (
    recordId: string,
  ) => Promise<Record<string, unknown> | null>;
  onOpen: (
    item: Record<string, unknown>,
    mode: "view" | "edit",
  ) => void | Promise<void>;
};

/** Abre registro da gestão a partir de query (?conta=, ?evento=, ?musica=). */
export function useGestaoDeepLink({
  param,
  items,
  loading,
  resolveMissing,
  onOpen,
}: Options) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const resolveMissingRef = useRef(resolveMissing);
  resolveMissingRef.current = resolveMissing;
  const consumedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const skipLoadingGate = Boolean(resolveMissingRef.current);
    if (!param || (loading && !skipLoadingGate)) return;

    const recordId = searchParams.get(param);
    if (!recordId?.trim()) {
      consumedKeyRef.current = null;
      return;
    }

    const modo = searchParams.get("modo");
    const key = `${param}:${recordId}:${modo ?? ""}`;
    if (consumedKeyRef.current === key) return;

    const trimmedId = recordId.trim();

    void (async () => {
      let item =
        items.find((row) => String(row.id) === trimmedId) ?? null;
      if (!item && resolveMissingRef.current) {
        item = await resolveMissingRef.current(trimmedId);
      }
      if (!item) return;

      consumedKeyRef.current = key;
      const mode = gestaoModeFromQuery(modo);

      await Promise.resolve(onOpenRef.current(item, mode));
      const params = new URLSearchParams(searchParams.toString());
      params.delete(param);
      params.delete("modo");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    })();
  }, [param, items, loading, pathname, router, searchKey, searchParams]);
}