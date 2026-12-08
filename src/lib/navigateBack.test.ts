import { describe, expect, it, vi } from "vitest";

import { canNavigateBack, navigateBackOr } from "./navigateBack";

describe("navigateBackOr", () => {
  it("callsBackWhenHistoryIdxIsGreaterThanZero", () => {
    vi.stubGlobal("window", {
      history: { state: { idx: 2 } },
    });
    const back = vi.fn();
    const push = vi.fn();
    navigateBackOr({ back, push } as never, "/");
    expect(back).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("callsBackWhenHistoryLengthIsGreaterThanOne", () => {
    vi.stubGlobal("window", {
      history: { state: {}, length: 3 },
    });
    expect(canNavigateBack()).toBe(true);
    const back = vi.fn();
    const push = vi.fn();
    navigateBackOr({ back, push } as never, "/minhas-pendencias");
    expect(back).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("pushesFallbackWhenThereIsNoBackStack", () => {
    vi.stubGlobal("window", {
      history: { state: { idx: 0 }, length: 1 },
    });
    const back = vi.fn();
    const push = vi.fn();
    navigateBackOr({ back, push } as never, "/minhas-pendencias");
    expect(back).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/minhas-pendencias");
    vi.unstubAllGlobals();
  });

  it("replacesFallbackWhenRequested", () => {
    vi.stubGlobal("window", {
      history: { state: { idx: 0 }, length: 1 },
    });
    const back = vi.fn();
    const push = vi.fn();
    const replace = vi.fn();
    navigateBackOr({ back, push, replace } as never, "/gestao/secretaria/documentos", {
      replaceFallback: true,
    });
    expect(replace).toHaveBeenCalledWith("/gestao/secretaria/documentos");
    expect(push).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});