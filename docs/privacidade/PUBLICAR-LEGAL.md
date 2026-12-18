# Publicar documentos legais (WhatsApp / LGPD)

As versões prontas para colagem estão em [`publicacoes/`](./publicacoes/). Cada arquivo `.body.html` contém só o corpo (`bodyHtml`) a usar na gestão.

## Pré-requisitos

- Perfil com acesso a `/gestao/secretaria/documentos`.
- Revisão jurídica do texto e ratificação dos prazos em [`whatsapp-lgpd-escopo.md`](./whatsapp-lgpd-escopo.md).

## Ordem recomendada

1. **DOC-09** (retenção) — publicar primeiro para a DOC-01 referenciar prazos consistentes.
2. **DOC-01** — dispara reaceite para usuários com conta.
3. **DOC-03** — dispara reaceite.
4. **DOC-02**, **DOC-07**, **DOC-08** — sem obrigatoriedade de cadastro.

## Passos por documento

1. Abra `/gestao/secretaria/documentos` e localize o documento pelo código (`DOC-01`, etc.) ou crie um novo com o `documentCode` correto.
2. Crie uma **nova versão** (não edite silenciosamente a versão antiga sem incrementar `versionCode`).
3. Cole o conteúdo do arquivo `publicacoes/DOC-XX-….body.html` no campo HTML do corpo.
4. Defina visibilidade pública / transparência conforme o fluxo usual de documentos jurídicos.
5. **Efetive** a publicação para que `GET /public/legal/{code}` retorne a nova versão.

## Conferência após publicar

| Rota | Código |
| --- | --- |
| https://bandacarmelitana.org/privacidade | DOC-01 |
| https://bandacarmelitana.org/privacidade/menores | DOC-02 |
| https://bandacarmelitana.org/termos | DOC-03 |
| https://bandacarmelitana.org/conduta | DOC-07 |
| https://bandacarmelitana.org/retencao | DOC-09 |
| https://bandacarmelitana.org/cookies | DOC-08 |

Teste rápido:

```bash
curl -fsS "https://api.bandacarmelitana.org/public/legal/DOC-01" | jq '.[0].versionCode'
```

A resposta deve mostrar a nova versão (ex.: `V1_3_0-202612171330`).

## Políticas de aceite (`/gestao/privacidade`)

- DOC-01 e DOC-03 já estão vinculados ao cadastro.
- Após publicar nova versão de DOC-01 ou DOC-03, usuários autenticados verão o diálogo de **reaceite** na próxima sessão.

## DOC-08 (cookies)

O portal passou a usar o código **DOC-08** em `/cookies` (antes reutilizava DOC-01). Na primeira publicação, crie o documento `DOC-08` na gestão; não é necessário política de aceite no cadastro.