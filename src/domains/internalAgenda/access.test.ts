import { describe, expect, it } from "vitest";

import {
  canAccessInternalAgendaModule,
  canCreateInternalAgendaItem,
  canUpdateInternalAgendaItem,
} from "./access";

describe("internal agenda access", () => {
  it("allows secretario to read and mutate", () => {
    expect(canAccessInternalAgendaModule(["secretario"])).toBe(true);
    expect(canCreateInternalAgendaItem(["secretario"])).toBe(true);
    expect(canUpdateInternalAgendaItem(["secretario"])).toBe(true);
  });

  it("denies aluno from gestao module", () => {
    expect(canAccessInternalAgendaModule(["aluno"])).toBe(false);
    expect(canCreateInternalAgendaItem(["aluno"])).toBe(false);
    expect(canUpdateInternalAgendaItem(["aluno"])).toBe(false);
  });

  it("allows maestro read and update tipos, without create", () => {
    expect(canAccessInternalAgendaModule(["maestro"])).toBe(true);
    expect(canCreateInternalAgendaItem(["maestro"])).toBe(false);
    expect(canUpdateInternalAgendaItem(["maestro"])).toBe(true);
  });
});