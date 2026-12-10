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
          Organize reuniões em eventos com audiência única, publique perguntas
          em lote, acompanhe votos em tempo quase real e revele resultados com
          abstenção quando necessário.
        </p>
      </header>
      <PollsPanel />
    </section>
  );
}