import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Blog",
    description:
      "Notícias, galerias e vídeos da Banda Carmelitana Luminarense.",
    path: "/blog",
  });
}

export default function BlogLayout({ children }: { children: ReactNode }) {
  return children;
}