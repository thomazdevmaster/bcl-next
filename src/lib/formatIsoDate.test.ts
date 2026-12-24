import { describe, expect, it } from "vitest";

import { formatDateOnlyCell, formatIsoDateForDisplay } from "./formatIsoDate";

describe("formatIsoDateForDisplay", () => {
  it("formata LocalDate da API sem mudar o dia", () => {
    expect(formatIsoDateForDisplay("1990-05-10")).toBe("10/05/1990");
    expect(formatIsoDateForDisplay("2021-01-14T00:00:00.000Z")).toBe(
      "14/01/2021",
    );
  });
});

describe("formatDateOnlyCell", () => {
  it("rejeita valores inválidos", () => {
    expect(formatDateOnlyCell("invalid")).toBe("—");
    expect(formatDateOnlyCell(null)).toBe("—");
  });
});