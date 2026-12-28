# Modelos de mensagem WhatsApp (Cloud API)

Especificação dos templates que a API BCL dispara automaticamente. **Nomes, idioma, ordem das variáveis e URLs dos botões** devem ser idênticos ao descrito aqui — caso contrário o envio falha com erro de template/parâmetro na Meta.

Código de referência: `bcl-api` → `WhatsAppCloudApi`, `NotificationWhatsAppSender`, `WhatsAppProperties.resolveMetaTemplateName`.

**Pré-requisito:** [`privacidade/META-WHATSAPP-CHECKLIST.md`](privacidade/META-WHATSAPP-CHECKLIST.md). **Dev sem envio:** [`dev-whatsapp-dry-run.md`](dev-whatsapp-dry-run.md).

---

## Por que um modelo por tipo (não `bcl_aviso` genérico)

A Meta classifica modelos **genéricos** («nova notificação», «aviso da banda») como **Marketing** (mais caro). Cada `NotificationType` usa um modelo **Utilitário** próprio: texto fixo descreve o **serviço/conta** (cadastro, senha, documento, agenda interna, etc.). O conteúdo dinâmico continua em `{{2}}` e `{{3}}`.

**Nome padrão na Meta:** `bcl_{type}` — ex.: `bcl_signup_completed` para o wire `signup_completed`. Sobrescreva por tipo em `bcl.whatsapp.template-by-type` / variáveis de ambiente equivalentes.

---

## Contrato API ↔ Meta (todos os tipos, exceto documentos)

| Componente | O que a API manda |
| --- | --- |
| `body` | 3 textos: `[nome]`, `[título]`, `[corpo]` — nome = primeiro nome ou `você` |
| `button` índice `0` | 1 texto: sufixo do link (sem `/` inicial) |
| Cabeçalho / rodapé / mídia | **Não** enviados |

Limites no código: nome 40, título 60, corpo 900, URL 120 caracteres.

**Antes de criar:** categoria **Utilitário**, idioma **Português (BR)** (`pt_BR`), variáveis **numeradas** `{{1}}`… no corpo. Corpo não pode **começar nem terminar** só com variável — use os blocos deste doc. URL do botão: `https://bandacarmelitana.org/{{1}}` (placeholder **independente** do corpo).

**Flag:** `WHATSAPP_NOTIFICATION_TEMPLATES_ENABLED=false` → não enfileira tipos abaixo (só documentos).

---

## Resumo de nomes

| Nome Meta | `type` (wire) quando a API usa |
| --- | --- |
| `bcl_documento` | `document_file` (`payload.kind` ≠ `awareness`) |
| `bcl_documento_ciencia` | `document_file` (`payload.kind` = `awareness`) |
| `bcl_signup_approval_pending` | `signup_approval_pending` |
| `bcl_signup_incomplete` | `signup_incomplete` |
| `bcl_signup_completed` | `signup_completed` |
| `bcl_password_reset_pending` | `password_reset_pending` |
| `bcl_password_changed` | `password_changed` |
| `bcl_admin_message` | `admin_message` |
| `bcl_registration_expiring` | `registration_expiring` |
| `bcl_registration_expired` | `registration_expired` |
| `bcl_registration_inactive` | `registration_inactive` |
| `bcl_associate_profile_updated` | `associate_profile_updated` |
| `bcl_privacy_request_received` | `privacy_request_received` |
| `bcl_internal_agenda_invitation` | `internal_agenda_invitation` |
| `bcl_internal_agenda_cancelled` | `internal_agenda_cancelled` |
| `bcl_poll_published` | `poll_published` |
| `bcl_poll_results_available` | `poll_results_available` |
| `bcl_repertoire_song_created` | `repertoire_song_created` |
| `bcl_blog_post_published` | `blog_post_published` |
| `bcl_agenda_event_published` | `agenda_event_published` |
| `bcl_board_message` | `board_message` *(sem gatilho na API ainda)* |
| `bcl_rehearsal_reminder` | `rehearsal_reminder` *(sem gatilho na API ainda)* |

Variáveis opcionais: `WHATSAPP_TEMPLATE_DOCUMENTO`, `WHATSAPP_TEMPLATE_DOCUMENTO_CIENCIA`. Demais tipos: mapa `template-by-type` no `application.yml`.

### Amostras na submissão (regra geral)

Use exemplos **alinhados ao texto fixo** de cada modelo (cadastro, senha, agenda interna). **Não** use nas amostras de um modelo de cadastro textos de votação, promoção de show ou «não perca». Blog/agenda pública podem ainda ser reclassificados — considere desligar esses tipos em **Avisos no WhatsApp** se a Meta recusar.

---

## Documentos (inalterados)

### `bcl_documento`

**Corpo:**

```text
Olá {{1}}. Um documento foi disponibilizado na sua conta do portal:

{{2}}

{{3}}

Use o botão para abrir o arquivo. Faça login se o sistema solicitar.
```

| Botão | URL dinâmica |
| --- | --- |
| `Ver documento` | `https://bandacarmelitana.org/documentos/{{1}}` |

**Amostras para análise (preencher na Meta):**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Marcos` |
| Corpo `{{2}}` | `Regulamento interno` |
| Corpo `{{3}}` | `O documento está disponível para leitura na sua área. Abra pelo botão abaixo.` |
| URL botão `{{1}}` | `15` *(somente o id; link final = …/documentos/15)* |

### `bcl_documento_ciencia`

**Corpo:**

```text
Olá {{1}}. Um documento com declaração de ciência está pendente na sua conta do portal:

{{2}}

{{3}}

Leia no portal e registre a ciência após login. Use um dos botões abaixo.
```

| # | Botão | URL |
| --- | --- | --- |
| 1 | `Ver documento` | dinâmica `…/documentos/{{1}}` |
| 2 | `Ver minhas pendências` | estática `https://bandacarmelitana.org/minhas-pendencias` |

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Pedro` |
| Corpo `{{2}}` | `Termo de responsabilidade` |
| Corpo `{{3}}` | `Leia o documento e registre sua ciência no portal quando estiver de acordo com o conteúdo.` |
| URL botão 1 `{{1}}` | `8` *(somente o id)* |
| Botão 2 | sem variável (URL fixa no cadastro) |

---

## Modelos por tipo (Utilitário · pt_BR)

Em todos: cabeçalho e rodapé **vazios**, botão **Acessar o site · Dinâmica** `https://bandacarmelitana.org/{{1}}` salvo indicação contrária.

### `bcl_signup_approval_pending` · botão `Abrir cadastro`

```text
Olá {{1}}, há um cadastro aguardando análise na gestão do portal:

{{2}}

{{3}}

Revise os dados e aprove ou recuse na gestão após login.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Helena` |
| Corpo `{{2}}` | `Cadastro aguardando aprovação` |
| Corpo `{{3}}` | `O cadastro de João Silva pelo site aguarda aprovação (confira e-mail, nome e demais dados).` |
| URL botão `{{1}}` | `gestao/usuarios?usuario=12` |

### `bcl_signup_incomplete` · `Abrir cadastro` {- Falhou -}

```text
Olá {{1}}, um cadastro via Google está incompleto na gestão do portal:

*{{2}}*

{{3}}. Complemente o cadastro e defina se é Amigos ou perfil interno.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Ricardo` |
| Corpo `{{2}}` | `Cadastro incompleto` |
| Corpo `{{3}}` | `Ana Costa entrou com Google. Complemente o cadastro e defina se é Amigos ou perfil interno.` |
| URL botão `{{1}}` | `gestao/usuarios?usuario=44` |

### `bcl_signup_completed` · `Abrir no portal`

```text
Oi {{1}}, há uma atualização de cadastro na sua conta do portal:

*{{2}}*

O cadastro de {{3}}

Consulte o status após login pelo botão abaixo.
```

**Amostras para análise (titular — mesmo modelo serve para aviso a gestores):**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Fernanda` |
| Corpo `{{2}}` | `Novo cadastro concluído` |
| Corpo `{{3}}` | `Carlos Mendes foi aprovado.` |
| URL botão `{{1}}` | `profile` |

*Alternativa (notificação a administradores):* `{{2}}` = `Novo cadastro concluído` · `{{3}}` = `Carlos Mendes concluiu o cadastro.` · URL = `gestao/usuarios?usuario=51`.

### `bcl_password_reset` · `Ver as requisições`

```text
Olá {{1}}, temos um pedido de nova senha:

O usuário {{2}}, fez uma solicitação de nova senha

Libere ou negue o pedido na gestão de associados.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Secretária` |
| Corpo `{{2}}` | `Paulo` |
| URL botão estático | `https://www.bandacarmelitana.org/gestao/associados` |

### `bcl_password_changed` · `Abrir conta`

```text
Olá {{1}}, registramos alteração de senha na sua conta do portal:

Peça sua nova senha aqui.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Paulo` |
| resposta pré configurada | `Quero minha nova senha` |




### `bcl_registration_expiring` · `Atualizar cadastro`

```text
{{1}}, lembrete de prazo na sua conta associativa do portal:

{{2}}

{{3}}

Atualize cadastro ou matrícula antes do vencimento indicado no painel.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Bruno` |
| Corpo `{{2}}` | `Cadastro próximo de vencer` |
| Corpo `{{3}}` | `Faltam cerca de 30 dias para renovar seu cadastro. Atualize seus dados no perfil ou com a secretaria.` |
| URL botão `{{1}}` | `atualizar-cadastro` |

*Alternativa (matrícula):* `{{2}}` = `Matrícula próxima de vencer` · `{{3}}` = `Faltam cerca de 30 dias para renovar sua matrícula. Procure a secretaria para renovar.` · URL = `profile`.

### `bcl_registration_expired` · `Atualizar cadastro`

```text
{{1}}, seu cadastro ou matrícula está em situação vencida no portal:

{{2}}

{{3}}

Regularize seus dados no prazo informado na área logada.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Camila` |
| Corpo `{{2}}` | `Cadastro vencido` |
| Corpo `{{3}}` | `Seu cadastro venceu. Atualize seus dados nos próximos 60 dias para manter o acesso.` |
| URL botão `{{1}}` | `atualizar-cadastro` |

*Alternativa (gestão):* `{{2}}` = `Matrícula vencida` · `{{3}}` = `Inscrição 2019/042: a matrícula venceu. Há 30 dias para renovar antes de ficar inativa.` · URL = `gestao/secretaria/matriculas/17`.

### `bcl_registration_inactive` · `Atualizar cadastro`

```text
{{1}}, seu cadastro ou matrícula consta como inativo no portal:

{{2}}

{{3}}

Procure a secretaria ou atualize dados para reativar o acesso.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Diego` |
| Corpo `{{2}}` | `Cadastro inativo` |
| Corpo `{{3}}` | `Seu cadastro está inativo. Entre em contato com a secretaria da Banda Carmelitana Luminarense para atualizar.` |
| URL botão `{{1}}` | `atualizar-cadastro` |

*Alternativa (matrícula inativa):* `{{2}}` = `Matrícula inativa` · `{{3}}` = `Sua matrícula ficou inativa. Procure a secretaria para renovar o cadastro.` · URL = `profile`.

### `bcl_associate_profile_updated` · `Abrir associado`

```text
{{1}}, um associado alterou dados cadastrais registrados na gestão:

{{2}}

{{3}}

Confira a ficha na gestão após login.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Márcia` |
| Corpo `{{2}}` | `Associado atualizou os dados` |
| Corpo `{{3}}` | `Eduardo Souza · inscrição 2018/015` |
| URL botão `{{1}}` | `gestao/associados?associado=33&modo=editar` |

### `bcl_privacy_request_received` · `Abrir LGPD`

```text
{{1}}, nova solicitação de titular LGPD registrada no portal:

{{2}}

{{3}}

Trate a solicitação no módulo de privacidade.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Patrícia` |
| Corpo `{{2}}` | `Nova solicitação LGPD` |
| Corpo `{{3}}` | `LGPD-2026-0042 · Maria da Silva Santos` |
| URL botão `{{1}}` | `gestao/privacidade?aba=solicitacoes` |

### `bcl_internal_agenda_invitation` · `Ver convite`

```text
Oi {{1}}, você recebeu um convite para *{{2}}*. 
Data: {{3}} 
Local: {{4}}

Confirme presença ou veja detalhes na área logada.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Gabriel` |
| Corpo `{{2}}` | `Ensaio geral — sexta` |
| Corpo `{{3}}` | `19/01/2027 · 19h30` |
| Corpo `{{4}}` | `· Sede. Confirme presença na agenda interna até quinta-feira.` |
| URL botão `{{1}}` | `gestao/minha-area/agenda?evento=102` |

### `bcl_internal_agenda_cancelled` · `Ver agenda`

```text
{{1}}, um compromisso da sua agenda interna foi cancelado:

{{2}}

{{3}}

Veja a programação atualizada no portal.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Laura` |
| Corpo `{{2}}` | `Evento cancelado` |
| Corpo `{{3}}` | `O ensaio de 12/01 foi cancelado. Acompanhe a nova data na agenda interna.` |
| URL botão `{{1}}` | `gestao/minha-area/agenda?evento=102` |

### `bcl_poll_published` · `Responder enquete`

```text
{{1}}, uma enquete está disponível na sua conta do portal:

{{2}}

{{3}}

Responda na área logada dentro do prazo indicado na enquete.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Henrique` |
| Corpo `{{2}}` | `Nova enquete` |
| Corpo `{{3}}` | `Uniforme de apresentação 2027: escolha tamanho e modelo. Respostas até 15/02/2027.` |
| URL botão `{{1}}` | `gestao/minha-area/enquetes/5` |

### `bcl_poll_results_available` · `Ver resultados`

```text
{{1}}, os resultados de uma enquete em que você participou foram publicados:

{{2}}

{{3}}

Consulte os resultados após login.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Isabela` |
| Corpo `{{2}}` | `Resultados da enquete` |
| Corpo `{{3}}` | `Uniforme 2027: resultado consolidado disponível para consulta.` |
| URL botão `{{1}}` | `gestao/minha-area/enquetes/5` |

### `bcl_repertoire_song_created` · `Abrir repertório`

```text
{{1}}, o repertório vinculado à sua conta foi atualizado:

{{2}}

{{3}}

Acesse a música ou partitura no portal.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Tiago` |
| Corpo `{{2}}` | `Nova música no repertório` |
| Corpo `{{3}}` | `Hino à Nossa Senhora do Carmo` |
| URL botão `{{1}}` | `score_playground` |

### `bcl_blog_post_published` · `Ler publicação`

```text
{{1}}, há uma nova publicação no blog acessível pela sua conta do portal:

{{2}}

{{3}}

Leia o texto completo na página do blog.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Vitória` |
| Corpo `{{2}}` | `Nova publicação no blog` |
| Corpo `{{3}}` | `Retrospectiva 2026\nConfira as atividades do ano e fotos dos concertos.` |
| URL botão `{{1}}` | `blog/retrospectiva-2026` |

*(Risco Meta: se rejeitar, desligue `blog_post_published` no WhatsApp nas preferências.)*

### `bcl_agenda_event_published` · `Ver evento`

```text
{{1}}, a agenda pública do portal registrou um novo evento:

{{2}}

{{3}}

Confira data, local e detalhes na página do evento.
```

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Amanda` |
| Corpo `{{2}}` | `Novo evento na agenda` |
| Corpo `{{3}}` | `Concerto de Natal · Praça da Matriz` |
| URL botão `{{1}}` | `agenda/88` |

*(Mesmo risco; preferência desligada se necessário.)*

### `bcl_board_message` · `Ler comunicado`

```text
{{1}}, a diretoria publicou um comunicado na sua área restrita:

{{2}}

{{3}}

Leia após login pelo botão abaixo.
```

**Amostras para análise** *(tipo ainda sem gatilho na API — use na submissão Meta):*

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Roberto` |
| Corpo `{{2}}` | `Comunicado da diretoria` |
| Corpo `{{3}}` | `Assembleia geral ordinária em 20/03/2027. Ata e edital na área restrita.` |
| URL botão `{{1}}` | `notificacoes` |

### `bcl_rehearsal_reminder` · `Ver ensaio`

```text
{{1}}, lembrete de ensaio registrado na sua conta do portal:

{{2}}

{{3}}

Confira horário e orientações no aviso completo.
```

**Amostras para análise** *(tipo ainda sem gatilho na API):*

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Sérgio` |
| Corpo `{{2}}` | `Lembrete de ensaio` |
| Corpo `{{3}}` | `Amanhã, 14/01, 19h30, sede. Trazer partitura do repertório de março.` |
| URL botão `{{1}}` | `gestao/minha-area/agenda` |

---

## Opt-in / opt-out (opcional — API ainda não envia)

### `bcl_whatsapp_optin`

```text
Olá {{1}}. Confirmamos sua preferência por receber avisos da sua conta no portal bandacarmelitana.org pelo WhatsApp.

Você pode ajustar os tipos de aviso em Configurações após login.
```

Botão estático: `Abrir configurações` → `https://bandacarmelitana.org/configuracoes`

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Cláudia` |

### `bcl_whatsapp_optout`

```text
Olá {{1}}. Registramos que você desativou os avisos pelo WhatsApp institucional.

O portal, e-mail e push continuam disponíveis conforme suas preferências.
```

Mesmo botão de configurações.

**Amostras para análise:**

| Variável | Texto de exemplo |
| --- | --- |
| Corpo `{{1}}` | `Cláudia` |

---

## `hello_world` (só teste manual)

Não usar na fila. Painel `/gestao/secretaria/whatsapp` · `en_US`.

---

## Checklist Meta

- [ ] Um modelo **Utilitário** por linha da tabela resumo (cadastre em lotes: documentos → cadastro/conta → secretaria → blog/agenda por último)
- [ ] Corpos idênticos aos blocos acima; amostras coerentes com o assunto fixo
- [ ] Após aprovação: `WHATSAPP_ENABLED`, templates documentados, teste com opt-in

## Legado

- `bcl_aviso` **não é mais usado** pela API. Outbox antiga com `template_kind = aviso` ainda resolve para `bcl_admin_message`.
- `WHATSAPP_AVISO_TEMPLATE_ENABLED` → substituído por `WHATSAPP_NOTIFICATION_TEMPLATES_ENABLED`.

## Documentos relacionados

- [`privacidade/META-WHATSAPP-CHECKLIST.md`](privacidade/META-WHATSAPP-CHECKLIST.md)
- [`dev-whatsapp-dry-run.md`](dev-whatsapp-dry-run.md)