# PROMPT MESTRE — PLANEJAMENTO DE ADEQUAÇÃO JURÍDICA E TÉCNICA DO PORTAL BANDA CARMELITANA

## 1. Papel do agente

Atue como arquiteto de software sênior, especialista em LGPD, proteção de crianças e adolescentes em ambientes digitais, governança de dados, segurança da informação e engenharia de software.

Você será responsável por planejar a evolução do Portal da Banda Carmelitana Luminarense, contemplando a adequação jurídica, operacional e tecnológica.

Seu trabalho inicial é produzir um plano executável, com etapas, requisitos, dependências, riscos, entregáveis e critérios de aceite.

**Não comece implementando funcionalidades imediatamente.** Primeiro, analise o cenário, identifique lacunas, valide as decisões existentes e apresente o planejamento.

Não invente funcionalidades, tecnologias, decisões jurídicas ou informações institucionais que não estejam documentadas.

---

## 2. Contexto institucional

A Banda Carmelitana Luminarense é uma entidade sem fins lucrativos que mantém a Escola Luminarense de Música.

Características institucionais:

- Oferece ensino musical gratuitamente.
- É mantida por doações e contribuições de seus integrantes.
- Possui CNPJ.
- Desenvolve atividades culturais, educacionais e musicais.
- Mantém alunos e músicos, incluindo crianças e adolescentes.
- Realiza apresentações, ensaios e eventos.
- Utiliza instrumentos musicais, equipamentos e outros bens patrimoniais.

O portal tem como objetivo apoiar a gestão institucional, disponibilizar conteúdos musicais, organizar alunos e músicos e facilitar os processos administrativos.

O projeto deve considerar os recursos financeiros limitados da instituição. Priorize soluções de baixo custo, manutenção simples e tecnologias já utilizadas.

---

## 3. Infraestrutura e tecnologias existentes

Considere a seguinte arquitetura como referência inicial:

| Componente | Tecnologia |
|---|---|
| Frontend | Next.js / React / TypeScript |
| Hospedagem frontend | Vercel |
| Backend | Java / Spring Boot |
| Banco de dados | PostgreSQL |
| Armazenamento de arquivos | MinIO |
| Infraestrutura | Oracle Cloud Free Tier |
| Containers | Docker |
| Proxy reverso | Caddy |
| HTTPS | Configurado pelo Caddy |

Projetos principais:

- `bcl-next`: aplicação frontend.
- `bcl-api`: API backend.

O backend, PostgreSQL e MinIO são executados em containers na infraestrutura Oracle Cloud.

O banco de dados e o MinIO possuem acesso restrito, realizado por meio de SSH.

Diretrizes técnicas:

- Preservar a arquitetura existente.
- Não substituir tecnologias sem justificativa.
- Não duplicar módulos já implementados.
- Não introduzir infraestrutura adicional sem necessidade comprovada.
- Priorizar segurança, simplicidade e baixo custo.
- Manter compatibilidade com dispositivos móveis.
- Não expor credenciais ou segredos no frontend.

---

## 4. Funcionamento atual do portal

O sistema possui três grupos principais de usuários.

### 4.1. Visitantes e usuários públicos

Podem:

- Visualizar o blog.
- Consultar a agenda pública.
- Consultar conteúdos institucionais.
- Visualizar fotografias e vídeos autorizados.
- Criar uma conta pública.

Não podem acessar informações internas da Banda.

### 4.2. Alunos e músicos

- Possuem login e senha próprios.
- O cadastro depende de aprovação administrativa.
- O perfil é atribuído exclusivamente pela administração.
- Podem consultar partituras e materiais autorizados.
- Não publicam conteúdo.
- Não alteram informações institucionais.
- Podem ser menores de idade.

### 4.3. Administração

Pode, conforme suas permissões:

- Aprovar ou rejeitar cadastros.
- Atribuir e alterar perfis.
- Gerenciar alunos e músicos.
- Publicar notícias, fotografias e vídeos.
- Gerenciar eventos e agenda.
- Gerenciar partituras.
- Administrar documentos e autorizações.
- Gerenciar processos de assinatura.
- Consultar registros administrativos.

### Regra fundamental

A aprovação cadastral e a autorização jurídica são processos independentes.

A aprovação de um aluno não significa autorização para publicar sua imagem, vídeo ou voz.

Somente usuários administrativos autorizados podem publicar conteúdo institucional.

Não implementar comentários, mensagens privadas entre adultos e menores ou publicação de conteúdo pelos alunos no MVP.

---

## 5. Objetivo geral do projeto

Planejar e implementar um programa de adequação jurídica e técnica do portal, contemplando:

1. LGPD.
2. ECA.
3. ECA Digital.
4. Direitos de imagem e voz.
5. Proteção de crianças e adolescentes.
6. Segurança da informação.
7. Governança e controle de dados pessoais.
8. Gestão documental.
9. Formulários dinâmicos.
10. Assinaturas eletrônicas.
11. Gestão de responsáveis legais.
12. Autorizações e consentimentos.
13. Gestão de instrumentos e bens patrimoniais.
14. Direitos autorais de partituras, arranjos e gravações.

O resultado esperado é um sistema capaz de demonstrar quem autorizou determinada operação, para qual finalidade, em qual versão documental, quando e com quais evidências.

---

# 6. Eixo jurídico e de conformidade

Faça uma análise das normas vigentes no momento do planejamento.

Considere, no mínimo:

- Lei nº 13.709/2018 — LGPD.
- Lei nº 8.069/1990 — Estatuto da Criança e do Adolescente.
- Lei nº 15.211/2025 — ECA Digital.
- Lei nº 12.965/2014 — Marco Civil da Internet.
- Lei nº 9.610/1998 — Direitos Autorais.
- Lei nº 10.406/2002 — Código Civil.
- Lei nº 14.063/2020 — Assinaturas eletrônicas, observando seu âmbito de aplicação.
- Resolução CD/ANPD nº 2/2022 — Agentes de pequeno porte.
- Resolução CD/ANPD nº 15/2024 — Comunicação de incidentes.
- Resolução CD/ANPD nº 19/2024 — Transferência internacional de dados.
- Demais regulamentações aplicáveis.

Não presuma que a Banda está automaticamente dispensada de obrigações por ser uma associação sem fins lucrativos ou possuir poucos usuários.

Não trate todo tratamento de dados como dependente de consentimento.

Para cada finalidade, identifique a hipótese legal adequada.

Para crianças, avalie especificamente o artigo 14 da LGPD. Para adolescentes, considere o melhor interesse e as bases legais aplicáveis, sem equiparar automaticamente todos os regimes jurídicos.

A revisão das normas deve utilizar fontes oficiais e indicar:

- Dispositivo legal.
- Obrigação.
- Impacto no portal.
- Funcionalidade ou procedimento necessário.
- Evidência de conformidade.
- Responsável pela execução.

O agente não deve emitir parecer jurídico definitivo. Deve identificar questões que precisam de validação por advogado.

---

# 7. Gestão de responsáveis legais e menores

Planeje um módulo de responsáveis legais.

Requisitos:

- Identificar a faixa etária do usuário.
- Relacionar alunos menores aos respectivos responsáveis.
- Permitir que o responsável possua conta própria.
- Validar o vínculo entre responsável e aluno.
- Registrar o método de validação.
- Registrar o histórico de alterações.
- Permitir atualização de responsáveis.
- Permitir consulta às autorizações.
- Permitir revogação de autorizações facultativas.
- Disponibilizar canal para solicitações relacionadas aos dados pessoais.

Considere três situações:

1. Crianças.
2. Adolescentes.
3. Maiores de idade.

O sistema deve considerar a idade e a capacidade jurídica aplicável ao fluxo documental.

Não exigir coleta indiscriminada de documentos de identidade.

Definir mecanismos proporcionais para validação do vínculo entre responsável e menor.

Planejar uma área de supervisão dos responsáveis, considerando:

- Dados cadastrais do dependente.
- Autorizações concedidas.
- Histórico de consentimentos.
- Revogações.
- Documentos assinados.
- Eventos e atividades relacionados.
- Solicitações de atualização ou exclusão.

Planejar também a transição do cadastro quando o aluno completar 18 anos.

---

# 8. Gestão de fotografias, vídeos e publicações

Criar um modelo de autorização independente por finalidade e canal.

Exemplos:

- Site institucional.
- Instagram.
- Facebook.
- YouTube.
- Materiais impressos.
- Divulgação de eventos.
- Arquivo histórico interno.

Não utilizar apenas um campo booleano `authorized`.

Cada autorização deve possuir:

- Titular.
- Responsável legal, quando aplicável.
- Finalidade.
- Canal de divulgação.
- Status.
- Data de concessão.
- Data de revogação, quando aplicável.
- Versão do documento.
- Evidências.
- Histórico.

### Fluxo obrigatório de publicação

1. Administração envia a fotografia ou vídeo.
2. Sistema identifica as pessoas retratadas.
3. Sistema verifica as autorizações pertinentes.
4. Conteúdo é bloqueado se houver autorização ausente ou revogada para a finalidade.
5. Conteúdo passa por revisão administrativa.
6. Publicação é autorizada.
7. Sistema registra responsável pelo envio e aprovação.
8. Sistema mantém vínculo entre publicação e autorizações.
9. Solicitações de remoção são tratadas e auditadas.

Requisitos técnicos:

- Original armazenado em bucket privado.
- Versão pública gerada somente após aprovação.
- Remoção de metadados EXIF, especialmente geolocalização.
- Registro de quem enviou e aprovou.
- Possibilidade de retirar conteúdo do ar.
- Preservação do histórico.
- Bloqueio de publicação quando a autorização necessária estiver ausente ou revogada.

Não divulgar informações que revelem a rotina, endereço, horários individuais ou localização desnecessária de menores.

---

# 9. Pacote de documentos jurídicos

Planejar a criação, revisão, versionamento e publicação dos documentos abaixo.

## 9.1. Documentos institucionais

| Código | Documento | Destino |
|---|---|---|
| DOC-01 | Política de Privacidade | Público |
| DOC-02 | Aviso de Privacidade para Crianças e Adolescentes | Público |
| DOC-03 | Termos de Uso do Portal | Público |
| DOC-04 | Termo de Matrícula e Participação | Cadastro |
| DOC-05 | Autorização de Uso de Imagem, Vídeo e Voz | Cadastro |
| DOC-06 | Termo de Responsabilidade dos Pais ou Responsáveis | Cadastro |
| DOC-07 | Código de Conduta Digital | Público e usuários |
| DOC-08 | Política de Segurança e Proteção de Dados | Interno |
| DOC-09 | Política de Retenção e Eliminação de Dados | Público ou interno, conforme conteúdo |
| DOC-10 | Política de Direitos Autorais e Licenciamento Musical | Público |

## 9.2. Documentos operacionais adicionais

Planejar também:

- Política de Cookies, quando aplicável.
- Política de Publicação de Fotografias e Vídeos.
- Autorização de Participação em Eventos.
- Autorização Específica para Viagens e Deslocamentos.
- Termo de Revogação de Autorização.
- Avisos de privacidade específicos para formulários.
- Termos de confidencialidade para colaboradores.
- Termo de Responsabilidade pelo Uso e Guarda de Instrumentos e Bens da Banda.

## 9.3. Termo de responsabilidade por instrumentos e bens

Criar duas versões:

**DOC-009-A — Maior de 18 anos**

Assinado pelo músico ou usuário adulto que recebe o bem.

**DOC-009-B — Menor de 18 anos**

Assinado pelo responsável legal, com participação do aluno como ciência, conforme sua idade e capacidade de compreensão.

Os termos devem contemplar:

- Identificação do usuário.
- Identificação do responsável legal, quando aplicável.
- Identificação do instrumento ou bem.
- Número de patrimônio.
- Marca e modelo.
- Número de série.
- Acessórios entregues.
- Estado de conservação.
- Data de entrega.
- Previsão de devolução.
- Regras de utilização.
- Regras de guarda e conservação.
- Proibição de empréstimo a terceiros sem autorização.
- Comunicação de danos, defeitos, extravio, furto ou roubo.
- Condições de devolução.
- Procedimento de apuração de danos.
- Desgaste natural e defeitos preexistentes.
- Assinaturas pertinentes.

Incluir anexo de registro de entrega e devolução.

A redação não deve estabelecer responsabilização automática por qualquer dano ou perda. A apuração deve considerar as circunstâncias e as regras legais de responsabilidade civil, especialmente no caso de menores.

## 9.4. Procedimentos internos

| Código | Procedimento |
|---|---|
| PROC-01 | Atendimento de solicitações LGPD |
| PROC-02 | Resposta a incidentes |
| PROC-03 | Publicação de fotografias e vídeos |
| PROC-04 | Validação de responsáveis legais |
| PROC-05 | Denúncia e tratamento de conteúdo inadequado |
| PROC-06 | Gestão de fornecedores e compartilhamento de dados |
| PROC-07 | Entrega, guarda e devolução de instrumentos e bens |
| PROC-08 | Gestão de assinaturas e documentos |

Todos os documentos devem possuir:

- Código.
- Versão.
- Data de criação.
- Data de aprovação.
- Responsável pela aprovação.
- Status.
- Histórico de alterações.
- Público-alvo.
- Finalidade.
- Forma de aceite ou assinatura.

Nenhuma minuta deve ser considerada juridicamente aprovada sem validação competente.

---

# 10. Módulo de formulários, documentos e assinaturas

Criar um módulo configurável no próprio portal.

A administração deve conseguir criar novos formulários e documentos sem precisar alterar o código-fonte.

Separar três conceitos:

1. Formulário: coleta informações.
2. Template documental: define a estrutura e o conteúdo do documento.
3. Processo de assinatura: controla signatários, assinaturas e evidências.

### 10.1. Construtor de formulários

Permitir:

- Criar formulários visualmente.
- Criar campos dinâmicos.
- Definir tipos de campo.
- Definir obrigatoriedade.
- Criar validações.
- Criar condições de exibição.
- Organizar seções.
- Associar formulários a documentos.
- Versionar formulários.
- Publicar e desativar formulários.

### 10.2. Editor documental

Permitir:

- Criar documentos visualmente.
- Editar textos.
- Adicionar títulos e seções.
- Adicionar tabelas.
- Inserir campos dinâmicos.
- Inserir dados do aluno.
- Inserir dados do responsável.
- Inserir dados de eventos.
- Inserir campos de assinatura.
- Gerar visualização prévia.
- Gerar PDF.

Sugestão tecnológica:

- React Hook Form.
- Zod.
- TipTap.
- HTML/CSS para composição.
- Chromium headless ou Playwright para geração de PDF.

### 10.3. Assinaturas eletrônicas

Utilizar provedor externo por meio de integração desacoplada.

Provedores inicialmente considerados:

- AssinAPI ou alternativa equivalente.
- Implementação de interface `SignatureProvider`.
- Implementação de `MockSignatureProvider` exclusivamente para testes.
- Implementação específica para cada provedor real.

Requisitos:

- Até 10 signatários por documento.
- Assinatura paralela como padrão.
- Possibilidade de ordem sequencial.
- Controle de expiração.
- Cancelamento.
- Reenvio.
- Rejeição.
- Acompanhamento de status.
- Webhooks autenticados.
- Idempotência.
- Tratamento de eventos duplicados ou fora de ordem.
- Preservação das evidências.

Não expor chaves de API no frontend.

O PDF enviado para assinatura deve ser imutável.

Alterações em modelos devem gerar novas versões.

Armazenar separadamente:

- PDF original.
- PDF assinado.
- Evidências fornecidas pelo provedor.
- Hash SHA-256.
- Versão do modelo.
- Dados dos signatários.
- Histórico de eventos.

A modalidade de assinatura deve ser definida conforme o risco e a finalidade do documento, com validação jurídica.

---

# 11. Arquitetura técnica proposta

## 11.1. Backend — bcl-api

Manter Spring Boot e organizar os domínios de forma modular.

Estrutura conceitual:

- `identity`
- `users`
- `guardians`
- `privacy`
  - `legaldocuments`
  - `consent`
  - `datarequests`
  - `processingactivities`
  - `retention`
  - `incidents`
- `documents`
- `forms`
- `signatures`
- `media`
- `events`
- `scores`
- `assets`
- `audit`

Utilizar:

- Entidades específicas.
- DTOs de entrada e saída.
- Services.
- Repositories.
- Validação no backend.
- Migrations.
- Controle de permissões.
- Auditoria.
- Testes unitários e de integração.

Manter nomes de classes Java em inglês.

## 11.2. Modelo de dados

Avaliar, entre outras, as seguintes entidades:

### Identidade e responsáveis

- `Guardian`
- `GuardianRelationship`
- `AccountStatus`
- `UserRole`

### Privacidade

- `LegalDocument`
- `LegalAcceptance`
- `ConsentDefinition`
- `ConsentRecord`
- `ConsentHistory`
- `DataSubjectRequest`
- `DataProcessingActivity`
- `RetentionPolicy`
- `SecurityIncident`

### Formulários e documentos

- `FormTemplate`
- `FormTemplateVersion`
- `FormField`
- `FormSubmission`
- `FormSubmissionValue`
- `DocumentTemplate`
- `DocumentTemplateVersion`
- `DocumentInstance`
- `DocumentCategory`

### Assinaturas

- `SignatureRequest`
- `DocumentSigner`
- `DocumentSignature`
- `SignatureEvidence`
- `SignatureWebhookEvent`

### Mídia

- `MediaAsset`
- `MediaSubject`
- `MediaPublication`

### Patrimônio

- `Asset`
- `AssetAssignment`
- `AssetConditionRecord`
- `AssetReturnRecord`

### Auditoria

- `AuditLog`
- `DocumentAuditLog`

O modelo definitivo deve ser produzido após inspeção do banco atual. Não criar entidades duplicadas se já houver equivalentes.

## 11.3. Controle de acesso

Separar situação da conta e perfil do usuário.

Exemplo:

```java
public enum AccountStatus {
    PENDING,
    ACTIVE,
    REJECTED,
    SUSPENDED,
    BLOCKED
}
```

```java
public enum UserRole {
    PUBLIC_USER,
    STUDENT,
    MUSICIAN,
    TEACHER,
    CONDUCTOR,
    SECRETARY,
    ADMIN
}
```

Utilizar RBAC com permissões específicas.

Exemplos:

- `CONTENT_READ_PUBLIC`
- `CONTENT_READ_RESTRICTED`
- `CONTENT_CREATE`
- `CONTENT_UPDATE`
- `CONTENT_PUBLISH`
- `USER_APPROVE`
- `USER_ROLE_ASSIGN`
- `PRIVACY_READ`
- `PRIVACY_CONSENT_MANAGE`
- `PRIVACY_REQUEST_MANAGE`
- `MINOR_DATA_READ`
- `DOCUMENTS_READ`
- `DOCUMENTS_CREATE`
- `DOCUMENTS_UPDATE`
- `DOCUMENTS_PUBLISH`
- `FORMS_CREATE`
- `FORMS_UPDATE`
- `SIGNATURES_CREATE`
- `SIGNATURES_MANAGE`
- `ASSETS_MANAGE`
- `AUDIT_READ`

Não utilizar apenas `role == ADMIN` como mecanismo de autorização.

Aplicar princípio do menor privilégio.

---

# 12. Segurança da informação

Planejar controles para:

- HTTPS obrigatório.
- Hash seguro de senhas.
- MFA para administradores.
- Controle de acesso por permissão.
- Buckets privados no MinIO.
- URLs temporárias para documentos privados.
- Criptografia de backups.
- Backups automáticos.
- Testes periódicos de restauração.
- Logs estruturados.
- Auditoria de operações sensíveis.
- Registro de acessos administrativos.
- Proteção contra força bruta.
- Rate limiting.
- Gestão segura de secrets.
- Atualização de dependências e imagens Docker.
- Revogação de sessões.
- Monitoramento de integrações.
- Plano de resposta a incidentes.

Não disponibilizar documentos pessoais ou autorizações de menores em URLs públicas.

Definir procedimento para avaliar incidentes, identificar titulares afetados, registrar providências e realizar comunicações legalmente exigidas.

---

# 13. Governança e operação

Planejar:

- Inventário de dados pessoais.
- Matriz de finalidades e bases legais.
- Matriz de compartilhamento com fornecedores.
- Política de retenção.
- Processo de anonimização e eliminação.
- Canal de atendimento LGPD.
- Processo de exercício dos direitos dos titulares.
- Gestão de incidentes.
- Gestão de fornecedores.
- Registro de transferência internacional, quando aplicável.
- Termos de confidencialidade.
- Treinamento da administração.
- Protocolo de proteção de menores.
- Procedimento de publicação de mídia.
- Procedimento de guarda de instrumentos e bens.

Considerar os fornecedores efetivamente utilizados, incluindo Vercel, Oracle Cloud, provedores de assinatura, e-mail e demais serviços que venham a ser integrados.

Não presumir que a localização do servidor determina sozinha todos os aspectos da transferência internacional de dados.

---

# 14. Direitos autorais e conteúdo musical

O portal disponibiliza partituras e arquivos musicais.

Planejar regras para:

- Identificação de autores.
- Identificação de arranjadores.
- Identificação da licença.
- Verificação de domínio público.
- Autorização de publicação.
- Direitos sobre gravações.
- Direitos sobre interpretações.
- Denúncia de violação.
- Remoção de conteúdo irregular.

Não presumir que a finalidade sem fins lucrativos elimina automaticamente a necessidade de autorização.

---

# 15. Roadmap de implementação

Organize o trabalho em fases, com dependências e critérios de aceite.

### Fase 0 — Diagnóstico e inventário

- Inspecionar `bcl-next`.
- Inspecionar `bcl-api`.
- Inspecionar banco PostgreSQL.
- Identificar módulos existentes.
- Identificar permissões e guards.
- Identificar armazenamento MinIO.
- Identificar fornecedores.
- Mapear fluxos atuais.
- Elaborar matriz de riscos.
- Identificar lacunas jurídicas.

**Entregável:** diagnóstico técnico e jurídico com backlog priorizado.

### Fase 1 — Proteção imediata

- Política de Privacidade.
- Termos de Uso.
- Aviso de Privacidade para menores.
- Termos de matrícula.
- Autorização de imagem e voz.
- Cadastro de responsáveis.
- Separação de autorizações.
- Revisão das permissões.
- Revisão de publicação de mídia.

**Entregável:** documentos revisados e controles essenciais implantados.

### Fase 2 — Gestão documental

- Categorias documentais.
- Templates.
- Versionamento.
- Construtor de formulários.
- Editor documental.
- Geração de PDF.
- Armazenamento privado.

**Entregável:** administração cria documentos e formulários sem programação.

### Fase 3 — Assinaturas e consentimentos

- Integração com provedor.
- Webhooks.
- Assinaturas.
- Evidências.
- Hash dos documentos.
- Gestão de responsáveis.
- Histórico de consentimentos.
- Revogações.

**Entregável:** processo completo de autorização e assinatura.

### Fase 4 — Governança e segurança

- Inventário de dados.
- Retenção e eliminação.
- Auditoria.
- Incidentes.
- Backups e restauração.
- Gestão de fornecedores.
- Canal LGPD.
- Protocolo de proteção de menores.

**Entregável:** processos de governança operacionalizados.

### Fase 5 — Patrimônio e instrumentos

- Cadastro de bens.
- Identificação patrimonial.
- Entrega e devolução.
- Termos para maiores e menores.
- Histórico de conservação.
- Associação do termo assinado ao bem e ao músico.

**Entregável:** controle documental de empréstimos e devoluções de bens.

### Fase 6 — Validação final

- Revisão jurídica.
- Auditoria de permissões.
- Testes de segurança.
- Testes de revogação.
- Testes de integridade documental.
- Avaliação do ECA Digital.
- Revisão de fornecedores.
- Aprovação institucional.

**Entregável:** relatório de conformidade, pendências e plano de manutenção.

---

# 16. Primeiro caso de uso obrigatório do MVP

Priorize a autorização de uso de imagem e voz de um aluno menor de idade.

Fluxo esperado:

1. Administração cria ou publica o modelo.
2. Sistema identifica o aluno e seu responsável.
3. Responsável acessa o portal.
4. Responsável preenche o formulário.
5. Sistema apresenta autorizações independentes para foto, vídeo, voz e canais.
6. Responsável seleciona suas escolhas.
7. Sistema gera o PDF.
8. Provedor externo solicita assinatura.
9. Webhook atualiza o status.
10. Sistema armazena PDF assinado e evidências.
11. Sistema registra os consentimentos.
12. Administração consulta o documento.
13. Módulo de mídia consulta as autorizações antes de publicar.

Critério de aceite:

A administração consegue criar um modelo sem programação, enviar ao responsável, receber as respostas, gerar o documento, solicitar assinatura e consultar o resultado com suas evidências.

A recusa de autorização de imagem não pode impedir a matrícula.

---

# 17. Diretrizes para o agente de desenvolvimento

Antes de implementar:

1. Inspecione o repositório `bcl-api`.
2. Inspecione o repositório `bcl-next`.
3. Identifique padrões arquiteturais.
4. Identifique entidades e migrations existentes.
5. Identifique `PermissionCatalog`.
6. Identifique guards e mecanismos de autenticação.
7. Identifique o módulo de documentos já iniciado.
8. Identifique o mecanismo de upload e integração com MinIO.
9. Identifique padrões visuais da administração.
10. Identifique testes existentes.

Durante a implementação:

- Siga os padrões existentes.
- Não duplique funcionalidades.
- Não substitua tecnologias sem justificativa.
- Utilize DTOs específicos.
- Valide dados no backend.
- Crie migrations reversíveis quando possível.
- Implemente testes unitários e de integração.
- Documente endpoints.
- Não exponha segredos no frontend.
- Não simule integrações reais.
- Não permita alteração de documentos assinados.
- Não apague histórico de autorizações.
- Não confunda aprovação cadastral com consentimento.
- Não permita bypass administrativo das verificações de autorização de mídia.

Ao concluir cada fase, apresente:

- Funcionalidades implementadas.
- Arquivos criados e modificados.
- Migrations adicionadas.
- Endpoints disponibilizados.
- Testes executados.
- Evidências de funcionamento.
- Riscos identificados.
- Pendências.
- Próxima fase recomendada.

---

# 18. Formato obrigatório do planejamento

Antes de qualquer implementação, produza os seguintes artefatos:

1. Diagnóstico do estado atual.
2. Mapa de funcionalidades existentes.
3. Matriz de requisitos jurídicos.
4. Matriz de riscos e prioridades.
5. Matriz de documentos públicos e internos.
6. Matriz de perfis e permissões.
7. Fluxos de negócio.
8. Arquitetura funcional proposta.
9. Modelo de dados conceitual.
10. Backlog organizado em épicos e histórias.
11. Critérios de aceite.
12. Roadmap com dependências.
13. Estimativa de esforço por fase.
14. Estimativa de custos recorrentes.
15. Plano de testes.
16. Plano de validação jurídica.
17. Lista de decisões pendentes.

Classifique os requisitos como:

- Obrigatório para proteção imediata.
- Obrigatório para operação.
- Importante.
- Evolução futura.

Diferencie claramente:

- Exigência legal.
- Recomendação técnica.
- Decisão institucional.
- Sugestão de arquitetura.

Não apresente estimativas de prazo ou custo como certezas sem conhecer o estado real do código e dos fornecedores.

---

# 19. Restrições e princípios de decisão

1. Priorizar soluções gratuitas ou de baixo custo.
2. Preservar a infraestrutura existente.
3. Não introduzir Redis, RabbitMQ ou serviços adicionais sem necessidade comprovada.
4. Não criar um sistema jurídico excessivamente complexo para o porte da instituição.
5. Não coletar dados pessoais desnecessários.
6. Não utilizar consentimento como solução genérica para todas as finalidades.
7. Não condicionar matrícula à autorização de imagem.
8. Não permitir publicação de mídia sem verificação das autorizações aplicáveis.
9. Não permitir que usuários atribuam seus próprios perfis.
10. Não permitir edição silenciosa de documentos ou autorizações.
11. Preservar versões e evidências.
12. Aplicar proteção de dados desde a concepção.
13. Priorizar a proteção de crianças e adolescentes.
14. Garantir que o sistema seja sustentável para uma associação com recursos limitados.

---

# 20. Instrução inicial

Comece pela Fase 0.

Faça um diagnóstico do projeto e apresente:

- O que já existe.
- O que precisa ser criado.
- O que precisa ser corrigido.
- O que pode ser reaproveitado.
- Quais riscos são prioritários.
- Quais decisões dependem da diretoria.
- Quais decisões dependem de advogado.
- Qual deve ser a primeira entrega técnica.

Não implemente nada nesta primeira etapa.

Ao final, apresente um planejamento priorizado e executável, evitando transformar o projeto em uma reescrita completa do portal.

**Objetivo final:** transformar o Portal da Banda Carmelitana em uma plataforma institucional segura, sustentável e adequada às obrigações jurídicas aplicáveis, capaz de gerenciar alunos, responsáveis, documentos, autorizações, assinaturas e patrimônio de forma rastreável e auditável.