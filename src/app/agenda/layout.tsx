import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Agenda",
  description:
    "Apresentações e compromissos públicos da Banda Carmelitana Luminarense.",
  path: "/agenda",
});

export default function AgendaLayout({ children }: { children: ReactNode }) {
  return children;
}
