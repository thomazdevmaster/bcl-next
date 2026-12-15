"use client";

import { useCallback, useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { IconSelect } from "@/components/shared/IconSelect";
import {
  DATA_SUBJECT_REQUEST_STATUS_LABEL,
  DATA_SUBJECT_REQUEST_TYPE_LABEL,
  type DataSubjectRequest,
} from "@/domains/privacy/types";
import { listPrivacyRequests, updatePrivacyRequest } from "@/domains/privacy/api";
import { userFacingError } from "@/lib/userMessages";

const statusOptions = Object.entries(DATA_SUBJECT_REQUEST_STATUS_LABEL).map(
  ([value, label]) => ({ value, label, icon: "flag" }),
);

export function PrivacyRequestsPanel() {
  const [requests, setRequests] = useState<DataSubjectRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRequests(await listPrivacyRequests());
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível carregar solicitações."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (row: DataSubjectRequest, status: string) => {
    setSavingId(row.id);
    try {
      const updated = await updatePrivacyRequest(row.id, { status });
      setRequests((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (caught) {
      setError(userFacingError(caught, "Não foi possível atualizar o status."));
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <MusicLoader label="Carregando solicitações LGPD…" />;

  return (
    <div className="space-y-4">
      {error ? (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">
          {error}
        </p>
      ) : null}
      {requests.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">Nenhuma solicitação registrada.</p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          {requests.map((row) => (
            <li key={row.id} className="space-y-3 p-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-mono text-sm font-semibold">{row.protocol}</p>
                  <p className="text-sm text-[var(--foreground)]">{row.requesterName}</p>
                  <p className="text-sm text-[var(--muted)]">{row.requesterEmail}</p>
                </div>
                <p className="text-sm text-[var(--muted)]">
                  {DATA_SUBJECT_REQUEST_TYPE_LABEL[row.requestType]}
                </p>
              </div>
              {row.details ? (
                <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">
                  {row.details}
                </p>
              ) : null}
              <div className="max-w-xs">
                <IconSelect
                  label="Status"
                  value={row.status}
                  onChange={(value) => void updateStatus(row, value)}
                  options={statusOptions}
                  disabled={savingId === row.id}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}