import type { IconSelectOption } from "@/components/shared/IconSelect";

/** Ícones Material sugeridos para categorias da agenda interna. */
export const INTERNAL_AGENDA_CATEGORY_ICON_OPTIONS: IconSelectOption<string>[] =
  [
    { value: "", label: "Selecione…", icon: "do_not_disturb_on" },
    { value: "event", label: "Evento", icon: "event" },
    { value: "groups", label: "Grupo", icon: "groups" },
    { value: "meeting_room", label: "Reunião", icon: "meeting_room" },
    { value: "campaign", label: "Convocação", icon: "campaign" },
    { value: "record_voice_over", label: "Audiência", icon: "record_voice_over" },
    { value: "music_note", label: "Música", icon: "music_note" },
    { value: "library_music", label: "Repertório", icon: "library_music" },
    { value: "celebration", label: "Celebração", icon: "celebration" },
    { value: "school", label: "Formação", icon: "school" },
    { value: "church", label: "Celebração religiosa", icon: "church" },
    { value: "public", label: "Público", icon: "public" },
  ];

/** Inclui o valor atual se não estiver na lista (categorias com ícone customizado). */
export function internalAgendaCategoryIconOptions(
  currentIcon?: string | null,
): IconSelectOption<string>[] {
  const current = currentIcon?.trim() ?? "";
  if (
    !current ||
    INTERNAL_AGENDA_CATEGORY_ICON_OPTIONS.some(
      (option) => option.value === current,
    )
  ) {
    return INTERNAL_AGENDA_CATEGORY_ICON_OPTIONS;
  }
  return [
    ...INTERNAL_AGENDA_CATEGORY_ICON_OPTIONS,
    {
      value: current,
      label: current,
      icon: current,
    },
  ];
}
