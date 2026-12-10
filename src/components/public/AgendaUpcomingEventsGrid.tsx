import type { PropsWithChildren } from "react";

/** Mesma grade da seção “Próximos eventos” em `/agenda`. */
export function AgendaUpcomingEventsGrid({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={["grid gap-6 lg:grid-cols-2", className].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  );
}

/** Uma coluna da agenda pública (largura idêntica a um card na listagem). */
export function AgendaEventPreviewFrame({ children }: PropsWithChildren) {
  return (
    <div className="w-full max-w-6xl">
      <AgendaUpcomingEventsGrid>
        <div className="min-w-0">{children}</div>
      </AgendaUpcomingEventsGrid>
    </div>
  );
}