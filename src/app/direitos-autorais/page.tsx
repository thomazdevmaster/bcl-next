import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Direitos autorais",
  path: "/direitos-autorais",
});

export default function DireitosAutoraisPage() {
  return <LegalDocumentPageLoader path="/direitos-autorais" />;
}