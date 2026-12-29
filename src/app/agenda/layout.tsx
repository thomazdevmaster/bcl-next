import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Agenda",
    description:
      "Apresentações e compromissos públicos da Banda Carmelitana Luminarense.",
    path: "/agenda",
  });
}

export default function AgendaLayout({ children }: { children: ReactNode }) {
  return children;
}