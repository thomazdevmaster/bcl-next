import { describe, expect, it, vi } from "vitest";

import { createCrudTableRowActions } from "./table-actions";

describe("createCrudTableRowActions", () => {
  it("orders view and edit before extras and delete", () => {
    const actions = createCrudTableRowActions({
      view: { onSelect: vi.fn() },
      edit: { onSelect: vi.fn() },
      extras: [{ id: "link", label: "Link", icon: "link", onSelect: vi.fn() }],
      remove: { onSelect: vi.fn() },
    });
    expect(actions.map((action) => action.id)).toEqual([
      "view",
      "edit",
      "link",
      "delete",
    ]);
  });
});