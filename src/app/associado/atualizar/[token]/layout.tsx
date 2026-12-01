import type { Metadata } from "next";
import type { ReactNode } from "react";

import {
  ASSOCIATE_UPDATE_SHARE_IMAGE,
  buildShareMetadata,
} from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Atualizar cadastro de associado",
  description:
    "Atualize seus dados cadastrais na Banda Carmelitana Luminarense pelo link enviado pela secretaria.",
  imageUrl: ASSOCIATE_UPDATE_SHARE_IMAGE,
  path: "/associado/atualizar",
});

export default function AssociateUpdateLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
