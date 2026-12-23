/**
 * Testes de cadastro na UI via Browser MCP (Chrome + extensão conectada).
 * Uso: BASE_URL=http://localhost:3000 node scripts/e2e-cadastros-browsermcp.mjs
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  apiLogin,
  browserInjectSessionCommands,
} from "./e2e-auth-session.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serverSh = path.join(root, "scripts/browsermcp-server.sh");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const GESTAO_USER = process.env.E2E_LOGIN ?? "admin";

async function browserCall(client, commands) {
  const result = await client.callTool({
    name: "browser",
    arguments: { commands },
  });
  const text = (result.content ?? [])
    .map((c) => (c.type === "text" ? c.text : JSON.stringify(c)))
    .join("\n");
  const stepFailed = /✗ step/m.test(text);
  return { text, isError: Boolean(result.isError) || stepFailed };
}

function parseResults(text) {
  const results = [];
  const lines = text.split("\n");
  for (const line of lines) {
    if (line.includes("✓") || line.toLowerCase().includes("error")) {
      results.push(line.trim());
    }
  }
  return results;
}

async function main() {
  const transport = new StdioClientTransport({
    command: "bash",
    args: [serverSh],
    env: { ...process.env },
  });
  const client = new Client({ name: "e2e-cadastros", version: "1.0.0" }, { capabilities: {} });
  await client.connect(transport);

  const suite = [];
  const stamp = Date.now();

  let sessionPrefix = "";
  try {
    const { token, user } = await apiLogin(GESTAO_USER);
    sessionPrefix = browserInjectSessionCommands(BASE, token, user);
    suite.push({
      step: "api_login",
      ok: true,
      detail: `Sessão ${GESTAO_USER} para abas do Browser MCP`,
    });
  } catch (error) {
    suite.push({ step: "api_login", ok: false, detail: String(error) });
  }

  const steps = [
    {
      step: "secretaria_wizard_etapas",
      skipWithoutSession: true,
      commands: `${sessionPrefix}
goto ${BASE}/gestao/associados/novo
wait --text "Pessoais"
wait --text "Perfis"
wait --text "Resumo"
snapshot -i --depth 4`,
      mustNotContain: ["Acesso restrito"],
    },
    {
      step: "secretaria_sem_etapa_responsavel",
      skipWithoutSession: true,
      commands: `find "^Responsável$"`,
      expectNotFound: true,
    },
    {
      step: "aba_vinculo_gestao",
      skipWithoutSession: true,
      commands: `goto ${BASE}/gestao/associados
wait --text "Associados"
click getByRole("tab", { name: /vínculo menor/i })
wait 2000
snapshot -i --depth 4`,
      mustNotContain: ["Acesso restrito"],
    },
    {
      step: "cadastro_publico_menor",
      commandBlocks: [
        `tab new ${BASE}/cadastro
wait --text "Criar cadastro"
fill getByLabel("Nome completo") "E2E Menor MCP ${stamp}"
fill getByLabel("E-mail") "e2e.mcp.menor.${stamp}@test.local"
fill getByLabel("Telefone") "(31) 98888-7777"
fill getByRole("combobox", { name: "Data de nascimento" }) "10/03/2015"
fill getByLabel("CEP") "36010-111"
press Tab`,
        `wait 2000
fill getByLabel("Logradouro") "Rua Halfeld"
fill getByLabel("Número") "1000"
fill getByLabel("Complemento") "Apto 1"
fill getByLabel("Bloco / unidade") "—"
fill getByLabel("Bairro") "Centro"
fill getByRole("textbox", { name: "Cidade" }).nth(0) "Juiz de Fora"`,
        `fill getByLabel("Nome de usuário") "e2e.mcp.menor.${stamp}"
fill getByPlaceholder("Mínimo de 8") "SenhaForte1!"
fill getByPlaceholder("Repita a senha") "SenhaForte1!"
check getByRole("checkbox", { name: /Termos de Uso/i })
check getByRole("checkbox", { name: /Privacidade/i })
click getByRole("button", { name: /Enviar cadastro/i })
wait 4000
get text main`,
      ],
    },
  ];

  for (const {
    step,
    commands,
    commandBlocks,
    expectNotFound,
    skipWithoutSession,
    mustNotContain,
  } of steps) {
    if (skipWithoutSession && !sessionPrefix) {
      suite.push({ step, ok: false, detail: "Sem sessão (api_login falhou)" });
      continue;
    }
    try {
      const blocks = commandBlocks ?? [commands];
      let text = "";
      let isError = false;
      for (const block of blocks) {
        const part = await browserCall(client, block);
        text += `${part.text}\n`;
        if (part.isError) {
          isError = true;
          const failLine = part.text.split("\n").find((l) => l.includes("✗")) ?? part.text.slice(-500);
          suite.push({
            step,
            ok: false,
            detail: `${parseResults(text).slice(0, 6).join(" | ")} | FAIL: ${failLine}`,
          });
          break;
        }
      }
      if (isError) continue;
      const pairing =
        /click allow|six-digit|6-digit|código|not connected|disconnected|extension/i.test(text);
      if (pairing) {
        suite.push({
          step,
          ok: false,
          detail: text.slice(0, 500),
          hint: "Chrome → extensão Browser MCP → Connect na aba; Allow se pedir código.",
        });
        break;
      }
      const hasResponsavelStep =
        step === "secretaria_sem_etapa_responsavel" &&
        !isError &&
        /responsável/i.test(text) &&
        !/not found|no match|0 match/i.test(text);
      const blocked = (mustNotContain ?? []).some((s) => text.includes(s));
      let ok = expectNotFound
        ? !hasResponsavelStep && !isError
        : !isError && !/^Error:/m.test(text);
      if (step === "cadastro_publico_menor") {
        ok =
          ok &&
          /aguardando|análise|aprovação|recebemos|cadastro enviado/i.test(text) &&
          !/Criar cadastro/i.test(text.split("get text main").pop() ?? "") &&
          !/responsável é obrigatório|informe o responsável/i.test(text);
      }
      if (blocked) ok = false;
      if (!isError) {
        suite.push({
          step,
          ok: pairing ? false : ok,
          detail: parseResults(text).slice(0, 8).join(" | ") || text.slice(0, 400),
        });
      }
    } catch (error) {
      suite.push({ step, ok: false, detail: String(error) });
    }
  }

  await client.close();
  const failed = suite.filter((s) => !s.ok);
  console.log(JSON.stringify({ suite, failed: failed.length }, null, 2));
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});