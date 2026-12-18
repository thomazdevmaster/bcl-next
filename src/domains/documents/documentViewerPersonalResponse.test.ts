import { describe, expect, it } from "vitest";

import { viewerHasPersonalDocumentResponse } from "./documentViewerPersonalResponse";

describe("viewerHasPersonalDocumentResponse", () => {
  it("ignora contagem numérica de recusas da gestão", () => {
    expect(
      viewerHasPersonalDocumentResponse({
        awarenessDeclined: 1 as unknown as boolean,
      }),
    ).toBe(false);
  });

  it("detecta recusa do próprio destinatário", () => {
    expect(
      viewerHasPersonalDocumentResponse({
        awarenessDeclined: true,
      }),
    ).toBe(true);
  });
});