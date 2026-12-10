import { describe, expect, it } from "vitest";

import { createInternalAgendaItemsTableColumns } from "./internalAgendaItemsTableColumns";

describe("createInternalAgendaItemsTableColumns", () => {
  it("includes document and poll question count columns", () => {
    const ids = createInternalAgendaItemsTableColumns().map((col) => col.id);
    expect(ids).toContain("documentCount");
    expect(ids).toContain("pollQuestionsCount");
  });
});