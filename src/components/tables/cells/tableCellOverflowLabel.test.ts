// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import {
  isTableCellContentTruncated,
  readTableCellOverflowLabel,
} from "./tableCellOverflowLabel";

describe("tableCellOverflowLabel", () => {
  it("normaliza texto para tooltip", () => {
    const element = document.createElement("div");
    element.innerText = "Amigos\nMúsico";
    expect(readTableCellOverflowLabel(element)).toBe("Amigos, Músico");
  });

  it("detecta truncamento horizontal", () => {
    const element = document.createElement("div");
    Object.defineProperty(element, "clientWidth", { value: 80, configurable: true });
    Object.defineProperty(element, "scrollWidth", { value: 200, configurable: true });
    Object.defineProperty(element, "clientHeight", { value: 20, configurable: true });
    Object.defineProperty(element, "scrollHeight", { value: 20, configurable: true });
    expect(isTableCellContentTruncated(element)).toBe(true);
  });
});