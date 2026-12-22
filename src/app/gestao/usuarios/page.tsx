import { Suspense } from "react";

import { UsersWorkspace } from "@/components/domain/users/UsersWorkspace";

import { UsuariosDeepLinkRedirect } from "./UsuariosDeepLinkRedirect";

export default function UsuariosPage() {
  return (
    <div className="mx-auto space-y-6">
      <Suspense fallback={null}>
        <UsuariosDeepLinkRedirect />
      </Suspense>
      <UsersWorkspace />
    </div>
  );
}
