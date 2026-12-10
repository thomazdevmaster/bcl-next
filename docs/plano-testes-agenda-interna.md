# Plano de testes — Agenda interna unificada

Escopo: fluxo completo em **gestão** (`/gestao/secretaria/agenda-interna`), **portal** (`/agenda`, detalhe), **convite** (`/agenda-interna/[id]`), **notificações** e sincronização com `presentations` na API (`bcl-api`).

Referências: `docs/arquitetura-backend.md`, `scripts/e2e-agenda-cancel.mjs`, testes Vitest em `src/components/domain/internalAgenda/` e `src/domains/internalAgenda/`.

---

## 1. Estratégia: automatizado x browser

| Camada | O quê | Quando usar | Onde vive hoje |
| --- | --- | --- | --- |
| **A — Unitário / integração leve** | Schemas Zod, progresso de abas, colunas, ações da tabela, `itemRoutes`, permissões UI | Toda PR; regressão rápida (~segundos) | `npm test` (Vitest) |
| **B — E2E API (+ checagens HTTP do front)** | Criar item → anexos → enquete → publicar → notificar → agenda → cancelar; asserts em JSON e status HTTP | CI nightly ou antes de release; repete bem o contrato | Estender `scripts/e2e-agenda-cancel.mjs` → roteiro completo |
| **C — E2E browser** | Formulários por etapas, `IconSelect`, calendário, mobile 360px, modo visualizar/Fechar, badges na tabela | Smoke pós-merge; validação UX; cenários difíceis de script (upload, OSMD não aplica aqui) | Browser manual ou MCP (`cursor-ide-browser`); Playwright é opção futura (não está no `package.json`) |

**Recomendação:** usar **B como espinha dorsal** (notificações + agenda + cancelamento já provados parcialmente) e **C para o que B não cobre** (UI, toque, leitura visual). Manter **A** obrigatório em mudanças de domínio/componente (regra do `AGENTS.md`).

---

## 2. Pré-requisitos do ambiente

- [ ] API: `docker compose --profile api up -d --build` no repositório `bcl-api`; `GET http://localhost:8080/health` OK.
- [ ] Front: `NEXT_PUBLIC_API_URL=http://localhost:8080`, `npm run dev` em `3000` (ou build + start para paridade de produção).
- [ ] Credenciais de teste (seed): `admin` / `12345678`; opcionalmente `dev-maestro`, `dev-aluno`, `dev-musico`, `dev-secretario` (mesma senha, ver seed `dev_users_by_role.sql` no `bcl-api`).
- [ ] Prefixo de dados E2E no título: `E2E-AGI-YYYYMMDD-` para localizar e apagar depois.
- [ ] Relógio: preferir datas **futuras** para eventos que devem aparecer em “Próximos” no portal.

**Perfis mínimos por rodada:**

| Perfil | Objetivo |
| --- | --- |
| Admin / secretaria com `internal_agenda` update | Fluxo completo de gestão |
| Maestro | Mesmo fluxo onde política permitir |
| Músico / aluno | Receber notificação, convite, responder presença |
| Visitante (sem login) | Só agenda pública e detalhes públicos |

---

## 3. Massa de teste sugerida (duas categorias)

Executar o fluxo **completo duas vezes**, uma por “forma” de categoria:

1. **Reunião** — abas: Dados, Participantes, **Documentos**, (Enquetes se ativo), Publicação.
2. **Apresentação/concerto** — abas: Dados, Participantes, **Repertório**, **Áudio tema**, Publicação (sem Documentos).

Isso cobre `internalAgendaTabsForCategory` e o link **Editar** em publicados (`secao=participantes`).

---

## 4. Roteiro funcional (checklist)

Legenda: **API** = pode automatizar na camada B; **UI** = preferir browser (C); **A** = já coberto por testes unitários (complementar se faltar).

### 4.1 Gestão — lista e categorias

| ID | Cenário | Passos resumidos | Resultado esperado | Camada |
| --- | --- | --- | --- | --- |
| L01 | Abrir lista | Login admin → Secretaria → Agenda interna → aba Itens | Tabela com colunas Título, Categoria (ícone Material), Quando, Visibilidade, Status, Participantes (clicável), Documentos, Perguntas, Ações | UI |
| L02 | Busca e filtros | Busca por título; filtros IconSelect em categoria/status | Linhas filtradas; resumo “N selecionados” em colunas múltiplas | UI |
| L03 | Contagem participantes | Clicar número em Participantes | Diálogo com nomes | UI + A |
| L04 | Categorias | Aba Categorias → criar categoria E2E com flags (documentos/enquete/repertório/áudio) | Persiste; aparece no select da aba Dados | UI + API |
| L05 | Desativar categoria | Desativar categoria sem itens | Não aparece em novos itens | API |

### 4.2 Criar item (rascunho)

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| C01 | Novo item | Novo item → categoria Reunião → preencher Dados obrigatórios → Avançar | Item `draft`; abas seguintes liberadas conforme progresso | UI + API |
| C02 | Validação Dados | Avançar com título vazio / sem categoria / sem início | Erros nos campos; não avança | A + UI |
| C03 | Salvar rascunho e fechar | Dados → Salvar rascunho e fechar | Volta à lista; item na tabela como rascunho | UI + API |
| C04 | Retomar rascunho | Editar rascunho → `secao=dados` | Campos editáveis; rodapé Cancelar / Salvar / Avançar | UI |

### 4.3 Participantes

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| P01 | Audiência por papéis | Selecionar papéis + diretoria → Adicionar à lista → Continuar/Avançar | `PUT .../participants` OK; contagem na lista | API + UI |
| P02 | Pessoas específicas | Incluir 1 usuário dev-aluno | Linha na tabela de participantes | UI + API |
| P03 | Preview | Se existir preview na UI, conferir total vs `POST /internal-agenda/audience-preview` | Números coerentes | API |
| P04 | Publicado add-only | Após publicar, Editar → Participantes | Só adicionar; não remover obrigatórios conforme regra do produto | UI + API |

### 4.4 Documentos (categoria com `usesDocuments`)

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| D01 | Anexar | Aba Documentos → Anexar documento → criar/publicar conforme fluxo | Documento na lista; coluna Documentos incrementa | UI + API |
| D02 | Visualizar / editar / remover | Ações na linha | Permissões `documents` respeitadas | UI |
| D03 | Avançar sem anexo | Mensagem de lista vazia; permitir avançar se regra do produto | Não quebra rodapé (regressão `skipBusy`) | UI + A |

### 4.5 Enquetes (categoria com `usesPolls`)

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| Q01 | Criar enquete | Aba Enquetes → Criar enquete para este item | `pollEventId` no item; coluna Perguntas > 0 | UI + API |
| Q02 | Perguntas | Adicionar pergunta no workspace embutido | Contagem atualiza na lista | UI + API |

### 4.6 Repertório e áudio (apresentação/concerto)

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| R01 | Repertório | Selecionar músicas → Avançar | IDs persistem no item | UI + API |
| R02 | Áudio tema | Upload ou URL de áudio → salvar | Campo `themeAudioUrl` preenchido | UI + API |

### 4.7 Publicação

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| B01 | Rascunho publicação | Publicação → marcar publicar na agenda → salvar rascunho | `publication-draft` persistido | API |
| B02 | Publicar interno | Publicar com visibilidade **Interna**, notificação opcional | Status `published`; **não** aparece em `/agenda` visitante | API + UI |
| B03 | Publicar público | Visibilidade **Pública** + notificar audiência (título/corpo) | `POST .../publish` 200; tipo na agenda = categoria | API |
| B04 | Diálogo publicar | Confirmar audiência de notificação no modal | Notificação enfileirada | UI + API |

### 4.8 Notificações (pós-publicar e pós-cancelar)

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| N01 | Badge | Login como destinatário (ex.: dev-aluno) | Contador de não lidas sobe | UI |
| N02 | Conteúdo | Abrir sino → última notificação | Título/corpo coerentes com publicação; link abre item ou agenda | UI + API |
| N03 | Lista API | `GET /notifications` como admin e como aluno | Tipos corretos (`internal_agenda_*` ou equivalente no contrato atual) | API |
| N04 | Reconvite | Lista → Enviar novo convite | Nova notificação; não duplicar audiência (regressão 409) | API + UI |
| N05 | Cancelamento | Cancelar item com motivo | Notificação de cancelamento; destinatários atualizados | API |

### 4.9 Agenda pública e apresentação vinculada

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| A01 | Lista portal | `/agenda` sem login | Evento público futuro visível com título e tipo/categoria | UI |
| A02 | Detalhe | `/agenda/[presentationId]` | Dados alinhados ao item publicado (título, data, local) | UI + API |
| A03 | Interno oculto | Evento só interno | Ausente em `/agenda` visitante; visível para logado conforme regra do portal | UI |
| A04 | Cancelado | Após cancelar público | Card com badge **Cancelado** (sem texto técnico `EVENT_BUSY`); motivo se exposto | UI |
| A05 | API presentations | `GET /presentations` | `internalAgendaItemId` ou vínculo esperado; status `cancelled` após cancel | API |

### 4.10 Visualizar x editar (UI)

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| V01 | Visualizar | Ação Visualizar → `modo=visualizar` | Campos somente leitura; sem rodapés duplicados; **Fechar** volta à lista | UI |
| V02 | Editar publicado | Ação Editar em publicado | Abre `secao=participantes` (ou aba editável); Dados bloqueados | UI |
| V03 | Editar rascunho | Editar rascunho | `secao=dados` editável | UI |

### 4.11 Cancelar e remover

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| X01 | Cancelar publicado | Motivo obrigatório → confirmar | Status `cancelled`; agenda e notificações conforme N05/A04 | API + UI |
| X02 | Remover rascunho | Excluir item draft | Some da lista; `DELETE` 204 | API + UI |
| X03 | Publicado não excluir | Item publicado | Sem ação Remover (só cancelar) | UI |

### 4.12 Convite do participante

| ID | Cenário | Passos | Esperado | Camada |
| --- | --- | --- | --- | --- |
| I01 | Página convite | Login aluno → link da notificação ou `/agenda-interna/[id]` | Carrega `participant-view`; título e descrição | UI + API |
| I02 | Presença | Confirmar / recusar com justificativa se opcional | `POST .../attendance` / awareness conforme presença obrigatória | UI + API |

### 4.13 Permissões e erros

| ID | Cenário | Esperado | Camada |
| --- | --- | --- | --- |
| S01 | Sem login em gestão | Redirect login | UI |
| S02 | Aluno em gestão agenda | Acesso negado ou somente leitura conforme perfil | UI + API |
| S03 | API down | Lista/ item com mensagem amigável pt-BR e retry se existir | UI |
| S04 | Mobile 360px | Lista + modal + abas ResponsiveTabs | Sem overflow horizontal; alvos ≥ 44px | UI |

---

## 5. Proposta de automação (camada B)

Estender o padrão de `scripts/e2e-agenda-cancel.mjs`:

```
scripts/e2e-internal-agenda-lifecycle.mjs
```

**Fases sugeridas (todas via API, asserts explícitos):**

1. `POST /internal-agenda/items` — rascunho reunião E2E.
2. `PUT` dados + `PUT` participantes (audiência pequena: `dev-aluno`, `dev-musico`).
3. `POST` documento vinculado (ou upload MinIO se o script tiver fixture).
4. `POST .../poll-event` + uma pergunta (se endpoint exposto).
5. `PUT publication-draft` + `POST .../publish` com `sendNotification: true`.
6. Assert: `GET /notifications` (admin + aluno), `GET /presentations`, `GET /internal-agenda/items`.
7. `GET` página front opcional: `fetch('http://localhost:3000/agenda')` e checar HTML contém título (frágil; usar só como smoke).
8. `POST .../cancel` com motivo.
9. Assert: notificação cancelamento; presentation `cancelled`; notificação sem duplicata de audiência.
10. `DELETE` item se ainda draft; se publicado, deixar cancelado ou limpar em ambiente dedicado.

**Execução:**

```bash
API_URL=http://localhost:8080 node scripts/e2e-internal-agenda-lifecycle.mjs
# Variáveis: TITLE_PREFIX, CATEGORY_SLUG=reuniao, NOTIFY_USER=dev-aluno
```

**CI (futuro):** job `e2e-agenda-interna` no GitHub Actions com serviços Postgres + API; front opcional.

---

## 6. Roteiro browser (camada C) — smoke de 30–45 min

Ordem sugerida para uma pessoa (ou agente MCP):

1. L01 → C01 → P01 → D01 → B03 → N01–N02 → A01–A02.
2. V01 → V02 (item publicado) → X01 → A04 → N05.
3. Repetir criação mínima para **Apresentação/concerto** (R01–R02, sem D01).
4. I01 com `dev-aluno`.
5. Redimensionar 360px em lista e em item visualizar.

**Registro:** copiar seções Passaram / Parciais / Falharam como em `docs/issues/issue-13-testes-e2e.md`.

---

## 7. Critérios de saída (Definition of Done da rodada)

- [ ] Fluxos C01, P01, B03, N02, A01, X01 executados sem falha em **reunião** e **apresentação**.
- [ ] Cancelamento não retorna 409 por audiência duplicada.
- [ ] Badge **Cancelado** correto no portal e na gestão.
- [ ] Modo visualizar com **Fechar** e sem campos editáveis.
- [ ] `npm test` verde nos pacotes `internalAgenda` tocados.
- [ ] Script camada B verde (quando implementado) ou evidência manual anexada na issue.

---

## 8. Rastreabilidade

| Área | Código / API |
| --- | --- |
| Workspace e abas | `InternalAgendaItemWorkspace.tsx`, `categoryTabs.ts` |
| API front | `src/domains/internalAgenda/api.ts` |
| Portal | `src/app/agenda/**` |
| Convite | `src/app/agenda-interna/[id]/page.tsx` |
| E2E existente | `scripts/e2e-agenda-cancel.mjs` |

Issue sugerida no board: **[Tarefa] Plano E2E agenda interna — execução e script lifecycle**.