// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
let searchSnapshot = "";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/gestao/usuarios",
  useSearchParams: () => new URLSearchParams(searchSnapshot),
}));

import { useGestaoDeepLink } from "./useGestaoDeepLink";

describe("useGestaoDeepLink", () => {
  beforeEach(() => {
    replace.mockReset();
    searchSnapshot = "";
  });

  it("abre modal quando a query muda na mesma rota", async () => {
    const onOpen = vi.fn();
    const item = { id: 44, personId: 10 };

    const { rerender } = renderHook(() =>
      useGestaoDeepLink({
        param: "conta",
        items: [],
        loading: false,
        resolveMissing: async (id) => (id === "44" ? item : null),
        onOpen,
      }),
    );

    expect(onOpen).not.toHaveBeenCalled();

    searchSnapshot = "conta=44&modo=ver";
    rerender();

    await waitFor(() => {
      expect(onOpen).toHaveBeenCalledWith(item, "view");
    });
  });
});