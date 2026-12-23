# Automação de browser (testes de UI)

## 1. Browser MCP (Chrome) — recomendado para o Agent no Cursor

O painel **Browser** embutido (`cursor-ide-browser`) costuma falhar em **WSL**. Use o MCP **`browsermcp`**: ele roda o servidor deste repo e a extensão **Browser MCP** no **Chrome/Edge/Brave no Windows** controla a aba em que você está logado.

### Configuração (já no projeto)

- **`.cursor/mcp.json`** — inicia `scripts/browsermcp-server.sh` (pacote `node_modules/@browsermcp/mcp`).
- Daemon **v2.5+** nas portas **9010–9012** (extensão ↔ servidor; a 9009 era só da 0.1.x).

### Passo a passo

1. **Extensão:** instale [Browser MCP](https://browsermcp.io/docs) no Chrome (ou Edge/Brave), fixe na barra.
2. **Dependências:** `npm install` na raiz do `bcl-next`.
3. **Cursor:** **Settings → Tools & MCP** → **`browsermcp` ligado**. Se mudou `mcp.json`, **reinicie o Cursor** (quit completo).
4. **Diagnóstico (WSL):**
   ```bash
   chmod +x scripts/browsermcp-server.sh
   node scripts/browsermcp-doctor.mjs
   bash scripts/kill-browsermcp-zombies.sh   # só se “0 tools” / porta presa
   ```
5. Abra no Chrome `http://localhost:3000/...`, clique no ícone da extensão → **Connect**. O popup deve mostrar *Connected to the Browser MCP server* (não *Waiting…*).
6. No **primeiro** comando do Agent, aparece um **código de 6 dígitos** → na extensão, **Allow** se o código bater.

O Agent usa a ferramenta `browser` (`goto`, `snapshot`, `click`, `fill`, …).

### WSL

O servidor MCP roda no **Linux (WSL)**; o Chrome roda no **Windows**. Com rede espelhada do WSL2, `127.0.0.1:9009` no Windows deve alcançar o servidor. Se a extensão ficar em *Waiting*, reinicie o Cursor (para subir o stdio server) e rode `kill-browsermcp-zombies.sh`.

## 2. Browser Tab do Cursor (manual)

**Settings → Tools & MCP → Browser Automation** → **On**, modo **Browser Tab**.

Cole a URL na barra do painel Browser (`http://localhost:3000/...`). Se o Agent não enxergar a página, o MCP interno ainda está quebrado — use o item 1 ou 3.

## 3. Playwright (CLI, sem extensão)

```bash
cd bcl-next
npx playwright install chromium
# WSL: se faltar libs do sistema:
# sudo npx playwright install-deps chromium

API_URL=http://localhost:8089 \
BASE_URL=http://localhost:3000 \
BCL_DEMO_PASS='…' \
node scripts/e2e-cadastros-browser.mjs
```

Screenshots de falha: `test-results/e2e-cadastros/`.

## Testes com Browser MCP (Chrome + extensão)

O agent no Cursor pode não listar o namespace `browsermcp`; o projeto inclui um runner stdio que usa a mesma extensão:

```bash
cd bcl-next
# Credenciais do seu ambiente local (não commitar):
E2E_LOGIN=admin E2E_PASSWORD='…' npm run e2e:cadastros:browsermcp
E2E_LOGIN=admin E2E_PASSWORD='…' npm run e2e:cadastros:smoke
E2E_LOGIN=admin E2E_PASSWORD='…' npm run fluxo:cadastro-completo
```

`fluxo:cadastro-completo` cobre cadastro público (adulto/menor), vínculo, aprovação, assistente da secretaria (rascunho → confirmar) e abertura de matrícula em rascunho. Google OAuth fica de fora (conta real).

`E2E_PASSWORD` (ou `BCL_DEMO_PASS`) alimenta login API + injeção de sessão nas abas do agent. O seed padrão do README (`#bcl.2026@`) só vale se o `bcl-api` estiver com esse seed; se o login retornar 401, use a senha real do usuário local.

**429 (muitas tentativas):** espere alguns minutos entre rodadas de `e2e:cadastros:*` — cada passo de gestão faz login na API.