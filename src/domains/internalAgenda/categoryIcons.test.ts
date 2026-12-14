import { describe, expect, it } from "vitest";

import {
  INTERNAL_AGENDA_CATEGORY_ICON_OPTIONS,
  internalAgendaCategoryIconOptions,
} from "./categoryIcons";

describe("internalAgendaCategoryIconOptions", () => {
  it("mantém a lista padrão quando o ícone já existe", () => {
    expect(internalAgendaCategoryIconOptions("event")).toEqual(
      INTERNAL_AGENDA_CATEGORY_ICON_OPTIONS,
    );
  });

  it("anexa ícone customizado fora da lista", () => {
    const options = internalAgendaCategoryIconOptions("theater_comedy");
    expect(options.at(-1)).toEqual({
      value: "theater_comedy",
      label: "theater_comedy",
      icon: "theater_comedy",
    });
    expect(options[0]?.label).toBe("Selecione…");
  });
});
