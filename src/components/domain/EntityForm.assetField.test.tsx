// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { CrudField } from "@/domains/crudConfig";

vi.mock("@/lib/uploadMedia", () => ({
  uploadMediaFile: vi.fn(
    async () => "https://api.example/files/media/capa.jpg",
  ),
}));

import { uploadMediaFile } from "@/lib/uploadMedia";

import { EntityForm } from "./EntityForm";

const coverField: CrudField = {
  name: "coverUrl",
  label: "Capa",
  type: "asset",
  accept: "image/*",
  placeholder: "https://…",
  helpText: "Imagem de capa",
  wide: true,
};

const audioField: CrudField = {
  name: "themeAudioUrl",
  label: "Áudio de abertura",
  type: "asset",
  accept: "audio/mpeg,.mp3",
  placeholder: "https://…",
  wide: true,
};

const emptyChoices = {
  people: null,
  instruments: null,
  songs: null,
  presentationTypes: [],
  associateCategories: null,
};

describe("EntityForm asset fields", () => {
  beforeAll(() => {
    HTMLElement.prototype.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("permite enviar arquivo de capa e grava a URL", async () => {
    render(
      <EntityForm
        resource="presentations"
        fields={[coverField]}
        values={{ resource: "presentations", coverUrl: "" }}
        readOnly={false}
        editing={false}
        saving={false}
        error={null}
        dynamicChoices={emptyChoices}
        stages={[
          {
            id: "media",
            title: "Mídia",
            shortTitle: "Mídia",
            icon: "image",
            fields: ["coverUrl"],
          },
        ]}
        onSubmit={async () => undefined}
      />,
    );

    expect(screen.getByLabelText(/Capa/)).toBeTruthy();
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
      expect((screen.getByLabelText(/Capa/) as HTMLInputElement).value).toBe(
        "https://api.example/files/media/capa.jpg",
      );
    });
  });

  it("mostra upload também no áudio de abertura", () => {
    render(
      <EntityForm
        resource="presentations"
        fields={[audioField]}
        values={{ resource: "presentations", themeAudioUrl: "" }}
        readOnly={false}
        editing={false}
        saving={false}
        error={null}
        dynamicChoices={emptyChoices}
        stages={[
          {
            id: "media",
            title: "Mídia",
            shortTitle: "Mídia",
            icon: "image",
            fields: ["themeAudioUrl"],
          },
        ]}
        onSubmit={async () => undefined}
      />,
    );
    expect(screen.getByLabelText(/Áudio de abertura/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar arquivo" })).toBeTruthy();
  });
});
