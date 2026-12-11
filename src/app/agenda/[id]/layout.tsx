import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buildAgendaEventShareMetadata } from "@/lib/agendaEventMetadata";
import { fetchPublicPresentation } from "@/lib/publicApi";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await fetchPublicPresentation(id);
  return buildAgendaEventShareMetadata(id, event);
}

export default function AgendaEventLayout({ children }: LayoutProps) {
  return children;
}