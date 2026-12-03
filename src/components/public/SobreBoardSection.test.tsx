// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SobreBoardSection } from "./SobreBoardSection";

describe("SobreBoardSection", () => {
  it("shows office labels and fiscal council members", () => {
    render(
      <SobreBoardSection
        members={[
          { position: "presidente", personName: "Ana Costa" },
          { position: "conselho_fiscal", personName: "Carla Souza" },
          { position: "conselho_fiscal", personName: "Daniel Alves" },
        ]}
      />,
    );

    expect(screen.getByText("Presidente:")).toBeTruthy();
    expect(screen.getByText("Ana Costa")).toBeTruthy();
    expect(screen.getByText("Vice-Presidente:")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Conselho Fiscal" })).toBeTruthy();
    expect(screen.getByText("Carla Souza")).toBeTruthy();
    expect(screen.getByText("Daniel Alves")).toBeTruthy();
  });
});