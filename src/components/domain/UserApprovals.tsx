"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { EntityDialog } from "@/components/shared/EntityDialog";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { signupApprovalGestaoPath } from "@/domains/users/signupApprovalLinks";
import { PersonPresenceLabel } from "@/components/shared/PersonPresenceLabel";
import { apiFetch } from "@/lib/api";
import { userFacingError } from "@/lib/userMessages";

type PendingUser = {
  id: string | number;
  username: string;
  name: string;
  email?: string | null;
  signupSource?: "google" | "password" | null;
  lastSeenAt?: string | null;
};

const contactLine = (user: PendingUser) => {
  const origin =
    user.signupSource === "google"
      ? "Google"
      : user.signupSource === "password"
        ? "cadastro por senha"
        : null;
  return [`@${user.username}`, user.email, origin].filter(Boolean).join(" · ");
};

export function UserApprovals({
  layout = "stacked",
}: {
  layout?: "stacked" | "columns";
}) {
  const { roles, permissions } = useAuth();
  const allowed = can(roles, "users", "approve", permissions);
  const [pending, setPending] = useState<PendingUser[]>([]);
  const [resets, setResets] = useState<PendingUser[]>([]);
  const [issued, setIssued] = useState<{
    name: string;
    username: string;
    password: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    if (!allowed) return;
    Promise.all([
      apiFetch<PendingUser[]>("/users/pending"),
      apiFetch<PendingUser[]>("/users/password-resets"),
    ])
      .then(([signups, requests]) => {
        setPending(signups);
        setResets(requests);
        setError(null);
      })
      .catch((caught: unknown) => {
        setError(userFacingError(caught));
      });
  }, [allowed]);

  useEffect(() => {
    load();
  }, [load]);

  if (!allowed) return null;

  const resetPassword = async (user: PendingUser) => {
    setBusy(true);
    setError(null);
    try {
      const updated = await apiFetch<
        PendingUser & { temporaryPassword?: string }
      >(`/users/${user.id}/reset-password`, {
        method: "POST",
      });
      if (updated.temporaryPassword) {
        setIssued({
          name: user.name,
          username: user.username,
          password: updated.temporaryPassword,
        });
      }
      load();
    } catch (caught) {
      setError(userFacingError(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={
        layout === "columns"
          ? "grid grid-cols-1 gap-6 lg:grid-cols-2"
          : "space-y-6"
      }
    >
      {error && (
        <div
          role="alert"
          className={`rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 ${layout === "columns" ? "lg:col-span-2" : ""}`}
        >
          {error}
        </div>
      )}

      <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
        <h2 className="text-xl font-semibold">
          Cadastros aguardando aprovação
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Abra o cadastro para conferir os dados. Papéis não são definidos nesta
          etapa — use aprovar ou informar pendência (notificação e WhatsApp).
        </p>
        {pending.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            Nenhum cadastro pendente.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pending.map((user) => (
              <li
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-4"
              >
                <div>
                  <PersonPresenceLabel
                    userId={user.id}
                    displayName={user.name}
                    lastSeenAt={user.lastSeenAt}
                    className="font-medium"
                  />
                  <p className="text-sm text-[var(--muted)]">
                    {contactLine(user)}
                  </p>
                </div>
                <Link
                  href={signupApprovalGestaoPath(user.id, "view")}
                  className="btn-primary inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold"
                >
                  Analisar cadastro
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
        <h2 className="text-xl font-semibold">Pedidos de nova senha</h2>
        {resets.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--muted)]">Nenhum pedido.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {resets.map((user) => (
              <li
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-4"
              >
                <div>
                  <PersonPresenceLabel
                    userId={user.id}
                    displayName={user.name}
                    lastSeenAt={user.lastSeenAt}
                    className="font-medium"
                  />
                  <p className="text-sm text-[var(--muted)]">
                    {contactLine(user)}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary min-h-11"
                  disabled={busy}
                  onClick={() => void resetPassword(user)}
                >
                  Gerar senha
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {issued && (
        <EntityDialog
          open
          title="Senha nova"
          description={`Envie esta senha para ${issued.name} (usuário ${issued.username}). Ela precisa ser trocada no próximo acesso e não aparece de novo.`}
          size="sm"
          onClose={() => setIssued(null)}
        >
          <div className="p-6">
            <input
              readOnly
              value={issued.password}
              className="min-h-11 w-full font-mono"
              onFocus={(event) => event.currentTarget.select()}
            />
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                className="btn-outline-primary min-h-11"
                onClick={() =>
                  void navigator.clipboard
                    .writeText(issued.password)
                    .catch(() => undefined)
                }
              >
                Copiar
              </button>
              <button
                type="button"
                className="btn-primary min-h-11"
                onClick={() => setIssued(null)}
              >
                Já anotei
              </button>
            </div>
          </div>
        </EntityDialog>
      )}
    </div>
  );
}