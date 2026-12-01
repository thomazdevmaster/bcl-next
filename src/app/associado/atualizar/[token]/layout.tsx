import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Atualizar cadastro de associado",
  description:
    "Atualize seus dados cadastrais na Banda Carmelitana Luminarense pelo link enviado pela secretaria.",
  path: "/associado/atualizar",
});

export default function AssociateUpdateLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
