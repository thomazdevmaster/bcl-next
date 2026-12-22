"use client";

import { useSearchParams } from "next/navigation";

import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";

import { UserManagementWorkspace } from "./UserManagementWorkspace";

/** Modal de análise/aprovação acionada por ?conta= na tela de associados. */
export function SignupAccountReviewHost() {
  const searchParams = useSearchParams();
  const pendingConta = searchParams.get("conta")?.trim();
  const { roles, permissions, isHydrated } = useAuth();
  const canApprove = can(roles, "users", "approve", permissions);

  if (!isHydrated) return null;
  if (!canApprove) {
    if (!pendingConta) return null;
    return (
      <p
        className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-[var(--muted)]"
        role="alert"
      >
        Você não tem permissão para analisar cadastros. Ative o perfil Secretário
        (ou outro com autorização) em Meu perfil.
      </p>
    );
  }

  return (
    <UserManagementWorkspace
      resource="users"
      signupApprovalHost
      hideDomainHeading
      hideCreateAction
    />
  );
}