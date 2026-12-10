"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { listPublicAssociates } from "@/domains/associates/api";
import type { PublicAssociate } from "@/domains/associates/types";

function formatRegisteredAt(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
}

type Props = {
  className?: string;
};

export function AssociadosPublicList({ className = "" }: Props) {
  const [items, setItems] = useState<PublicAssociate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(() => {
    setLoading(true);
    setError(null);
    listPublicAssociates()
      .then((list) => setItems(list))
      .catch(() =>
        setError(
          "Não foi possível carregar a lista de associados. Verifique sua conexão e tente novamente.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const sorted = useMemo(
    () =>
      [...items].sort((left, right) =>
        left.fullName.localeCompare(right.fullName, "pt-BR"),
      ),
    [items],
  );

  return (
    <div className={className}>
      {error ? (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--destructive)]/40 bg-[var(--destructive)]/5 p-4 text-sm text-[var(--destructive)]"
          role="alert"
        >
          <span>{error}</span>
          <button
            type="button"
            className="min-h-11 rounded-lg px-3 font-semibold underline underline-offset-2"
            onClick={loadItems}
          >
            Tentar novamente
          </button>
        </div>
      ) : null}

      {loading ? <MusicLoader label="Carregando associados…" className="mt-6" /> : null}

      {!loading && !error ? (
        <>
          {sorted.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-[var(--muted)]">
              Nenhum associado publicado no momento.
            </p>
          ) : (
            <>
              <table className="hidden w-full overflow-x-auto rounded-2xl border border-[var(--border)] md:table">
                <thead className="bg-[var(--accent)]/40 text-left text-sm">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Nome</th>
                    <th className="px-4 py-3 font-semibold">Categoria</th>
                    <th className="px-4 py-3 font-semibold">Desde</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((item) => (
                    <tr
                      key={String(item.id)}
                      className="border-t border-[var(--border)]"
                    >
                      <td className="px-4 py-3">{item.fullName}</td>
                      <td className="px-4 py-3 text-[var(--muted)]">
                        {item.categoryName}
                      </td>
                      <td className="px-4 py-3 text-[var(--muted)]">
                        {formatRegisteredAt(item.registeredAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ul className="grid gap-3 md:hidden">
                {sorted.map((item) => (
                  <li
                    key={String(item.id)}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4"
                  >
                    <p className="font-semibold">{item.fullName}</p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {item.categoryName}
                    </p>
                    <p className="mt-2 text-sm">
                      Desde {formatRegisteredAt(item.registeredAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      ) : null}
    </div>
  );
}