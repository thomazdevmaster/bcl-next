// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PageThemeAudio } from "./PageThemeAudio";

describe("PageThemeAudio", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("não renderiza sem URL", () => {
    const { container } = render(<PageThemeAudio src="  " />);
    expect(container.firstChild).toBeNull();
  });

  it("mostra CTA quando o autoplay é bloqueado", async () => {
    const play = vi.fn().mockRejectedValue(new Error("NotAllowedError"));
    vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(
      play,
    );
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => undefined,
    );

    render(<PageThemeAudio src="https://example.com/natal.mp3" />);

    await waitFor(() => {
      expect(
        screen.getByText("Toque para ouvir a música de abertura."),
      ).toBeTruthy();
    });
    expect(screen.getByRole("button", { name: "Tocar música" })).toBeTruthy();
  });

  it("silencia e some ao clicar em Silenciar", async () => {
    vi.spyOn(window.HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(
      () => undefined,
    );

    const { container } = render(
      <PageThemeAudio src="https://example.com/natal.mp3" />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Silenciar nesta visita" }),
      ).toBeTruthy();
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Silenciar nesta visita" }),
    );

    expect(container.firstChild).toBeNull();
    expect(
      sessionStorage.getItem("bcl-theme-audio-dismiss:https://example.com/natal.mp3"),
    ).toBe("1");
  });
});
