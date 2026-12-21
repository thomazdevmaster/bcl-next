/** @vitest-environment jsdom */
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useMyPendenciesCount } from "./useMyPendenciesCount";
import { PENDENCIES_CHANGED_EVENT } from "@/domains/pendencies/types";

vi.mock("@/domains/pendencies/api", () => ({
  listMyPendencies: vi.fn(),
}));

import { listMyPendencies } from "@/domains/pendencies/api";

const listMock = vi.mocked(listMyPendencies);

describe("useMyPendenciesCount", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    listMock.mockResolvedValue({ count: 2, items: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("atualiza a contagem no evento e no polling de 30s", async () => {
    const { result } = renderHook(() => useMyPendenciesCount(true, 42));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });
    expect(result.current.count).toBe(2);

    listMock.mockResolvedValueOnce({ count: 5, items: [] });
    await act(async () => {
      window.dispatchEvent(new Event(PENDENCIES_CHANGED_EVENT));
      await Promise.resolve();
    });
    expect(result.current.count).toBe(5);

    listMock.mockResolvedValueOnce({ count: 3, items: [] });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    expect(result.current.count).toBe(3);
    expect(listMock.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
});