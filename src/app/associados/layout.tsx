import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Associados",
    description:
      "Lista pública de associados da Banda Carmelitana Luminarense.",
    path: "/associados",
  });
}

export default function AssociadosLayout({ children }: { children: ReactNode }) {
  return children;
}