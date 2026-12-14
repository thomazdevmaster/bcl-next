# Plano: agenda em domínio único (`internal_agenda`)

**Status:** em execução  
**Última revisão:** 2026-12-11  
**Repositórios:** `bcl-next`, `bcl-api`

## Objetivo

Um único domínio de produto — **item de agenda interna** — para secretaria e portal.

- **Criação/edição:** somente `/gestao/secretaria/agenda-interna`.
- **Portal:** `visibility: public` → qualquer pessoa; `visibility: internal` → só participantes vinculados (+ prévia secretaria na gestão).
- **Fim:** aposentar tabela `presentations` e todo código legado associado.

## Estado em produção (2026-12-11)

| Métrica | Valor |
|--------|------:|
| `internal_agenda_items` | 6 |
| `presentations` | 6 |
| Órfãos | 0 |
| Pares 1:1 | Sim (`presentation_id` ↔ `internal_agenda_item_id`) |

## Decisões

| ID | Decisão |
|----|---------|
| D1 | **ID canônico na URL pública:** `itemId` (`/agenda/{itemId}`). Redirect de `/agenda/{presentationId}` legado enquanto necessário. |
| D2 | Remover `publishOnAgenda`: publicar item sempre expõe no portal conforme `visibility`. |
| D3 | Status portal: `draft` (gestão) / `scheduled` / `cancelled` / `done` — `done` no item com sync a partir da projeção até dropar tabela. |
| D4 | Categorias substituem `presentation_types` na gestão; tipos legados só migração. |

## Arquitetura alvo

```
Secretaria → internal_agenda_items (fonte de verdade)
Portal     → GET /internal-agenda/portal[*]  (ACL por visibility + participante)
[Fase 3]   → sem tabela presentations
```

## Fases

### Fase 0 — Plano ✅

Este documento. Atualizar checkboxes abaixo a cada entrega.

### Fase 1 — API portal (`bcl-api`)

- [x] `InternalAgendaPortalService` + ACL extraída de `PresentationService`
- [x] `GET /internal-agenda/portal` — lista
- [x] `GET /internal-agenda/portal/{itemId}` — detalhe
- [x] `GET /internal-agenda/portal/by-presentation/{presentationId}` — compat redirects/OG
- [x] `POST/PUT/PATCH/DELETE /presentations` → rota removida (404)
- [x] `SecurityConfig`: `permitAll` em `GET /internal-agenda/portal/**`
- [x] Testes de integração
- [x] Smoke browser (dev): agenda carrega via nova API (portal anônimo OK após rebuild Docker)

### Fase 2 — Frontend (`bcl-next`)

- [x] Tipo `PortalAgendaEvent` + client em `src/domains/internalAgenda/`
- [x] `/agenda`, `/agenda/[id]`, home, OG → portal API
- [x] Redirect legado `presentationId` → `itemId`
- [x] Secretaria: remover `publishOnAgenda` (D2)
- [x] Remover `PresentationManagementWorkspace`, entradas `presentations` em `crudConfig`/`catalog`
- [x] Testes unitários
- [x] Browser (dev) — validar `/agenda` e detalhe manualmente se o MCP falhar

### Fase 3 — Persistência e limpeza

- [x] `done` (ou equivalente) em `internal_agenda_items` (V45)
- [x] Notificações: links e payload só `internalAgendaItemId`
- [x] Flyway V46: dropar `presentations`, `presentation_repertoire`
- [x] Remover `PresentationService`, `PresentationController` no API; CRUD `presentations` no front
- [x] `GET /presentations` removido (404)
- [x] Testes completos (suíte front + testes API focados)
- [x] Browser final (dev) — mesmo critério acima

## Critérios de aceite (épico)

1. Nenhuma UI cria/edita `presentations`.
2. Portal lista/detalhe só via `internal-agenda/portal*`.
3. ACL: anônimo só `public`; logado vê públicos + internos em que participa.
4. Links antigos de compartilhamento continuam resolvendo (redirect ou `by-presentation`).
5. Banco sem tabela `presentations` ao final da Fase 3.

## Referências de código

| Área | Caminho |
|------|---------|
| Portal ACL (legado) | `bcl-api` … `PresentationService.canViewOnPortal*` |
| Sync publish | `bcl-api` … `InternalAgendaService.syncPresentation` |
| Migração legado | `V41__`, `V44__` |
| Front portal | `src/app/agenda/**`, `src/lib/publicPortal.ts` |
| Gestão | `src/components/domain/internalAgenda/**` |