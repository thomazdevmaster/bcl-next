import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(process.cwd());

describe("Material Icons self-hosted", () => {
  it("serve fontes locais em public/fonts e src/app/fonts", () => {
    expect(existsSync(join(root, "public/fonts/material-icons.woff2"))).toBe(
      true,
    );
    expect(existsSync(join(root, "public/fonts/material-icons.woff"))).toBe(
      true,
    );
    expect(existsSync(join(root, "src/app/fonts/material-icons.woff2"))).toBe(
      true,
    );
    expect(existsSync(join(root, "src/app/fonts/material-icons.woff"))).toBe(
      true,
    );
  });

  it("declara Material Icons via next/font e CSS com liga", () => {
    const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
    expect(css).toContain("var(--font-material-icons)");
    expect(css).toContain("font-family: MaterialIcons");
    expect(css).toContain("/fonts/material-icons.woff2");
    expect(css).toContain(".material-icons");
    expect(css).toMatch(/font-feature-settings:\s*"liga"\s*1/);

    const layout = readFileSync(join(root, "src/app/layout.tsx"), "utf8");
    expect(layout).toContain("next/font/local");
    expect(layout).toContain("--font-material-icons");
    expect(layout).toContain("./fonts/material-icons.woff2");
    expect(layout).toContain("materialIcons.variable");
  });

  it("não carrega Material Icons do Google Fonts no layout", () => {
    const layout = readFileSync(join(root, "src/app/layout.tsx"), "utf8");
    expect(layout).not.toContain("fonts.googleapis.com");
    expect(layout).not.toContain("Material+Icons");
  });
});
