import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Direitos autorais",
    path: "/direitos-autorais",
  });
}

export default function DireitosAutoraisPage() {
  return <LegalDocumentPageLoader path="/direitos-autorais" />;
}