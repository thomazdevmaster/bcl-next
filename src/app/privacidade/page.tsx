import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Política de Privacidade",
    path: "/privacidade",
  });
}

export default function PrivacidadePage() {
  return <LegalDocumentPageLoader path="/privacidade" />;
}