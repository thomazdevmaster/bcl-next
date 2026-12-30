/**
 * Fluxo E2E de relatos via Playwright (uso local).
 */
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const IMG1 = path.join(__dirname, "../public/assets/logo.png");
const IMG2 = path.join(__dirname, "../public/imgs/pix-doacao.png");

async function logout(page) {
  await page.evaluate(() => {
    localStorage.removeItem("app.auth.token");
    sessionStorage.removeItem("app.auth.token");
    localStorage.removeItem("app.auth.user");
    sessionStorage.removeItem("app.auth.user");
    localStorage.removeItem("app.auth.keepLoggedIn");
  });
  await page.goto(`${BASE}/login`);
}

async function login(page, username, password) {
  await page.goto(`${BASE}/login`);
  await page.getByLabel(/usuário ou e-mail/i).fill(username);
  await page.getByLabel(/^senha$/i).fill(password);
  await page.getByRole("button", { name: /^entrar$/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), {
    timeout: 30000,
  });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const unique = Date.now();
  const title = `Relato E2E ${unique}`;

  try {
    await login(page, "pessoa.pessoa", "12345678");
    await page.goto(`${BASE}/communityStories/contar`);
    await page.getByLabel(/^título$/i).fill(title);
    await page.getByLabel(/^resumo$/i).fill(
      "Fui a um concerto da banda e me emocionei com a música na praça.",
    );
    await page.getByLabel(/^seu relato$/i).fill(
      "Desde pequeno ouço os ensaios e naquele dia pude estar perto do palco. " +
        "A Carmelitana marcou minha infância em Luminárias com tradição e alegria.",
    );
    await page.locator("#displayMode").selectOption("initials");
    await page.locator("#story-photos").setInputFiles([IMG1, IMG2]);
    await page.getByText(/direito de uso das imagens/i).click();
    await page.getByText(/revise ortografia e organização/i).click();
    await page.getByRole("button", { name: /enviar para curadoria/i }).click();
    await page.waitForURL(/\/communityStories\/minhas/, { timeout: 30000 });
    console.log("OK: relato criado —", title);

    await logout(page);
    await login(page, "admin", "12345678");
    await page.goto(`${BASE}/gestao/communityStories`);
    await page
      .locator("li")
      .filter({ hasText: title })
      .getByRole("link", { name: /abrir curadoria/i })
      .click();
    await page.getByRole("button", { name: /iniciar curadoria/i }).click();
    await page.locator("#correction-message").fill(
      "Inclua o nome do evento e o ano em que aconteceu, por favor.",
    );
    await page.getByRole("button", { name: /enviar pedido de correção/i }).click();
    await page.waitForTimeout(1500);
    console.log("OK: correção pedida pelo admin");

    await logout(page);
    await login(page, "pessoa.pessoa", "12345678");
    await page.goto(`${BASE}/communityStories/minhas`);
    await page.getByRole("link", { name: /ajustar e reenviar/i }).click();
    await page.getByLabel(/^seu relato$/i).fill(
      "Desde pequeno ouço os ensaios e naquele dia pude estar perto do palco (Concerto de 2024 na praça). " +
        "A Carmelitana marcou minha infância em Luminárias com tradição e alegria.",
    );
    await page.getByRole("button", { name: /reenviar para curadoria/i }).click();
    await page.waitForURL(/\/communityStories\/minhas/, { timeout: 30000 });
    console.log("OK: autor corrigiu e reenviou");

    await logout(page);
    await login(page, "admin", "12345678");
    await page.goto(`${BASE}/gestao/communityStories`);
    await page
      .locator("li")
      .filter({ hasText: title })
      .getByRole("link", { name: /abrir curadoria/i })
      .click();
    const curatedTitle = `${title} — revisado`;
    await page.locator("#curated-title").fill(curatedTitle);
    await page.locator("#curated-excerpt").fill(
      "Relato emocionante de quem cresceu ouvindo a banda na praça (2024).",
    );
    await page.getByRole("button", { name: /salvar revisão/i }).click();
    await page.waitForTimeout(1000);
    await page.getByRole("button", { name: /enviar para aprovação do autor/i }).click();
    await page.waitForTimeout(1500);
    console.log("OK: admin revisou e enviou para aprovação do autor");

    await logout(page);
    await login(page, "pessoa.pessoa", "12345678");
    await page.goto(`${BASE}/communityStories/minhas`);
    await page.getByRole("link", { name: /revisar e aprovar publicação/i }).click();
    await page.getByRole("button", { name: /autorizar publicação/i }).click();
    await page.waitForURL(/\/communityStories\//, { timeout: 30000 });
    console.log("OK: autor aprovou — publicado em", page.url());
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error("Falha no fluxo E2E:", error);
  process.exit(1);
});