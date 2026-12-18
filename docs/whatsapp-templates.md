# Modelos de mensagem WhatsApp (Cloud API)

Especificação dos templates que a API BCL dispara automaticamente. **Nomes, idioma, ordem das variáveis e URLs dos botões** devem ser idênticos ao descrito aqui — caso contrário o envio falha com erro de template/parâmetro na Meta.

Código de referência: `bcl-api` → `WhatsAppCloudApi`, `NotificationWhatsAppSender`.

**Pré-requisito:** [`privacidade/META-WHATSAPP-CHECKLIST.md`](privacidade/META-WHATSAPP-CHECKLIST.md). **Dev sem envio:** [`dev-whatsapp-dry-run.md`](dev-whatsapp-dry-run.md).

---

## Resumo

| Nome na Meta | Categoria | Idioma | Quando a API usa |
| --- | --- | --- | --- |
| `bcl_aviso` | Utilitário | Português (BR) | Avisos gerais |
| `bcl_documento` | Utilitário | Português (BR) | Documento **sem** ciência |
| `bcl_documento_ciencia` | Utilitário | Português (BR) | Documento **com** ciência |

Variáveis de ambiente (opcional): `WHATSAPP_TEMPLATE_AVISO`, `WHATSAPP_TEMPLATE_DOCUMENTO`, `WHATSAPP_TEMPLATE_DOCUMENTO_CIENCIA` (padrões = nomes acima).

---

## Antes de abrir «Criar modelo»

1. **Categoria** do modelo: **Utilitário** (não Marketing).
2. **Idioma:** Português (BR) — na API é `pt_BR`.
3. **Tipo de variável** (no editor): **Número** — variáveis do corpo `{{1}}`, `{{2}}`, `{{3}}` na ordem que a API envia.
4. **Amostra de mídia:** Nenhum.
5. **Cabeçalho** e **rodapé:** deixe **vazios** (a API não envia esses componentes).
6. Corpo: **exatamente 3** variáveis — `{{1}}` = primeiro nome (ou «você»), `{{2}}` = título (até 60 na API), `{{3}}` = mensagem (até 900).
7. **Regra da Meta:** o corpo não pode **começar nem terminar** só com variável; use os blocos prontos abaixo.
8. Botões: **URL dinâmica**; a variável **do botão** é independente (outro `{{1}}` só na URL). A API manda o sufixo do link, não confunda com `{{1}}`/`{{2}}`/`{{3}}` do corpo.

Crie **um modelo por vez** (três submissões): `bcl_aviso` → `bcl_documento` → `bcl_documento_ciencia`.

---

## Alerta «A categoria não corresponde» (Utilitário vs Marketing)

A Meta usa **classificador automático** no texto fixo do modelo. Frases genéricas («enviou um aviso», «fale com a secretaria», convites amplos) tendem a ser marcadas como **Marketing**.

**O que fazer (recomendado para a BCL):**

1. **Não** mude para Marketing só por causa do aviso — Marketing costuma ser **mais caro**, exige opt-in mais rígido e foge do escopo em [`privacidade/whatsapp-lgpd-escopo.md`](privacidade/whatsapp-lgpd-escopo.md).
2. Mantenha **Utilitário** e use os **corpos deste doc** (linguagem de **conta / notificação / documento na área logada**, ação objetiva).
3. Nas **amostras para análise**, use exemplos **transacionais** (matrícula, documento pendente, comunicado da diretoria na sua conta) — **não** promoção de concerto ou «não perca».
4. Cadastre primeiro **`bcl_documento`** e **`bcl_documento_ciencia`** (a Meta costuma aceitar utilitário mais fácil); depois **`bcl_aviso`**.
5. Se ainda rejeitar: **Cancelar**, ajustar texto fixo (menos institucional genérico, mais «sua conta no portal») e reenviar; ou pedir revisão em **Suporte para empresas** explicando que é aviso a associados/alunos com opt-in (comunicação de serviço, não oferta).

O botão **Abrir no portal** / **Ver notificação** com URL do **mesmo** site cadastrado no perfil (`bandacarmelitana.org`) ajuda a coerência utilitária.

---

## Alinhamento API ↔ Meta (evitar falha no envio)

| Componente | O que a API manda |
| --- | --- |
| `body` | 3 textos: `[nome]`, `[título]`, `[corpo]` — nome = `people.first_name` ou `você` |
| `button` índice `0` | 1 texto: sufixo da URL |
| `button` índice `1` | Só em `bcl_documento_ciencia`: mesmo id do documento |

A API **não** manda: cabeçalho, rodapé, imagem, arquivo, botão de telefone ou resposta rápida.

---

# Modelo 1 — `bcl_aviso`

O classificador da Meta costuma marcar como **Marketing** modelos com tom de comunicado institucional («Banda… enviou», «nova notificação», botão genérico). Use o layout **transacional** abaixo (conta / registro / assunto). Se ainda falhar na **criação**, tente subcategoria **Atualização de conta** (quando o assistente pedir o tipo de utilitário).

### Se a prévia ainda mostra «Aviso Banda Carmelitana»

O classificador está vendo **outro modelo** (rascunho antigo ou campos que não foram apagados). Antes de «Enviar»:

1. **Apague** o texto do cabeçalho — deixe **sem cabeçalho** (recomendado) ou só `Atualização cadastral`. Não use nome da banda nem a palavra «aviso» no cabeçalho.
2. **Substitua** o corpo pelo bloco **Versão mínima** (seção abaixo), não o texto com «Olá… consta um novo registro…» + «Mantenha seus dados atualizados» se isso vier com amostras promocionais.
3. Nas **amostras** de `{{2}}` e `{{3}}`, use só a tabela da versão mínima (`Renovação cadastral` + frase seca de prazo no painel). **Não** use «continuar fazendo parte», «atualize seu cadastro» em negrito, nem convite emocional.
4. Botão: **`Ver pendências`** (não «Atualizar perfil»). URL: `https://bandacarmelitana.org/{{1}}` com amostra `minhas-pendencias`.
5. Rodapé: vazio na versão mínima; se usar rodapé, só domínio — evite «Mantenha seus dados atualizados» como rodapé fixo (parece campanha).
6. Se o rascunho `bcl_aviso` já foi rejeitado várias vezes: **descarte** e crie **`bcl_conta_portal`** com o mesmo corpo mínimo; na API: `WHATSAPP_TEMPLATE_AVISO=bcl_conta_portal`.

Enquanto isso não passa: **Plano B** (`WHATSAPP_AVISO_TEMPLATE_ENABLED=false`) e aprove só os templates de documento.

### Diagnóstico — o que faz a Meta ler «Marketing»

Na prévia que a plataforma monta, estes pontos **pesam mais** que o resto:

| Na sua tela | Problema | Correção |
| --- | --- | --- |
| Cabeçalho **«Aviso Banda Carmelitana»** | Nome da entidade + «aviso» = comunicação institucional | Cabeçalho **`Atualização cadastral`** ou **deixe o cabeçalho vazio** |
| Amostra do `{{3}}` com *«continuar fazendo parte da Banda…»* | Retenção / engajamento emocional | Amostra **seca**, só prazo e ação na conta (ver tabela abaixo) |
| Negrito na amostra («**atualize seu cadastro**») | Pode reforçar tom de campanha | Amostras em texto **simples**, sem negrito |
| Botão «Atualizar perfil» + texto longo de filiação | Parece campanha de reativação | Botão **`Ver pendências`** ou **`Abrir painel`**; amostra curta |
| Cabeçalho **«Assembleia de votação»** (ou qualquer tema de evento/eleição) | Parece convite ou mobilização, não «atualização de conta» | **Sem cabeçalho** na submissão |
| Amostras **votação / diretoria / vote até dd/mm** + nome da associação em `{{3}}` | CTA com prazo + participação = engajamento (Marketing) | Amostras só de **cadastro/renovação** na criação (tabela versão mínima) |
| Corpo com **`Assunto: {{2}}`** + amostra «Votação da nova diretoria» | Tom de campanha ou e-mail institucional | Versão mínima **sem** linha «Assunto:»; `{{2}}` = título curto neutro na amostra |
| Prefixo fixo **«Olá »** antes de `{{1}}` | Opcional; o grave é o tema das amostras | Corpo: `{{1}}, há um item…` (sem «Olá») |
| Botão **«Ver no portal»** | Genérico; menos grave que votação nas amostras | Preferir **`Ver pendências`** na submissão |

O **corpo fixo** do modelo pode estar quase certo e **mesmo assim** o classificador marcar Marketing: na criação a Meta monta a **prévia com as amostras** que você digitou em `{{2}}` e `{{3}}`. **Enquanto estiver cadastrando o modelo, não use nas amostras** enquete, assembleia, votação, diretoria, concerto ou blog — mesmo que, depois de aprovado, o portal envie esse tipo de aviso no `{{2}}`/`{{3}}` reais (isso é outro risco, ver «Conteúdo real depois de aprovado»).

### Exemplo da sua prévia (assembleia / votação)

Se a tela mostra cabeçalho **Assembleia de votação**, `Assunto: Votação da nova diretoria` e corpo com **registrar seu voto** / prazo **30/12/2026** / **Banda Carmelitana Luminarense**, o robô **vai** tratar como Marketing — não porque o produto seja errado, mas porque **isso não é amostra de «atualização de conta»**.

**Na submissão (só para passar Utilitário):**

| Campo | O que fazer |
| --- | --- |
| Cabeçalho | Vazio |
| Corpo | Bloco versão mínima (sem linha «Assunto:») |
| Amostra `{{2}}` | `Renovação cadastral` — **não** «Votação da nova diretoria» |
| Amostra `{{3}}` | Texto da tabela versão mínima — **não** texto de voto/assembleia |
| Botão | `Ver pendências` + amostra URL `minhas-pendencias` |

**Depois de aprovado:** avisos de assembleia no WhatsApp continuam possíveis pela API (mesmo template, variáveis reais), mas (1) usuário pode denunciar se achar promoção; (2) para **edital de votação formal**, prefira **`bcl_documento`** / **`bcl_documento_ciencia`** com PDF na área logada — a Meta costuma aceitar utilitário em «documento para você» melhor do que «vote até dia X» no modelo genérico de aviso.

O **corpo fixo** do modelo pode estar ok; muitas vezes é o **cabeçalho** + **amostras das variáveis** que disparam Marketing **antes** do envio para análise.

### Versão mínima (tentar se Utilitário ainda falhar)

Sem nome da banda no cabeçalho nem no corpo fixo:

| Campo | Valor |
| --- | --- |
| Cabeçalho | *(vazio)* — ou só `Atualização cadastral` |
| Rodapé | `bandacarmelitana.org` *(só domínio, se a Meta permitir)* ou vazio |

**Corpo:**

```text
{{1}}, há um item na sua conta que requer sua atenção:

{{2}}

{{3}}

Consulte os detalhes após login no link abaixo.
```

| Botão | URL dinâmica |
| --- | --- |
| `Ver pendências` | `https://bandacarmelitana.org/{{1}}` |

**Amostras (use exatamente este tom na submissão):**

| Variável | Texto |
| --- | --- |
| `{{1}}` | `João` |
| `{{2}}` | `Renovação cadastral` |
| `{{3}}` | `O prazo para atualizar dados no perfil está indicado no painel. Acesso com seu usuário e senha.` |
| URL botão | `minhas-pendencias` |

*(O título/corpo **reais** dos avisos no portal podem ser mais longos; o que importa na **aprovação** é não usar frases de filiação/orgulho nas amostras.)*

### Plano B — WhatsApp só para documentos (enquanto `bcl_aviso` não passa)

1. Aprove **`bcl_documento`** e **`bcl_documento_ciencia`** como Utilitário.  
2. Na API, `WHATSAPP_AVISO_TEMPLATE_ENABLED=false` — não enfileira avisos genéricos no WhatsApp (portal/e-mail/push seguem).  
3. Usuários ligam só o tipo **Documento** em Configurações → Avisos no WhatsApp.

### Plano C — aceitar Marketing (diretoria)

Cadastrar `bcl_aviso` como **Marketing**, custo maior, regras de opt-in da Meta para mensagens iniciadas pela empresa. Só com decisão explícita da diretoria e revisão jurídica (fora do escopo LGPD atual do canal).

### Identificação (tela inicial de criação)

| Campo | Valor |
| --- | --- |
| Nome do modelo | `bcl_aviso` |
| Idioma | Português (BR) |
| Categoria | Utilitário |

### Editor («Editar modelo» → Conteúdo)

| Campo na Meta | Valor |
| --- | --- |
| Tipo de variável | Número |
| Amostra de mídia | Nenhum |
| **Cabeçalho** | Texto fixo: `Atualização da conta` |
| **Corpo** | Bloco abaixo (versão utilitária) |
| **Rodapé** | Texto fixo: `Mensagem automática do portal. Não responda neste canal.` |

**Corpo — copiar e colar (preferencial):**

```text
{{1}}, consta um novo registro na sua conta do portal:

Assunto: {{2}}

{{3}}

Use o botão para abrir a área autenticada e concluir a pendência, se houver.
```

Evite neste modelo: «Olá!», nome completo da associação no corpo, «convite», «não perca», «show», «blog», «concerto», negrito chamativo e amostras promocionais.

**Corpo alternativo** (se o preferencial ainda for barrado na categoria):

```text
Conta do portal — titular {{1}}.

Item: {{2}}

{{3}}

Acesso pelo botão abaixo (login obrigatório).
```

*(A API envia: 1 = nome ou `você`, 2 = título, 3 = mensagem — texto simples, sem formatação.)*

### Botões

| # | Tipo | Texto do botão | URL |
| --- | --- | --- | --- |
| 1 | Acessar o site · **Dinâmica** | `Acessar minha conta` | `https://bandacarmelitana.org/{{1}}` |

No assistente da Meta, a URL dinâmica costuma ser: site fixo `https://bandacarmelitana.org/` + **um** placeholder no final. O nome interno pode aparecer como `{{1}}` **só na URL do botão** — é outro contexto, não o `{{1}}` do corpo.

### Amostras para análise (decisivas para o robô da Meta)

Use **só** cenários de conta/serviço — nunca blog ou evento público nas amostras:

| Variável | Exemplo |
| --- | --- |
| Corpo `{{1}}` | `Helena` |
| Corpo `{{2}}` | `Cadastro — renovação pendente` |
| Corpo `{{3}}` | `Seu cadastro associativo precisa ser atualizado no portal. Prazo informado na área logada.` |
| URL do botão (sufixo) | `minhas-pendencias` |

Outro par de amostras aceitável: assunto `Mensagem da secretaria` + detalhe `A diretoria publicou um comunicado na sua área restrita.` + sufixo `minhas-pendencias`.

### Conteúdo real depois de aprovado

O template pode ser **utilitário** e mesmo assim o **texto do aviso** (título/corpo que a gestão digita) ser promocional. Na Meta isso é risco de reclamação. Em **Configurações → Avisos no WhatsApp**, deixe ligados sobretudo tipos de **conta, cadastro, documento, ensaio, secretaria**; evite ligar **Blog** e **Agenda** (evento público) no WhatsApp até a diretoria aceitar outra categoria ou outro canal.

| Tipo no portal | WhatsApp no utilitário `bcl_aviso` |
| --- | --- |
| Aviso, Conta, Cadastro, Documento (usa outros templates), Ensaio, Agenda interna, LGPD, Associado | Adequado |
| Blog, Agenda (evento público), Enquete, Repertório (música nova) | Costuma parecer Marketing — prefira desligado |

### Recurso humano (se o modelo for rejeitado após envio)

No **Suporte para empresas** (Business Support), em português:

> Modelo `bcl_aviso`, idioma pt_BR. Mensagem transacional para usuários com conta no portal https://bandacarmelitana.org, com opt-in explícito no canal WhatsApp. Não é promoção: informa registro/pendência na área autenticada (cadastro, secretaria, documentos). Pedimos categoria **Utilitário** / atualização de conta.

### Nome alternativo (último recurso)

Se `bcl_aviso` ficar «manchado» em rascunhos rejeitados, crie **`bcl_conta_portal`** com o **mesmo** corpo/botão e defina na API `WHATSAPP_TEMPLATE_AVISO=bcl_conta_portal`.

### O nome `bcl_aviso` influencia Marketing?

**Quase nunca.** O identificador do modelo (`bcl_aviso`) é **só interno**: a API e o Gerenciador de Negócios usam esse slug; **o destinatário não vê o nome**. A Meta classifica em geral pelo **texto fixo** (cabeçalho, corpo, rodapé, rótulo do botão) e pelas **amostras** de `{{1}}`/`{{2}}`/`{{3}}` na submissão — não pela sigla no campo «Nome do modelo».

Trocar para `bcl_conta_portal` **não substitui** corrigir cabeçalho («Aviso Banda…») e amostras promocionais. Vale a pena criar outro nome quando: (1) quer começar um rascunho limpo sem campos antigos; (2) quer alinhar o slug ao tom «conta no portal» para a equipe; (3) no suporte humano, fica mais claro pedir revisão de `bcl_conta_portal` que «atualização de conta». **Teste:** submeta a **versão mínima** com nome novo; se ainda marcar Marketing, a causa é conteúdo/amostras, não o prefixo `bcl_`.

### O que a API envia no botão (produção)

Sufixo de `targetUrl` da notificação, **sem** barra inicial, ex.: `minhas-pendencias` ou `minhas-pendencias?documento=9`. Prefira caminhos relativos ao site; URL absoluta inteira no aviso exige template compatível.

---

# Modelo 2 — `bcl_documento`

### Identificação

| Campo | Valor |
| --- | --- |
| Nome do modelo | `bcl_documento` |
| Idioma | Português (BR) |
| Categoria | Utilitário |

### Editor

| Campo na Meta | Valor |
| --- | --- |
| Tipo de variável | Número |
| Amostra de mídia | Nenhum |
| Cabeçalho | *(vazio)* |
| **Corpo** | Bloco abaixo |
| Rodapé | *(vazio)* |

**Corpo — copiar e colar:**

```text
Olá {{1}}. Um documento foi disponibilizado na sua conta do portal da Banda Carmelitana Luminarense:

*{{2}}*

{{3}}

Use o botão para abrir o arquivo. Faça login se o sistema solicitar.
```

### Botões

| # | Tipo | Texto do botão | URL |
| --- | --- | --- | --- |
| 1 | Acessar o site · **Dinâmica** | `Ver documento` | `https://bandacarmelitana.org/documentos/{{1}}` |

A API envia no botão **somente o id** (ex.: `15`), não `documentos/15`.

### Amostras para análise

| Variável | Exemplo |
| --- | --- |
| Corpo `{{1}}` | `Marcos` |
| Corpo `{{2}}` | `Regulamento interno` |
| Corpo `{{3}}` | `O documento está disponível para leitura na sua área. Abra pelo botão abaixo.` |
| URL do botão (sufixo) | `15` |

Link final: `https://bandacarmelitana.org/documentos/15`.

---

# Modelo 3 — `bcl_documento_ciencia`

### Identificação

| Campo | Valor |
| --- | --- |
| Nome do modelo | `bcl_documento_ciencia` |
| Idioma | Português (BR) |
| Categoria | Utilitário |

### Editor

| Campo na Meta | Valor |
| --- | --- |
| Tipo de variável | Número |
| Amostra de mídia | Nenhum |
| Cabeçalho | *(vazio)* |
| **Corpo** | Bloco abaixo (texto fixo menciona ciência — ajuda na aprovação utilitária) |
| Rodapé | *(vazio)* |

**Corpo — copiar e colar:**

```text
Olá {{1}}. Um documento com declaração de ciência está pendente na sua conta do portal:

*{{2}}*

{{3}}

Leia no portal e registre a ciência após login. Use um dos botões abaixo.
```

### Cabeçalho (opcional na Meta)

Texto fixo sugerido: `Ciência de documento` (a API não envia cabeçalho; pode ficar só no modelo).

### Botões (ordem obrigatória — índice 0 depois 1)

| # | Tipo | Texto do botão | URL |
| --- | --- | --- | --- |
| 1º | Acessar o site · **Dinâmica** | `Ver documento` | `https://bandacarmelitana.org/documentos/{{1}}` |
| 2º | Acessar o site · **Estática** | `Ver minhas pendências` | `https://bandacarmelitana.org/minhas-pendencias` |

- **Botão 1:** na amostra da Meta use só o **id** em `{{1}}`, ex. `8` — **não** cole a URL inteira (`https://…/documentos/8`). A API envia apenas o número do documento.
- **Botão 2:** URL fixa; a API **não** manda parâmetro para o segundo botão. A lista de pendências abre no portal; a ciência continua sendo dada no viewer do documento (botão 1 ou fluxo em minhas pendências).

### Amostras para análise

| Variável | Exemplo |
| --- | --- |
| Corpo `{{1}}` | `Pedro` |
| Corpo `{{2}}` | `Termo de responsabilidade` |
| Corpo `{{3}}` | `Leia o documento e registre sua ciência no portal quando estiver de acordo com o conteúdo.` |
| URL dos botões (sufixo) | `8` |

---

## Período de validade (Utilitário)

Se aparecer «Definir período de validade personalizado», pode **deixar desligado** (padrão da Meta para utilitário). Avisos do portal são disparados logo após o evento; não dependemos de janela longa no template.

---

## `hello_world` (só teste manual)

Não cadastre para a fila de notificações. Já existe na Meta (inglês). Uso: painel `/gestao/secretaria/whatsapp` · tipo `hello_world` · idioma `en_US` no código de teste da API.

---

## Erros comuns que quebram o envio

| Sintoma | Causa provável |
| --- | --- |
| Template name not found | Nome diferente de `bcl_aviso` / `bcl_documento` / `bcl_documento_ciencia` ou idioma ≠ `pt_BR` |
| Parameter count mismatch | Corpo com 1 ou 3+ variáveis; ou botão sem URL dinâmica |
| Muitas variáveis / variável no início ou fim | Corpo sem frases fixas — use os blocos deste doc |
| 2 parâmetros no corpo | Template antigo com 2 variáveis; a API atual envia **3** (nome, título, mensagem) |
| Botão errado | Ordem trocada em `bcl_documento_ciencia`; texto do botão irrelevante, mas URL base errada quebra o link |
| URL do documento | Base deve ser `…/documentos/{{1}}` e a API manda só dígitos do id |
| Categoria Marketing | Pode cobrar mais e falhar política; use **Utilitário** |

---

## Checklist antes de «Enviar para análise»

- [ ] Nome exato (`bcl_aviso`, `bcl_documento` ou `bcl_documento_ciencia`)
- [ ] Utilitário + Português (BR)
- [ ] Corpo com texto fixo no início e no fim (blocos «copiar e colar» de cada modelo)
- [ ] Botões URL dinâmicos conforme tabelas
- [ ] Amostras preenchidas (título, mensagem, sufixo de URL)
- [ ] Repetir para os **três** modelos

## Depois de aprovado

- [ ] `WHATSAPP_ENABLED=true`, `WHATSAPP_DRY_RUN=false`, token + phone-number-id
- [ ] Teste com um usuário (opt-in + tipo ligado) ou dry-run local para ver JSON

---

## Documentos relacionados

- [`privacidade/META-WHATSAPP-CHECKLIST.md`](privacidade/META-WHATSAPP-CHECKLIST.md)
- [`dev-whatsapp-dry-run.md`](dev-whatsapp-dry-run.md)
- [`privacidade/whatsapp-lgpd-escopo.md`](privacidade/whatsapp-lgpd-escopo.md)