import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Conduta digital",
  path: "/conduta",
});

export default function CondutaPage() {
  return <LegalDocumentPageLoader path="/conduta" />;
}