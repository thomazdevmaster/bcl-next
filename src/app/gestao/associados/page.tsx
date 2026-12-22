import { Suspense } from "react";

import { AssociateManagementWorkspace } from "@/components/domain/AssociateManagementWorkspace";

export default function GestaoAssociadosPage() {
  return (
    <Suspense fallback={null}>
      <AssociateManagementWorkspace />
    </Suspense>
  );
}