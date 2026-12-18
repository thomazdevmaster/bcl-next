# Escopo LGPD — WhatsApp institucional (BCL)

**Status:** premissas operacionais para redação e publicação dos documentos jurídicos (dezembro/2026). Submeter à diretoria e à assessoria jurídica antes de tratar como decisão formal.

## Números e canais

| Canal | Número | Uso |
| --- | --- | --- |
| Telefone institucional (voz e contato geral) | (35) 99727-5401 | Sobre, documentos, DOC-02 relatos |
| WhatsApp oficial (Cloud API + coexistência Business) | (35) 9888-7088 | Atendimento e comunicação da secretaria |

O perfil comercial do WhatsApp deve exibir o site `https://bandacarmelitana.org` e a Política de Privacidade.

## Público do canal

- Visitantes e associados que **iniciam** contato ou respondem mensagens da secretaria.
- Alunos e responsáveis, quando a comunicação for **institucional** (matrícula, ensaios, convocações), preferencialmente com o responsável quando o titular for menor.
- **Fora de escopo nesta fase:** disparos promocionais em massa, grupos abertos de alunos, marketing sem opt-in.

## Tratamento técnico atual (o que o texto deve refletir)

- Meta (WhatsApp Cloud API) processa envio/recebimento; a API BCL recebe webhooks em `POST /webhooks/whatsapp` e grava o JSON em `whatsapp_webhook_events` (telefone, nome de perfil, texto, status, metadados).
- Equipe com permissão `whatsapp:read` / `whatsapp:create` (papéis secretário e administrador) consulta eventos e envia testes/mensagens pela gestão.
- Credenciais (`WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`) ficam **somente** no servidor da API.
- Coexistência: conversas podem permanecer no aplicativo WhatsApp Business no aparelho autorizado.

## Bases legais (por operação)

| Situação | Base sugerida |
| --- | --- |
| Resposta a mensagem iniciada pelo titular | Execução de procedimentos preliminares / relação com o titular |
| Comunicação administrativa a associado matriculado (serviço) | Execução de relação jurídica ou legítimo interesse (com avaliação registrada) |
| Convite ou conteúdo promocional iniciado pela BCL | Consentimento ou opt-in específico |
| Registro de webhook para segurança e auditoria | Legítimo interesse / obrigação de prestação de contas |
| Crianças e adolescentes | Art. 14 LGPD; melhor interesse; envolvimento do responsável quando cabível |

O aceite de DOC-01 no cadastro do **portal** não substitui base legal para quem só usa o WhatsApp sem conta.

## Prazos de retenção (tabela DOC-09)

Ratificar em ata de diretoria; até lá, usar como referência de redação:

| Categoria | Prazo | Observação |
| --- | --- | --- |
| Eventos de webhook WhatsApp (`whatsapp_webhook_events`) | 24 meses | Após o prazo: eliminação ou anonimização do payload |
| Histórico no app WhatsApp Business (coexistência) | 24 meses | Alinhar rotina manual/arquivamento na secretaria |
| Protocolos de solicitações LGPD (`/privacidade/solicitacoes`) | 5 anos | Contagem a partir do encerramento |
| Backups que incluam os registros acima | até 90 dias além do prazo da categoria | Ciclo de backup da VM |

## Publicação e reaceite

- DOC-01 e DOC-03: nova versão publicada exige **reaceite** de usuários com conta.
- DOC-02, DOC-07, DOC-09, DOC-08: publicar sem vínculo obrigatório de cadastro.
- Fontes HTML para colagem na gestão: [publicacoes/](./publicacoes/).

## Próximos passos operacionais (pós-texto)

1. Publicar versões em `/gestao/secretaria/documentos` (ver [PUBLICAR-LEGAL.md](./PUBLICAR-LEGAL.md)).
2. Preencher URLs no app Meta (ver [META-WHATSAPP-CHECKLIST.md](./META-WHATSAPP-CHECKLIST.md)).
3. Implementar rotina técnica de expurgo conforme DOC-09 (hoje não há job automático).
4. Manter registros internos em [interno/](./interno/).