/**
 * Testes de cadastro na UI (Playwright).
 * API_URL, BASE_URL, BCL_DEMO_PASS (ou E2E_PASSWORD).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright";

const API = process.env.API_URL ?? "http://localhost:8089";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
/** Senha de demonstração do README do bcl-api (somente dev local). */
const DEMO_PASS =
  process.env.BCL_DEMO_PASS ??
  process.env.E2E_PASSWORD ??
  "#bcl.2026@";
const TOKEN_KEY = "app.auth.token";
const SHOT_DIR = path.join("test-results", "e2e-cadastros");

function sealPassword(raw, jwk) {
  const key = crypto.createPublicKey({
    key: { kty: "RSA", n: jwk.n, e: jwk.e },
    format: "jwk",
  });
  return crypto
    .publicEncrypt(
      {
        key,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      Buffer.from(raw, "utf8"),
    )
    .toString("base64");
}

async function apiLogin(username) {
  const jwkRes = await fetch(`${API}/auth/public-key`);
  if (!jwkRes.ok) throw new Error(`public-key ${jwkRes.status}`);
  const jwk = await jwkRes.json();
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      password: sealPassword(DEMO_PASS, jwk),
      keepLoggedIn: true,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`login ${username}: ${res.status} ${JSON.stringify(body)}`);
  }
  const token = body.token ?? body.accessToken;
  if (!token) throw new Error("token ausente no login");
  return { token, user: body.user ?? body };
}

async function injectSession(context, token, user) {
  await context.addInitScript(
    ({ tokenKey, tokenValue, userJson }) => {
      localStorage.setItem("app.auth.keepLoggedIn", "true");
      localStorage.setItem("app.auth.user", userJson);
      localStorage.setItem(tokenKey, tokenValue);
    },
    {
      tokenKey: TOKEN_KEY,
      tokenValue: token,
      userJson: JSON.stringify(user),
    },
  );
}

async function shot(page, name) {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const file = path.join(SHOT_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}

const results = [];

async function testSecretaryWizardSteps(page) {
  await page.goto(`${BASE}/gestao/associados/novo`, {
    waitUntil: "networkidle",
    timeout: 60_000,
  });
  await page.getByRole("heading", { name: /novo associado|cadastro/i }).waitFor({
    timeout: 15_000,
  }).catch(() => page.getByText("Pessoais").first().waitFor({ timeout: 15_000 }));

  const responsavel = page.getByRole("button", { name: /^Responsável$/i });
  const hasGuardianStep = await responsavel.isVisible().catch(() => false);

  await page.getByText("Pessoais").first().waitFor({ timeout: 10_000 });
  await page.getByText("Perfis").first().waitFor({ timeout: 10_000 });
  await page.getByText("Resumo").first().waitFor({ timeout: 10_000 });

  results.push({
    step: "secretaria_etapas_wizard",
    ok: !hasGuardianStep,
    detail: hasGuardianStep
      ? "Ainda existe etapa Responsável no assistente"
      : "Pessoais → Perfis → Resumo",
  });
  if (hasGuardianStep) await shot(page, "secretaria-guardian-step");
}

async function testPublicCadastroMinor(page, context) {
  await context.clearCookies();
  await page.evaluate(() => localStorage.clear());
  const stamp = Date.now();
  await page.goto(`${BASE}/cadastro`, { waitUntil: "networkidle", timeout: 60_000 });

  await page.getByLabel(/nome completo/i).fill(`E2E Menor ${stamp}`);
  await page.getByLabel(/^e-mail$/i).fill(`e2e.menor.${stamp}@test.local`);
  await page.getByLabel(/telefone/i).fill("(31) 98888-7777");
  await page.getByLabel(/data de nascimento/i).fill("10/03/2015");
  await page.getByLabel(/nome de usuário/i).fill(`e2e.menor.${stamp}`);
  await page.getByLabel(/^senha$/i).first().fill("SenhaForte1!");
  await page.getByLabel(/confirmar senha/i).fill("SenhaForte1!");

  const terms = page.getByRole("checkbox", { name: /termos|privacidade|aceito/i });
  const count = await terms.count();
  for (let i = 0; i < count; i += 1) {
    const box = terms.nth(i);
    if (!(await box.isChecked())) await box.check();
  }

  await page.getByRole("button", { name: /cadastrar|criar conta|enviar/i }).click();
  await page.waitForTimeout(2000);
  const body = await page.locator("body").innerText();
  const ok =
    /aguardando|análise|aprovação|bem-vindo|gestão/i.test(body) &&
    !/responsável é obrigatório|informe o responsável/i.test(body);
  results.push({
    step: "cadastro_publico_menor",
    ok,
    detail: ok ? "Formulário aceito sem bloqueio de responsável" : body.slice(0, 280),
  });
  if (!ok) await shot(page, "cadastro-publico-menor");
}

async function testGuardianLinksTab(page, context, token, user) {
  await injectSession(context, token, user);
  await page.goto(`${BASE}/gestao/associados`, {
    waitUntil: "networkidle",
    timeout: 60_000,
  });
  const tab = page.getByRole("tab", { name: /vínculo menor/i });
  await tab.waitFor({ timeout: 15_000 });
  await tab.click();
  await page.getByText(/menor|responsável|vínculo/i).first().waitFor({ timeout: 15_000 });
  results.push({
    step: "aba_vinculo_menor",
    ok: true,
    detail: "Aba Vínculo menor/responsável acessível",
  });
}

async function main() {
  const browser = await chromium.launch({
    headless: process.env.HEADED !== "1",
  });
  const context = await browser.newContext({ locale: "pt-BR" });
  const page = await context.newPage();

  let token;
  let user;
  try {
    ({ token, user } = await apiLogin(process.env.E2E_LOGIN ?? "maestro"));
    results.push({ step: "api_login", ok: true, detail: "Sessão API para gestão" });
  } catch (error) {
    results.push({
      step: "api_login",
      ok: false,
      detail: String(error),
    });
  }

  try {
    if (token && user) {
      await injectSession(context, token, user);
      await testSecretaryWizardSteps(page);
      await testGuardianLinksTab(page, context, token, user);
    }
    await testPublicCadastroMinor(page, context);
  } catch (error) {
    results.push({ step: "runtime_error", ok: false, detail: String(error) });
    await shot(page, "error").catch(() => undefined);
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(JSON.stringify({ results, failed: failed.length }, null, 2));
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});