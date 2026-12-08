"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import { listMyPolls } from "@/domains/polls/api";
import {
  POLL_PARTICIPANT_STATUS_LABEL,
  type PollMineItem,
} from "@/domains/polls/types";
import { userFacingError } from "@/lib/userMessages";

export default function MinhasEnquetesPage() {
  const { isHydrated, isLoggedIn } = useAuth();
  const [items, setItems] = useState<PollMineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      setLoading(false);
      setError("Faça login para ver suas enquetes.");
      return;
    }
    let active = true;
    setLoading(true);
    void listMyPolls()
      .then((response) => {
        if (!active) return;
        setItems(response.items);
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar as enquetes."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isHydrated, isLoggedIn]);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 pb-10 sm:p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">
          Enquetes
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Votações em que você foi convidado a participar.
        </p>
      </header>

      {loading ? <MusicLoader label="Carregando enquetes…" /> : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <p
          className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]"
          role="status"
        >
          Você não tem enquetes no momento.
        </p>
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.pollId}>
              <Link
                href={`/enquetes/${item.pollId}`}
                className="flex min-h-11 flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 transition hover:border-[var(--primary)]"
              >
                <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                  {POLL_PARTICIPANT_STATUS_LABEL[item.participantStatus]}
                </span>
                <span className="font-semibold text-[var(--foreground)]">
                  {item.title?.trim() || item.question}
                </span>
                {item.title ? (
                  <span className="text-sm text-[var(--muted)] line-clamp-2">
                    {item.question}
                  </span>
                ) : null}
                <span className="text-xs text-[var(--muted)]">
                  {item.secretBallot ? "Voto secreto" : "Voto público"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}