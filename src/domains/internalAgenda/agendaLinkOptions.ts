import type { IconSelectOption } from "@/components/shared/IconSelect";

import type { InternalAgendaItemSummary } from "./types";

export function agendaItemDisplayTitle(
  item: Pick<InternalAgendaItemSummary, "id" | "title">,
): string {
  const title = item.title?.trim();
  return title || `Item #${item.id}`;
}

/** Opções para vincular um recurso a um item da agenda interna. */
export function internalAgendaLinkSelectOptions(
  items: readonly InternalAgendaItemSummary[],
): IconSelectOption<string>[] {
  const options = [...items]
    .sort((left, right) =>
      agendaItemDisplayTitle(left).localeCompare(
        agendaItemDisplayTitle(right),
        "pt-BR",
      ),
    )
    .map((item) => ({
      value: String(item.id),
      label: agendaItemDisplayTitle(item),
      icon: "event" as const,
    }));

  return [
    { value: "", label: "Selecione…", icon: "link_off" },
    ...options,
  ];
}

/** Filtro de listagem por vínculo com a agenda. */
export function internalAgendaFilterSelectOptions(
  items: readonly InternalAgendaItemSummary[],
): IconSelectOption<string>[] {
  const linked = internalAgendaLinkSelectOptions(items).slice(1);
  return [
    { value: "", label: "Selecione…", icon: "filter_list" },
    { value: "all", label: "Todos", icon: "event" },
    { value: "none", label: "Sem agenda interna", icon: "link_off" },
    ...linked,
  ];
}

export function parseOptionalAgendaItemId(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const id = Number(value);
  if (!Number.isFinite(id) || id <= 0) return null;
  return id;
}
