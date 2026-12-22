"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { signupApprovalGestaoPath } from "@/domains/users/signupApprovalLinks";

/** Links antigos /gestao/usuarios?conta=&modo=ver → associados (aprovação). */
export function UsuariosDeepLinkRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isHydrated || !auth.isLoggedIn) return;
    const conta = searchParams.get("conta")?.trim();
    if (!conta) return;
    const modo = searchParams.get("modo");
    const approvalView = modo === "ver" || modo === "view";
    if (!approvalView) return;
    if (!can(auth.roles, "users", "approve", auth.permissions)) return;
    router.replace(signupApprovalGestaoPath(conta, "view"));
  }, [
    auth.isHydrated,
    auth.isLoggedIn,
    auth.permissions,
    auth.roles,
    router,
    searchParams,
  ]);

  return null;
}