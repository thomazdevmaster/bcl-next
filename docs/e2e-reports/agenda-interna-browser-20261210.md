# Roteiro browser — Agenda interna (10/12/2026)

**Ambiente:** `GET http://localhost:8080/health` → `ok` (DB + storage). Front `http://localhost:3000`. Perfis: **admin** e **dev-aluno** (`12345678`, senha selada no login da API).  
**Escopo:** smoke do §6 de `docs/plano-testes-agenda-interna.md` (não cobre 100% do checklist).

---

## Log contínuo — pontos de atenção e erros

Registro vivo durante as rodadas (mais recente no topo).

| Quando | Tipo | Descrição |
| --- | --- | --- |
| 10/12 ~20h30 | **OK (R01/R02 + eixo Apresentação)** | Item **8** (`E2E-AGI-20261210 Apresentação browser`): abas **Participantes** (dev-aluno), **Repertório** (Vento Ventania), **Áudio tema** (URL SoundHelix). API: `repertoireSongIds: [4]`, `themeAudioUrl` preenchido. **Publicação** abre com prévia e **Publicar** (interno). |
| 10/12 ~20h30 | **OK (L02 Categoria)** | Filtro **Apresentação/concerto** → **1 selecionado**, busca **(4)** — E2E browser, E2E público, Natal, Missa. |
| 10/12 ~20h30 | **OK (cancelamento UI)** | Item **7** (B04): **Cancelar** → motivo **E2E browser limpeza item B04** → linha só **Visualizar** (cancelado). |
| 10/12 ~20h30 | **Atenção (UX)** | Após salvar **Repertório** / **Áudio**, **Avançar** às vezes exibe alerta (“música” / “áudio”) mesmo com aba **concluída** e dados persistidos na API — `tryAdvanceFromTab` valida `item` antes do `setItem` pós-save. Recarregar ou clicar na aba seguinte funciona. |
| 10/12 ~20h15 | **OK (B04 browser)** | Rascunho **E2E-B04-20261210 browser publish** (id **7**): lista → **Publicar** → modal com **4 pessoas** + **Aluno**, prazo ciência, mensagem → **Confirmar publicação** sem erro; linha passa a **Enviar novo convite** / **Cancelar**; API `status: published`. |
| 10/12 ~20h15 | **OK (N02)** | **dev-aluno** `GET /notifications`: topo com título **E2E-B04-20261210 browser publish** e corpo da mensagem do modal (não lida). |
| 10/12 ~20h15 | **OK (L02)** | Filtro coluna **Status: Cancelado** → resumo **1 selecionado**, busca **(1)**, só linha **E2E público notificar todos 10/12**. |
| 10/12 ~20h15 | **OK (S04 parcial)** | Lista Itens em **360px**: combobox de seções, cartão **E2E público…**, **Novo item**, menu **Mais opções**. |
| 10/12 ~20h12 | **Atenção (ferramenta)** | Login formulário no browser MCP: `fill` na senha nem sempre dispara RHF — usar `type` sequencial ou injetar `localStorage` (`app.auth.token` / `app.auth.user`) para gestão. |
| 10/12 ~20h08 | **Corrigido (B04)** | **API** (`InternalAgendaService.invite`): pula ator na lista de participantes ao notificar. Teste `publishWithNotificationWhenPublisherIsParticipant` OK. **Front**: `mergeParticipantRecipientsIntoAudience` no workspace ao abrir modal. Item **etetet** (6) também publicado (validação API anterior). |
| 10/12 ~18h10 | **OK** | Fluxo rascunho **etetet** (id 6): Participantes → Documentos → Enquetes → Publicação; audiência sync com **Dev Aluno** (2 participantes na lista). |
| 10/12 ~18h10 | ~~**Erro (B04)**~~ | *(substituído pela correção ~20h08)* Modal **Publicar item**: **Nenhuma outra conta recebe essa notificação** — publicador era participante; segundo envio só para o admin esvaziava destinatários. |
| 10/12 ~18h10 | **OK** | **L02**: busca global `etetet` reduz tabela (coluna Título “Buscar (2)” — inclui match parcial em outro título). |
| 10/12 ~18h10 | **OK** | **L03/P02**: diálogo participantes **etetet** lista **Admin Admin** + **Dev Aluno**. |
| 10/12 ~18h10 | **OK** | **L04** (parcial): aba **Categorias** em **390px** — cartões + **Nova categoria**; 9 tipos listados (smoke, sem criar E2E). |
| 10/12 ~18h10 | **OK** | **S01**: login **dev-aluno** pelo formulário (`dev-aluno` + `12345678` sequencial) — sessão **Dev / Aluno**. |
| 10/12 ~18h10 | **OK** | **I02**: `/agenda-interna/5` — **Confirmar presença** → **Status: Confirmou presença** (pt-BR). |
| 10/12 ~18h10 | **OK** | **S02**: **dev-aluno** em `/gestao/secretaria/agenda-interna` → **Acesso restrito** (sem menu Secretaria). |
| 10/12 ~18h10 | **OK** | **A04** (lista home logada): card E2E no link inclui texto **Cancelado** (`/agenda` na home). |
| 10/12 ~18h | **Atenção (UX)** | Busca `etetet` também retorna linha cuja descrição/título contém `et` (ex.: reunião longa) — esperado se busca for substring global. |
| 10/12 ~18h | **Atenção (ferramenta)** | **Escape** no calendário do modal Publicar abre confirmação “Deseja realmente fechar…” — usar **Sim, fechar** ou navegar direto. |
| 10/12 ~17h | **Corrigido** | **Avançar** na aba Dados: `selectTab` atualiza `?secao=`; effect de URL não reage mais a `maxReachable` (deixava só “liberar” Participantes). Validado item 6 → `?secao=participantes`. |
| 10/12 ~17h55 | **Corrigido** | `/agenda-interna/[id]`: status de participação em **pt-BR** (`attendanceLabels.ts`). |
| 10/12 ~17h55 | **Corrigido** | Publicar pela lista: audiência padrão inclui **userIds dos participantes**; schema relaxa audiência quando `participantCount > 0`. |
| 10/12 ~17h55 | **Corrigido** | Editar publicado pela tabela (ação mobile `navigateEdit`): `secao=participantes` (antes `documentos`). |
| 10/12 ~17h55 | **Cobertura** | Badge **Cancelado** na lista `/agenda` — testes em `PresentationEventCard` e `AgendaPage` (componente já existia). |
| 10/12 ~17h15 | **Atenção (UX)** | Modal **Publicar item** (rascunho `etetet`): alerta **Nenhuma outra conta recebe essa notificação** mesmo com papel **Aluno** e “1 pessoa” — participante único parece ser só o admin; publicação pelo UI não concluída. |
| 10/12 ~17h15 | **Parcial (B01)** | Modal abre da lista (**Publicar etetet**): ciência + presença, prazo, mensagem, audiência — fluxo UI exercitado até validação de audiência. |
| 10/12 ~17h | **Atenção (UX)** | `/agenda-interna/[id]`: texto **Status: pending** expõe enum em inglês (`attendanceStatus` cru em `page.tsx`). Deveria rótulo pt-BR. |
| 10/12 ~17h | **Atenção (UX)** | Lista `/agenda`: evento cancelado **E2E público…** continua em “Próximos eventos” **sem** indicador “Cancelado”; no detalhe `/agenda/5` há **Evento cancelado** + motivo (OK). |
| 10/12 ~17h | **Atenção (ferramenta)** | Login browser com `fill` paralelo em usuário/senha pode corromper o campo (`dev-alunodev-aluno`). Preencher em sequência ou `browser_fill` isolado. |
| 10/12 ~17h | **Atenção (ferramenta)** | `POST /auth/login` com senha em texto puro → **400** (“Não foi possível ler a senha”); exige `sealPassword` como o front. |
| 10/12 ~16h45 | **OK** | `ITEM_ID=5 npx tsx scripts/e2e-agenda-cancel.mjs`: publicar + notificar + cancelar **sem 409**; apresentação id **5** `cancelled`. |
| 10/12 ~16h45 | **OK** | Gestão: item 5 **Cancelado**, 18 participantes, só **Visualizar** (sem Editar). |
| 10/12 ~16h45 | **OK** | **L03**: diálogo participantes lista 18 nomes; fechar pede confirmação “Deseja realmente fechar…”. |
| 10/12 ~16h30 | **Erro (ferramenta)** | `node scripts/e2e-agenda-cancel.mjs` → falha import `.ts` (`passwordCipher`). Usar **`npx tsx scripts/e2e-agenda-cancel.mjs`**. |
| 10/12 ~16h | **Atenção (UX)** | Criação rascunho: **Avançar** após aba Dados (calendário na automação) não trocou para Participantes; subtítulo **Interno** com **Pública** selecionada antes de salvar. |
| 10/12 manhã | **Corrigido** | Aba Documentos: `skipBusy is not defined` → `busy={loading \|\| deletePending}`. |
| 10/12 manhã | **Corrigido** | Editar publicado: href ia para `documentos` → agora `participantes`. |

---

## Passaram

| ID | Cenário | Evidência |
| --- | --- | --- |
| L01 | Lista agenda interna | Título, abas Itens/Categorias, **5 itens**, colunas incl. Documentos e Perguntas, ações por linha. |
| C01 | Novo item | **Novo item** → rascunho **id 5** (título original `E2E-AGI-20261210 Reunião browser`; depois sobrescrito pelo script E2E). |
| V01 | Visualizar publicado | Item 4: `modo=visualizar`, **Visualização**, **Fechar**. |
| V02 | Editar publicado | **Editar Apresentação de Natal** → `?secao=participantes`. |
| V03 | Editar rascunho | Rascunho: link **Editar** → `?secao=dados`. |
| A01 | Portal `/agenda` | **Apresentação de Natal** em próximos eventos; **Ver detalhes** → `/agenda/3`. |
| A02 | Detalhe portal | `/agenda/3` — título **Apresentação de Natal**. |
| A04 | Badge cancelado (detalhe) | `/agenda/5`: **Evento cancelado**, motivo E2E, **sem** `EVENT_BUSY`. |
| B03 / N05 / X01 | Publicar + cancelar (API) | Script `tsx` no item **5**: notificações geradas, cancelamento OK. |
| L03 | Diálogo participantes | Botão “18 participantes… Ver nomes”; lista completa incl. **Dev Aluno**. |
| I01 | `/agenda-interna/5` (aluno) | **dev-aluno**: convite carrega; **Confirmar presença**, **Ver evento na agenda**. |
| N01 / N02 (parcial→OK conteúdo) | Notificações aluno | Sino **2 não lidas**: “Novo evento na agenda” e “Evento cancelado: E2E…” com motivo no corpo. |
| S04 (parcial) | Mobile visualizar | Em **390px**, modo visualizar item 4: layout OK, **Fechar**. |
| C01 / P02 / D01 / Q01 / L02 / L04 / S01 / S02 / I02 | Rodada ~18h | Ver log **10/12 ~18h10**. |
| B04 | Publicar rascunho com notificação (modal lista) | **OK** item **7** (~20h15); **cancelado** na lista ~20h30 (limpeza). |
| B01 (parcial) | Publicação workspace (Apresentação) | Item **8**: aba **Publicação**, checkbox agenda, prévia card, **Salvar** / **Publicar**. |
| C02 / P02 | Apresentação rascunho | Item **8** criado no browser; participante **dev-aluno** na UI. |
| R01 / R02 | Repertório + áudio | Item **8**: música + URL tema (API confirmada). |
| L02 | Filtros Status/Categoria | **Status** (Cancelado) e **Categoria** (Apresentação/concerto) OK. |
| X02 (smoke) | Cancelar publicado na lista | Item **7** pelo modal **Cancelar evento**. |
| N02 | Notificação pós-publicar | **OK** corpo/título B04 para **dev-aluno**. |
| S04 | Mobile lista Itens | **OK** smoke **360px** (filtro Cancelado ativo). |
| A04 | Cancelado na home logada | Card E2E com **Cancelado** no texto do link (aluno). |
| Regressão | Documentos | Sem `skipBusy is not defined` após correção. |

---

## Parciais

| ID | Cenário | O que ocorreu |
| --- | --- | --- |
| C01 | Avançar etapas (item 6) | **OK** após fix `selectTab`: Dados → Participantes → Documentos → Enquetes → Publicação com `?secao=` coerente. |
| C01 | Visibilidade no cabeçalho | **Pública** selecionada vs subtítulo **Interno** até salvar/navegar. |
| A04 | Cancelado na lista | Detalhe OK; **lista** `/agenda` não destaca cancelamento no card. |
| B01–B03 | Publicar rascunho interno pelo UI | **B04** OK pela lista; aba Publicação no workspace não revalidada (convocação exige documento para **Avançar**). |
| L02 | Filtro Categoria | **OK** (~20h30). |
| D01 | Anexar documento | Categoria Reunião sem aba Documentos (esperado). |
| P01 | Papéis na audiência (replace) | Não isolado; **P02** via pessoas específicas + sync OK. |
| Q01–Q02 | Enquetes | Enquete já existia no item 6; aba visitada, workspace não reauditado linha a linha. |
| R01–R02 | Apresentação/concerto | **OK** item 8; ver alerta **Avançar** pós-save no log. |
| N01 (admin) | Painel admin | Contador **40** não lidas; conteúdo não auditado linha a linha. |
| S02–S03 | Perfis / API down | Não testados. |

---

## Falharam

*(nenhum bloqueio aberto após validação B04 ~20h15)*

---

## Não puderam ser testados nesta rodada

- Fluxo browser completo pela **aba Publicação** em **convocação** (documento obrigatório) e publicar item **8** pela UI.
- Publicar item **8** (interno) e validar portal/notificações.
- Categorias (aba Categorias CRUD).
- Toque real em dispositivo físico.
- **dev-aluno** sem acesso a `/gestao/secretaria/agenda-interna` (não verificado explicitamente; menu Gestão vazio para aluno).

---

## Dados deixados no ambiente

- **Item id 5:** `E2E público notificar todos 10/12` — **publicado e cancelado** (apresentação portal id 5). Pode remover na gestão se ambiente for limpo.
- **Item `etetet` (id 6):** convocação interna **publicada** (validação API/UI anterior).
- **Item `E2E-B04-20261210 browser publish` (id 7):** convocação interna **publicada** (~20h15) e **cancelada** (~20h30, motivo E2E).
- **Item `E2E-AGI-20261210 Apresentação browser` (id 8):** rascunho Apresentação/concerto com repertório, áudio tema e participante dev-aluno; pronto para publicação na aba **Publicação**.

---

## Recomendações

1. `package.json`: script `"e2e:agenda-cancel": "tsx scripts/e2e-agenda-cancel.mjs"` e documentar `ITEM_ID`.
2. Localizar `attendanceStatus` em `/agenda-interna/[id]` (pt-BR).
3. Avaliar badge/snippet **Cancelado** na lista `/agenda` para eventos `cancelled`.
4. ~~**B04**~~ validado (lista + notificação **dev-aluno**).
5. Corrigir **Avançar** pós-save em Repertório/Áudio (atualizar `item` antes de `internalAgendaCanAdvanceFromTab`).
6. Publicar item **8** pelo UI; revalidar login **admin** / **12345678** no formulário se necessário.
7. **Corrigido (~17h45):** `GET /presentations/{id}` devolvia 404 para admin na prévia **Ver detalhes** de evento interno (só participante via). API: `canViewOnPortal` agora permite quem tem `INTERNAL_AGENDA` **UPDATE**. Browser: item **8** → Ver detalhes → título carrega → **Voltar à gestão** → `?secao=publicacao`.