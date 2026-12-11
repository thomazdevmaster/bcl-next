import { describe, expect, it } from "vitest";

import { DOCUMENT_PDF_WORKER_SRC } from "./documentPdfJs";

describe("documentPdfJs", () => {
  it("aponta o worker estático no portal", () => {
    expect(DOCUMENT_PDF_WORKER_SRC).toBe("/vendor/pdfjs/pdf.worker.min.mjs");
  });
});