import { describe, expect, it } from "vitest";

import type { AppUser } from "@/domains/users/types";

import { postLoginRoute, resolvePostLoginDestination } from "./postLoginRoute";

const baseUser: AppUser = {
  id: 1,
  username: "aluno",
  name: "Aluno",
  roles: ["aluno"],
  personId: 1,
  isActive: true,
  mustChangePassword: false,
  needsProfileCompletion: false,
};

describe("postLoginRoute", () => {
  it("prioriza alteração de senha e completar cadastro", () => {
    expect(
      postLoginRoute({ ...baseUser, mustChangePassword: true }),
    ).toBe("/alterar-senha");
    expect(
      postLoginRoute({ ...baseUser, needsProfileCompletion: true }),
    ).toBe("/completar-cadastro");
  });
});

describe("resolvePostLoginDestination", () => {
  it("usa voltar quando não há pendência de conta", () => {
    expect(
      resolvePostLoginDestination(baseUser, "/documentos/9"),
    ).toBe("/documentos/9");
  });

  it("ignora voltar inseguro", () => {
    expect(resolvePostLoginDestination(baseUser, "//evil.test")).toBe("/");
    expect(
      resolvePostLoginDestination(baseUser, "https://evil.test"),
    ).toBe("/");
  });

  it("mantém obrigação de senha mesmo com voltar", () => {
    expect(
      resolvePostLoginDestination(
        { ...baseUser, mustChangePassword: true },
        "/documentos/9",
      ),
    ).toBe("/alterar-senha");
  });
});