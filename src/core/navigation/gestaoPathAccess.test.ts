import { describe, expect, it } from "vitest";

import { resolveGestaoPathAccess } from "./gestaoPathAccess";

describe("gestaoPathAccess associates", () => {
  it("allowsSecretarioOnAssociadosManagement", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["secretario"]).allowed,
    ).toBe(true);
  });

  it("deniesSocioOnAssociadosManagement", () => {
    expect(
      resolveGestaoPathAccess("/gestao/associados", ["socio", "amigos"]).allowed,
    ).toBe(false);
  });
});
