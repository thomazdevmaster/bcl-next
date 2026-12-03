import { describe, expect, it } from "vitest";

import { buildBoardSobreDisplay } from "./publicDisplay";
import type { PublicBoardMember } from "./publicDisplay";

const member = (
  position: PublicBoardMember["position"],
  personName: string,
): PublicBoardMember => ({
  position,
  personName,
});

describe("buildBoardSobreDisplay", () => {
  it("lists fixed offices and all fiscal council members", () => {
    const display = buildBoardSobreDisplay([
      member("presidente", "Ana Costa"),
      member("vice_presidente", "Bruno Lima"),
      member("conselho_fiscal", "Carla Souza"),
      member("conselho_fiscal", "Daniel Alves"),
    ]);

    expect(display.offices.find((row) => row.label === "Presidente")).toEqual({
      label: "Presidente",
      personName: "Ana Costa",
    });
    expect(display.offices.find((row) => row.label === "Tesoureiro")).toEqual({
      label: "Tesoureiro",
      personName: null,
    });
    expect(display.fiscalCouncil).toEqual(["Carla Souza", "Daniel Alves"]);
  });
});