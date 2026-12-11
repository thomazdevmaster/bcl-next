import { notFound } from "next/navigation";

import { AgendaEventAuthenticatedLoader } from "@/components/public/AgendaEventAuthenticatedLoader";
import { AgendaEventView } from "@/components/public/AgendaEventView";
import { fetchPublicPresentation } from "@/lib/publicApi";
import { safeAppReturnPath } from "@/lib/safeReturnPath";

interface AgendaEventPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ voltar?: string | string[] }>;
}

function voltarFromSearchParams(
  searchParams: { voltar?: string | string[] },
): string | null {
  const raw = searchParams.voltar;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return safeAppReturnPath(value);
}

export default async function AgendaEventPage({
  params,
  searchParams,
}: AgendaEventPageProps) {
  const { id } = await params;
  const resolvedSearch = await searchParams;
  const returnPath = voltarFromSearchParams(resolvedSearch);
  if (!/^\d+$/.test(id)) notFound();

  const event = await fetchPublicPresentation(id);
  if (event) {
    return <AgendaEventView event={event} returnPath={returnPath} />;
  }

  return (
    <AgendaEventAuthenticatedLoader id={id} returnPath={returnPath} />
  );
}