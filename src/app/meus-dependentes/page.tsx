"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import { listMyDependents } from "@/domains/privacy/api";
import type { GuardianDependent } from "@/domains/privacy/types";
import { userFacingError } from "@/lib/userMessages";

export default function MeusDependentesPage() {
  const auth = useAuth();
  const [dependents, setDependents] = useState<GuardianDependent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.isHydrated || !auth.isLoggedIn) return;
    void listMyDependents()
      .then(setDependents)
      .catch((caught) => {
        setError(userFacingError(caught, "Não foi possível carregar dependentes."));
      })
      .finally(() => setLoading(false));
  }, [auth.isHydrated, auth.isLoggedIn]);

  if (!auth.isHydrated || loading) {
    return <MusicLoader label="Carregando dependentes…" />;
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5 px-4 py-8">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Minha área
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Meus dependentes
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Alunos e menores vinculados à sua conta de responsável legal.
        </p>
      </header>
      {error ? (
        <p role="alert" className="text-sm text-[var(--destructive)]">
          {error}
        </p>
      ) : null}
      {dependents.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Nenhum dependente vinculado. Fale com a secretaria para validar o vínculo.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          {dependents.map((dependent) => (
            <li key={dependent.personId} className="space-y-2 p-4">
              <p className="font-medium">{dependent.displayName ?? "Dependente"}</p>
              {dependent.birthDate ? (
                <p className="text-sm text-[var(--muted)]">
                  Nascimento: {dependent.birthDate}
                </p>
              ) : null}
              {dependent.relationship ? (
                <p className="text-sm text-[var(--muted)]">
                  Vínculo: {dependent.relationship}
                </p>
              ) : null}
              {dependent.consents && dependent.consents.length > 0 ? (
                <ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">
                  {dependent.consents.map((consent) => (
                    <li key={consent.id}>
                      {consent.label ?? consent.code ?? "Consentimento"}:{" "}
                      {consent.granted ? "concedido" : "não concedido"}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}