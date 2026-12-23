#!/usr/bin/env node
/**
 * Diagnóstico Browser MCP (extensão Chrome ↔ servidor na porta 9009).
 * Uso: node scripts/browsermcp-doctor.mjs
 */
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entry = path.join(root, "node_modules/@browsermcp/mcp/dist/index.js");

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve({ port, free: false }));
    server.once("listening", () => {
      server.close(() => resolve({ port, free: true }));
    });
    server.listen(port, "127.0.0.1");
  });
}

const entryOk = await import("node:fs/promises")
  .then((fs) => fs.access(entry).then(() => true))
  .catch(() => false);

const relayPorts = [9010, 9011, 9012, 9009];
const portStatus = await Promise.all(
  relayPorts.map(async (port) => ({
    port,
    ...(await checkPort(port)),
  })),
);

console.log(
  JSON.stringify(
    {
      node: process.version,
      mcpEntry: entryOk ? entry : `ausente: ${entry}`,
      portsBeforeStart: portStatus,
      wsl: process.platform === "linux" && /microsoft/i.test(
        await import("node:fs/promises").then((fs) =>
          fs.readFile("/proc/version", "utf8").catch(() => ""),
        ),
      ),
      steps: [
        "1) Chrome/Edge/Brave: instale a extensão Browser MCP e fixe na barra.",
        "2) Cursor: Settings → Tools & MCP → browsermcp ligado (veja .cursor/mcp.json).",
        "3) Reinicie o Cursor após mudar mcp.json.",
        "4) Abra a aba alvo (ex.: localhost:3000), clique na extensão → Connect.",
        "5) Primeiro uso: Allow com o código de 6 dígitos que o Agent mostrar.",
        "WSL: Chrome no Windows; daemon usa portas 9010–9012 (v2.5+), não 9009.",
      ],
    },
    null,
    2,
  ),
);

if (!entryOk) process.exit(1);

const child = spawn(process.execPath, [entry], {
  stdio: ["ignore", "pipe", "pipe"],
  cwd: root,
});
let started = false;
const timer = setTimeout(() => {
  if (!started) {
    child.kill();
    console.error("timeout: servidor MCP não subiu em 3s");
    process.exit(1);
  }
}, 3000);

child.stderr.on("data", (chunk) => {
  const text = String(chunk);
  if (text.includes("WebSocket") || text.includes("listening")) started = true;
});

await new Promise((r) => setTimeout(r, 800));
const portAfter = await Promise.all(
  [9010, 9011, 9012].map(async (port) => ({
    port,
    inUse: !(await checkPort(port)).free,
  })),
);
clearTimeout(timer);
child.kill();

console.log(
  JSON.stringify(
    {
      serverProbe: "ok",
      relayPortsAfterSpawn: portAfter,
      hint: portAfter.some((p) => p.inUse)
        ? "Daemon ativo. No Chrome: extensão → Connect na aba alvo."
        : "Daemon não prendeu 9010–9012 — reinicie o Cursor e veja MCP Logs.",
    },
    null,
    2,
  ),
);