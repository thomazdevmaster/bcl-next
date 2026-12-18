# Lista de operadores e suboperadores (uso interno)

Atualizar quando contratar ou trocar fornecedor. O resumo público está no Anexo A da DOC-01.

| Operador | Papel | Dados tratados | Instruções / contrato |
| --- | --- | --- | --- |
| Meta Platforms, Inc. / WhatsApp | Mensageria Cloud API | Telefone, perfil, conteúdo, metadados | Termos WhatsApp Business / Cloud API aceitos no painel Meta |
| Hospedagem VM (`api.bandacarmelitana.org`) | Infraestrutura API e Postgres | Webhooks, logs, banco | Contrato de hospedagem / responsabilidade do administrador |
| MinIO (object storage na VM) | Arquivos | Uploads do portal | Acesso restrito; não armazena payload WhatsApp por padrão |
| Vercel | Hospedagem front | Logs de acesso ao site | DPA Vercel conforme plano |

**Responsável pelo cadastro:** administração / TI.  
**Revisão:** semestral ou após mudança de integração.