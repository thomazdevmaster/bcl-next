# Procedimento — solicitações de titulares (dados WhatsApp)

## Canal de entrada

- Formulário público: https://bandacarmelitana.org/privacidade/solicitacoes  
- E-mail: bandacarmelitanalms@gmail.com (assunto: Privacidade / Direitos LGPD)

## Identificação

Solicitar: nome, telefone usado no WhatsApp, descrição do pedido e, se possível, período aproximado da conversa.

Para menores, exigir comprovação de representação do responsável.

## Tipos de pedido

| Tipo | Ação interna |
| --- | --- |
| Acesso | Localizar eventos em `whatsapp_webhook_events` pelo wa_id/telefone; verificar app Business; fornecer cópia legível |
| Correção | Corrigir cadastro no portal se houver vínculo; orientar que nome de perfil é controlado pelo titular na Meta |
| Eliminação | Apagar registros na base após validação de base legal; solicitar exclusão no aparelho Business se aplicável; informar limitações da Meta |
| Informação sobre compartilhamento | Entregar resumo DOC-01 Anexo A + este registro |

## Prazo de resposta

Até **15 dias** (prazo exibido no formulário), prorrogável conforme LGPD com justificativa.

## Registro

Protocolo gerado pela API em `data_subject_requests`; anotar IDs de eventos afetados.