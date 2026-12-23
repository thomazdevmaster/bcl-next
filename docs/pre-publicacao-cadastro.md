# Checklist pré-publicação — cadastro / vínculo / aprovação

## Automatizado (CI local)

```bash
# API (repo bcl-api)
./mvnw test

# Front (repo bcl-next)
npm test -- --run
E2E_LOGIN=admin E2E_PASSWORD='…' npm run fluxo:cadastro-completo
```

`fluxo:cadastro-completo` cobre: signup público, vínculo menor–responsável, aprovação, assistente da secretaria (`commit-personal` → perfis → `submit`), abertura de matrícula em rascunho.

## Manual antes do merge

1. **Flyway V91** (`user_last_seen_at`) aplicada em produção (deploy back).
2. **Google OAuth (§1):** complemento pós-login em conta Google de teste.
3. **Browser MCP:** `npm run e2e:cadastros:browsermcp` com extensão conectada no Chrome.
4. **Matrícula completa:** efetivar matrícula com documentos (a suíte só cria rascunho).
5. Reiniciar API após deploy do fix de **número de inscrição** (`EnrollmentNumberService`).

## Deploy

- **Front:** merge em `main` → Vercel.
- **Back:** merge em `main` → SSH VM conforme `bcl-api/deploy/OPERACOES-PROD.md` (compose `api`).