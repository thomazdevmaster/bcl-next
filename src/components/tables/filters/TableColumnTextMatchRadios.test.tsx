// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TableColumnTextMatchRadios } from "./TableColumnTextMatchRadios";

afterEach(cleanup);

describe("TableColumnTextMatchRadios", () => {
  it("alterna entre contém e exato", () => {
    const onChange = vi.fn();
    render(
      <TableColumnTextMatchRadios
        columnId="name"
        columnLabel="Nome"
        value="contains"
        onChange={onChange}
        compact
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "Exato" }));
    expect(onChange).toHaveBeenCalledWith("exact");
  });
});