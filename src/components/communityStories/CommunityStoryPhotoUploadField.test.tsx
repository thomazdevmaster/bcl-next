// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CommunityStoryPhotoUploadField } from "./CommunityStoryPhotoUploadField";

afterEach(() => {
  cleanup();
});

describe("CommunityStoryPhotoUploadField", () => {
  it("mostra botão acessível para adicionar fotos", () => {
    render(
      <CommunityStoryPhotoUploadField
        inputId="story-photos"
        photoUrls={[]}
        uploading={false}
        maxPhotos={10}
        onPickFiles={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /adicionar fotos/i }),
    ).toBeTruthy();
    expect(screen.queryByText(/escolher arquivos/i)).toBeNull();
  });

  it("permite remover foto anexada", async () => {
    const onRemove = vi.fn();
    render(
      <CommunityStoryPhotoUploadField
        inputId="story-photos"
        photoUrls={["/files/x.webp"]}
        uploading={false}
        maxPhotos={10}
        onPickFiles={vi.fn()}
        onRemove={onRemove}
      />,
    );

    await screen.getByRole("button", { name: /remover foto 1/i }).click();
    expect(onRemove).toHaveBeenCalledWith("/files/x.webp");
  });
});