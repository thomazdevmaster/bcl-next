import { describe, expect, it } from "vitest";

import { signupApprovalGestaoPath } from "./signupApprovalLinks";

describe("signupApprovalGestaoPath", () => {
  it("aponta para associados com conta e modo", () => {
    expect(signupApprovalGestaoPath(7, "view")).toBe(
      "/gestao/associados?conta=7&modo=ver",
    );
  });
});