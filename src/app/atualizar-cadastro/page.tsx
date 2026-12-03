"use client";

import { useEffect, useState } from "react";

import { MusicLoader } from "@/components/MusicLoader";
import { useAuth } from "@/contexts/AuthContext";
import type { RegistrationStatus } from "@/domains/associates/registrationStatus";
import { fetchRegistrationUpdateUrl } from "@/lib/registrationUpdate";

const RENEWAL_STATUSES: RegistrationStatus[] = [
  "expiring",
  "expired",
  "inactive",
];

export default function AtualizarCadastroPage() {
  const auth = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.isHydrated) return;
    if (!auth.isLoggedIn) {
      setError("Faça login para atualizar o cadastro.");
      return;
    }
    const status = auth.user?.registrationStatus as RegistrationStatus | undefined;
    if (status && !RENEWAL_STATUSES.includes(status)) {
      setError("Seu cadastro está em dia.");
      return;
    }
    void fetchRegistrationUpdateUrl()
      .then((url) => {
        window.location.replace(url);
      })
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "Não foi possível abrir o formulário.");
      });
  }, [auth.isHydrated, auth.isLoggedIn, auth.user?.registrationStatus]);

  return (
    <div className="flex min-h-[50dvh] flex-col items-center justify-center gap-4 px-4 text-center">
      {error ? (
        <p className="text-sm text-[var(--destructive)]" role="alert">
          {error}
        </p>
      ) : (
        <MusicLoader label="Preparando formulário de atualização…" />
      )}
    </div>
  );
}