"use client";

import { PollsPanel } from "./PollsPanel";

export function PollManagementWorkspace() {
  return (
    <section className="mx-auto w-full space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
          Secretaria
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Enquetes</h1>
        <p className="mt-2 max-w-2xl text-[var(--muted)]">
          Crie perguntas, defina se o voto é secreto ou público, publique para
          uma audiência e revele os resultados quando quiser.
        </p>
      </header>
      <PollsPanel />
    </section>
  );
}