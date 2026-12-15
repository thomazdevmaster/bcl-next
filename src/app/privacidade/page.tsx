import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Política de Privacidade",
  path: "/privacidade",
});

export default function PrivacidadePage() {
  return <LegalDocumentPageLoader path="/privacidade" />;
}