import { afterEach, describe, expect, it, vi } from "vitest";

import {
  consumeDocumentReturnPath,
  peekDocumentReturnPath,
  rememberDocumentReturnPath,
  takeDocumentReturnPath,
} from "./documentReturnPath";

function mockBrowserSession(pathname: string, search = "") {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    setItem: (key: string, value: string) => store.set(key, value),
    getItem: (key: string) => store.get(key) ?? null,
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
  });
  vi.stubGlobal("window", {
    location: { pathname, search },
  });
}

describe("documentReturnPath", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("armazena e consome a rota de origem", () => {
    mockBrowserSession("/gestao/secretaria/documentos", "?aba=documentos");
    rememberDocumentReturnPath();
    expect(peekDocumentReturnPath()).toBe(
      "/gestao/secretaria/documentos?aba=documentos",
    );
    expect(takeDocumentReturnPath()).toBe(
      "/gestao/secretaria/documentos?aba=documentos",
    );
    expect(consumeDocumentReturnPath("/minhas-pendencias")).toBe(
      "/minhas-pendencias",
    );
  });
});