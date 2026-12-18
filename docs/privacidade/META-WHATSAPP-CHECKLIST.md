# Checklist Meta — WhatsApp Cloud API (LGPD)

Use após publicar DOC-01 e DOC-03 no portal.

## URLs no app Meta (BCL-bothoven)

| Campo | URL |
| --- | --- |
| Privacy Policy | https://bandacarmelitana.org/privacidade |
| Terms of Service | https://bandacarmelitana.org/termos |
| Data deletion / user data | https://bandacarmelitana.org/privacidade/solicitacoes |

## Webhook de produção

- Callback: `https://api.bandacarmelitana.org/webhooks/whatsapp`
- Certificado de cliente: **desligado**
- Campo assinado: `messages`
- `WHATSAPP_VERIFY_TOKEN` idêntico ao painel (máx. 64 caracteres)

## Perfil WhatsApp Business

- Nome da entidade: Banda Carmelitana Luminarense
- Número oficial: (35) 9888-7088
- Site: https://bandacarmelitana.org
- Descrição breve: atendimento e comunicação institucional da secretaria
- Link da política de privacidade no perfil comercial

## Regras comerciais (além da LGPD)

- Não enviar mensagem iniciada pela empresa sem opt-in ou sem enquadramento em template/janela de 24h.
- Templates aprovados para primeiro contato fora da janela.
- Não usar o número para spam ou listas compradas.

## Templates utilitários (notificações do portal)

Cadastrar e **obter aprovação da Meta** antes de ativar envio automático de avisos (`WHATSAPP_ENABLED=true`). Enquanto estiverem pendentes, a fila da API registra falha sem bloquear portal/e-mail/push.

**Especificação completa (texto do corpo, URLs dos botões, exemplos):** [`../whatsapp-templates.md`](../whatsapp-templates.md).

| Nome sugerido | Categoria | Uso |
| --- | --- | --- |
| `bcl_aviso` | Utilitário, `pt_BR` | Título + corpo do aviso + botão URL «Abrir no portal» (sufixo dinâmico do caminho, ex. `minhas-pendencias`) |
| `bcl_documento` | Utilitário, `pt_BR` | Documento sem ciência — botão «Ver documento» com sufixo = id do documento (`https://bandacarmelitana.org/documentos/{id}` na base do template) |
| `bcl_documento_ciencia` | Utilitário, `pt_BR` | Documento com ciência — botões URL «Ver documento» e «Dar ciência» (mesmo sufixo de id; ciência no portal autenticado) |

Variáveis na API (opcional): `WHATSAPP_TEMPLATE_AVISO`, `WHATSAPP_TEMPLATE_DOCUMENTO`, `WHATSAPP_TEMPLATE_DOCUMENTO_CIENCIA` (padrões acima em `application.yml`).

**Desenvolvimento local sem envio:** `WHATSAPP_DRY_RUN=true` com `WHATSAPP_ENABLED=true` — ver `docs/dev-whatsapp-dry-run.md`.

## Segredos

- Nunca colar `WHATSAPP_ACCESS_TOKEN` ou `WHATSAPP_APP_SECRET` em issues, chat ou documentos versionados.
- Rotacionar token se houver suspeita de vazamento; atualizar `.env` na VM e recriar o container `api`.