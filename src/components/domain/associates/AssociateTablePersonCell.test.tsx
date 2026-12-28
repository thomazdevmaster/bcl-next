// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS } from "@/domains/associates/guardianPending";

import { AssociateTablePersonCell } from "./AssociateTablePersonCell";

describe("AssociateTablePersonCell", () => {
  afterEach(() => {
    cleanup();
  });

  it("renderiza a foto quando o associado tem photoUrl", () => {
    render(
      <AssociateTablePersonCell
        row={{
          fullName: "Maria José da Silva",
          photoUrl: "https://example.com/foto.jpg",
        }}
      />,
    );

    const photo = screen.getByRole("img", {
      name: "Foto de Maria José da Silva",
    });
    expect(photo.getAttribute("src")).toBe("https://example.com/foto.jpg");
    expect(screen.getByText("Maria José da Silva")).toBeTruthy();
  });

  it("mostra o ícone de conta quando não há foto", () => {
    const { container } = render(
      <AssociateTablePersonCell
        row={{ firstName: "João", lastName: "Pereira", photoUrl: null }}
      />,
    );

    expect(screen.queryByRole("img")).toBeNull();
    expect(container.textContent).toContain("account_circle");
    expect(screen.getByText("João Pereira")).toBeTruthy();
  });

  it("destaca só o nome de menor sem responsável vinculado", () => {
    const { container } = render(
      <AssociateTablePersonCell
        row={{
          fullName: "Ana Souza",
          photoUrl: "https://example.com/ana.jpg",
          birthDate: "2015-01-01",
          guardianId: null,
        }}
      />,
    );

    const name = screen.getByText("Ana Souza");
    expect(name.className).toBe(
      `min-w-0 truncate ${ASSOCIATE_MINOR_WITHOUT_GUARDIAN_TEXT_CLASS}`,
    );
    expect(container.querySelector("img")?.className).not.toContain(
      "text-[var(--destructive)]",
    );
  });
});
