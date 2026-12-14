# Plano de Adaptação do Sistema Principal — Integração com Módulo de Visão Computacional (PDI)

> **Status:** Registro arquitetural e backlog futuro (**não será implementado durante a disciplina de Especificação de Requisitos de Software**).  
> **Escopo de referência:** Sistema **Largados & Perdidos** consolidado após o fechamento de todas as issues atuais do MVP (`#7`, `#9`, `#10`, `#11`, `#12`, `#13`, `#14`, `#15`, `#16`).  
> **Contrato formal de payload (Etapa 1 de PDI):** [Contrato de Integração e Especificação de Payload (JSON Schema)](contrato-payload-pdi.md)

---

## 1. Contexto e Objetivo

Em paralelo ao desenvolvimento do sistema **Largados & Perdidos** (disciplina de Especificação de Requisitos de Software), está sendo desenvolvido na disciplina de **Processamento Digital de Imagens (PDI)** um módulo secundário e desacoplado de visão computacional baseado em **YOLO** (combinando modelo pré-treinado, *fine-tuning* com *Data Augmentation* e extração opcional de cor predominante via OpenCV/HSV-Lab).

O objetivo da integração futura é oferecer **preenchimento assistido (autocomplete)** no formulário de cadastro de itens encontrados (`#/cadastrar`): ao selecionar de **1 a 5 fotos**, o frontend envia as imagens ao módulo de PDI, recebe o payload JSON padronizado e preenche sugestões editáveis de **nome**, **categoria**, **descrição**, **sinalização de item sensível (LGPD)** e **foto de capa sugerida**, mantendo o usuário no controle total e o cadastro manual sempre funcional.

---

## 2. Arquitetura Atual vs. Arquitetura Proposta

### 2.1 Cenário atual do sistema principal (pós-fechamento das issues abertas)
- **Frontend:** SPA estática em HTML/CSS/JS puro sem etapa de build (`app/index.html`, `app/js/*.js`), publicada na Vercel sobre HTTPS.
- **Backend:** Supabase (Auth, Postgres, Storage bucket `itens-fotos`, RPCs e RLS).
- **Fluxo atual de cadastro (`#/cadastrar` em `app/js/views-user.js`):**
  1. O usuário autenticado seleciona de 1 a 5 fotos (`LP.inputs.foto` → `LP.adicionarFotosArquivos` → `LP.lerFotoArquivo`).
  2. Cada foto é validada (`JPG/PNG/WebP`, até `13 MB` — **RNF05**) e redimensionada em memória via `<canvas>` (máx. `720 px`, JPEG 0.8), ficando armazenada apenas em `LP.draft.fotos[]` até o envio do formulário.
  3. O usuário preenche manualmente `nome` (≤ 60), `categoria` (slug dinâmico de `LP.categorias()`), `descricao` (≤ 280), `local` (`LP.LOCAIS_GRUPOS`), `achadoEm` e o checkbox `sensivel` (marcado automaticamente se `categoria === 'documentos'`).
  4. Apenas no `submit` (`LP.forms.cadastrar` → `LP.store.cadastrar`) as fotos são processadas novamente sem EXIF/GPS e enviadas ao bucket público `itens-fotos` — **exceto** quando `sensivel === true`, caso em que **nenhuma foto é enviada ao Storage** (**RNF09**).

### 2.2 Fluxo proposto com o módulo secundário de PDI

```mermaid
flowchart LR
    U["Usuário (#/cadastrar)"] -->|"Seleciona 1..5 fotos"| C["Pré-processamento <canvas><br/>(≤ 720px JPEG, sem EXIF)"]
    C -->|"Se sensivel ainda não marcado<br/>e feature flag ativa"| API["Módulo PDI<br/>POST /api/v1/analisar-item<br/>(HTTPS, stateless em memória)"]
    API -->|"Payload JSON v1.0"| D["Hidratação segura de LP.draft<br/>(não sobrescreve campos já editados)"]
    API -.->|"Timeout / Offline / Erro"| M["Degradação graciosa<br/>(fluxo 100% manual)"]
    D --> R["Revisão humana + Local/Data"]
    M --> R
    R -->|"Submit (LP.store.cadastrar)"| SB["Supabase Storage + RPC cadastrar_item<br/>(0 fotos no bucket se sensivel=true)"]
```

### 2.3 Opções de hospedagem do módulo secundário
1. **API HTTP desacoplada (caminho principal para integração imediata):** encapsular o módulo Python/YOLO em uma API leve (**FastAPI**), com CORS restrito ao domínio da Vercel, validação do JWT do Supabase e **HTTPS obrigatório (RNF10)** (ex.: Hugging Face Spaces, Render, Railway ou servidor institucional do CI/UFPB).
2. **Alternativa futura 100% client-side (sem custo de servidor):** exportar o modelo YOLO fine-tuned para **ONNX** e executar via *ONNX Runtime Web* no navegador. Mantém o app 100% estático, elimina latência/custo de servidor e reforça a **RNF12/LGPD** (nenhuma imagem sai do dispositivo do usuário).

---

## 3. Alterações Necessárias no Sistema Principal

Nenhuma tabela ou RPC do Supabase precisa ser alterada para o autocomplete funcionar — toda a adaptação fica concentrada no frontend (`app/`) e controlada por *feature flag*.

### 3.1 Novos arquivos sugeridos em `app/js/`
1. **`app/js/pdi-config.js`** *(configuração isolada, análoga a `app/js/supabase-config.js`)*:
   - `LP.PDI = { enabled: false, endpoint: '', timeoutMs: 5500 }`
   - Permite habilitar/desabilitar a integração sem tocar nas telas nem quebrar o deploy na Vercel quando o serviço de PDI estiver desligado.
2. **`app/js/pdi-client.js`** *(cliente HTTP + validação defensiva do contrato)*:
   - Converte os `dataUrl` já redimensionados de `LP.draft.fotos[]` em `Blob` JPEG e monta `FormData` com:
     - `imagens` (1 a 5 arquivos);
     - `categorias_disponiveis` (`JSON.stringify(LP.categorias().map(c => c.id))`).
   - Anexa `Authorization: Bearer <access_token>` da sessão ativa do Supabase (`LP.store.client.auth.getSession()`).
   - Controla cancelamento e timeout com `AbortController` (se o usuário adicionar/remover fotos ou sair da tela `#/cadastrar`, aborta a requisição anterior para evitar condição de corrida).
   - Valida a resposta contra o contrato de [contrato-payload-pdi.md](contrato-payload-pdi.md) (versão `1.0`, limites de tamanho de `nome`/`descricao`, categoria existente em `LP.categorias()` com fallback para `"outros"`).

### 3.2 Alterações em arquivos existentes

| Arquivo | O que alterar | Regras / cuidados obrigatórios |
|---|---|---|
| `app/index.html` | Carregar `js/pdi-config.js` e `js/pdi-client.js` após `js/store.js` e antes de `js/views-user.js`. | Manter app sem dependências de build. |
| `app/js/views-user.js` (`LP.draft`, `LP.views.cadastrar`, `LP.inputs.foto`, `LP.adicionarFotosArquivos`) | • Adicionar controle de campos tocados manualmente (`LP.draft._dirty = { nome, categoria, descricao, sensivel }`) e estado do autocomplete (`LP.draft._pdi = { status, loading, sugestao, revisao, erro }`).<br>• Disparar análise automática (com *debounce* curto para seleção múltipla) após `onResized` das imagens, além de botão explícito *"Reanalisar fotos"* e *"Desfazer sugestão"*.<br>• Preencher apenas campos **ainda não editados manualmente** pelo usuário.<br>• Exibir banner discreto com `revisao.mensagem_usuario`, destaque de confiança/revisão humana e opção de aceitar a capa sugerida (`indice_foto_capa_sugerida`).<br>• Atualizar texto do bloco LGPD na tela de **Perfil** (`LP.views.perfil`) explicando o processamento efêmero de fotos para sugestão de preenchimento. | • **Nunca bloquear** o botão *"Cadastrar item"* enquanto a análise roda.<br>• Se `LP.draft.sensivel === true` ou `LP.draft.categoria === 'documentos'` **antes** do upload, **não enviar** as imagens automaticamente ao servidor de PDI.<br>• Se o payload retornar `sensivel: true` ou `categoria: "documentos"`, marcar `LP.draft.sensivel = true` automaticamente, exibir o aviso LGPD e ignorar `indice_foto_capa_sugerida`.<br>• Manter `local` e `achadoEm` intactos. |
| `app/js/views-manager.js` (`LP.views.g_editar`) *(opcional)* | Adicionar botão sob demanda *"Sugerir dados pelas fotos"* na edição de item pelo gestor (nunca automático ao abrir a tela). | Não sobrescrever dados já salvos sem confirmação explícita do gestor. |
| `app/css/styles.css` | Estilos leves e responsivos (≥ 360 px — **RNF03**) para o estado de carregamento da análise, selo *"Sugerido por IA"*, banner de revisão humana e chips de categorias alternativas. | Preservar identidade visual atual e usabilidade sem treinamento (**RNF01**). |

### 3.3 Requisitos do projeto principal impactados (Rastreabilidade)
- **RF03 / RF04 (Cadastro de item):** agiliza o preenchimento sem alterar obrigatoriedade de campos nem a geração de código único (`LP-XXXX`).
- **RF05 (Categorias editáveis):** mitigado pelo envio dinâmico de `categorias_disponiveis` e fallback garantido para `"outros"`.
- **RNF01 / RNF03 (Usabilidade e Responsividade):** sugestões claramente sinalizadas, reversíveis, em linguagem simples e funcionais a partir de 360 px.
- **RNF05 (Limite e redimensionamento de fotos):** reaproveita o redimensionamento de `LP.lerFotoArquivo` (≤ 720 px) antes do envio ao módulo PDI.
- **RNF07 (Disponibilidade):** degradação graciosa total garante que falhas no módulo secundário não reduzam a disponibilidade do sistema principal.
- **RNF09 / RNF10 / RNF12 (Proteção, HTTPS e LGPD):** transporte exclusivo via HTTPS, processamento efêmero em memória no módulo PDI, auto-marcação de `sensivel = true` para documentos/alto valor e bloqueio de envio quando o item já foi marcado como sensível.

---

## 4. Issues Planejadas para Adaptação do Sistema Principal

> **Padrão adotado:** todas as issues abaixo seguem rigorosamente o fluxo do `docs/Guia Simplificado de Desenvolvimento.pdf` (3 grupos de labels: **Tipo**, **Status**, **Prioridade**; estrutura `## Descrição`, `## Tarefas`, `## Passo a passo`; branches curtas a partir da `main`; PR com `Closes #<número>` e revisão de 1 integrante).  
> **Quando abrir:** após o encerramento da disciplina de SRS (conclusão da `#16`) e a disponibilização do módulo de PDI validado contra [contrato-payload-pdi.md](contrato-payload-pdi.md).

---

### Issue Planejada A — Cliente HTTP e configuração do módulo externo de PDI

- **Título:** `chore: configurar cliente HTTP e feature flag para módulo externo de PDI`
- **Labels:** `chore`, `To Do`, `HIGH`
- **Branch sugerida:** `chore/config-modulo-pdi`

```markdown
## Descrição
Criar a camada desacoplada de configuração e comunicação HTTP no frontend (`app/`) para consumir o módulo secundário de visão computacional (PDI) responsável pelo autocomplete de cadastro de itens, respeitando integralmente o contrato definido em `docs/integracao-pdi/contrato-payload-pdi.md`.

A integração deve ficar protegida por *feature flag* (desativada por padrão até a publicação da API em HTTPS) e garantir degradação graciosa total caso o serviço esteja indisponível (**RNF07** / **RNF10**).

- **Depende de:** #16 *(validação ponta a ponta do MVP)* e disponibilização da API do módulo de PDI (v1.0).

## Tarefas
- [ ] Criar `app/js/pdi-config.js` definindo `LP.PDI` (`enabled`, `endpoint`, `timeoutMs`) com validação para exigir HTTPS em ambientes não locais (**RNF10**).
- [ ] Criar `app/js/pdi-client.js` com função `LP.pdi.analisarImagens(fotosDataUrls, opts)` enviando `multipart/form-data` (`imagens` de 1 a 5 arquivos + `categorias_disponiveis` lidas de `LP.categorias()` + `Authorization: Bearer <jwt>` da sessão Supabase).
- [ ] Implementar controle de timeout e cancelamento de requisições concorrentes via `AbortController`.
- [ ] Implementar validação defensiva do payload de saída v1.0 (`schema_version`, truncamento defensivo de `nome <= 60` e `descricao <= 280`, fallback de `categoria` inexistente para `"outros"` e imposição da invariante `categoria === "documentos" => sensivel === true`).
- [ ] Referenciar `js/pdi-config.js` e `js/pdi-client.js` em `app/index.html`.
- [ ] Garantir que erros de rede, HTTP 4xx/5xx ou timeout nunca lancem exceção não tratada nem bloqueiem o carregamento do app.

## Passo a passo
1. Mude a label desta issue para `Doing` e crie a branch `chore/config-modulo-pdi` a partir da `main` atualizada.
2. Crie `app/js/pdi-config.js` e `app/js/pdi-client.js`, atualize `app/index.html` e teste chamadas com mock local e com timeout/serviço offline.
3. Valide sintaxe com `node --check app/js/pdi-config.js app/js/pdi-client.js` e confira o console sem erros com a flag desligada e ligada.
4. Abra PR para a `main` com o template padrão (`Closes #<número>`), mude a label para `Review` e solicite revisão de 1 integrante.
```

---

### Issue Planejada B — Autocomplete por imagem no formulário de cadastro (`#/cadastrar`)

- **Título:** `feat: implementar autocomplete por imagem no formulário de cadastro`
- **Labels:** `feature`, `To Do`, `HIGH`
- **Branch sugerida:** `feature/autocomplete-cadastro-pdi`

```markdown
## Descrição
Integrar o cliente de PDI ao formulário `#/cadastrar` (`app/js/views-user.js`) para sugerir automaticamente `nome`, `categoria`, `descricao`, `sensivel` e foto de capa (`indice_foto_capa_sugerida`) assim que o usuário selecionar de 1 a 5 imagens do objeto encontrado, conforme `docs/integracao-pdi/plano-adaptacao-sistema-principal.md` e `docs/integracao-pdi/contrato-payload-pdi.md`.

- **Depende de:** Issue Planejada A *(cliente HTTP e feature flag do módulo de PDI)*

## Tarefas
- [ ] Adicionar rastreamento de campos editados manualmente (`LP.draft._dirty`) para garantir que o autocomplete **nunca sobrescreva** valores já digitados pelo usuário em `nome`, `categoria`, `descricao` ou `sensivel`.
- [ ] Disparar `LP.pdi.analisarImagens(...)` automaticamente (com *debounce* curto para seleção múltipla) após o redimensionamento das fotos em `LP.inputs.foto` / `LP.adicionarFotosArquivos`, quando `LP.PDI.enabled` estiver ativo.
- [ ] Exibir indicador visual não bloqueante durante a análise (permitindo que o usuário continue preenchendo `local` e `achadoEm` ou envie o formulário normalmente).
- [ ] Aplicar `sugestao_formulario` em `LP.draft`, exibir banner com `revisao.mensagem_usuario` (destacando alerta quando `revisao.requer_revisao_humana === true`, ex.: múltiplos objetos ou baixa confiança) e oferecer ações rápidas *"Reanalisar fotos"* e *"Desfazer sugestão"*.
- [ ] Exibir chips clicáveis para `categorias_alternativas` quando disponíveis e botão opcional para aplicar `indice_foto_capa_sugerida` como foto principal (`fotos[0]`) quando houver mais de 1 foto e `sensivel === false`.
- [ ] Estilizar os novos estados e banners em `app/css/styles.css` mantendo responsividade a partir de 360 px (**RNF01 / RNF03**).

## Passo a passo
1. Mude a label desta issue para `Doing` e crie a branch `feature/autocomplete-cadastro-pdi` a partir da `main` atualizada (após o merge da issue de cliente HTTP).
2. Implemente o fluxo de autocomplete em `app/js/views-user.js` e os estilos em `app/css/styles.css`.
3. Teste os 4 cenários do contrato (sucesso com 1 e múltiplas fotos, baixa confiança/múltiplos objetos, nenhum objeto detectado e erro/timeout da API) em desktop e celular.
4. Abra PR para a `main` com o template padrão (`Closes #<número>`), mude a label para `Review` e solicite revisão de 1 integrante.
```

---

### Issue Planejada C — Salvaguardas de privacidade (LGPD / RNF09 / RNF12) no autocomplete

- **Título:** `feat: garantir salvaguardas de privacidade (LGPD/RNF09) no autocomplete por imagem`
- **Labels:** `feature`, `To Do`, `HIGH`
- **Branch sugerida:** `feature/lgpd-autocomplete-pdi`

```markdown
## Descrição
Assegurar que a integração com o módulo externo de PDI preserve integralmente a proteção de dados pessoais e de itens sensíveis definida em **RNF09** e **RNF12**, evitando exposição indevida de fotos de documentos ou itens de alto valor tanto em trânsito quanto no catálogo público.

- **Depende de:** Issue Planejada B *(autocomplete no formulário de cadastro)*

## Tarefas
- [ ] Bloquear o envio automático das imagens ao módulo de PDI quando o usuário já tiver marcado o checkbox `sensivel` ou selecionado `categoria === "documentos"` antes do upload (exibindo aviso claro de que a análise automática foi pausada por privacidade).
- [ ] Quando o módulo retornar `sugestao_formulario.sensivel === true` (seja por `"documento_dados_pessoais"` ou `"item_alto_valor"`), marcar automaticamente `LP.draft.sensivel = true`, ignorar sugestão de capa e exibir aviso contextual orientando a não incluir CPF, matrícula ou dados pessoais na descrição.
- [ ] Garantir que, ao confirmar o cadastro com `sensivel === true`, `LP.store.cadastrar` continue enviando **zero fotos** ao bucket público `itens-fotos`.
- [ ] Atualizar o aviso de privacidade (LGPD) em `LP.views.perfil` (`app/js/views-user.js`) informando que imagens enviadas para sugestão automática são processadas apenas em memória e descartadas imediatamente (**RNF12**).

## Passo a passo
1. Mude a label desta issue para `Doing` e crie a branch `feature/lgpd-autocomplete-pdi` a partir da `main` atualizada (após o merge do autocomplete).
2. Implemente as travas de privacidade em `app/js/views-user.js` e revise o fluxo de `LP.store.cadastrar` em `app/js/store.js`.
3. Teste: (a) marcar `sensivel` antes de subir foto e confirmar que nenhuma requisição sai para o módulo PDI; (b) subir foto que retorne `documentos`/`sensivel: true` e confirmar que `sensivel` é marcado e nenhuma foto sobe para o Storage.
4. Abra PR para a `main` com o template padrão (`Closes #<número>`), mude a label para `Review` e solicite revisão de 1 integrante.
```

---

### Issue Planejada D — Reanálise assistida na edição de item pelo gestor *(Opcional)*

- **Título:** `enhancement: adicionar sugestão assistida por imagem na edição de item pelo gestor`
- **Labels:** `enhancement`, `To Do`, `LOW`
- **Branch sugerida:** `feature/autocomplete-edicao-gestor`

```markdown
## Descrição
Permitir que o gestor acione sob demanda o módulo de PDI na tela `#/secretaria/editar/:id` (`app/js/views-manager.js`) para obter sugestões de nome, categoria e descrição a partir das fotos anexadas ao item, auxiliando na revisão e padronização de cadastros feitos pela comunidade.

- **Depende de:** Issue Planejada B *(autocomplete no formulário de cadastro)*

## Tarefas
- [ ] Adicionar botão explícito *"Sugerir dados pelas fotos"* em `LP.views.g_editar` (visível apenas quando `LP.PDI.enabled === true`, houver ao menos 1 foto e `sensivel === false`).
- [ ] Nunca executar análise automaticamente ao abrir a edição, nem sobrescrever campos já preenchidos sem confirmação explícita do gestor (ex.: modal de comparação antes de aplicar).
- [ ] Garantir que a alteração continue registrada no histórico de auditoria do item com o gestor responsável (**RF06**).

## Passo a passo
1. Mude a label desta issue para `Doing` e crie a branch `feature/autocomplete-edicao-gestor` a partir da `main` atualizada.
2. Implemente o acionamento sob demanda em `app/js/views-manager.js` reutilizando `LP.pdi.analisarImagens`.
3. Teste em desktop e mobile com itens com 1 e múltiplas fotos, além de itens sensíveis.
4. Abra PR para a `main` com o template padrão (`Closes #<número>`), mude a label para `Review` e solicite revisão de 1 integrante.
```

---

### Issue Planejada E — Validação ponta a ponta da integração PDI em produção

- **Título:** `chore: validar integração ponta a ponta do autocomplete com módulo de PDI em produção`
- **Labels:** `chore`, `To Do`, `MEDIUM`
- **Branch sugerida:** `chore/validacao-e2e-pdi`

```markdown
## Descrição
Executar a validação ponta a ponta da integração entre o **Largados & Perdidos** (Vercel + Supabase) e o módulo secundário de visão computacional (PDI) em ambiente publicado, conferindo conformidade com o contrato `docs/integracao-pdi/contrato-payload-pdi.md` e com os requisitos funcionais e não funcionais do sistema.

- **Depende de:** Issues Planejadas A, B e C

## Tarefas
- [ ] Validar autocomplete com 1 foto e com múltiplas fotos (2 a 5 ângulos), conferindo agregação, sugestão de capa e edição manual posterior.
- [ ] Validar preservação de campos já digitados manualmente (`_dirty`) antes do upload de fotos.
- [ ] Validar cenários de revisão humana: baixa confiança, múltiplos objetos na mesma imagem e nenhum objeto detectado.
- [ ] Validar salvaguardas **LGPD / RNF09**: documento detectado ativa `sensivel = true` e não envia fotos ao bucket `itens-fotos`; marcar `sensivel` antes do upload bloqueia chamada à API de PDI.
- [ ] Validar comportamento com categoria customizada criada/removida pelo gestor (**RF05**) e fallback seguro para `"outros"`.
- [ ] Validar degradação graciosa (API offline / timeout > 5,5 s), HTTPS + CORS (**RNF10**) e responsividade em desktop e celular sem erros no console (**RNF01 / RNF03**).

## Passo a passo
1. Mude a label desta issue para `Doing` após o merge das issues de implementação.
2. Habilite `LP.PDI.enabled = true` apontando para o endpoint HTTPS publicado do módulo de PDI e execute todo o checklist acima.
3. Registre evidências nos comentários desta issue (ou abra issues de `fix` caso surjam desvios).
4. Com todos os cenários validados, mova a issue para `Done` e feche-a.
```
