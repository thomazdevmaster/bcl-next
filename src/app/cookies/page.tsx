import type { Metadata } from "next";

import { LegalDocumentPageLoader } from "@/components/public/LegalDocumentPageLoader";
import { buildShareMetadata } from "@/lib/shareMetadata";

export const metadata: Metadata = buildShareMetadata({
  title: "Cookies",
  path: "/cookies",
});

export default function CookiesPage() {
  return <LegalDocumentPageLoader path="/cookies" />;
}