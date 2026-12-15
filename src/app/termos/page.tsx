import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Termos de Uso",
  path: "/termos",
});

export default function TermosPage() {
  return <LegalDocumentPageLoader path="/termos" />;
}