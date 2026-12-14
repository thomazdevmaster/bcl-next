import { describe, expect, it } from "vitest";

import {
  agendaItemDisplayTitle,
  internalAgendaFilterSelectOptions,
  internalAgendaLinkSelectOptions,
  parseOptionalAgendaItemId,
} from "./agendaLinkOptions";
import type { InternalAgendaItemSummary } from "./types";

function item(
  partial: Pick<InternalAgendaItemSummary, "id" | "title">,
): InternalAgendaItemSummary {
  return {
    id: partial.id,
    title: partial.title,
    status: "draft",
    visibility: "internal",
    participantCount: 0,
  };
}

describe("agendaLinkOptions", () => {
  it("monta opções de vínculo ordenadas pelo título", () => {
    const options = internalAgendaLinkSelectOptions([
      item({ id: 2, title: "Zebra" }),
      item({ id: 1, title: "Ensaio" }),
    ]);
    expect(options[0]).toMatchObject({ value: "", label: "Selecione…" });
    expect(options.slice(1).map((opt) => opt.value)).toEqual(["1", "2"]);
    expect(options[1]?.label).toBe("Ensaio");
  });

  it("usa fallback Item #id quando o título está vazio", () => {
    expect(agendaItemDisplayTitle({ id: 9, title: "  " })).toBe("Item #9");
  });

  it("monta filtro com todos e sem agenda", () => {
    const options = internalAgendaFilterSelectOptions([
      item({ id: 3, title: "Reunião" }),
    ]);
    expect(options.map((opt) => opt.value)).toEqual([
      "",
      "all",
      "none",
      "3",
    ]);
  });

  it("parseia id opcional da agenda", () => {
    expect(parseOptionalAgendaItemId("")).toBeNull();
    expect(parseOptionalAgendaItemId("12")).toBe(12);
    expect(parseOptionalAgendaItemId("0")).toBeNull();
  });
});
