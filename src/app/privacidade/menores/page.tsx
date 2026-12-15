import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Privacidade — menores",
  path: "/privacidade/menores",
});

export default function PrivacidadeMenoresPage() {
  return <LegalDocumentPageLoader path="/privacidade/menores" />;
}