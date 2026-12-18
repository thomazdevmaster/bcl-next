# Modo dev — WhatsApp dry-run (sem envio à Meta)

Simula fila, thread e payload da Cloud API **sem** chamar `graph.facebook.com`. Só para desenvolvimento local; **não** usar em produção.

## Variáveis (API `bcl-api`)

| Variável | Valor dev | Efeito |
| --- | --- | --- |
| `WHATSAPP_ENABLED` | `true` | Liga scheduler de avisos e enfileiramento |
| `WHATSAPP_DRY_RUN` | `true` | Substitui HTTP pela resposta fake `dry-run-…` |
| `WHATSAPP_ACCESS_TOKEN` | vazio | Ok em dry-run |
| `WHATSAPP_PHONE_NUMBER_ID` | vazio | Ok em dry-run |

Com `WHATSAPP_DRY_RUN=true` e perfil Spring `prod`, a API **não sobe** (bloqueio de segurança).

## O que acontece

1. **Avisos** — Mesmas regras de opt-in + `whatsappEnabled` + telefone; grava linha em `notification_whatsapp_outbox` e o scheduler “envia” sem rede.
2. **Thread** — Mensagens outbound em `whatsapp_messages` com `payload.dryRun=true` e `payload.cloudApiRequest` (JSON que iria à Meta).
3. **Secretaria** — `POST /whatsapp/test-message` e texto livre na ficha do usuário também passam pelo dry-run.
4. **Logs** — A API registra `WhatsApp dry-run outbound` com o corpo JSON (nível INFO).

## Como testar no navegador

1. API com `WHATSAPP_ENABLED=true` e `WHATSAPP_DRY_RUN=true` no `.env` do Compose ou export local; reinicie o container/processo.
2. Usuário de teste: aceite WhatsApp em `/configuracoes` + ligue o tipo do aviso.
3. Admin dispara notificação/documento para esse usuário.
4. Em `/gestao/usuarios` → conta → **WhatsApp**: bolha de saída + bloco «Simulação (sem envio à Meta)» com o JSON.
5. `/gestao/secretaria/whatsapp`: faixa amarela «Modo simulação ativo».

Para **entrada** sem celular, use POST manual em `/webhooks/whatsapp` (corpo JSON de exemplo na documentação da Meta).

## Webhook local com Cloudflare (túnel rápido)

A Meta **não** chama `localhost`. **Envio de teste** (`hello_world`) sai da sua API em direção à Graph API e **não precisa** de túnel. **Mensagens que o usuário manda para o número da banda** e **status** (`delivered`, `read`) só aparecem se o webhook HTTPS estiver acessível.

### 1. Subir a API

No `bcl-api`: `docker compose --profile api up -d` (ou o Compose que você já usa). Confirme `http://127.0.0.1:8080/health`.

### 2. Variáveis no `.env` da API

Mínimo para webhook + teste real (ajuste conforme seu painel Meta):

```bash
WHATSAPP_ENABLED=true
WHATSAPP_DRY_RUN=false
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_VERIFY_TOKEN=um-token-longo-que-voce-escolher
WHATSAPP_APP_SECRET=...   # recomendado: valida assinatura dos POST
```

Reinicie o container `api` após alterar o `.env`.

### 3. Túnel

Em outro terminal (WSL/Linux/macOS), com [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/) instalado:

```bash
cloudflared tunnel --url http://127.0.0.1:8080
```

A saída mostra algo como `https://abc-def.trycloudflare.com`. A URL do webhook é **sempre** com o caminho completo:

```text
https://abc-def.trycloudflare.com/webhooks/whatsapp
```

Grave na API:

```bash
WHATSAPP_WEBHOOK_PUBLIC_URL=https://abc-def.trycloudflare.com/webhooks/whatsapp
```

Reinicie a API de novo. No portal, **Gestão → Secretaria → WhatsApp** deve mostrar essa URL em «URL de callback» e `localhostBlocked: false` quando `WHATSAPP_WEBHOOK_PUBLIC_URL` estiver preenchido.

### 4. Painel Meta (app WhatsApp)

| Campo | Valor |
| --- | --- |
| Callback URL | a mesma URL do passo 3 |
| Verify token | **idêntico** a `WHATSAPP_VERIFY_TOKEN` |
| Certificado de cliente | desligado |
| Campos assinados | **messages** (e status de mensagem, se o assistente oferecer) |

Clique em **Verificar e salvar**. Se falhar: token diferente, URL sem `/webhooks/whatsapp`, API parada ou túnel fechado.

### 5. Testar o ciclo

1. Cadastre seu celular como **número de teste** no app Meta (enquanto não estiver em produção).
2. Na secretaria, envie **hello_world** para esse número (`WHATSAPP_DRY_RUN=false`).
3. Responda pelo WhatsApp ao número da banda → em **Eventos recentes** na mesma tela deve surgir um POST `messages`.
4. Front local: `NEXT_PUBLIC_API_URL=http://localhost:8080`, `npm run dev` — a gestão chama a API no seu computador, não passa pelo túnel.

### Atenção ao túnel «trycloudflare»

Cada vez que você **encerra e sobe de novo** o `cloudflared tunnel --url …`, o host `*.trycloudflare.com` **muda**. Atualize `WHATSAPP_WEBHOOK_PUBLIC_URL`, reinicie a API e **reverifique** o callback na Meta. Para URL fixa em dev, use um [túnel nomeado](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) (conta Cloudflare).

### Dry-run + túnel

|Pode combinar?|Efeito|
|---|---|
|`DRY_RUN=true` + túnel|Webhook real (entrada/status); saída automática e teste secretaria **simulados**|
|`DRY_RUN=false` + túnel|Entrada e saída reais (templates aprovados + token)|

## Limitações

- O layout do cartão no app WhatsApp continua sendo o **editor de templates na Meta**; aqui você vê texto + botões do portal e o payload técnico.
- IDs `dry-run-…` não geram status `delivered`/`read` reais da Meta (webhook de status só atualiza IDs que existem na thread).

## Produção

`WHATSAPP_DRY_RUN=false` (padrão), token e phone-number-id preenchidos, templates `bcl_*` aprovados. Ver `docs/privacidade/META-WHATSAPP-CHECKLIST.md`.