export type InternalAgendaItemSecao =
  | "dados"
  | "participantes"
  | "documentos"
  | "enquetes"
  | "repertorio"
  | "audio"
  | "publicacao";

const INTERNAL_AGENDA_ITEM_SECOES = new Set<InternalAgendaItemSecao>([
  "dados",
  "participantes",
  "documentos",
  "enquetes",
  "repertorio",
  "audio",
  "publicacao",
]);

export function internalAgendaTabFromSecaoParam(
  value: string | null,
): InternalAgendaItemSecao | null {
  if (!value || !INTERNAL_AGENDA_ITEM_SECOES.has(value as InternalAgendaItemSecao)) {
    return null;
  }
  return value as InternalAgendaItemSecao;
}

export function internalAgendaItemPath(
  id: number,
  options?: { secao?: InternalAgendaItemSecao | string; visualizar?: boolean },
): string {
  const base = `/gestao/secretaria/agenda-interna/${id}`;
  const params = new URLSearchParams();
  if (options?.secao) {
    params.set("secao", options.secao);
  }
  if (options?.visualizar) {
    params.set("modo", "visualizar");
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function isInternalAgendaViewOnlyMode(
  searchParams: Pick<URLSearchParams, "get">,
): boolean {
  return searchParams.get("modo") === "visualizar";
}