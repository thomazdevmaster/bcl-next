import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Associados",
  description:
    "Lista pública de associados da Banda Carmelitana Luminarense.",
  path: "/associados",
});

export default function AssociadosLayout({ children }: { children: ReactNode }) {
  return children;
}
