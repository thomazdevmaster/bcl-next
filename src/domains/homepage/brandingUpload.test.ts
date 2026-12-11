import { describe, expect, it } from "vitest";

import {
  PORTAL_APP_ICON_UPLOAD_SPEC,
  PORTAL_COVER_UPLOAD_SPEC,
  formatPortalBrandingMaxSize,
  portalBrandingUploadRequirements,
  validatePortalBrandingFileBasics,
  validatePortalBrandingImageDimensions,
} from "@/domains/homepage/brandingUpload";

describe("brandingUpload", () => {
  it("descreve dimensões e tamanho no texto de orientação", () => {
    expect(portalBrandingUploadRequirements(PORTAL_APP_ICON_UPLOAD_SPEC)).toMatch(
      /512×512/,
    );
    expect(portalBrandingUploadRequirements(PORTAL_APP_ICON_UPLOAD_SPEC)).toMatch(
      /25 MB/,
    );
    expect(portalBrandingUploadRequirements(PORTAL_COVER_UPLOAD_SPEC)).toMatch(
      /1200×675/,
    );
  });

  it("rejeita arquivo maior que o limite", () => {
    const file = new File(
      [new Uint8Array(PORTAL_APP_ICON_UPLOAD_SPEC.maxBytes + 1)],
      "icon.png",
      { type: "image/png" },
    );
    expect(validatePortalBrandingFileBasics(file, PORTAL_APP_ICON_UPLOAD_SPEC)).toMatch(
      /25 MB/,
    );
  });

  it("rejeita ícone abaixo do mínimo ou fora do quadrado", () => {
    expect(
      validatePortalBrandingImageDimensions(
        { width: 256, height: 256 },
        PORTAL_APP_ICON_UPLOAD_SPEC,
      ),
    ).toMatch(/512×512/);
    expect(
      validatePortalBrandingImageDimensions(
        { width: 600, height: 512 },
        PORTAL_APP_ICON_UPLOAD_SPEC,
      ),
    ).toMatch(/quadrado/i);
    expect(
      validatePortalBrandingImageDimensions(
        { width: 512, height: 512 },
        PORTAL_APP_ICON_UPLOAD_SPEC,
      ),
    ).toBeNull();
  });

  it("formata tamanho máximo em MB", () => {
    expect(formatPortalBrandingMaxSize(25 * 1024 * 1024)).toBe("25 MB");
  });
});