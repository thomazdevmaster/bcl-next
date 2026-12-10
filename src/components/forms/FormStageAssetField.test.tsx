// @vitest-environment jsdom
import { zodResolver } from "@hookform/resolvers/zod";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("@/lib/uploadMedia", () => ({
  uploadMediaFile: vi.fn(
    async () => "https://api.example/files/media/capa.jpg",
  ),
}));

import { uploadMediaFile } from "@/lib/uploadMedia";

import { FormStageAssetField } from "./FormStageAssetField";

const schema = z.object({ coverUrl: z.string() });

function Wrapper({ disabled }: { disabled?: boolean }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { coverUrl: "" },
  });
  return (
    <FormProvider {...form}>
      <form>
        <FormStageAssetField
          name="coverUrl"
          label="Capa"
          accept="image/*"
          disabled={disabled}
        />
      </form>
    </FormProvider>
  );
}

describe("FormStageAssetField", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("envia arquivo e grava a URL no formulário", async () => {
    render(<Wrapper />);
    expect(screen.getByRole("button", { name: "Enviar arquivo" })).toBeTruthy();

    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["fake"], "capa.jpg", { type: "image/jpeg" });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(uploadMediaFile).toHaveBeenCalledWith(file);
    });
    await waitFor(() => {
      const textInput = document.querySelector(
        'input[type="text"]',
      ) as HTMLInputElement;
      expect(textInput.value).toBe("https://api.example/files/media/capa.jpg");
    });
  });

  it("oculta upload quando desabilitado", () => {
    render(<Wrapper disabled />);
    expect(screen.queryByRole("button", { name: "Enviar arquivo" })).toBeNull();
  });
});