import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Blog",
  description:
    "Notícias, galerias e vídeos da Banda Carmelitana Luminarense.",
  path: "/blog",
});

export default function BlogLayout({ children }: { children: ReactNode }) {
  return children;
}
