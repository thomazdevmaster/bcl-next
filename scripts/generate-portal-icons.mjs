import { copyFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const logoPath = path.join(root, "public/assets/logo.png");
const outDir = path.join(root, "public/icons");
const ink = { r: 11, g: 28, b: 44, alpha: 1 };

async function renderIcon(size, safeRatio) {
  const inner = Math.round(size * safeRatio);
  const inset = Math.round((size - inner) / 2);
  const logo = await sharp(logoPath).resize(inner, inner, { fit: "inside" }).png().toBuffer();
  return sharp({
    create: { width: size, height: size, channels: 4, background: ink },
  })
    .composite([{ input: logo, left: inset, top: inset }])
    .png()
    .toBuffer();
}

await mkdir(outDir, { recursive: true });
const files = [
  ["favicon.png", await renderIcon(32, 0.72)],
  ["icon-192.png", await renderIcon(192, 0.72)],
  ["icon-512.png", await renderIcon(512, 0.72)],
  ["icon-maskable-512.png", await renderIcon(512, 0.62)],
  ["apple-touch-icon.png", await renderIcon(180, 0.72)],
];
for (const [name, buffer] of files) {
  await writeFile(path.join(outDir, name), buffer);
}
const faviconPng = path.join(outDir, "favicon.png");
await copyFile(faviconPng, path.join(root, "public/favicon.ico"));
console.log("Ícones gerados em public/icons (favicon.ico atualizado via PNG)");