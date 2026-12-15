// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DocumentGlobalVariablesPanel } from "./DocumentGlobalVariablesPanel";

const mockList = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
let mockRoles: string[] = ["admin"];

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    roles: mockRoles,
    permissions: undefined,
  }),
}));

vi.mock("@/domains/documents/globalVariableApi", () => ({
  listDocumentGlobalVariables: (...args: unknown[]) => mockList(...args),
  createDocumentGlobalVariable: (...args: unknown[]) => mockCreate(...args),
  updateDocumentGlobalVariable: (...args: unknown[]) => mockUpdate(...args),
  deleteDocumentGlobalVariable: (...args: unknown[]) => mockDelete(...args),
}));

const SAMPLE_ROWS = [
  {
    id: 1,
    key: "local",
    value: "Luminárias - MG",
    resolvedValue: "Luminárias - MG",
    description: "Cidade e estado",
  },
  {
    id: 2,
    key: "localDate",
    value: "{{local}}, {{date}}",
    resolvedValue: "Luminárias - MG, 15/12/2026 08:55:00",
    description: "Local e data",
  },
];

describe("DocumentGlobalVariablesPanel", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    HTMLDialogElement.prototype.showModal = vi.fn(function (
      this: HTMLDialogElement,
    ) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function (
      this: HTMLDialogElement,
    ) {
      this.removeAttribute("open");
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    });
    mockRoles = ["admin"];
    mockList.mockResolvedValue(SAMPLE_ROWS);
    mockCreate.mockResolvedValue({
      id: 3,
      key: "instituicao.razaoSocial",
      value: "Escola Luminarense de Música",
      resolvedValue: "Escola Luminarense de Música",
    });
  });

  it("lista variáveis globais e permite criar nova variável para quem tem permissão", async () => {
    render(<DocumentGlobalVariablesPanel />);

    expect(await screen.findByText("{{local}}")).toBeTruthy();
    expect(screen.getByText("{{localDate}}")).toBeTruthy();
    expect(
      screen.getByText("Luminárias - MG, 15/12/2026 08:55:00"),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Nova variável/i }));

    fireEvent.change(screen.getByLabelText(/Chave da variável/i), {
      target: { value: "instituicao.razaoSocial" },
    });
    fireEvent.change(screen.getByLabelText(/^Valor/i), {
      target: { value: "Escola Luminarense de Música" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith({
        key: "instituicao.razaoSocial",
        value: "Escola Luminarense de Música",
        description: null,
      });
    });
  });

  it("oculta botões de CRUD quando o usuário não tem permissão de escrita", async () => {
    mockRoles = ["musico"];
    render(<DocumentGlobalVariablesPanel />);

    expect(await screen.findByText("{{local}}")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Nova variável/i })).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Editar variável local/i }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Excluir variável local/i }),
    ).toBeNull();
  });
});
