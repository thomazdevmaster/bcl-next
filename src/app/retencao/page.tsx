import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadataForPage } from "@/lib/shareMetadata.server";

export async function generateMetadata(): Promise<Metadata> {
  return buildShareMetadataForPage({
    title: "Retenção de dados",
    path: "/retencao",
  });
}

export default function RetencaoPage() {
  return <LegalDocumentPageLoader path="/retencao" />;
}