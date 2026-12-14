# Contrato de Integração e Especificação de Payload — Módulo de Visão Computacional (PDI)

> **Projeto Principal:** Largados & Perdidos (Achados e Perdidos do CI/UFPB)  
> **Sistema Secundário:** Módulo de Detecção, Classificação e Autocomplete por Imagem (Disciplina de Processamento Digital de Imagens — PDI)  
> **Versão do Contrato:** `1.0`  
> **Status:** Especificação de referência (base para o entregável da **Etapa 1** do projeto de PDI: *"Lista final de classes-alvo e especificação formal do payload — JSON Schema"*).  
> **Documento complementar:** [Plano de Adaptação do Sistema Principal e Issues Planejadas](plano-adaptacao-sistema-principal.md)

---

## 1. Finalidade e Alinhamento com o Escopo do Sistema Principal

Este documento define o contrato formal entre o **módulo secundário de visão computacional (PDI)** e o **frontend do sistema Largados & Perdidos**, considerando o escopo consolidado do MVP (incluindo o backend no Supabase, upload múltiplo de até **5 imagens por item**, categorias editáveis pelo gestor e salvaguardas de privacidade **RNF09 / RNF12**, após o fechamento de todas as issues do ciclo atual — `#11`, `#12`, `#13` e `#16`).

### 1.1 Princípios do contrato
1. **Desacoplamento total:** o módulo de PDI atua exclusivamente como serviço de inferência e geração de sugestões estruturadas; não acessa o banco Supabase, não cria itens e não persiste imagens.
2. **Suporte nativo a múltiplas imagens (1 a 5):** o cadastro do sistema principal (`LP.MAX_FOTOS_ITEM = 5` em `app/js/store.js`) aceita múltiplas fotos de um mesmo objeto (ex.: diferentes ângulos). O módulo processa todas as imagens enviadas e devolve:
   - **detecções individuais por imagem** (`deteccoes_por_imagem`), preservando métricas e rastreabilidade científica para a disciplina de PDI;
   - **uma sugestão consolidada para o formulário** (`sugestao_formulario`), pronta para preencher `LP.draft` em `#/cadastrar`.
3. **Respeito integral às restrições do formulário (`#/cadastrar`):**
   - `nome`: obrigatório no app, limite rígido de **60 caracteres** (`maxlength="60"` em `app/js/views-user.js`).
   - `categoria`: obrigatória no app, deve ser um **slug válido** dentre as categorias ativas em `config.categorias` (padrões em `app/js/data.js`, editáveis pelo gestor via **RF05**), com fallback obrigatório para `"outros"`.
   - `descricao`: obrigatória no app, limite rígido de **280 caracteres** (`maxlength="280"` em `app/js/views-user.js`).
   - `sensivel`: booleano que oculta todas as fotos no catálogo público e impede o upload para o bucket `itens-fotos` (**RNF09 / LGPD**). **Regra inviolável do app:** se `categoria === "documentos"`, então `sensivel` **deve ser `true`**.
   - `local` e `achadoEm`: **fora do escopo do autocomplete** — continuam preenchidos/validados exclusivamente no frontend (o local não é inferível pela foto do objeto e os metadados EXIF são removidos intencionalmente no cliente).
4. **Privacidade by design (LGPD / RNF09 / RNF12):** o serviço de PDI é **stateless e efêmero em memória** (`politica_retencao: "ephemeral_in_memory"`). Nenhuma foto recebida em inferência deve ser gravada em disco, banco de dados ou logs.
5. **Reprodutibilidade entre CLI (PDI) e API (integração futura):** o mesmo gerador de JSON deve ser usado tanto na execução local por linha de comando (entregável da Etapa 6 de PDI) quanto no endpoint HTTP que o frontend consumirá no futuro.

---

## 2. Entregável da Etapa 1 (PDI) — Lista de Classes-Alvo e Mapeamento para o Sistema Principal

A proposta de PDI prevê a seleção de **6 a 12 classes mais recorrentes** nos achados e perdidos do Centro de Informática, combinando cobertura do modelo **YOLO pré-treinado (COCO)** com **fine-tuning** para objetos mal cobertos ou inexistentes no COCO.

### 2.1 Categorias padrão do sistema principal (`LP.CATEGORIAS`)
Definidas em `app/js/data.js` e armazenadas em `public.config.categorias` no Supabase:

| Slug (`categoria`) | Nome exibido no app | Removível pelo gestor? | Observação de negócio |
|---|---|---|---|
| `eletronicos` | Eletrônicos | Sim (RF05) | Pode conter itens de alto valor (`sensivel: true` sugerido). |
| `documentos` | Documentos | Sim (RF05) | **Força `sensivel: true` automaticamente** (`views-user.js` / `store.js`). |
| `roupas` | Roupas | Sim (RF05) | Casacos, blusas, bonés e vestuário em geral. |
| `garrafas` | Garrafas | Sim (RF05) | Garrafas térmicas, squeezes e copos térmicos. |
| `material` | Material escolar | Sim (RF05) | Cadernos, estojos, livros, calculadoras simples/acessórios escolares. |
| `outros` | Outros | **Não** (fixa) | Categoria de fallback obrigatório para classes não mapeadas ou categorias removidas. |

### 2.2 Lista-base consolidada de classes-alvo (12 classes prioritárias)

> **Nota para fechamento na Etapa 1 de PDI:** esta lista cobre integralmente os objetos citados na proposta de PDI e os itens reais do contexto do CI/UFPB. Ao analisar o histórico de e-mails da secretaria, a equipe de PDI deve confirmar a frequência de cada classe, podendo manter entre **6 e 12 classes** deste catálogo (preservando os slugs abaixo para manter estabilidade do contrato).

| # | Classe (`classe`) | Rótulo PT-BR (`classe_label`) | Cobertura COCO (Baseline) | Estratégia no Módulo PDI | `categoria` no App | `sensivel` sugerido | `motivo_sensivel` |
|---:|---|---|---|---|---|---|---|
| 1 | `garrafa_agua` | Garrafa / copo térmico | Parcial (`bottle`, `cup`) | **Fine-tuning** (squeezes, garrafas térmicas e copos Stanley/térmicos) | `garrafas` | `false` | `null` |
| 2 | `carregador` | Carregador / fonte | Inexistente no COCO | **Fine-tuning obrigatório** (fontes de notebook, carregadores de celular, cabos) | `eletronicos` | `false` | `null` |
| 3 | `fone_ouvido` | Fone de ouvido | Inexistente no COCO | **Fine-tuning obrigatório** (headset, fone intra-auricular, case TWS) | `eletronicos` | `false` | `null` |
| 4 | `mouse` | Mouse | Boa (`mouse`) | Baseline COCO + **Fine-tuning** (ângulos variados / sem fio) | `eletronicos` | `false` | `null` |
| 5 | `dispositivo_eletronico` | Celular / notebook / tablet | Boa (`cell phone`, `laptop`) | **Pré-treinado COCO** (com opção de fine-tuning) | `eletronicos` | `true` | `"item_alto_valor"` |
| 6 | `cracha_documento` | Crachá / carteirinha / documento | Inexistente no COCO | **Fine-tuning obrigatório** (crachás, carteirinhas, RG, CNH, cartões) | `documentos` | `true` | `"documento_dados_pessoais"` |
| 7 | `casaco_roupa` | Casaco / peça de roupa | Inexistente como classe dedicada no COCO | **Fine-tuning obrigatório** (moletons, jaquetas, camisas, bonés) | `roupas` | `false` | `null` |
| 8 | `caderno_livro` | Caderno / livro | Parcial (`book`) | Baseline COCO + **Fine-tuning** (cadernos espirais, apostilas) | `material` | `false` | `null` |
| 9 | `estojo` | Estojo | Inexistente no COCO | **Fine-tuning obrigatório** (estojos escolares e porta-canetas) | `material` | `false` | `null` |
| 10 | `guarda_chuva` | Guarda-chuva | Boa (`umbrella`) | Baseline COCO + **Fine-tuning** (dobrado/fechado, muito comum no CI) | `outros` | `false` | `null` |
| 11 | `chave` | Chave / chaveiro | Inexistente no COCO | **Fine-tuning obrigatório** (chaves avulsas, molhos, chaves de carro/moto) | `outros` | `false` | `null` |
| 12 | `oculos` | Óculos | Inexistente no COCO | **Fine-tuning obrigatório** (óculos de grau, de sol e cases de óculos) | `outros` | `false` | `null` |

### 2.3 Classes secundárias cobertas via fallback do YOLO pré-treinado (COCO)
Quando o modelo fine-tuned não detectar uma classe prioritária acima do limiar, o pipeline pode aproveitar classes úteis do YOLO pré-treinado (com `origem: "pretrained_coco"`), seguindo a tabela de mapeamento:

| Classe COCO | `classe` normalizada | `classe_label` | `categoria` no App | `sensivel` sugerido | `motivo_sensivel` |
|---|---|---|---|---|---|
| `backpack` / `handbag` | `mochila_bolsa` | Mochila / bolsa | `outros` | `false` | `null` |
| `keyboard` | `teclado` | Teclado | `eletronicos` | `false` | `null` |
| `cell phone` | `celular` | Celular | `eletronicos` | `true` | `"item_alto_valor"` |
| `laptop` | `notebook` | Notebook | `eletronicos` | `true` | `"item_alto_valor"` |
| `clock` / `watch` *(se presente)* | `relogio` | Relógio | `outros` | `true` | `"item_alto_valor"` |
| `scissors` | `tesoura` | Tesoura | `material` | `false` | `null` |
| Qualquer outra classe relevante | `<slug_normalizado>` | Rótulo em PT-BR | `outros` | `false` | `null` |

> **Regra para categorias dinâmicas (RF05):** o gestor pode remover ou criar categorias no painel de configurações. Se o payload receber `categorias_disponiveis` na entrada e a categoria mapeada não estiver presente nessa lista, o módulo **deve** retornar `"outros"` em `sugestao_formulario.categoria` e incluir `"categoria_mapeada_para_outros"` em `revisao.motivos`.

### 2.4 Vocabulário padronizado de cores (Diferencial opcional de PDI Clássico — HSV/Lab)
Quando a extração de cor predominante via OpenCV (HSV / CIE Lab + máscara central / K-Means) estiver habilitada, utilizar exclusivamente valores normalizados em português minúsculo para facilitar geração consistente de `nome` e `descricao`:

`preto`, `branco`, `cinza`, `prata`, `azul`, `azul-marinho`, `verde`, `vermelho`, `rosa`, `roxo`, `amarelo`, `laranja`, `marrom`, `bege`, `dourado`, `transparente`, `multicolorido`.

---

## 3. Especificação da Requisição de Entrada (Frontend → Módulo PDI)

### 3.1 Interface HTTP (para integração com o sistema principal)
- **Método e caminho:** `POST /api/v1/analisar-item`
- **Protocolo:** HTTPS obrigatório em produção (TLS 1.2+, conforme **RNF10**).
- **Content-Type:** `multipart/form-data`
- **Autenticação (produção):** `Authorization: Bearer <jwt_supabase>` (garante que apenas usuários autenticados pelo Supabase Auth — pré-condição do **UC-001** — acionem inferência).

| Campo `multipart` | Tipo | Obrigatório | Regras e limites |
|---|---|---|---|
| `imagens` | Arquivo(s) binários (repetível) | **Sim** | De **1 a 5** arquivos (`LP.MAX_FOTOS_ITEM = 5`). MIME aceitos: `image/jpeg`, `image/png`, `image/webp`. Limite por arquivo: **13 MB** (**RNF05**; na prática o frontend envia cópia já redimensionada para ≤ 720 px JPEG). |
| `categorias_disponiveis` | `string` (JSON array de strings) | Não | Lista dos slugs ativos em `LP.categorias()` no momento do cadastro. Ex.: `["eletronicos","documentos","roupas","garrafas","material","outros"]`. Default: os 6 slugs padrão. |
| `extrair_cor` | `string` (`"true"` \| `"false"`) | Não | Ativa/desativa a extração de cor predominante via PDI clássico (HSV/Lab). Default: `"true"`. |

### 3.2 Interface CLI / Python local (para demonstração na disciplina de PDI)
O módulo executável da Etapa 6 de PDI deve aceitar de 1 a 5 caminhos de imagem (e opcionalmente `--categorias` e `--sem-cor`) e emitir na saída padrão (`stdout`) ou em arquivo `.json` **exatamente o mesmo payload de resposta** especificado na Seção 4:

```bash
python -m pdi_achados inferir foto_1.jpg foto_2.jpg --saida payload.json
```

---

## 4. Especificação Formal do Payload de Saída (Módulo PDI → Frontend)

### 4.1 Estrutura de alto nível

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `schema_version` | `string` | Sim | Versão semântica do contrato. Valor atual: `"1.0"`. |
| `status` | `string` (enum) | Sim | `"sucesso"` (sugestão confiável gerada), `"baixa_confianca"` (há sugestão, mas abaixo do limiar recomendado) ou `"nenhum_item_detectado"` (nenhum objeto útil encontrado). |
| `meta` | `object` | Sim | Metadados técnicos de rastreabilidade, desempenho e privacidade. |
| `sugestao_formulario` | `object` | Sim | Dados consolidados e sanitizados para autopreenchimento de `LP.draft` em `#/cadastrar`. |
| `revisao` | `object` | Sim | Decisão de revisão humana, motivos padronizados e mensagem amigável para a UI. |
| `deteccoes_por_imagem` | `array<object>` | Sim | Resultado detalhado por imagem enviada (de 1 a 5 elementos, preservando a ordem `0..N-1`). |

### 4.2 Detalhamento por seção

#### `meta`
| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `requisicao_id` | `string` | Sim | Identificador único da inferência (UUID ou prefixo `req_...`). Nunca deve conter nome, matrícula ou e-mail do usuário. |
| `modelo_versao` | `string` | Sim | Identificador versionado do modelo usado (ex.: `"yolo11s-achados-v2-aug"`). |
| `tempo_inferencia_ms` | `integer` | Sim | Tempo total de pré-processamento + inferência + pós-processamento em milissegundos (`>= 0`). |
| `imagens_processadas` | `integer` | Sim | Quantidade de imagens analisadas (`1` a `5`). Deve coincidir com `deteccoes_por_imagem.length`. |
| `politica_retencao` | `string` | Sim | Constante `"ephemeral_in_memory"` indicando descarte imediato da imagem após inferência (**RNF12**). |

#### `sugestao_formulario`
| Campo | Tipo | Obrigatório | Regras e compatibilidade com o sistema principal |
|---|---|---|---|
| `nome` | `string \| null` | Sim | Nome sugerido em PT-BR (ex.: `"Garrafa térmica azul"`). **Máximo 60 caracteres** (`maxlength="60"`). `null` quando `status === "nenhum_item_detectado"`. |
| `categoria` | `string \| null` | Sim | Slug de categoria compatível com `LP.categorias()` (`^[a-z0-9]+(?:-[a-z0-9]+)*$`). `null` quando `status === "nenhum_item_detectado"`. |
| `categorias_alternativas` | `array<object>` | Sim | Lista (0 a 3 itens) com `{ "categoria": string, "confianca": number }` para casos de dúvida entre categorias. |
| `descricao` | `string \| null` | Sim | Rascunho objetivo em PT-BR combinando objeto detectado, cor predominante e dica de complemento. **Máximo 280 caracteres** (`maxlength="280"`). Não deve inventar marca/modelo não observável. |
| `sensivel` | `boolean` | Sim | Indica se o checkbox *"Item de valor ou com dados pessoais"* deve ser marcado. **Invariante:** se `categoria === "documentos"`, `sensivel` **deve** ser `true`. |
| `motivo_sensivel` | `string \| null` | Sim | `null` se `sensivel === false`; caso `sensivel === true`, deve ser `"documento_dados_pessoais"` ou `"item_alto_valor"`. |
| `indice_foto_capa_sugerida` | `integer \| null` | Sim | Índice (`0` a `imagens_processadas - 1`) da foto com melhor enquadramento/confiança para ficar na posição `0` (`fotos[0]` = capa nos cartões). **Deve ser `null` quando `sensivel === true`** (pois itens sensíveis não exibem capa pública) ou quando nenhuma imagem tiver detecção válida. |
| `confianca_geral` | `number` | Sim | Score consolidado entre `0.0` e `1.0`. |

#### `revisao`
| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `requer_revisao_humana` | `boolean` | Sim | `true` sempre que `motivos.length > 0` ou `status !== "sucesso"`. |
| `motivos` | `array<string>` | Sim | Códigos padronizados (sem duplicatas): `"baixa_confianca"`, `"multiplos_objetos_detectados"`, `"divergencia_entre_fotos"`, `"item_sensivel_detectado"`, `"categoria_mapeada_para_outros"`, `"nenhum_objeto_detectado"`. |
| `mensagem_usuario` | `string` | Sim | Texto curto (até 200 caracteres) em PT-BR claro para leigos (**RNF01**), exibido em banner não bloqueante no formulário. |

#### `deteccoes_por_imagem[]`
Cada item representa uma imagem enviada, na mesma ordem do array `LP.draft.fotos[]`:

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `indice` | `integer` | Sim | Posição da foto (`0..4`). |
| `arquivo_nome` | `string` | Sim | Nome sanitizado do arquivo (ex.: `"foto_1.jpg"`), sem caminhos locais. |
| `dimensoes` | `object` | Sim | `{ "largura": integer >= 1, "altura": integer >= 1 }` da imagem sobre a qual a `bbox` foi calculada. |
| `itens_detectados` | `array<object>` | Sim | Lista de detecções após filtro de limiar mínimo e NMS (pode ser vazia `[]`). |

Cada objeto em `itens_detectados[]`:

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `classe` | `string` | Sim | Slug da classe detectada (`^[a-z0-9_]+$`, ex.: `"garrafa_agua"`). |
| `classe_label` | `string` | Sim | Nome legível em PT-BR (ex.: `"Garrafa térmica"`). |
| `categoria_sugerida` | `string` | Sim | Slug da categoria do app mapeada para essa detecção. |
| `confianca` | `number` | Sim | Probabilidade de detecção entre `0.0` e `1.0`. |
| `origem` | `string` (enum) | Sim | `"fine_tuned"` ou `"pretrained_coco"`. |
| `principal` | `boolean` | Sim | `true` para o objeto principal da imagem (no máximo 1 por imagem). |
| `bbox` | `object` | Sim | `{ "x": int >= 0, "y": int >= 0, "w": int >= 1, "h": int >= 1 }` em pixels (canto superior esquerdo `x, y` + largura `w` e altura `h`). |
| `atributos_visuais` | `object \| null` | Não | `{ "cor_predominante": string \| null, "cores_secundarias": string[] }`. Pode ser omitido ou `null` se a extração de cor estiver desativada ou inconclusiva. |

---

## 5. Regras de Pós-processamento, Agregação Multi-Imagem e Limiares

Para garantir comportamento determinístico (Seção 4 da proposta de PDI):

1. **Resolução de sobreposição entre modelos (`fine_tuned` vs. `pretrained_coco`):**
   - Executar NMS intra-modelo (`IoU >= 0.45`).
   - Quando uma detecção `fine_tuned` e uma `pretrained_coco` se sobrepuserem com `IoU >= 0.50`, **priorizar `fine_tuned`** (salvo se sua confiança for inferior a `0.40` e a do COCO for `>= 0.75`).
2. **Limiar mínimo e classificação de `status`:**
   - Detecções com `confianca < 0.30` são descartadas como ruído.
   - Se nenhuma detecção restar em nenhuma imagem → `status = "nenhum_item_detectado"`, `requer_revisao_humana = true`, `motivos = ["nenhum_objeto_detectado"]`.
   - Se a `confianca_geral` consolidada estiver em `[0.30, 0.65)` → `status = "baixa_confianca"`, `requer_revisao_humana = true`, incluir `"baixa_confianca"` em `motivos`.
   - Se `confianca_geral >= 0.65` → `status = "sucesso"`.
3. **Seleção do item principal em cada imagem e entre múltiplas imagens (1..5):**
   - Em cada imagem, pontuar as detecções por `score = confianca * (0.7 + 0.3 * area_relativa_central)` para priorizar o objeto em destaque no centro do enquadramento (evitando objetos de fundo na mesa).
   - Se houver **2 ou mais objetos de classes distintas** com `confianca >= 0.60` na mesma imagem, marcar `"multiplos_objetos_detectados"` em `revisao.motivos` (o sistema principal cadastra **1 item por código único `LP-XXXX`**, conforme **RF04**).
   - Com **múltiplas fotos**, agregar as classes principais por soma ponderada de confiança. Se fotos distintas apontarem classes principais incompatíveis (ex.: foto 1 = `garrafa_agua` e foto 2 = `carregador` ambas `>= 0.60`), incluir `"divergencia_entre_fotos"` em `revisao.motivos`.
   - **Escolha da capa (`indice_foto_capa_sugerida`):** entre as imagens que detectaram a classe vencedora, escolher o índice com maior `confianca` (desempate pela melhor proporção de área da `bbox` entre `15%` e `75%` da imagem). Se `sensivel === true`, definir `null`.
4. **Regra de segurança para itens sensíveis:**
   - Se **qualquer** imagem contiver detecção com `confianca >= 0.50` cuja classe implique `sensivel = true` (especialmente `cracha_documento`, `celular`, `notebook`, `carteira`), **prevalece `sensivel = true`** na sugestão consolidada e inclui-se `"item_sensivel_detectado"` em `revisao.motivos`.
5. **Truncamento seguro de texto:**
   - Antes da serialização final, garantir `len(nome) <= 60` e `len(descricao) <= 280`, sem cortar palavras no meio.

---

## 6. Especificação Formal — JSON Schema (Draft 2020-12)

Este schema pode ser salvo diretamente como `payload_response.schema.json` e usado na validação automatizada com `jsonschema` ou espelhado em **Pydantic v2** na disciplina de PDI.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://largados-e-perdidos.vercel.app/schemas/pdi-analisar-item-response-v1.0.json",
  "title": "Largados & Perdidos — Payload de Autocomplete PDI (v1.0)",
  "description": "Contrato formal de saída do módulo de Visão Computacional (PDI) para autocomplete do formulário de cadastro de itens (#/cadastrar).",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "schema_version",
    "status",
    "meta",
    "sugestao_formulario",
    "revisao",
    "deteccoes_por_imagem"
  ],
  "properties": {
    "schema_version": {
      "type": "string",
      "const": "1.0"
    },
    "status": {
      "type": "string",
      "enum": ["sucesso", "baixa_confianca", "nenhum_item_detectado"]
    },
    "meta": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "requisicao_id",
        "modelo_versao",
        "tempo_inferencia_ms",
        "imagens_processadas",
        "politica_retencao"
      ],
      "properties": {
        "requisicao_id": {
          "type": "string",
          "minLength": 4,
          "maxLength": 64
        },
        "modelo_versao": {
          "type": "string",
          "minLength": 1,
          "maxLength": 64
        },
        "tempo_inferencia_ms": {
          "type": "integer",
          "minimum": 0
        },
        "imagens_processadas": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5
        },
        "politica_retencao": {
          "type": "string",
          "const": "ephemeral_in_memory"
        }
      }
    },
    "sugestao_formulario": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "nome",
        "categoria",
        "categorias_alternativas",
        "descricao",
        "sensivel",
        "motivo_sensivel",
        "indice_foto_capa_sugerida",
        "confianca_geral"
      ],
      "properties": {
        "nome": {
          "type": ["string", "null"],
          "minLength": 1,
          "maxLength": 60
        },
        "categoria": {
          "type": ["string", "null"],
          "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
          "maxLength": 60
        },
        "categorias_alternativas": {
          "type": "array",
          "maxItems": 3,
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["categoria", "confianca"],
            "properties": {
              "categoria": {
                "type": "string",
                "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                "maxLength": 60
              },
              "confianca": {
                "type": "number",
                "minimum": 0.0,
                "maximum": 1.0
              }
            }
          }
        },
        "descricao": {
          "type": ["string", "null"],
          "minLength": 1,
          "maxLength": 280
        },
        "sensivel": {
          "type": "boolean"
        },
        "motivo_sensivel": {
          "type": ["string", "null"],
          "enum": ["documento_dados_pessoais", "item_alto_valor", null]
        },
        "indice_foto_capa_sugerida": {
          "type": ["integer", "null"],
          "minimum": 0,
          "maximum": 4
        },
        "confianca_geral": {
          "type": "number",
          "minimum": 0.0,
          "maximum": 1.0
        }
      },
      "allOf": [
        {
          "if": {
            "properties": { "categoria": { "const": "documentos" } },
            "required": ["categoria"]
          },
          "then": {
            "properties": {
              "sensivel": { "const": true },
              "motivo_sensivel": { "const": "documento_dados_pessoais" },
              "indice_foto_capa_sugerida": { "type": "null" }
            }
          }
        },
        {
          "if": {
            "properties": { "sensivel": { "const": true } },
            "required": ["sensivel"]
          },
          "then": {
            "properties": {
              "motivo_sensivel": {
                "type": "string",
                "enum": ["documento_dados_pessoais", "item_alto_valor"]
              },
              "indice_foto_capa_sugerida": { "type": "null" }
            }
          }
        },
        {
          "if": {
            "properties": { "sensivel": { "const": false } },
            "required": ["sensivel"]
          },
          "then": {
            "properties": {
              "motivo_sensivel": { "type": "null" }
            }
          }
        }
      ]
    },
    "revisao": {
      "type": "object",
      "additionalProperties": false,
      "required": ["requer_revisao_humana", "motivos", "mensagem_usuario"],
      "properties": {
        "requer_revisao_humana": {
          "type": "boolean"
        },
        "motivos": {
          "type": "array",
          "uniqueItems": true,
          "items": {
            "type": "string",
            "enum": [
              "baixa_confianca",
              "multiplos_objetos_detectados",
              "divergencia_entre_fotos",
              "item_sensivel_detectado",
              "categoria_mapeada_para_outros",
              "nenhum_objeto_detectado"
            ]
          }
        },
        "mensagem_usuario": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      }
    },
    "deteccoes_por_imagem": {
      "type": "array",
      "minItems": 1,
      "maxItems": 5,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["indice", "arquivo_nome", "dimensoes", "itens_detectados"],
        "properties": {
          "indice": {
            "type": "integer",
            "minimum": 0,
            "maximum": 4
          },
          "arquivo_nome": {
            "type": "string",
            "minLength": 1,
            "maxLength": 120
          },
          "dimensoes": {
            "type": "object",
            "additionalProperties": false,
            "required": ["largura", "altura"],
            "properties": {
              "largura": { "type": "integer", "minimum": 1 },
              "altura": { "type": "integer", "minimum": 1 }
            }
          },
          "itens_detectados": {
            "type": "array",
            "items": {
              "type": "object",
              "additionalProperties": false,
              "required": [
                "classe",
                "classe_label",
                "categoria_sugerida",
                "confianca",
                "origem",
                "principal",
                "bbox"
              ],
              "properties": {
                "classe": {
                  "type": "string",
                  "pattern": "^[a-z0-9_]+$",
                  "maxLength": 60
                },
                "classe_label": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 60
                },
                "categoria_sugerida": {
                  "type": "string",
                  "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$",
                  "maxLength": 60
                },
                "confianca": {
                  "type": "number",
                  "minimum": 0.0,
                  "maximum": 1.0
                },
                "origem": {
                  "type": "string",
                  "enum": ["fine_tuned", "pretrained_coco"]
                },
                "principal": {
                  "type": "boolean"
                },
                "bbox": {
                  "type": "object",
                  "additionalProperties": false,
                  "required": ["x", "y", "w", "h"],
                  "properties": {
                    "x": { "type": "integer", "minimum": 0 },
                    "y": { "type": "integer", "minimum": 0 },
                    "w": { "type": "integer", "minimum": 1 },
                    "h": { "type": "integer", "minimum": 1 }
                  }
                },
                "atributos_visuais": {
                  "type": ["object", "null"],
                  "additionalProperties": false,
                  "properties": {
                    "cor_predominante": {
                      "type": ["string", "null"],
                      "enum": [
                        "preto", "branco", "cinza", "prata", "azul",
                        "azul-marinho", "verde", "vermelho", "rosa", "roxo",
                        "amarelo", "laranja", "marrom", "bege", "dourado",
                        "transparente", "multicolorido", null
                      ]
                    },
                    "cores_secundarias": {
                      "type": "array",
                      "maxItems": 3,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "enum": [
                          "preto", "branco", "cinza", "prata", "azul",
                          "azul-marinho", "verde", "vermelho", "rosa", "roxo",
                          "amarelo", "laranja", "marrom", "bege", "dourado",
                          "transparente", "multicolorido"
                        ]
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  "allOf": [
    {
      "if": {
        "properties": { "status": { "const": "nenhum_item_detectado" } },
        "required": ["status"]
      },
      "then": {
        "properties": {
          "sugestao_formulario": {
            "properties": {
              "nome": { "type": "null" },
              "categoria": { "type": "null" },
              "descricao": { "type": "null" },
              "sensivel": { "const": false },
              "motivo_sensivel": { "type": "null" },
              "indice_foto_capa_sugerida": { "type": "null" }
            }
          },
          "revisao": {
            "properties": {
              "requer_revisao_humana": { "const": true }
            }
          }
        }
      }
    }
  ]
}
```

---

## 7. Contrato de Erros HTTP (Padronizado)

Em caso de falha de validação ou indisponibilidade do serviço de inferência, a API deve retornar um JSON padronizado para que o frontend trate sem exibir erro técnico ao usuário e mantenha o fluxo manual intacto:

```json
{
  "schema_version": "1.0",
  "erro": {
    "codigo": "LIMITE_IMAGENS_EXCEDIDO",
    "mensagem": "Envie no mínimo 1 e no máximo 5 imagens por requisição.",
    "requisicao_id": "req_20261213_err01"
  }
}
```

| HTTP Status | `erro.codigo` | Situação | Comportamento esperado no Frontend |
|---|---|---|---|
| `400` | `REQUISICAO_INVALIDA` | Campo `imagens` ausente ou JSON de `categorias_disponiveis` malformado. | Ignorar autocomplete silenciosamente ou toast discreto; manter cadastro manual. |
| `401` | `NAO_AUTORIZADO` | Token JWT do Supabase ausente/inválido/expirado. | Não bloquear o cadastro; fallback manual. |
| `413` | `ARQUIVO_MUITO_GRANDE` | Imagem acima de 13 MB (**RNF05**). | Exibir aviso amigável (já validado no cliente). |
| `415` | `FORMATO_NAO_SUPORTADO` | MIME fora de `image/jpeg`, `image/png`, `image/webp`. | Exibir aviso amigável (já validado no cliente). |
| `422` | `LIMITE_IMAGENS_EXCEDIDO` | Mais de 5 imagens enviadas na mesma chamada. | Enviar no máximo as 5 fotos válidas de `LP.draft.fotos`. |
| `429` | `LIMITE_TAXA_EXCEDIDO` | Muitas chamadas seguidas do mesmo usuário. | Fallback manual sem travar o botão *"Cadastrar item"*. |
| `500` / `503` | `SERVICO_INDISPONIVEL` | Falha interna do modelo ou serviço em *cold start* / offline. | Degradação graciosa: toast discreto opcional e cadastro manual normal. |

---

## 8. Exemplos Completos de Payloads Válidos

### 8.1 Sucesso com múltiplas fotos (2 ângulos do mesmo item)
```json
{
  "schema_version": "1.0",
  "status": "sucesso",
  "meta": {
    "requisicao_id": "req_20261213_9f4a2c",
    "modelo_versao": "yolo11s-achados-v2-aug",
    "tempo_inferencia_ms": 148,
    "imagens_processadas": 2,
    "politica_retencao": "ephemeral_in_memory"
  },
  "sugestao_formulario": {
    "nome": "Garrafa térmica azul",
    "categoria": "garrafas",
    "categorias_alternativas": [
      { "categoria": "outros", "confianca": 0.14 }
    ],
    "descricao": "Garrafa térmica na cor azul com detalhes em preto. Complemente com marca, adesivos ou detalhes que ajudem o dono a reconhecer.",
    "sensivel": false,
    "motivo_sensivel": null,
    "indice_foto_capa_sugerida": 0,
    "confianca_geral": 0.91
  },
  "revisao": {
    "requer_revisao_humana": false,
    "motivos": [],
    "mensagem_usuario": "Preenchemos sugestões a partir das fotos. Confira os dados antes de cadastrar."
  },
  "deteccoes_por_imagem": [
    {
      "indice": 0,
      "arquivo_nome": "foto_1.jpg",
      "dimensoes": { "largura": 720, "altura": 540 },
      "itens_detectados": [
        {
          "classe": "garrafa_agua",
          "classe_label": "Garrafa térmica",
          "categoria_sugerida": "garrafas",
          "confianca": 0.91,
          "origem": "fine_tuned",
          "principal": true,
          "bbox": { "x": 142, "y": 88, "w": 210, "h": 430 },
          "atributos_visuais": {
            "cor_predominante": "azul",
            "cores_secundarias": ["preto"]
          }
        }
      ]
    },
    {
      "indice": 1,
      "arquivo_nome": "foto_2.jpg",
      "dimensoes": { "largura": 720, "altura": 540 },
      "itens_detectados": [
        {
          "classe": "garrafa_agua",
          "classe_label": "Garrafa térmica",
          "categoria_sugerida": "garrafas",
          "confianca": 0.86,
          "origem": "fine_tuned",
          "principal": true,
          "bbox": { "x": 165, "y": 95, "w": 198, "h": 412 },
          "atributos_visuais": {
            "cor_predominante": "azul",
            "cores_secundarias": []
          }
        }
      ]
    }
  ]
}
```

### 8.2 Documento / item com dados pessoais (LGPD / RNF09)
```json
{
  "schema_version": "1.0",
  "status": "sucesso",
  "meta": {
    "requisicao_id": "req_20261213_3a8e11",
    "modelo_versao": "yolo11s-achados-v2-aug",
    "tempo_inferencia_ms": 92,
    "imagens_processadas": 1,
    "politica_retencao": "ephemeral_in_memory"
  },
  "sugestao_formulario": {
    "nome": "Crachá / carteirinha",
    "categoria": "documentos",
    "categorias_alternativas": [],
    "descricao": "Documento pessoal identificado. Informe apenas detalhes gerais (ex.: tipo do documento ou cor do cordão), sem expor CPF, matrícula ou dados pessoais.",
    "sensivel": true,
    "motivo_sensivel": "documento_dados_pessoais",
    "indice_foto_capa_sugerida": null,
    "confianca_geral": 0.88
  },
  "revisao": {
    "requer_revisao_humana": true,
    "motivos": ["item_sensivel_detectado"],
    "mensagem_usuario": "Possível documento detectado: ativamos a ocultação de foto no catálogo público (LGPD). Revise a descrição."
  },
  "deteccoes_por_imagem": [
    {
      "indice": 0,
      "arquivo_nome": "foto_1.jpg",
      "dimensoes": { "largura": 720, "altura": 540 },
      "itens_detectados": [
        {
          "classe": "cracha_documento",
          "classe_label": "Crachá / carteirinha",
          "categoria_sugerida": "documentos",
          "confianca": 0.88,
          "origem": "fine_tuned",
          "principal": true,
          "bbox": { "x": 180, "y": 120, "w": 320, "h": 210 },
          "atributos_visuais": {
            "cor_predominante": "branco",
            "cores_secundarias": ["azul"]
          }
        }
      ]
    }
  ]
}
```

### 8.3 Múltiplos objetos na cena com baixa confiança
```json
{
  "schema_version": "1.0",
  "status": "baixa_confianca",
  "meta": {
    "requisicao_id": "req_20261213_6b2f40",
    "modelo_versao": "yolo11s-achados-v2-aug",
    "tempo_inferencia_ms": 115,
    "imagens_processadas": 1,
    "politica_retencao": "ephemeral_in_memory"
  },
  "sugestao_formulario": {
    "nome": "Carregador preto",
    "categoria": "eletronicos",
    "categorias_alternativas": [
      { "categoria": "outros", "confianca": 0.48 }
    ],
    "descricao": "Possível carregador na cor preta. Há mais de um objeto na foto; confirme qual item está sendo cadastrado.",
    "sensivel": false,
    "motivo_sensivel": null,
    "indice_foto_capa_sugerida": 0,
    "confianca_geral": 0.56
  },
  "revisao": {
    "requer_revisao_humana": true,
    "motivos": ["baixa_confianca", "multiplos_objetos_detectados"],
    "mensagem_usuario": "Detectamos mais de um objeto e confiança moderada. Revise os campos e cadastre um item por vez."
  },
  "deteccoes_por_imagem": [
    {
      "indice": 0,
      "arquivo_nome": "foto_1.jpg",
      "dimensoes": { "largura": 720, "altura": 540 },
      "itens_detectados": [
        {
          "classe": "carregador",
          "classe_label": "Carregador",
          "categoria_sugerida": "eletronicos",
          "confianca": 0.56,
          "origem": "fine_tuned",
          "principal": true,
          "bbox": { "x": 110, "y": 140, "w": 240, "h": 190 },
          "atributos_visuais": {
            "cor_predominante": "preto",
            "cores_secundarias": []
          }
        },
        {
          "classe": "chave",
          "classe_label": "Chave",
          "categoria_sugerida": "outros",
          "confianca": 0.62,
          "origem": "fine_tuned",
          "principal": false,
          "bbox": { "x": 450, "y": 290, "w": 110, "h": 90 },
          "atributos_visuais": {
            "cor_predominante": "prata",
            "cores_secundarias": []
          }
        }
      ]
    }
  ]
}
```

### 8.4 Nenhum item detectado
```json
{
  "schema_version": "1.0",
  "status": "nenhum_item_detectado",
  "meta": {
    "requisicao_id": "req_20261213_7c1d09",
    "modelo_versao": "yolo11s-achados-v2-aug",
    "tempo_inferencia_ms": 74,
    "imagens_processadas": 1,
    "politica_retencao": "ephemeral_in_memory"
  },
  "sugestao_formulario": {
    "nome": null,
    "categoria": null,
    "categorias_alternativas": [],
    "descricao": null,
    "sensivel": false,
    "motivo_sensivel": null,
    "indice_foto_capa_sugerida": null,
    "confianca_geral": 0.0
  },
  "revisao": {
    "requer_revisao_humana": true,
    "motivos": ["nenhum_objeto_detectado"],
    "mensagem_usuario": "Não conseguimos identificar o objeto nas fotos. Preencha os campos manualmente."
  },
  "deteccoes_por_imagem": [
    {
      "indice": 0,
      "arquivo_nome": "foto_1.jpg",
      "dimensoes": { "largura": 720, "altura": 540 },
      "itens_detectados": []
    }
  ]
}
```

---

## 9. Checklist de Validação para a Etapa 1 de PDI

- [ ] Revisar a lista de 12 classes da Seção 2.2 contra o histórico real de e-mails da secretaria do CI e congelar a versão final (entre 6 e 12 classes).
- [ ] Exportar o bloco JSON da Seção 6 como arquivo `schemas/pdi_response.schema.json` no repositório de PDI.
- [ ] Espelhar o schema em modelos **Pydantic v2** no módulo Python e criar testes unitários validando os 4 cenários da Seção 8 (sucesso multi-imagem, documento sensível, múltiplos objetos/baixa confiança e nenhum objeto).
- [ ] Garantir nos testes que a invariante `categoria == "documentos" => sensivel == True and indice_foto_capa_sugerida is None` nunca seja violada.
