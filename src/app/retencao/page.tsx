import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Retenção de dados",
  path: "/retencao",
});

export default function RetencaoPage() {
  return <LegalDocumentPageLoader path="/retencao" />;
}