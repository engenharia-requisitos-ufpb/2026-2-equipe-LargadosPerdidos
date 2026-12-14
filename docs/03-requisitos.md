# 3. Catálogo de requisitos

As fichas individuais completas (com descrição, pré-condições, exceções, critérios de aceitação verificáveis e evidências) estão em [`docs/requisitos/`](requisitos/). Os identificadores `RF-001`..`RF-021` e `RNF-001`..`RNF-012` correspondem 1:1 aos códigos `RF01`..`RF21` e `RNF01`..`RNF12` consolidados no Marco II ([doc Marco II.pdf](Marco%20II/doc%20Marco%20II.pdf), Seção 3).

## Funcionais (21 requisitos do MVP)

| ID | Nível | Nome | Módulo | Prioridade (MoSCoW) | Status | Origem | Arquivo |
|---|:---:|---|---|:---:|---|---|---|
| **RF-001** | U | Autenticação de usuário | Acesso | Alta (*Must*) | Implementado *(flexibilizado no MVP)* | `DT-001` (VB), `VAL-001` (Q17) | [RF-001.md](requisitos/RF-001.md) |
| **RF-002** | S | Controle de acesso por perfil (`Usuário` e `Gestor`) | Acesso | Alta (*Must*) | Implementado | `RF-001`, `DT-001` (VB) | [RF-002.md](requisitos/RF-002.md) |
| **RF-003** | U | Cadastro de item encontrado (até 5 fotos após `VAL-001`) | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `DT-001`, `ENT-001`, `VAL-001` (Q16) | [RF-003.md](requisitos/RF-003.md) |
| **RF-004** | S | Geração automática de código único e metadados de entrada | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `RF-003`, `DT-001`, `ENT-001` | [RF-004.md](requisitos/RF-004.md) |
| **RF-005** | S | Lista pré-definida e editável de categorias | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `RF-003`, `DT-001` (CSD) | [RF-005.md](requisitos/RF-005.md) |
| **RF-006** | U | Edição e remoção de cadastro de item pelo gestor | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `ENT-001`, `INS-001` | [RF-006.md](requisitos/RF-006.md) |
| **RF-007** | U | Consulta pública ao catálogo de itens achados (web/mobile) | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `DT-001`, `DOC-001` | [RF-007.md](requisitos/RF-007.md) |
| **RF-008** | U | Busca por palavra-chave, filtros combináveis e ordenação | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `DT-001` (VB), `VAL-001` (Q16) | [RF-008.md](requisitos/RF-008.md) |
| **RF-009** | S | Exibição padronizada dos itens ativos no catálogo | Catálogo de Itens Achados | Alta (*Must*) | Implementado | `RF-007`, `INS-001` | [RF-009.md](requisitos/RF-009.md) |
| **RF-010** | U | Solicitação de retirada de item disponível | Retirada e Devolução | Alta (*Must*) | Implementado *(ajuste E1 em `#12`)* | `DT-001` (VB), `DOC-001` | [RF-010.md](requisitos/RF-010.md) |
| **RF-011** | S | Atualização para `Solicitado` e exibição do atendimento da secretaria | Retirada e Devolução | Alta (*Must*) | Implementado | `RF-010`, `DT-001` | [RF-011.md](requisitos/RF-011.md) |
| **RF-012** | U | Visualização da fila de solicitações pendentes pelo gestor | Retirada e Devolução | Alta (*Must*) | Implementado | `DT-001`, `INS-001` | [RF-012.md](requisitos/RF-012.md) |
| **RF-013** | U | Aprovação e recusa de solicitação com motivo e retorno a `Disponível` | Retirada e Devolução | Média (*Should*) | Implementado | `DOC-001` (M1), `INS-001` | [RF-013.md](requisitos/RF-013.md) |
| **RF-014** | U | Registro presencial de devolução com critério de conferência editável | Retirada e Devolução | Alta (*Must*) | Implementado | `DT-001`, `DOC-001` (M1), `ENT-001` | [RF-014.md](requisitos/RF-014.md) |
| **RF-015** | S | Encerramento da devolução (`Devolvido`), auditoria e retirada do catálogo | Retirada e Devolução | Alta (*Must*) | Implementado | `RF-014`, `DOC-001` (M1) | [RF-015.md](requisitos/RF-015.md) |
| **RF-016** | U | Configuração do prazo de permanência em dias pelo gestor | Catálogo de Itens Abandonados | Alta (*Must*) | Implementado | `DT-001`, `CON-001`, `ENT-001` | [RF-016.md](requisitos/RF-016.md) |
| **RF-017** | S | Cálculo da data limite e transição automática para `Abandonado` | Catálogo de Itens Abandonados | Alta (*Must*) | Implementado | `RF-016`, `INS-001` | [RF-017.md](requisitos/RF-017.md) |
| **RF-018** | U | Consulta pública ao catálogo de itens abandonados | Catálogo de Itens Abandonados | Alta (*Must*) | Implementado *(filtros/ordem em PR `#26`)* | `INS-001` (Seção 1.1 MVP) | [RF-018.md](requisitos/RF-018.md) |
| **RF-019** | U | Solicitação de reaproveitamento de item abandonado funcional | Catálogo de Itens Abandonados | Média (*Should*) | Implementado | `DT-001`, `INS-001` | [RF-019.md](requisitos/RF-019.md) |
| **RF-020** | U | Registro de destinação final (`Reaproveitamento`, `Doação` ou `Descarte`) | Catálogo de Itens Abandonados | Alta (*Must*) | Implementado | `DT-001`, `ENT-001`, `INS-001` | [RF-020.md](requisitos/RF-020.md) |
| **RF-021** | U | Consulta ao histórico gerencial de entradas e saídas com filtros | Gestão | Média (*Should*) | Implementado *(filtro E/S em PR `#27`)* | `DT-001`, `ENT-001` | [RF-021.md](requisitos/RF-021.md) |

> **Evoluções incrementais acatadas após a validação `VAL-001` (Q16–Q17):**
> - **Múltiplas fotos por item (até 5 + galeria):** incorporada como evolução de `RF-003` e `RF-009` (Issues `#9` e `#14`, PRs `#17` e `#20` — *Done*).
> - **Seção de comentários e moderação nos detalhes do item:** funcionalidade complementar aprovada em `VAL-001` (Issues `#10` e `#15`, PRs `#18` e `#19` — *Done*; regulada por `RN-012`).
> - **Critérios adicionais de ordenação no catálogo e gestão:** incorporada como evolução de `RF-008` e `RF-021` (Issue `#11`, PR `#21` — *Done*).
> - **Localização explícita da secretaria na página principal:** evolução de `RF-007` e `RF-011` (Issue `#13` — *Doing*).
> - **Flexibilização do e-mail no cadastro durante o MVP:** evolução temporária de `RF-001` (Issue `#7`, PR `#8` — *Done*).

## Não funcionais (12 requisitos do MVP)

Classificação baseada na taxonomia de Sommerville (Produto, Organizacional e Externo):

| ID | Nível | Atributo de qualidade | Critério verificável | Prioridade (MoSCoW) | Status | Arquivo |
|---|:---:|---|---|:---:|---|---|
| **RNF-001** | U | Produto · Usabilidade | Usuário sem treinamento prévio deve cadastrar um item e solicitar retirada sem ajuda, verificado em teste de usabilidade com comunidade/secretaria (`VAL-001`: SUS 90,60; 100% localização de busca e cadastro) | Alta (*Must*) | Validado | [RNF-001.md](requisitos/RNF-001.md) |
| **RNF-002** | U | Produto · Portabilidade | Operar via navegador web em computador e celular sem instalação de aplicativo nativo | Alta (*Must*) | Implementado | [RNF-002.md](requisitos/RNF-002.md) |
| **RNF-003** | S | Produto · Portabilidade | Interface responsiva a partir de `360 px` de largura, compatível com as 2 versões mais recentes de Chrome, Firefox, Edge e Safari | Alta (*Must*) | Implementado | [RNF-003.md](requisitos/RNF-003.md) |
| **RNF-004** | S | Produto · Eficiência (desempenho) | Buscas e filtros nos dois catálogos devem responder em até `2 segundos` com até `1.000 itens` cadastrados | Média (*Should*) | Em validação (`#16`) | [RNF-004.md](requisitos/RNF-004.md) |
| **RNF-005** | S | Produto · Eficiência (espaço) | Aceitar imagens JPG, PNG (e WebP) de até `13 MB`, com redimensionamento automático (`≤ 1280 px`) e compressão JPEG via `<canvas>` antes do upload | Média (*Should*) | Implementado | [RNF-005.md](requisitos/RNF-005.md) |
| **RNF-006** | S | Produto · Confiabilidade | Rotina automática (`pg_cron`) deve verificar prazos e marcar itens vencidos como `Abandonado` pelo menos `1 vez por dia` sem ação do gestor | Alta (*Must*) | Implementado | [RNF-006.md](requisitos/RNF-006.md) |
| **RNF-007** | S | Produto · Confiabilidade | Disponibilidade mínima de `99%` durante o horário de funcionamento da secretaria nos dias úteis | Média (*Should*) | Em monitoramento (Vercel/Supabase) | [RNF-007.md](requisitos/RNF-007.md) |
| **RNF-008** | S | Produto · Confiabilidade | Backup automático diário do banco de dados, mantido por no mínimo `30 dias` *(condicionado ao plano de hospedagem em produção oficial)* | Média (*Should*) | Condicionado ao plano | [RNF-008.md](requisitos/RNF-008.md) |
| **RNF-009** | U | Produto · Proteção / Privacidade | Dados pessoais de quem cadastra, solicita ou retira itens visíveis apenas ao gestor (via RLS); itens sensíveis sem foto exposta ao público e EXIF/GPS removidos | Alta (*Must*) | Implementado | [RNF-009.md](requisitos/RNF-009.md) |
| **RNF-010** | S | Produto · Proteção / Segurança | Toda comunicação via HTTPS (TLS 1.2+) e nenhuma credencial ou senha armazenada em texto puro ou no código-fonte | Alta (*Must*) | Implementado | [RNF-010.md](requisitos/RNF-010.md) |
| **RNF-011** | U | Organizacional | Regras de prazo, guarda e destinação subordinadas às normas da UFPB e Direção do CI, com ajuste de prazo pelo gestor sem alteração de código | Alta (*Must*) | Implementado | [RNF-011.md](requisitos/RNF-011.md) |
| **RNF-012** | U | Externo · Legal (LGPD) | Cumprir a Lei nº 13.709/2018: coletar apenas dados necessários, informar finalidade na interface e excluir/anonimizar dados após prazo de retenção definido pela Direção do CI | Alta (*Must*) | Implementado *(prazo formal em aberto)* | [RNF-012.md](requisitos/RNF-012.md) |

## Requisitos fora do MVP (`Won't`, por ora)

Registrados na lista preliminar do Marco II e postergados para versões futuras para manter o foco nos dois módulos centrais:

| ID Preliminar | Descrição | Motivo da exclusão do MVP |
|---|---|---|
| `RF15` (prel.) | Abertura de chamado de item perdido pelo usuário | Módulo de chamados ficou fora do recorte do MVP (`DEC-001`). |
| `RF16` (prel.) | Aviso automático por e-mail ao dono de chamado compatível | Depende de chamados e serviço de notificações automáticas, fora do MVP. |
| `RF17` (prel.) | Encerramento automático de chamados por validade | Depende de `RF15` (prel.). |
| `RF11` parcial (prel.) | Aviso automático ao gestor a cada nova solicitação | Substituído no MVP pela fila de solicitações pendentes (`RF-012`). |
| `RF21` parcial (prel.) | Painel com alertas proativos de itens próximos do vencimento | Mantida a fila (`RF-012`) e a ordenação por prazo (`RF-008`/`RF-021`); alertas ficam para fase futura. |
| Sugestão Q16 (`VAL-001`) | Alertas via WhatsApp a cada novo item cadastrado | Fora do escopo do MVP; demanda integração externa e sobrepõe-se ao futuro fluxo de notificações. |

## Critério de priorização

A equipe adotou o método **MoSCoW** (*Must*, *Should*, *Could*, *Won't*) combinado à análise de **dependência técnica, risco legal e aderência ao núcleo do MVP** (2 módulos: Achados e Abandonados):

- **Must (26 requisitos — 18 RF + 8 RNF):** indispensáveis para executar o ciclo completo *cadastrar → consultar → solicitar → devolver ou abandonar → destinar* com segurança, privacidade e acessibilidade mobile.
  - *Justificativa de promoções críticas durante a inspeção (`INS-001`):* `RF-005` (categorias) subiu de *Should* para *Must* porque o cadastro (`RF-003`) e os filtros (`RF-008`) dependem dela; `RF-011` subiu para *Must* por ser consequência direta de `RF-010`; `RF-017` e `RF-020` subiram para *Must* por constituírem o núcleo operacional do módulo de itens abandonados; `RNF-009`, `RNF-010` e `RNF-012` são *Must* pelo risco legal (LGPD) e de segurança.
- **Should (7 requisitos — 3 RF + 4 RNF):** agregam controle gerencial, reaproveitamento e metas de desempenho/confiabilidade (`RF-013`, `RF-019`, `RF-021`, `RNF-004`, `RNF-005`, `RNF-007`, `RNF-008`), implementados logo após o núcleo.
- **Could (0 no MVP):** `RF-019` (reaproveitamento) foi promovido de *Could* para *Should* por ser valor direto do módulo de abandonados; os demais *Could* preliminares foram movidos para *Won't*.
- **Won't (por ora):** funcionalidades de chamados de itens perdidos e notificações automáticas.

## Checklist de qualidade

- [x] Cada requisito possui ID único, origem, prioridade e status
- [x] Cada RF descreve comportamento observável do sistema
- [x] Cada RNF apresenta condição e medida de verificação
- [x] Regras de negócio não estão confundidas com RF/RNF (separadas em [04-regras-negocio.md](04-regras-negocio.md))
- [x] Conflitos, dependências e exceções estão explícitos (nas fichas em `docs/requisitos/` e em `02-elicitacao.md` / `08-rastreabilidade.md`)
- [x] Requisitos críticos possuem justificativa de prioridade
