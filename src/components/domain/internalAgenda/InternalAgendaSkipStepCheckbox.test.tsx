// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InternalAgendaSkipStepCheckbox } from "./InternalAgendaSkipStepCheckbox";

afterEach(cleanup);

describe("InternalAgendaSkipStepCheckbox", () => {
  it("dispara onChange ao marcar não enviar", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <InternalAgendaSkipStepCheckbox
        checked={false}
        label="Não enviar documentos"
        onChange={onChange}
      />,
    );
    await user.click(
      screen.getByRole("checkbox", { name: /não enviar documentos/i }),
    );
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
