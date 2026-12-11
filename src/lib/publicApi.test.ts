import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchPublicBoardMembers,
  fetchPublicJson,
  fetchPublicPresentation,
  fetchPublishedMediaBySlug,
} from "./publicApi";

describe("publicApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("retorna JSON em fetch público bem-sucedido", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [{ id: 1 }],
      }),
    );
    await expect(fetchPublicJson("/media")).resolves.toEqual([{ id: 1 }]);
  });

  it("retorna null quando a API falha", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }),
    );
    await expect(fetchPublicJson("/media")).resolves.toBeNull();
  });

  it("busca post publicado pelo slug", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: 1, slug: "rascunho", status: "draft", title: "Rascunho" },
          {
            id: 2,
            slug: "retreta",
            status: "published",
            title: "Retreta",
            coverUrl: "/capa.jpg",
          },
        ],
      }),
    );
    await expect(fetchPublishedMediaBySlug("retreta")).resolves.toMatchObject({
      id: 2,
      title: "Retreta",
    });
    await expect(fetchPublishedMediaBySlug("rascunho")).resolves.toBeNull();
  });

  it("normaliza a diretoria pública", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { personName: "Ana", position: "presidente" },
          { personName: "", position: "secretario" },
          { personName: "Bob", position: "invalid" },
        ],
      }),
    );
    await expect(fetchPublicBoardMembers()).resolves.toEqual([
      { personName: "Ana", position: "presidente" },
    ]);
  });

  it("ignora apresentação privada ou id inválido", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          id: 9,
          itemId: 9,
          title: "Ensaio",
          isPublic: false,
          visibility: "internal",
          status: "scheduled",
          venue: "Sede",
          startsAt: "2030-01-01T00:00:00Z",
          repertoireIds: [],
          createdAt: "2030-01-01T00:00:00Z",
          updatedAt: "2030-01-01T00:00:00Z",
        }),
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchPublicPresentation("abc")).resolves.toBeNull();
    await expect(fetchPublicPresentation("9")).resolves.toBeNull();
  });
});
