import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const logoPath = path.join(root, "public/assets/logo.png");

const args = process.argv.slice(2);
const photoPath = args[0];
const outPath =
  args[1] ?? path.join(root, "cracha-output.jpg");

if (!photoPath) {
  console.error(
    "Uso: node scripts/generate-cracha-bcl.mjs <foto.png|jpg> [saida.jpg]",
  );
  process.exit(1);
}

const W = 638;
const H = 1011;
const ink = "#0b1c2c";
const brand = "#00c2ce";
const white = "#ffffff";
const muted = "#5b6b7c";

const nome = process.env.CRACHA_NOME ?? "Thomaz Jorge";
const cargo = process.env.CRACHA_CARGO ?? "Tesoureiro";
const gestao = process.env.CRACHA_GESTAO ?? "Gestão 2026–2027";
const cpf = process.env.CRACHA_CPF ?? "CPF 087.390.746-92";

function esc(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function roundedPhoto(size) {
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}">
      <rect x="0" y="0" width="${size}" height="${size}" rx="${Math.round(size * 0.08)}" ry="${Math.round(size * 0.08)}" fill="white"/>
    </svg>`,
  );
  return sharp(photoPath)
    .rotate()
    .resize(size, size, { fit: "cover", position: "centre" })
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

const photoSize = 300;
const photoBuf = await roundedPhoto(photoSize);
const logoBuf = await sharp(logoPath)
  .resize(220, 220, { fit: "inside" })
  .png()
  .toBuffer();

const photoLeft = Math.round((W - photoSize) / 2);
const photoTop = 320;
const logoMeta = await sharp(logoBuf).metadata();
const logoW = logoMeta.width ?? 220;
const logoH = logoMeta.height ?? 220;
const logoLeft = Math.round((W - logoW) / 2);
const logoTop = 44;

const svg = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="hdr" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${ink}"/>
      <stop offset="100%" stop-color="#152a3d"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${white}"/>
  <rect width="${W}" height="300" fill="url(#hdr)"/>
  <rect y="296" width="${W}" height="8" fill="${brand}"/>
  <text x="${W / 2}" y="278" text-anchor="middle" fill="${brand}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="13" font-weight="600" letter-spacing="3">DIRETORIA</text>
  <rect x="${photoLeft - 6}" y="${photoTop - 6}" width="${photoSize + 12}" height="${photoSize + 12}" rx="20" fill="${brand}" opacity="0.35"/>
  <rect x="${photoLeft - 3}" y="${photoTop - 3}" width="${photoSize + 6}" height="${photoSize + 6}" rx="18" fill="none" stroke="${brand}" stroke-width="3"/>
  <text x="${W / 2}" y="${photoTop + photoSize + 56}" text-anchor="middle" fill="${ink}" font-family="DejaVu Serif, Liberation Serif, Georgia, serif" font-size="32" font-weight="700">${esc(nome)}</text>
  <text x="${W / 2}" y="${photoTop + photoSize + 98}" text-anchor="middle" fill="${brand}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="1">${esc(cargo.toUpperCase())}</text>
  <text x="${W / 2}" y="${photoTop + photoSize + 140}" text-anchor="middle" fill="${muted}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="18" font-weight="600">${esc(gestao)}</text>
  <line x1="80" y1="${photoTop + photoSize + 168}" x2="${W - 80}" y2="${photoTop + photoSize + 168}" stroke="#d7e0e8" stroke-width="2"/>
  <text x="${W / 2}" y="${photoTop + photoSize + 208}" text-anchor="middle" fill="${muted}" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="16" font-weight="500">${esc(cpf)}</text>
  <rect y="${H - 72}" width="${W}" height="72" fill="${ink}"/>
  <text x="${W / 2}" y="${H - 40}" text-anchor="middle" fill="${white}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="0.5">Banda Carmelitana Luminarense</text>
  <text x="${W / 2}" y="${H - 18}" text-anchor="middle" fill="${brand}" font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif" font-size="12" font-weight="500">Luminárias · MG · Desde 1894</text>
</svg>`);

await mkdir(path.dirname(outPath), { recursive: true });

await sharp({
  create: {
    width: W,
    height: H,
    channels: 4,
    background: { r: 255, g: 255, b: 255, alpha: 1 },
  },
})
  .composite([
    { input: svg, top: 0, left: 0 },
    { input: logoBuf, top: logoTop, left: logoLeft },
    { input: photoBuf, top: photoTop, left: photoLeft },
  ])
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile(outPath);

console.log(outPath);