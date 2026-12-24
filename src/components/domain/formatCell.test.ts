import { describe, expect, it } from "vitest";

import { formatCell } from "./formatCell";

describe("formatCell", () => {
  it("formats common column values", () => {
    expect(
      formatCell(
        { active: true },
        { path: "active", label: "Ativo", format: "boolean" },
        null,
        null,
      ),
    ).toBe("Sim");
    expect(
      formatCell(
        { songs: [1, 2] },
        { path: "songs", label: "Músicas", format: "count" },
        null,
        null,
      ),
    ).toBe("2");
    expect(
      formatCell(
        { amount: 20 },
        { path: "amount", label: "Valor", format: "currency" },
        null,
        null,
      ),
    ).toContain("20,00");
    expect(
      formatCell(
        { status: "skipped" },
        { path: "status", label: "Áudio", format: "status" },
        null,
        null,
      ),
    ).toBe("Sem áudio");
  });

  it("formats linked people, score availability, roles, and visibility", () => {
    expect(
      formatCell(
        { personId: "p1" },
        { path: "personId", label: "Pessoa" },
        null,
        [{ value: "p1", label: "Ana" }],
      ),
    ).toBe("Ana");
    expect(
      formatCell(
        { scores: [{ url: "/score.xml" }] },
        { path: "hasScore", label: "Partitura" },
        null,
        null,
      ),
    ).toBe("Sim");
    expect(
      formatCell(
        { roles: ["admin"] },
        { path: "roles", label: "Perfis", format: "roles" },
        [{ value: "admin", label: "Admin" }],
        null,
      ),
    ).toBe("Admin");
    expect(
      formatCell(
        { visibility: "private", visibleToStudents: true },
        { path: "visibility", label: "Visibilidade" },
        null,
        null,
      ),
    ).toBe("Privada · alunos");
    expect(
      formatCell(
        { visibility: "public" },
        { path: "visibility", label: "Visibilidade" },
        null,
        null,
      ),
    ).toBe("Pública");
  });

  it("formats dates and handles empty or invalid cell values", () => {
    const instant = new Date("2025-03-04T01:30:00.000Z");
    expect(
      formatCell(
        { day: "2025-03-04" },
        { path: "day", label: "Data", format: "date" },
        null,
        null,
      ),
    ).toBe("04/03/2025");
    expect(
      formatCell(
        { day: "2025-03-04T00:00:00.000Z" },
        { path: "day", label: "Data", format: "date" },
        null,
        null,
      ),
    ).toBe("04/03/2025");
    expect(
      formatCell(
        { startsAt: instant.toISOString() },
        { path: "startsAt", label: "Início", format: "datetime" },
        null,
        null,
      ),
    ).toBe("03/03/2025, 22:30:00");
    expect(
      formatCell(
        { day: "invalid" },
        { path: "day", label: "Data", format: "date" },
        null,
        null,
      ),
    ).toBe("—");
    expect(
      formatCell(
        { title: "" },
        { path: "title", label: "Título" },
        null,
        null,
      ),
    ).toBe("—");
    expect(
      formatCell(
        { createdBy: "" },
        { path: "createdBy", label: "Criado por" },
        null,
        null,
      ),
    ).toBe("system");
  });

  it("formats phone numbers for table cells", () => {
    expect(
      formatCell(
        { phone: "11999990000" },
        { path: "phone", label: "Telefone", format: "phone" },
        null,
        null,
      ),
    ).toBe("(11) 99999-0000");
  });

  it("formats registration status label", () => {
    expect(
      formatCell(
        { registrationStatus: "expired" },
        {
          path: "registrationStatus",
          label: "Status",
          format: "registrationStatus",
        },
        null,
        null,
      ),
    ).toBe("Expirado");
  });
});
