"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { OpenDocumentViewer } from "@/components/domain/documents/OpenDocumentViewer";
import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import {
  DOCUMENT_MODAL_QUERY_PARAM,
  parseDocumentIdFromModalHost,
} from "@/domains/documents/documentShareUrl";
import { safeAppReturnPath } from "@/lib/safeReturnPath";
import { listMyPendencies } from "@/domains/pendencies/api";
import {
  PENDENCIES_CHANGED_EVENT,
  PENDENCY_KIND_LABEL,
  pendencyItemKey,
  type PendencyItem,
} from "@/domains/pendencies/types";
import { formatDocumentDateTime } from "@/domains/documents/documentFormat";
import { rememberDocumentReturnPath } from "@/lib/documentReturnPath";
import { userFacingError } from "@/lib/userMessages";

export default function MinhasPendenciasPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isHydrated, isLoggedIn, roles, permissions } = useAuth();
  const canViewPendencies = can(roles, "pendencies", "read", permissions);
  const [items, setItems] = useState<PendencyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const documentModalId = parseDocumentIdFromModalHost(
    searchParams.get(DOCUMENT_MODAL_QUERY_PARAM),
  );
  const [activeDocumentId, setActiveDocumentId] = useState<number | null>(null);

  useEffect(() => {
    if (documentModalId != null) {
      setActiveDocumentId(documentModalId);
    }
  }, [documentModalId]);

  const closeDocumentModal = useCallback(() => {
    setActiveDocumentId(null);
    const destination =
      safeAppReturnPath(searchParams.get("voltar")) ?? "/minhas-pendencias";
    router.replace(destination);
  }, [router, searchParams]);

  const loadPendencies = useCallback(() => {
    if (!isHydrated) return;
    if (!isLoggedIn) {
      setLoading(false);
      setError("Faça login para ver suas pendências.");
      setItems([]);
      return;
    }
    if (!canViewPendencies) {
      setLoading(false);
      setError("Você não tem permissão para ver pendências.");
      setItems([]);
      return;
    }
    let active = true;
    setLoading(true);
    void listMyPendencies()
      .then((response) => {
        if (!active) return;
        setItems(response.items);
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(
          userFacingError(caught, "Não foi possível carregar as pendências."),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isHydrated, isLoggedIn, canViewPendencies]);

  useEffect(() => {
    return loadPendencies();
  }, [loadPendencies]);

  useEffect(() => {
    if (!isLoggedIn) return;
    const onChange = () => {
      void loadPendencies();
    };
    window.addEventListener(PENDENCIES_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(PENDENCIES_CHANGED_EVENT, onChange);
  }, [isLoggedIn, loadPendencies]);

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 pb-10 sm:p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">
          Minhas pendências
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Cadastro, documentos, enquetes e solicitações LGPD que aguardam sua
          ação.
        </p>
      </header>

      {loading ? <MusicLoader label="Carregando pendências…" /> : null}
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-sm text-[var(--muted)]" role="status">
          Você não tem pendências no momento.
        </p>
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={pendencyItemKey(item)}>
              <Link
                href={item.targetUrl}
                onClick={() => {
                  if (item.targetUrl.startsWith("/documentos/")) {
                    rememberDocumentReturnPath();
                  }
                }}
                className="flex min-h-14 flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 no-underline hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                  {PENDENCY_KIND_LABEL[item.kind]}
                </span>
                <span className="font-medium text-[var(--foreground)]">
                  {item.title}
                </span>
                {item.deadline ? (
                  <span className="text-sm text-[var(--muted)]">
                    Prazo: {formatDocumentDateTime(item.deadline)}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {activeDocumentId != null && isLoggedIn ? (
        <OpenDocumentViewer
          documentId={activeDocumentId}
          onClose={closeDocumentModal}
        />
      ) : null}
    </main>
  );
}