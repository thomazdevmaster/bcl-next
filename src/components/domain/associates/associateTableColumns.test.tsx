import { describe, expect, it } from "vitest";

import { ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY } from "./associateTableColumns";

describe("associate table defaults", () => {
  it("defines default visibility for associate list columns", () => {
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.address).toBe(false);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.registeredAt).toBe(false);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.status).toBe(false);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.userActive).toBe(false);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.fullName).toBe(true);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.enrollmentSituation).toBe(
      true,
    );
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.username).toBe(true);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.isUser).toBe(true);
    expect(ASSOCIATE_TABLE_DEFAULT_COLUMN_VISIBILITY.administrativeCompletion).toBe(
      true,
    );
  });
});