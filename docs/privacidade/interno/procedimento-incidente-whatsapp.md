# Procedimento — incidentes (WhatsApp)

## Exemplos de incidente

- Vazamento de `WHATSAPP_ACCESS_TOKEN` ou `WHATSAPP_APP_SECRET`
- Exposição pública de payload de webhook com dados pessoais
- Perda ou roubo do aparelho com WhatsApp Business (coexistência)
- Envio de mensagem para destinatários errados em massa

## Passos imediatos

1. Revogar/rotacionar token no painel Meta; atualizar `.env` de produção e reiniciar API.
2. Bloquear acesso ao painel se conta interna comprometida.
3. Documentar data, escopo, categorias e titulares potencialmente afetados.

## Comunicação

- Avaliar obrigação de comunicar titulares e ANPD (art. 48 LGPD) com assessoria jurídica.
- Registrar decisão e evidências.

## Pós-incidente

- Revisar permissões `whatsapp:read` / `whatsapp:create`.
- Revisar se retentividade de payload pode ser reduzida.
- Atualizar este procedimento se necessário.