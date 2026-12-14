import { describe, expect, it } from "vitest";

import { titleFromFilename, isAllowedDocumentFilename } from "../documentTitle";
import { documentCategorySchema } from "./category.schema";
import {
  documentBatchItemSchema,
  documentEditSchema,
  documentMetadataSchema,
} from "./document.schema";

describe("documentCategorySchema", () => {
  it("rejectsEmptyName", () => {
    const result = documentCategorySchema.safeParse({
      name: "",
      description: "",
      active: true,
    });
    expect(result.success).toBe(false);
  });

  it("allowsEmptyDescription", () => {
    const result = documentCategorySchema.safeParse({
      name: "Ata",
      description: "",
      active: true,
    });
    expect(result.success).toBe(true);
  });
});

describe("documentMetadataSchema", () => {
  it("requiresCategory", () => {
    const result = documentMetadataSchema.safeParse({
      title: "",
      categoryId: "",
      description: "",
      notes: "",
      internalAgendaItemId: "",
    });
    expect(result.success).toBe(false);
  });

  it("allowsEmptyTitleForUploadFlow", () => {
    const result = documentMetadataSchema.safeParse({
      title: "",
      categoryId: "1",
      description: "",
      notes: "",
      internalAgendaItemId: "",
    });
    expect(result.success).toBe(true);
  });
});

describe("documentBatchItemSchema", () => {
  it("requiresFilename", () => {
    const result = documentBatchItemSchema.safeParse({ filename: "", title: "" });
    expect(result.success).toBe(false);
  });
});

describe("titleFromFilename", () => {
  it("stripsExtension", () => {
    expect(titleFromFilename("ata-marco.pdf")).toBe("ata-marco");
  });

  it("acceptsAllowedExtensions", () => {
    expect(isAllowedDocumentFilename("doc.PDF")).toBe(true);
    expect(isAllowedDocumentFilename("imagem")).toBe(false);
  });
});

describe("documentEditSchema", () => {
  it("requiresTitleOnEdit", () => {
    const result = documentEditSchema.safeParse({
      title: "",
      categoryId: "1",
      description: "",
      notes: "",
      internalAgendaItemId: "",
    });
    expect(result.success).toBe(false);
  });
});