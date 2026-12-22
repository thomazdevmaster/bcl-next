"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/core/auth/permissions";
import { signupApprovalGestaoPath } from "@/domains/users/signupApprovalLinks";

/** Links antigos em /gestao/usuarios?conta=&modo=ver → associados (antes do guard bloquear). */
export function GestaoSignupApprovalRedirect() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isHydrated || !auth.isLoggedIn) return;
    const path = pathname ?? "";
    if (
      path !== "/gestao/usuarios" &&
      !path.startsWith("/gestao/usuarios/")
    ) {
      return;
    }
    const conta = searchParams.get("conta")?.trim();
    if (!conta) return;
    const modo = searchParams.get("modo");
    if (modo !== "ver" && modo !== "view") return;
    if (!can(auth.roles, "users", "approve", auth.permissions)) return;
    router.replace(signupApprovalGestaoPath(conta, "view"));
  }, [
    auth.isHydrated,
    auth.isLoggedIn,
    auth.permissions,
    auth.roles,
    pathname,
    router,
    searchParams,
  ]);

  return null;
}