import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Conduta digital",
    path: "/conduta",
  });
}

export default function CondutaPage() {
  return <LegalDocumentPageLoader path="/conduta" />;
}