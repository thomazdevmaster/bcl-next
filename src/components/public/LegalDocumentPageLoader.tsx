import { notFound } from "next/navigation";

import { legalPageByPath } from "@/domains/documents/legalContent";
import type { PublicTransparencyDocument } from "@/domains/documents/types";
import { fetchPublicJson } from "@/lib/publicApi";

import { LegalDocumentView } from "./LegalDocumentView";

type LegalDocumentPageLoaderProps = {
  path: string;
};

export async function LegalDocumentPageLoader({
  path,
}: LegalDocumentPageLoaderProps) {
  const page = legalPageByPath(path);
  if (!page) notFound();
  const published =
    (await fetchPublicJson<PublicTransparencyDocument[]>(
      `/public/legal/${encodeURIComponent(page.documentCode)}`,
      { cache: "no-store" },
    )) ?? [];
  return <LegalDocumentView page={page} published={published} />;
}