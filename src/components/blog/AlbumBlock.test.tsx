// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { AlbumImage } from "@/domains/media/types";

import { AlbumBlock } from "./AlbumBlock";

const photos: AlbumImage[] = [
  { src: "/imgs/historia-1894-americo.jpg", alt: "Américo José da Costa", size: "large" },
  { src: "/imgs/historia-dico.jpg", alt: "Dico Eduardo", size: "large" },
];

describe("AlbumBlock carousel", () => {
  afterEach(cleanup);

  it("fitsEachSlideInsideAShortFrameWithoutCropping", () => {
    window.matchMedia = () =>
      ({ matches: true, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;

    const { container } = render(<AlbumBlock images={photos} layout="carousel" caption="Carrossel de exemplo" />);

    expect(container.querySelector(".aspect-video")).toBeNull();
    const slides = screen.getAllByRole("img", { name: "Américo José da Costa" });
    expect(slides.length).toBeGreaterThan(0);
    for (const slide of slides) {
      expect(slide.className).toContain("object-contain");
      expect(slide.className).not.toContain("object-cover");
    }
  });
});
