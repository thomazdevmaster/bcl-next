// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PostBlock } from "@/domains/media/types";

import { PostStructure } from "./PostStructure";

const blocks: PostBlock[] = [
  { id: "texto", type: "text", text: "<h2>Origem</h2><p>Fundada em 1894.</p>" },
  { id: "foto", type: "image", src: "/sede.jpg", alt: "Sede", caption: "Fachada da sede", size: "small" },
  { id: "video", type: "video", youtubeId: "", src: "", caption: "" },
];

function renderStructure(onReorder = vi.fn(), onRemove = vi.fn()) {
  const onOpen = vi.fn();
  render(
    <PostStructure blocks={blocks} openId={null} onOpen={onOpen} onReorder={onReorder} onRemove={onRemove}>
      {(block) => <p>Campos de {block.id}</p>}
    </PostStructure>,
  );
  return { onOpen, onReorder, onRemove };
}

describe("PostStructure", () => {
  afterEach(cleanup);

  it("listsEveryBlockByItsContentAndKeepsTheFieldsClosed", () => {
    renderStructure();

    expect(screen.getByRole("list", { name: "Estrutura do post" }).querySelectorAll("li")).toHaveLength(3);
    expect(screen.getByText("Origem Fundada em 1894.")).toBeTruthy();
    expect(screen.getByText("Fachada da sede")).toBeTruthy();
    expect(screen.getByText("Vazio")).toBeTruthy();
    expect(screen.queryByText("Campos de texto")).toBeNull();
  });

  it("opensOnlyTheChosenBlockAndMovesItUp", () => {
    const { onOpen, onReorder } = renderStructure();

    fireEvent.click(screen.getByRole("button", { name: /2 · Foto/ }));
    expect(onOpen).toHaveBeenCalledWith("foto");

    fireEvent.click(screen.getByRole("button", { name: "Subir Foto 2" }));
    const moved = onReorder.mock.calls[0][0] as PostBlock[];
    expect(moved.map((block) => block.id)).toEqual(["foto", "texto", "video"]);
  });

  it("removesTheNamedBlock", () => {
    const { onRemove } = renderStructure();
    fireEvent.click(screen.getByRole("button", { name: "Remover Vídeo 3" }));
    expect(onRemove).toHaveBeenCalledWith("video");
  });
});
