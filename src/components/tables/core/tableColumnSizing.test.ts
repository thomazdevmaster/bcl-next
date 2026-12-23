import { describe, expect, it } from "vitest";

import {
  getExpandedColumnSizes,
  resolveTableColumnSizes,
} from "./tableColumnSizing";

describe("getExpandedColumnSizes", () => {
  it("mantém coluna redimensionada manualmente ao distribuir espaço extra", () => {
    const sizes = getExpandedColumnSizes(
      [
        {
          id: "nome",
          size: 220,
          maxSize: 600,
          canResize: true,
          manuallySized: true,
        },
        {
          id: "email",
          size: 120,
          maxSize: 600,
          canResize: true,
          manuallySized: false,
        },
      ],
      800,
    );

    expect(sizes.nome).toBe(220);
    expect(sizes.email).toBeGreaterThan(120);
    expect(sizes.nome! + sizes.email!).toBeCloseTo(800, 0);
  });

  it("ao redimensionar uma coluna, mantém as outras no baseline", () => {
    const columns = [
      {
        id: "nome",
        size: 200,
        maxSize: 600,
        canResize: true,
        manuallySized: true,
      },
      {
        id: "email",
        size: 180,
        maxSize: 600,
        canResize: true,
        manuallySized: false,
      },
    ];
    const baseline = { nome: 200, email: 400 };
    const { sizes } = resolveTableColumnSizes(
      columns,
      900,
      { nome: 280 },
      baseline,
    );
    expect(sizes.nome).toBe(280);
    expect(sizes.email).toBe(400);
  });

  it("congela baseline expandido na primeira alteração manual sem baseline prévio", () => {
    const columns = [
      {
        id: "nome",
        size: 120,
        maxSize: 600,
        canResize: true,
        manuallySized: false,
      },
      {
        id: "email",
        size: 120,
        maxSize: 600,
        canResize: true,
        manuallySized: false,
      },
    ];
    const { sizes, layoutBaseline } = resolveTableColumnSizes(
      columns,
      800,
      { nome: 300 },
      {},
    );
    expect(sizes.nome).toBe(300);
    expect(sizes.email).toBeGreaterThan(120);
    expect(layoutBaseline.email).toBe(sizes.email);
    const second = resolveTableColumnSizes(
      columns,
      800,
      { nome: 350 },
      layoutBaseline,
    );
    expect(second.sizes.nome).toBe(350);
    expect(second.sizes.email).toBe(sizes.email);
  });
});