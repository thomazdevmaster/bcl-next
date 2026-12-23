# Maneiras de se cadastrar no sistema

> **Fonte da verdade (agentes):** para **pessoa**, **associado**, **matrícula** e **usuário**, este arquivo prevalece sobre código, seeds, copy antiga e inferência do modelo. Ver também `AGENTS.md` (seção homônima) em `bcl-next` e `bcl-api`.

### Convenção de termos na API (`UserAccount`)

Neste documento, a linguagem de produto usa:

| Conceito | Campo | Valor canônico a gravar na API |
| --- | --- | --- |
| Aguardando aprovação administrativa | `approvalStatus` | **`awaiting_approval`** |
| Cadastro autorizado | `approvalStatus` | **`approved`** |
| Conta habilitada no sistema (inclui quem ainda completa dados) | `active` | **`true`** enquanto a conta não for desativada |
| Sessão enquanto aguarda aprovação | papéis na conta / JWT | **Somente** `amigos` (sem `socio` nem papéis de gestão/matrícula) |
| Cadastro de associado + papel `socio` | `AssociateProfile` + `roleLinks` | **Somente após** `approve` nos fluxos §1 e §2; na secretaria (§3) o associado pode ser criado no assistente, mas o usuário segue só com `amigos` até aprovar |
| Login com papéis plenos (`socio`, músico, aluno, gestão…) | — | Quando `approvalStatus = approved` (e demais regras de sessão / matrícula) |

Implementações legadas podem ainda usar `pending` no lugar de `awaiting_approval` ou `active = false` enquanto aguarda aprovação — isso é **dívida de alinhamento** (ver matriz no final). Novo código e migrações devem convergir para a tabela acima.

## 1. Cadastro com a conta google

1. Usuário tenta acessar com a conta google sem ter cadastro
2. Ao acessar pela primeira vez, a pessoa é criada da seguinte forma:
- Cria a pessoa PersonEntity com todos os dados que for possível do google, deve usar nome completo ao invés de first name e last name
- **Não** cria ainda `AssociateProfile` (cadastro de associado vem na aprovação)
- Cria o `UserAccount` com username `primeironome.ultimonome`, `approvalStatus = awaiting_approval`, `active = true`
- Atribui **somente** o papel `amigos`
3. Ao entrar, é obrigatório os aceites dos termos e permissões necessárias (notificação e whatsapp)
4. É obrigatório o complemento dos dados obrigatórios faltantes do google (os que já tiver podem vir preenchidos) — **sem repetir** o aceite de termos/políticas na tela de complemento (já registrado no passo 3)
- Data de nascimento
  - Menor de idade: **sem** etapa de responsável no fluxo; cadastro fica **pendente de vínculo** (aba Associados → Vínculo menor/responsável). Sessão só com `amigos` até o vínculo. **CPF opcional** para menores.
- Telefone (whatsapp)
- Endereço
5. Quem tiver a permissão "Autorizar cadastros e senhas" deve receber a notificação de Selecionar esta notificação "Cadastro aguardando aprovação"
- Caso for menor de idade, deve ser destacado (vínculo com responsável ainda pendente, se for o caso)
- Ao clicar na notificação deve abrir a modal do usuário
- deve verificar os dados e caso contenha alguma divergência, deve ter um campo para contactar o usuário (whatsapp)
- Menor sem responsável vinculado: informar que a aprovação concede só `amigos` até o vínculo na secretaria
- Ao aprovar, deve gravar quem foi o aprovador
- **Ao aprovar:** cria o `AssociateProfile` com categoria «Em admissão» e número de inscrição conforme a lógica existente; atribui o papel `socio` (além de `amigos` e dos demais papéis que o aprovador confirmar)

6. Deve ter um avançar para matrícula, para efetivar a matrícula do usuário, caso seja algum músico ou aluno
- Caso seja menor de idade, só pode avançar para a matrícula após ter um responsável vinculado

## 2. Cadastro pelo sistema
1. Usuário clica em criar cadastro
- Nome completo
- data de nascimento
- telefone
- e-mail
- endereço
- nome de usuário, se deixar em branco o sistema usa primeironome.ultimonome
2. Clica em enviar cadastro, e já loga no sistema
- Menor de idade: permitido; aviso de vínculo pendente com responsável e CPF opcional (mesmas regras de sessão §1)
3. Ao acessar pela primeira vez, a pessoa é criada da seguinte forma:
- Cria a pessoa PersonEntity com os dados fornecidos
- **Não** cria ainda `AssociateProfile` (cadastro de associado vem na aprovação)
- Cria o `UserAccount` com username `primeironome.ultimonome`, `approvalStatus = awaiting_approval`, `active = true`, e a senha definida
- Se a pessoa utilizou um email @google.com, esse email deve ser possível logar pela conta google
- Atribui **somente** o papel `amigos`
4. Ao entrar, é obrigatório os aceites dos termos e permissões necessárias (notificação e whatsapp)
5. Quem tiver a permissão "Autorizar cadastros e senhas" deve receber a notificação de Selecionar esta notificação "Cadastro aguardando aprovação"
- Caso for menor de idade, deve ser destacado (vínculo com responsável ainda pendente, se for o caso)
- Ao clicar na notificação deve abrir a modal do usuário
- deve verificar os dados e caso contenha alguma divergência, deve ter um campo para contactar o usuário (whatsapp)
- Menor sem responsável vinculado: informar que a aprovação concede só `amigos` até o vínculo na secretaria
- Ao aprovar, deve gravar quem foi o aprovador
- **Ao aprovar:** cria o `AssociateProfile` com categoria «Em admissão» e número de inscrição conforme a lógica existente; atribui o papel `socio` (além de `amigos` e dos demais papéis que o aprovador confirmar)

6. Deve ter um avançar para matrícula, para efetivar a matrícula do usuário, caso seja algum músico ou aluno
- Caso seja menor de idade, só pode avançar para a matrícula após ter um responsável vinculado

## 3. Cadastro pelo sistema realizado por quem tem permissão
1. Necessária a permissão para cadastro de associados (`associate_registrations:create` / atualização do rascunho).
2. Usuário acessa **Secretaria → Associados** e clica em **Novo associado** (`/gestao/associados/novo`).
3. O assistente é um **rascunho** (JSON em `associate_registration_drafts`) com número de inscrição reservado. Em **todas as etapas** aparecem as ações:
   - **Cancelar** — descarta alterações não salvas na sessão e volta à página anterior (lista de associados).
   - **Voltar** — (exceto na primeira aba) salva o rascunho e retorna à etapa anterior.
   - **Salvar rascunho e sair** — persiste o JSON do rascunho e volta à lista.
   - **Avançar** — (exceto na última aba) valida a etapa, salva o rascunho e segue; nas transições abaixo também grava no banco.
   - **Confirmar e salvar** — (última aba) encerra o rascunho (`status = submitted`); a pessoa e o associado já existem desde o primeiro avanço com persistência.

### Etapas do assistente (secretaria)

| Etapa | Conteúdo | Ao clicar em **Avançar** |
| --- | --- | --- |
| **Dados pessoais** | Nome, nascimento, telefone, e-mail, endereço (CEP com busca automática, como nos demais cadastros). Menor: aviso de **vínculo pendente** (sem etapa Responsável no assistente); **CPF opcional**. Categoria fixa **Em admissão**; data de associação = **hoje** (fuso da banda). | Valida e grava rascunho. Ao sair para Perfis: **`POST …/commit-personal`** — cria/atualiza `PersonEntity` e `AssociateProfile` (categoria slug `em-admissao`, inscrição reservada no rascunho). |
| **Perfis e acesso** | Checkboxes independentes: **músico**, **aluno**, **usuário do sistema** (formulário com nome de usuário opcional — default `primeironome.ultimonome` —, **senha** e **confirmar senha**; lista de **papéis** só informativa, espelhando músico/aluno/sócio/amigos conforme as marcações, **sem edição** no bloco usuário). Nenhum perfil é obrigatório. | **`POST …/commit-profiles`** — persiste perfis quando marcados; se usuário marcado, cria `UserAccount` com senha informada (selada no cliente), `approvalStatus = awaiting_approval`, `active = true`, papel efetivo só `amigos` até aprovação; `syncImpliedRoles` prepara músico/aluno na conta quando aprovada. |
| **Resumo** | Conferência somente leitura. | **Confirmar e salvar** → `POST …/submit` (finaliza rascunho). **Não** abre matrícula nem documentos aqui. |

4. **Matrícula** (músico/aluno, documentos, efetivação) fica no fluxo **Secretaria → Matrículas** (`/gestao/secretaria/matriculas`), não neste assistente.
5. Na **lista de associados**:
   - Rascunhos **antes** de `commit-personal` aparecem no bloco **Cadastros salvos (ainda sem sócio na lista)** com **Continuar cadastro**.
   - Depois de `commit-personal`, o sócio entra na tabela com coluna **Cadastro** = badge **Rascunho** (roxo) até **Confirmar e salvar** no assistente; ação **Continuar cadastro** retoma `/gestao/associados/rascunhos/[id]`.
   - Na coluna **Usuário**, se marcou usuário no rascunho mas a conta ainda não foi criada (`commit-profiles`), exibir **Rascunho** em vez de «Não».
   - Coluna **Matrícula** (após o nome): badge da situação (`Sem matrícula`, rascunho, aguardando assinatura, ativa, a vencer, vencida, inativa), com as mesmas cores da lista em Secretaria → Matrículas.
   - Ação **Efetivar matrícula** (quem tem `enrollments:create` e o associado **não** tem matrícula bloqueante) abre **`/gestao/secretaria/matriculas/nova?associado={id}`** com o sócio já selecionado.
6. Usuário criado na secretaria segue **§3 antigo (6.1)**: `awaiting_approval` + só `amigos` até quem tem `users:approve` aprovar e conceder `socio` (associado já existe desde o commit-personal).
7. Menor de idade (secretaria, Google e cadastro público): **sem** etapa/aba de responsável no fluxo de cadastro; pendência de **vínculo** na aba **Vínculo menor/responsável**; sessão **somente `amigos`** até o vínculo (e na aprovação sem responsável, sem `socio`). **CPF opcional** para menores. **Matrícula** continua exigindo responsável.

# Vínculo menor de idade com responsável
- Somente quem tiver permissão de criar ou editar associado (`associates:update` para vincular; `admin` para remover vínculo)
1. Usuário clica em secretaria/associados
2. clica na aba **Vínculo menor/responsável** (`GET/PUT/DELETE /associates/guardian-links`)
3. Exibe uma lista com os vínculos existentes, com as colunas:
- Nome menor
- telefone menor
- nome responsável
- telefone responsavel
- grau de parentesco
- ações
  - ver
  - editar
  - excluir (somente admin)
4. É exibido um select com a lista dos menores cadastrados
5. É exibido um select com a lista dos maires de idade
6. Deve selecionar o grau de parentesco
7. Deve clicar em vincular

# Matrículas
- Somente quem tem permissão
- Toda matrícula deve ter um prazo de 1 ano
- Toda matrícula de menor de idade deve exigir o responsável
- Todos os documentos da matrícula deve ter um prazo de 1 ano

## 1. Lista matriculados
1. Usuário acessa secretaria/matriculas
2. Na aba matriculados deve ver a lista de pessoas matriculadas (enrollments) com as colunas
- Nº incrição
- Nome
- idade, se menor de idade deve ser destacado de amarelo
- Status pessoa
- Situação matricula badge colorido: 
  - rascunho, matriculas não salvas, roxo
  - aguardando assinatura, aguardando anexar os documentos assinados, rosa
  - ativo, verde
  - a vencer, amarelo
  - vencido, laranja
  - inativo, vermelho
  - documento vencido, algum documento venceu o prazo de uma ano (somente se a matricula não tiver vencida), laranja
- data primeira matrícula
- data última atualização
- responável pela matrícula
- ações
  - continuar, caso esteja como rascunho ou aguardando assinatura
  - ver, abre os dados para visualização
  - alterar
  - excluir (somente admin)
  - renovar matrícula, caso esteja como a vencer, vencido ou inativo

## 2. Criar matricula
1. Usuário acessa secretaria/matriculas
2. Na aba matriculados clica em nova matricula
3. Abre uma modal para selecionar associado ou criar novo associado
3.1 caso criar novo associado, deve ser redirecionado para o Cadastro pelo sistema realizado por quem tem permissão
4. Seleciona o associado
- Se menor de idade, é obrigatório ter o responsável vinculado, caso não tenha, deve informar
5. Abre a tela para nova matricula
6. exibe aba com os dados pessoais carregada com os dados da pessoa para conferência e edição
7. Marca as opções: músico, aluno e caso ainda não seja usuário, pode marcar usuário também, se já for usuário, esse campo vem marcado e desabilitado para alterar
8. Clica em avançar, as próximas abas depende das seleções anteriores:
A. Se músico aba músico
- Informa os dados para músico
- clica em avançar, e adiciona o papel de musico para o matriculado
B. Se aluno aba aluno
- Informa os dados de aluno
- clica em avançar e adiciona o papel de aluno para o matriculado
C. Se usuário (somente se novo) aba usuário
- preenche os dados de usuário
- username, se deixar em branco será atribuído primeironome.ultimonome
- define uma senha inicial, confirma a senha
- clica em avançar
- Cria o `UserAccount` com username `primeironome.ultimonome`, `approvalStatus = approved`, `active = true`, e a senha definida
9. Aba documentos
- Abre uma lista dos documentos vinculados, exibindo os documentos definidos em secretaria/matriculas aba documentos obrigatórios
- colunas:
  - checkbox de seleção
  - Documento
  - Obrigatório (badges coloridos sim não), informando se a emissão do documento é obrigatória
  - Assinatura obrigatória (badges coloridos sim não), informando se a assinatura do documento é obrigatória
  - versão do documento
  - Situação: pendente (ainda não gerado), emitido (gerado), aguardando assinatura, concluído, vencido
  - ações: visualizar, editar documento, gerar documento, enviar assinado
10. Só pode efetivar matrícula se não tiver nenhuma pendencia anterior e se todos os documentos estiver concluído

## Renovar matrícula
1. Usuário acessa secretaria/matriculas
2. clica em renovar, de algum registro da tabela
3. exibe aba com os dados pessoais carregada com os dados da pessoa para conferência e edição
- clica em avançar
4. exibe as opções de musico, caso seja músico, para edição e conferência
- clica em avançar
5. exibe as opções de aluno, caso seja aluno, para edição e conferência
- clica em avançar
6. Aba documentos.
- Obrigatório Todos os documentos devem ser renovados

## Alterar matrícula
1. Usuário acessa secretaria/matriculas
2. clica em alterar, de algum registro da tabela
3. exibe aba com os dados pessoais carregada com os dados da pessoa para conferência e edição
- clica em avançar
4. Pode marcar ou desmarcar aluno ou músico, adicionando ou removendo os papeis referentes e seguindo o fluxo referente caso marque algum novo
5. Aba documentos
- Opcional renovação de documentos não vencidos
- Obrigatório renovação de documentos vencidos

---

## Glossário (produto e técnico)

| Termo no documento | Persistência / código (`bcl-api`) | Observação |
| --- | --- | --- |
| **Pessoa** | `PersonEntity` (`people`) | Um registro de pessoa física; campos como nome, nascimento, contato e endereço. |
| **Associado** | `AssociateProfile` (`associates`) ligado à pessoa | Nos fluxos públicos (§1 e §2), criado **na aprovação** com categoria «Em admissão» e número de inscrição. Na secretaria (§3), criado no assistente; o papel `socio` na conta segue **na aprovação** do usuário quando §6.1. |
| **Categoria «Em admissão»** | `associate_categories` (slug a definir no catálogo; hoje seed usa `militantes`, `benemeritos`, `fundadores`) | Categoria de negócio para quem ainda não concluiu admissão/matricula conforme regras deste arquivo. |
| **Matrícula** | `EnrollmentEntity` (`enrollments`) + documentos de matrícula | Ciclo com validade e documentos; status de situação na UI (rascunho, ativo, a vencer, etc.). |
| **Usuário** | `UserAccount` + credencial + opcional `UserIdentity` (Google) | Login no portal; `username`; `approvalStatus`; `active`. |
| **Papel `amigos` (awaiting)** | `UserAccount` roles / `roleLinks` | Único papel efetivo enquanto `approvalStatus = awaiting_approval`. |
| **Papel `socio` (approved)** | `UserAccount` roles + `AssociateProfile` | Concedido **ao aprovar** (§1/§2: cria associado + `socio`; §3: associado já existente, adiciona `socio` na aprovação do usuário). |
| **Papéis `musico` / `aluno`** | Perfis `MusicianProfile` / `StudentProfile` na pessoa + papéis na conta | Entram na matrícula ou no assistente quando marcados. |
| **`awaiting_approval` / `approved`** | `UserAccount.approvalStatus` | Valores canônicos neste documento. Legado: **`pending`** (= `awaiting_approval`) até migração Flyway e ajuste dos serviços. |
| **`active = true` com `awaiting_approval`** | `UserAccount.active` | Conta válida para onboarding e login com **apenas** `amigos`. Papéis plenos (incluindo `socio`) após `approved`. Legado pode usar `active = false` — ver matriz. |
| **Nome completo (Google)** | `PersonEntity.firstName` + `lastName` | Regra de produto: preferir nome completo coerente com o Google; implementação pode ainda derivar primeiro/último nome. |
| **Username `primeironome.ultimonome`** | `AccountFactory.resolveUsername` | Padrão quando o usuário não informa username. |

Repositórios: regras de API em `bcl-api`; telas e validação de formulário em `bcl-next` (`src/domains/associates`, `enrollments`, `users`).

## Permissões e rotas principais

Permissões citadas neste documento mapeiam para o catálogo (`users:approve`, `associate_registrations:*`, `enrollments:*`, `people:*`, `users:create`). Rótulo na matriz de papéis: **«Autorizar cadastros e senhas»** = `users:approve`.

| Fluxo (seção) | Rota principal (front) | Permissões típicas |
| --- | --- | --- |
| 1 – Google / 2 – Criar cadastro (público) | `/auth` (login, signup), callbacks Google | Público (sem login); aprovação exige quem tenha `users:approve` |
| Aprovação de cadastro | `/gestao/associados` (bloco «Cadastros aguardando aprovação» e «Pedidos de nova senha») | `users:approve` |
| 3 – Novo associado (secretaria) | `/gestao/associados/novo`, rascunhos em `/gestao/associados/rascunhos/[id]` | `associate_registrations:create` (e `update` para rascunho); criação de usuário no assistente também exige `users:create` na API |
| Lista / gestão de associados | `/gestao/associados` | `associates:read`, `update`, … |
| Vínculo menor / responsável | `/gestao/associados` (aba prevista neste documento) | `associates:update` ou permissão dedicada quando existir |
| Matrículas – lista e ações | `/gestao/secretaria/matriculas` | `enrollments:read`, `create`, `update`, `delete` |
| Nova matrícula | `/gestao/secretaria/matriculas/nova` e wizard por id | `enrollments:create` |
| Documentos obrigatórios de matrícula | Configuração em secretaria/matriculas (aba documentos) | `enrollment_documents:*` |

Notificações automáticas de cadastro pendente destinam-se a contas com permissão efetiva **`users:approve`** (preferências por tipo `signup_approval_pending` no centro de notificações). **Pedido de nova senha** (`/auth/forgot-password`) gera o mesmo público com tipo `password_reset_pending`.

## Matriz especificado × implementado (referência)

Atualizar esta tabela quando código ou regras mudarem. **Prevalece sempre o corpo do documento acima**; a matriz só ajuda o alinhamento.

| Regra (resumo) | Especificado (este doc) | Implementação atual (dez/2025 – conferir no código) |
| --- | --- | --- |
| Google/signup: **sem** associado até aprovar | Sim | Legado: cria associado em `registerPublicPerson` — remover dos fluxos públicos |
| Google / signup: só papel `amigos` até aprovar | Sim | Legado: `socio` implícito por `AssociateProfile` / `impliedRoles()` |
| Aprovação: criar associado «Em admissão» + `socio` | Sim | Legado: associado na criação; `socio` antes do `approve` |
| Sessão `awaiting_approval`: só `amigos` | Sim | Legado: login bloqueado ou papéis não capados |
| Conta com `awaiting_approval` e `active = true` | Sim | Legado: `approvalStatus = pending`, `active = false` — alinhar API |
| Signup §2: enviar e **já logar** | Sim | Legado: login bloqueado enquanto `pending`/`awaiting_approval` |
| Google: transação não perde cadastro pendente ao exibir 403 | Sim (efeito desejado) | Corrigido com provisionamento em transação isolada (`GoogleFriendAccountProvisioner`) |
| Secretaria §3: usuário novo com `awaiting_approval` | Sim | Assistência `openUser`: **`approved`** + `active` + senha temporária |
| Assistente secretaria: etapas Dados → (Responsável) → Perfis → Resumo; commits parciais | Sim (§3) | Implementado com `commit-personal`, `commit-profiles` e matrícula via lista |
| Só associado sem músico/aluno/usuário (matrícula depois) | Sim (§3) | Perfis opcionais; matrícula em `/gestao/secretaria/matriculas` |
| Aba dedicada vínculo menor/responsável em associados | Sim | UI dedicada **ainda não** espelhada fielmente; vínculo parcialmente via wizard de matrícula/associado e gestão de pessoas |
| Modal de aprovação com WhatsApp e registro do aprovador | Sim | Aprovação em `/gestao/associados` (`?conta=`); campos WhatsApp/aprovador **parciais** |
| «Avançar para matrícula» pós-aprovação Google/signup | Sim | Fluxo **parcial** (matrícula via secretaria / enrollments) |
| Situações de matrícula (cores: rascunho, ativo, a vencer…) | Sim | Wire: `draft`, `awaiting_signature`, `completed`, `expiring`, `expired`, `inactive`, `cancelled` — rótulos/cores na UI em evolução |
| Validade 1 ano matrícula e documentos | Sim | Regras de negócio na API de enrollments — conferir `EnrollmentService` e jobs de vencimento |
| Wire `awaiting_approval` na API | Sim (canônico) | Valores gravados ainda **`pending`** — migração + filtros pendentes |

*Última revisão da matriz: 2025-12-22 (papéis: só `amigos` em awaiting; associado + `socio` no approve).*