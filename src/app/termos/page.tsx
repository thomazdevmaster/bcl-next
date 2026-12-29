import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Termos de Uso",
    path: "/termos",
  });
}

export default function TermosPage() {
  return <LegalDocumentPageLoader path="/termos" />;
}