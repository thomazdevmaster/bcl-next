import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Privacidade — menores",
    path: "/privacidade/menores",
  });
}

export default function PrivacidadeMenoresPage() {
  return <LegalDocumentPageLoader path="/privacidade/menores" />;
}