import { describe, expect, it } from "vitest";

import {
  DOCUMENT_AUDIENCE_BOARD_KEY,
  buildDocumentNotifyAudienceProfileOptions,
  mergeDocumentAudienceProfileSelection,
  splitDocumentAudienceProfileSelection,
} from "./documentNotifyRoles";

describe("audiência de documento — papéis e diretoria", () => {
  it("inclui diretoria na seleção do multiselect sem enviar como roleKey", () => {
    expect(
      mergeDocumentAudienceProfileSelection(["aluno"], true),
    ).toEqual(["aluno", DOCUMENT_AUDIENCE_BOARD_KEY]);
    expect(
      splitDocumentAudienceProfileSelection([
        "musico",
        DOCUMENT_AUDIENCE_BOARD_KEY,
      ]),
    ).toEqual({ roleKeys: ["musico"], boardMembers: true });
  });

  it("ignora diretoria quando desmarcada", () => {
    expect(
      splitDocumentAudienceProfileSelection(["admin"]),
    ).toEqual({ roleKeys: ["admin"], boardMembers: false });
  });

  it("monta opções a partir do catálogo de papéis da API", () => {
    const options = buildDocumentNotifyAudienceProfileOptions([
      { code: "public", name: "Público" },
      { code: "zelador", name: "Zelador" },
      { code: "aluno", name: "Aluno" },
    ]);
    expect(options.map((item) => item.value)).toEqual([
      "aluno",
      "zelador",
      DOCUMENT_AUDIENCE_BOARD_KEY,
    ]);
    expect(options.find((item) => item.value === "zelador")?.label).toBe(
      "Zelador",
    );
  });

  it("mantém papel diretoria e quadro da diretoria com chaves distintas", () => {
    const options = buildDocumentNotifyAudienceProfileOptions([
      { code: "diretoria", name: "Papel diretoria" },
      { code: "aluno", name: "Aluno" },
    ]);
    const values = options.map((item) => item.value);
    expect(values.filter((value) => value === "diretoria")).toHaveLength(1);
    expect(values.filter((value) => value === DOCUMENT_AUDIENCE_BOARD_KEY)).toHaveLength(1);
    expect(new Set(values).size).toBe(values.length);
  });
});