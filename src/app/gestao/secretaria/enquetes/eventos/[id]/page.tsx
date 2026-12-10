"use client";

import { useParams } from "next/navigation";

import { PollEventWorkspace } from "@/components/domain/polls/PollEventWorkspace";

export default function GestaoPollEventPage() {
  const params = useParams();
  const eventId = Number(params.id);

  if (!Number.isFinite(eventId)) {
    return (
      <p className="p-4 text-sm text-[var(--destructive)]" role="alert">
        Evento inválido.
      </p>
    );
  }

  return (
    <main className="p-4 pb-10 sm:p-6">
      <PollEventWorkspace eventId={eventId} />
    </main>
  );
}