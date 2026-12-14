# 8. Rastreabilidade e consistência

## Matriz de rastreabilidade — Requisitos Funcionais

| Necessidade / origem | Requisito | Regra(s) | Caso(s) de uso | Protótipo / UI | Validação | Situação |
|---|---|---|---|---|---|---|
| `DT-001` (VB), `VAL-001` (Q17) | [RF-001](requisitos/RF-001.md) — Autenticação | `RN-008`, `RN-009` | `UC-001`..`UC-005` *(pré-condição / A2)* | `UI-001`, `UI-009` | `INS-001`, `VAL-001`, PR `#8` | Implementado *(flexibilizado no MVP)* |
| `RF-001`, `DT-001` (VB) | [RF-002](requisitos/RF-002.md) — Controle de acesso por perfil | `RN-007`, `RN-008`, `RN-012` | `UC-001`, `UC-003`, `UC-004`, `UC-005` | `UI-001`, `UI-006`..`UI-011` | `INS-001`, PR `#8` (RLS) | Implementado |
| `DT-001`, `ENT-001`, `VAL-001` (Q16) | [RF-003](requisitos/RF-003.md) — Cadastrar item (+ até 5 fotos) | `RN-001`, `RN-006`, `RN-010`, `RN-011` | [UC-001](casos-de-uso/UC-001.md) | `UI-004` | `INS-001`, `VAL-001` (Q13=100%), PR `#17`, PR `#20` | Implementado |
| `RF-003`, `DT-001`, `ENT-001` | [RF-004](requisitos/RF-004.md) — Código único e metadados de entrada | `RN-002`, `RN-007` | [UC-001](casos-de-uso/UC-001.md) | `UI-004`, `UI-010` | `INS-001`, PR `#8` | Implementado |
| `RF-003`, `DT-001` (CSD) | [RF-005](requisitos/RF-005.md) — Categorias pré-definidas e editáveis | `RN-006`, `RN-008` | [UC-001](casos-de-uso/UC-001.md), [UC-002](casos-de-uso/UC-002.md) | `UI-002`, `UI-004`, `UI-011` | `INS-001`, PR `#2`, PR `#8` | Implementado *(alinhamento de ícones em `#13`)* |
| `ENT-001`, `INS-001` | [RF-006](requisitos/RF-006.md) — Editar ou remover item | `RN-006`, `RN-008`, `RN-011` | *(Fluxo gerencial)* | `UI-010` | `INS-001`, PR `#8`, PR `#20` | Implementado |
| `DT-001`, `DOC-001` | [RF-007](requisitos/RF-007.md) — Consultar catálogo de achados | `RN-008`, `RN-012` | [UC-002](casos-de-uso/UC-002.md) | `UI-002`, `UI-003` | `INS-001`, `VAL-001` (Q11=100%), PR `#19` | Implementado *(local secretaria em `#13`)* |
| `DT-001` (VB), `VAL-001` (Q16) | [RF-008](requisitos/RF-008.md) — Buscar, filtrar e ordenar | `RN-008` | [UC-002](casos-de-uso/UC-002.md) | `UI-002` | `INS-001`, `VAL-001`, PR `#21` | Implementado |
| `RF-007`, `INS-001` | [RF-009](requisitos/RF-009.md) — Exibição padronizada no catálogo | `RN-002`, `RN-006`, `RN-010` | [UC-002](casos-de-uso/UC-002.md) | `UI-002`, `UI-003` | `INS-001`, `VAL-001` (Q12=96%), PR `#20` | Implementado |
| `DT-001` (VB), `DOC-001` | [RF-010](requisitos/RF-010.md) — Solicitar retirada | `RN-002`, `RN-008` | [UC-003](casos-de-uso/UC-003.md) | `UI-003` | `INS-001`, `VAL-001`, PR `#8` | Em ajuste *(exceção E1 na secretaria — `#12`)* |
| `RF-010`, `DT-001` | [RF-011](requisitos/RF-011.md) — Mudar para `Solicitado` e exibir atendimento | `RN-002`, `RN-007` | [UC-003](casos-de-uso/UC-003.md) | `UI-003`, `UI-009` | `INS-001`, PR `#8` | Implementado |
| `DT-001`, `INS-001` | [RF-012](requisitos/RF-012.md) — Fila de solicitações pendentes | `RN-007`, `RN-008` | [UC-003](casos-de-uso/UC-003.md), [UC-004](casos-de-uso/UC-004.md) | `UI-006` | `INS-001`, PR `#8` | Implementado |
| `DOC-001` (M1), `INS-001` | [RF-013](requisitos/RF-013.md) — Aprovar ou recusar com motivo | `RN-002`, `RN-003`, `RN-008` | [UC-004](casos-de-uso/UC-004.md) *(A1)* | `UI-006`, `UI-007`, `UI-009` | `INS-001`, PR `#8` *(incl. recusa pós-aprovação)* | Implementado |
| `DT-001`, `DOC-001`, `ENT-001` | [RF-014](requisitos/RF-014.md) — Registrar devolução e conferência | `RN-003`, `RN-007`, `RN-008` | [UC-004](casos-de-uso/UC-004.md) | `UI-007`, `UI-011` | `INS-001`, PR `#8` | Implementado |
| `RF-014`, `DOC-001` | [RF-015](requisitos/RF-015.md) — Encerrar devolução (`Devolvido`) | `RN-002`, `RN-003`, `RN-007` | [UC-004](casos-de-uso/UC-004.md) | `UI-007`, `UI-010` | `INS-001`, PR `#8` | Implementado |
| `DT-001`, `CON-001`, `ENT-001` | [RF-016](requisitos/RF-016.md) — Configurar prazo de permanência | `RN-004`, `RN-008` | *(Fluxo gerencial)* | `UI-011` | `INS-001`, PR `#8` *(recálculo bidirecional)* | Implementado *(prazo oficial em aberto)* |
| `RF-016`, `INS-001` | [RF-017](requisitos/RF-017.md) — Transição automática para `Abandonado` | `RN-002`, `RN-004` | [UC-005](casos-de-uso/UC-005.md) | `UI-005`, `UI-008`, `UI-010` | `INS-001`, PR `#8` (`pg_cron`) | Implementado |
| `INS-001` (Seção 1.1 MVP) | [RF-018](requisitos/RF-018.md) — Consultar catálogo de abandonados | `RN-004`, `RN-005`, `RN-008` | [UC-005](casos-de-uso/UC-005.md) | `UI-005` | `INS-001`, `VAL-001`, PR `#26` *(Review)* | Implementado *(filtros/ordem em PR `#26`)* |
| `DT-001`, `INS-001` | [RF-019](requisitos/RF-019.md) — Solicitar reaproveitamento | `RN-002`, `RN-005`, `RN-008` | [UC-003](casos-de-uso/UC-003.md), [UC-004](casos-de-uso/UC-004.md), [UC-005](casos-de-uso/UC-005.md) | `UI-003`, `UI-005`, `UI-006` | `INS-001`, PR `#2`, PR `#8` | Implementado |
| `DT-001`, `ENT-001`, `INS-001` | [RF-020](requisitos/RF-020.md) — Registrar destinação final | `RN-002`, `RN-005`, `RN-008` | [UC-005](casos-de-uso/UC-005.md) | `UI-008`, `UI-010` | `INS-001`, PR `#8` | Implementado |
| `DT-001`, `ENT-001` | [RF-021](requisitos/RF-021.md) — Histórico de entradas e saídas | `RN-007`, `RN-008` | *(Fluxo gerencial)* | `UI-010` | `INS-001`, PR `#21`, PR `#27` *(Review)* | Implementado *(filtro E/S em PR `#27`)* |

## Matriz de rastreabilidade — Requisitos Não Funcionais

| Necessidade / origem | Requisito | Regra(s) | RFs / UCs relacionados | Protótipo / UI | Validação | Situação |
|---|---|---|---|---|---|---|
| `DT-001` (persona Maria) | [RNF-001](requisitos/RNF-001.md) — Usabilidade sem treinamento | — | `UC-001`..`UC-005` | `UI-001`..`UI-011` | `INS-001`, `VAL-001` (SUS 90,60; Learnability 96,00) | Validado |
| `DT-001` (VB) | [RNF-002](requisitos/RNF-002.md) — Acesso web sem instalação | — | `RF-007`, `RF-018` | `UI-001`..`UI-011` | `INS-001`, `VAL-001`, Vercel prod | Implementado |
| `RNF-002`, `INS-001` | [RNF-003](requisitos/RNF-003.md) — Responsividade `≥ 360 px` e browsers | — | `RF-007`, `RF-018` | `UI-001`..`UI-011` | `INS-001`, `VAL-001` (Q17), `#16` | Implementado *(checagem final `#16`)* |
| `RF-008`, `DT-001` (VB) | [RNF-004](requisitos/RNF-004.md) — Resposta `≤ 2 s` (até 1.000 itens) | — | `RF-008`, `RF-018`, `RF-021` | `UI-002`, `UI-005`, `UI-010` | `INS-001`, `#16` | Em validação (`#16`) |
| `RF-003`, `VAL-001` | [RNF-005](requisitos/RNF-005.md) — Upload até `13 MB` e compressão | `RN-011` | `RF-003`, `RF-006` | `UI-004`, `UI-010` | `INS-001`, PR `#8`, PR `#17`, PR `#20` | Implementado |
| `RF-017`, `INS-001` | [RNF-006](requisitos/RNF-006.md) — Rotina diária de prazos (`pg_cron`) | `RN-004` | `RF-016`, `RF-017` | `UI-011` | `INS-001`, PR `#8` | Implementado |
| `ENT-001`, `INS-001` | [RNF-007](requisitos/RNF-007.md) — Disponibilidade `≥ 99%` | — | Todo o sistema | Vercel + Supabase | `INS-001`, `#16` | Em monitoramento |
| `RF-021`, `INS-001` | [RNF-008](requisitos/RNF-008.md) — Backup diário (retenção `≥ 30 d`) | — | `RF-021` | Supabase Postgres | `INS-001` | Condicionado ao plano de produção oficial |
| `DT-001` (CSD), `DOC-001` | [RNF-009](requisitos/RNF-009.md) — Proteção de PII e itens sensíveis | `RN-006`, `RN-007`, `RN-011` | `RF-002`..`RF-004`, `RF-009`, `RF-011`, `RF-014` | `UI-002`..`UI-004`, `UI-006`, `UI-007`, `UI-009` | `INS-001`, PR `#8`, PR `#17`, PR `#20` (Advisors limpos) | Implementado |
| `INS-001` (equipe) | [RNF-010](requisitos/RNF-010.md) — HTTPS (TLS 1.2+) e sem credencial em texto puro | `RN-008`, `RN-009` | `RF-001`, `RF-002` | `UI-001`, Vercel + Supabase | `INS-001`, PR `#8` | Implementado |
| `CON-001`, `ENT-001` | [RNF-011](requisitos/RNF-011.md) — Aderência às normas CI/UFPB sem alterar código | `RN-004`, `RN-005` | `RF-016`, `RF-020` | `UI-011` | `INS-001`, PR `#8` | Implementado *(aguarda normativa formal)* |
| `DT-001` (VB), `INS-001` | [RNF-012](requisitos/RNF-012.md) — Conformidade LGPD e retenção | `RN-006`, `RN-007` | `RF-001`, `RF-003`, `RF-004`, `RF-014` | `UI-004`, `UI-009` | `INS-001`, PR `#8` | Implementado *(prazo de retenção em aberto)* |

## Inspeção de consistência

- [x] Todo requisito tem origem ou justificativa documentada (`DT-001`, `DOC-001`, `CON-001`, `ENT-001`, `INS-001`, `VAL-001`)
- [x] Todo RF importante está coberto por caso de uso (`UC-001`..`UC-005`) ou justificativa explícita em [05-casos-de-uso.md](05-casos-de-uso.md#cobertura)
- [x] Protótipos e telas em produção não introduzem funções sem requisito ou decisão documentada (evoluções de múltiplas fotos, comentários e ordenação rastreadas a `VAL-001` / `DEC-006`)
- [x] Regras de negócio (`RN-001`..`RN-012`) aparecem nos fluxos relevantes
- [x] Alterações aprovadas em `VAL-001` foram propagadas ao código, ao banco Supabase e a este SRS
- [x] Relações conferidas diretamente contra os PDFs dos Marcos I, II e Final e o código em `app/`

## Problemas e inconsistências encontrados

| ID | Artefatos em conflito | Problema identificado | Gravidade | Issue / PR | Situação |
|---|---|---|---|---|---|
| **INC-001** | `RF-001` (`doc Marco II.pdf` vs. `slides Marco II.pdf` vs. `VAL-001` Q17) | O documento do Marco II especifica conta UFPB/STI ou `@ufpb.br`, o slide 6 cita `@academico.ufpb.br`, e a validação `Q17` motivou flexibilização para qualquer e-mail válido no MVP. | G2 (Média) | PR `#8` (`RN-009`) | Mitigado no MVP; integração STI fica para adoção oficial |
| **INC-002** | `UC-003` (Exceção E1) vs. `app/js/views-manager.js` | A exceção E1 (item indisponível no momento da solicitação) precisa de tratamento consistente também na visão da secretaria quando o status muda em sessão concorrente. | G1 (Alta) | Issue `#12` | Em correção (*Doing*) |
| **INC-003** | `VAL-001` (Q16) vs. `UI-002` / `UI-011` | Localização da secretaria não aparecia destacada na home do catálogo e ícones da aba de categorias na gestão apresentavam desalinhamento visual. | G3 (Baixa) | Issue `#13` | Em correção (*Doing*) |
| **INC-004** | `RF-021` vs. `UI-010` (`app/js/views-manager.js`) | O filtro por período na tela de itens do gestor considerava apenas a data de entrada, podendo omitir saídas (devoluções/destinações) ocorridas no intervalo selecionado. | G2 (Média) | Issue `#22` / PR `#27` | Em revisão (*Review*) |
| **INC-005** | `RF-016`, `RNF-011`, `RNF-012` vs. Direção do CI | Não existe normativa formal da Direção do CI definindo o prazo oficial de guarda (hoje provisório em `90 dias` frente aos 2 períodos informais de `ENT-001`) nem o prazo oficial de retenção/anonimização de PII (LGPD). | G2 (Média) | Dependência externa (`CON-001`) | Em aberto *(mitigado por parametrização em `UI-011`)* |
| **INC-006** | `slides Marco I.pdf` (Vision Box) vs. semestre real; `Descrição dos casos de uso.pdf` (`UC-004`) | A arte da Vision Box traz o selo `v1 · 2025.2` (o repositório/disciplina é `2026.2`), e a última linha da referência de `RF15` em `UC-004` estava truncada no PDF; corrigido nas fichas Markdown do SRS. | G4 (Cosmética) | Corrigido neste SRS (`chore/preencher-srs`) | Resolvido na documentação Markdown |
| **INC-007** | `RNF-008` vs. hospedagem gratuita do MVP | O requisito pede backup diário mantido por 30 dias, porém o plano gratuito do Supabase usado na hospedagem acadêmica do MVP tem política de backup mais restrita; exige ajuste de plano ou rotina externa em produção oficial. | G3 (Baixa) | Registrado em [RNF-008.md](requisitos/RNF-008.md) | Condicionado à implantação oficial |
