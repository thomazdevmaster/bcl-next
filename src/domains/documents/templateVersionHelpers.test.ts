import { describe, expect, it } from "vitest";

import {
  DEFAULT_FIELD_MAX_LENGTH,
  buildFooterSlotsPreview,
  buildSampleFormValues,
  extractTemplateVariablesDetailed,
  formatFooterLinePreview,
  formatPageNumberSample,
  parseExcludedPages,
  parseFormSchemaFields,
  syncFormFieldsWithHtml,
} from "./templateVersionHelpers";

describe("templateVersionHelpers", () => {
  it("ignores else markers (with or without #) when extracting fields", () => {
    const html = `
      <p>{{#if menor_de_idade}}</p>
      <p>{{responsavel.nome}}</p>
      <p>{{#else}}</p>
      <p>{{aluno.nome}}</p>
      <p>{{else}}</p>
      <p>{{/if}}</p>
    `;
    const extracted = extractTemplateVariablesDetailed(html);

    expect(extracted.scalars).not.toContain("#else");
    expect(extracted.scalars).not.toContain("else");
    expect(extracted.scalars).toEqual(
      expect.arrayContaining(["aluno.nome", "responsavel.nome"]),
    );
  });

  it("extracts scalar variables and repeatable #each list blocks", () => {
    const html = `
      <p>Ata nº {{numero}} - {{instituicao.nome}}</p>
      <p>{{#each assinantes}}</p>
      <p>{{@number}}. {{nome}} — {{cargo}} — {{cpf}}</p>
      <p>{{/each}}</p>
    `;
    const extracted = extractTemplateVariablesDetailed(html);

    expect(extracted.scalars).toEqual(["instituicao.nome", "numero"]);
    expect(extracted.lists).toEqual([
      { key: "assinantes", itemKeys: ["nome", "cargo", "cpf"] },
    ]);
  });

  it("syncs form fields with HTML keeping defaults (maxLength 44) and existing config", () => {
    const html = `
      <p>{{assunto}}</p>
      <p>{{#each assinantes}}{{nome}} {{cargo}} {{cpf}}{{/each}}</p>
    `;
    const synced = syncFormFieldsWithHtml(html, [
      {
        key: "assunto",
        label: "Assunto da Ata",
        type: "text",
        maxLength: 80,
        required: true,
      },
    ]);

    expect(synced).toHaveLength(2);
    expect(synced[0]).toMatchObject({
      key: "assunto",
      label: "Assunto da Ata",
      maxLength: 80,
      required: true,
    });
    expect(synced[1]).toMatchObject({
      key: "assinantes",
      type: "list",
      maxLength: DEFAULT_FIELD_MAX_LENGTH,
    });
    expect(synced[1]?.itemFields?.map((sub) => sub.key)).toEqual([
      "nome",
      "cargo",
      "cpf",
    ]);
    expect(synced[1]?.itemFields?.[0]?.maxLength).toBe(44);
    expect(synced[1]?.itemFields?.[2]?.type).toBe("cpf");
  });

  it("parses both flat fields and legacy sections schemas", () => {
    const flat = parseFormSchemaFields({
      fields: [{ key: "titulo", label: "Título", type: "text", required: true }],
    });
    expect(flat).toHaveLength(1);
    expect(flat[0]?.maxLength).toBe(44);

    const legacy = parseFormSchemaFields([
      {
        id: "s1",
        fields: [{ key: "ok", label: "Confirmar", type: "checkbox" }],
      },
    ]);
    expect(legacy).toHaveLength(1);
    expect(legacy[0]?.type).toBe("boolean");
  });

  it("builds sample values for preview including list rows", () => {
    const fields = syncFormFieldsWithHtml(
      "<p>{{titulo}}</p><p>{{#each assinantes}}{{nome}} {{cpf}}{{/each}}</p>",
      [],
    );
    const sample = buildSampleFormValues(fields);
    expect(typeof sample.titulo).toBe("string");
    expect(Array.isArray(sample.assinantes)).toBe(true);
    expect((sample.assinantes as unknown[]).length).toBe(2);
  });

  it("parses excluded header pages and formats footer line preview", () => {
    expect(parseExcludedPages("3, 1, 3, abc, 0, 2")).toEqual([1, 2, 3]);
    expect(formatPageNumberSample("p_short", 2, 5)).toBe("P2");
    expect(formatPageNumberSample("number_only", 2, 5)).toBe("2");
    expect(formatPageNumberSample("pag_of_total", 2, 5)).toBe("Pág 2 de 5");
    expect(formatPageNumberSample("pagina_of_total", 2, 5)).toBe("Página 2 de 5");
    expect(formatPageNumberSample("slash", 2, 5)).toBe("2/5");

    const slots = buildFooterSlotsPreview({
      text: "Banda Carmelitana",
      textPosition: "left",
      showTimestamp: true,
      timestampPosition: "center",
      showPageNumber: true,
      pageNumberPosition: "right",
      pageNumberFormat: "slash",
    });
    expect(slots.left).toBe("Banda Carmelitana");
    expect(slots.center.length).toBeGreaterThan(0);
    expect(slots.right).toBe("1/1");

    const line = formatFooterLinePreview({
      text: "Banda Carmelitana",
      showTimestamp: true,
      showPageNumber: true,
    });
    expect(line).toContain("Banda Carmelitana");
    expect(line).toContain("Página 1 de 1");
  });
});
