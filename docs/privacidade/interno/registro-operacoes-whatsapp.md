# Registro de operações de tratamento — WhatsApp (art. 37 LGPD)

**Controlador:** Banda Carmelitana Luminarense — CNPJ 20.408.324/0001-70  
**Última revisão:** 17/12/2026

| # | Operação | Categorias de dados | Titulares | Finalidade | Base legal | Retenção | Compartilhamento / transferência |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Recebimento de mensagens via Cloud API | Telefone, wa_id, nome de perfil, conteúdo, mídia, timestamps | Visitantes, associados, responsáveis | Atendimento e comunicação institucional | Procedimentos preliminares / relação / legítimo interesse (conforme caso) | DOC-09: 24 meses (webhook) | Meta (EUA e outros) — ver `transferencia-internacional-meta.md` |
| 2 | Envio de mensagens pela secretaria | Telefone destino, conteúdo, message_id | Titulares contactados | Resposta ou comunicação de serviço | Mesmas da linha 1 | DOC-09 | Meta |
| 3 | Persistência de webhook | JSON completo do evento | Idem linha 1 | Segurança, auditoria, suporte técnico | Legítimo interesse | DOC-09: 24 meses | Não compartilhado com terceiros além da Meta na origem do evento |
| 4 | Visualização no painel `/gestao/secretaria/whatsapp` | Prévia do payload | Idem | Operação interna autorizada | Legítimo interesse / execução administrativa | DOC-09 | Apenas `whatsapp:read` (secretário, admin) |

**Medidas de segurança:** RBAC, assinatura HMAC do webhook, credenciais só no servidor, HTTPS em produção.

**Fonte pública:** DOC-01, DOC-09, escopo em `../whatsapp-lgpd-escopo.md`.