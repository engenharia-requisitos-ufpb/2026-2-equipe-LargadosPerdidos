# Registro de decisões

Registro das principais decisões técnicas, de escopo e de negócio tomadas coletivamente pela equipe ao longo dos Marcos I, II e Final.

## DEC-001 — Recorte do MVP em dois módulos (Achados e Abandonados)
- **Data:** Marco II (2026.2)
- **Problema / necessidade:** A lista preliminar levantou 23 RFs e 11 RNFs (34 requisitos), incluindo abertura de chamados de itens perdidos e notificações automáticas por e-mail/alertas, o que ampliava o risco de prazo e complexidade de infraestrutura na disciplina.
- **Alternativas consideradas:** (A) Implementar todos os 34 requisitos preliminares, incluindo módulo de chamados e serviço de e-mail transacional; (B) Recortar o MVP nos dois módulos essenciais — Catálogo de Itens Achados e Catálogo de Itens Abandonados — com acompanhamento das solicitações pela fila do gestor.
- **Critérios e argumentos:** Foco no valor central validado com a secretaria (`ENT-001`), viabilidade técnica no prazo da disciplina (`INS-001` Q5) e menor dependência de serviços externos de e-mail/mensageria.
- **Decisão e justificativa:** Adotada a alternativa **B**. Chamados de itens perdidos (`RF15`–`RF17` preliminares) e notificações automáticas (`RF11`/`RF21` parciais) foram registrados como *Won't (por ora)*, permitindo consolidar 33 requisitos validados (21 RF + 12 RNF; 26 *Must*, 7 *Should*) e entregar o fluxo completo em produção.
- **Participantes e contribuições:** Toda a equipe durante a definição do MVP e inspeção `INS-001`.
- **Divergências / pendências:** Reavaliar chamados e notificações apenas em eventual fase pós-MVP.
- **Impacto:** `01-visao.md`, `03-requisitos.md`, `RF-011`, `RF-012`, `RF-017`..`RF-020`.
- **Issue / PR:** [PR #6](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/6)

## DEC-002 — Rastreabilidade na entrega e lista editável de critérios de conferência
- **Data:** Correção do Marco I / Marco II (2026.2)
- **Problema / necessidade:** No atendimento atual da secretaria (`ENT-001`), não existe conferência formal de titularidade, havendo relato real de item retirado por engano (`DOC-001`). Por outro lado, objetos comuns (garrafas, casacos, cadernos) raramente possuem nota fiscal ou prova documental prévia.
- **Alternativas consideradas:** (A) Exigir comprovação documental rígida para todo objeto; (B) Não exigir verificação alguma; (C) Priorizar rastreabilidade de quem retira (nome + matrícula/documento + gestor + data/hora) combinada a critérios práticos de conferência em lista editável pela própria secretaria.
- **Critérios e argumentos:** Baixo atrito no atendimento presencial (persona *Maria*), viabilidade prática para objetos comuns e responsabilização auditável em caso de contestação.
- **Decisão e justificativa:** Adotada a alternativa **C**. Definida lista inicial (documento com foto, nome marcado no item, detalhe único descrito pelo dono ou desbloqueio do aparelho) configurável em `#/secretaria/config` (`UI-011`), além de permitir recusa pós-aprovação caso o solicitante não comprove a posse presencialmente (`UC-004` A1).
- **Participantes e contribuições:** Toda a equipe na Correção do Marco I (Ponto 5) e na revisão do Marco II (`INS-001`).
- **Divergências / pendências:** Confirmar lista definitiva com as servidoras da secretaria em caso de adoção oficial.
- **Impacto:** `RF-013`, `RF-014`, `RF-015`, `RN-003`, `UC-004`, `UI-007`, `UI-011`.
- **Issue / PR:** [PR #6](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/6), [PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8)

## DEC-003 — Prazo de permanência parametrizável em dias (padrão provisório de 90 dias)
- **Data:** Marco II (2026.2)
- **Problema / necessidade:** A Direção do CI confirmou (`CON-001`) que não há normativa interna de achados e perdidos, enquanto a secretaria pratica informalmente o acúmulo por até 2 períodos letivos sem controle individual (`ENT-001`).
- **Alternativas consideradas:** (A) Fixar um prazo estático no código-fonte; (B) Parametrizar `prazo_dias` no banco de dados com recálculo automático diário (`pg_cron`) e ajuste bidirecional imediato pela tela de configurações do gestor.
- **Critérios e argumentos:** O sistema não cria normas institucionais (delimitação de escopo da Correção do Marco I), devendo adaptar-se sem novo deploy assim que a Direção formalizar o prazo.
- **Decisão e justificativa:** Adotada a alternativa **B**, com valor provisório de **90 dias** editável em `UI-011` e recálculo bidirecional (`disponivel ↔ abandonado` na RPC `verificar_prazos()`).
- **Participantes e contribuições:** Toda a equipe (`CON-001`, `ENT-001`, `INS-001`); implementação bidirecional revisada por `@Asfuri` e `@hvslucas`.
- **Divergências / pendências:** Prazo oficial definitivo segue pendente de normativa da Direção do CI (`INC-005`).
- **Impacto:** `RF-016`, `RF-017`, `RN-004`, `RNF-006`, `RNF-011`, `UI-011`.
- **Issue / PR:** [PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8)

## DEC-004 — Proteção LGPD para itens sensíveis, remoção de EXIF/GPS e isolamento via RLS
- **Data:** Marco II / Marco Final (2026.2)
- **Problema / necessidade:** Embora a secretaria não adote sigilo formal no processo manual (`ENT-001`), o sistema coleta nome, matrícula e e-mail e recebe fotos tiradas por celular (que carregam metadados EXIF/GPS) e documentos pessoais (RG, CPF, CNH, cartões, crachás).
- **Alternativas consideradas:** (A) Restringir dados apenas na interface (frontend); (B) Aplicar proteção em camadas: ocultação automática de fotos em itens sensíveis e categoria `Documentos`, reprocessamento obrigatório via `<canvas>` para limpar EXIF/GPS, separação de PII em `itens_auditoria` e políticas RLS no PostgreSQL.
- **Critérios e argumentos:** Conformidade com a LGPD (Lei nº 13.709/2018), impossibilidade de vazamento por consulta direta à API pública do Supabase e privacidade dos estudantes que fotografam itens.
- **Decisão e justificativa:** Adotada a alternativa **B**. Todas as 7 RPCs restritas à secretaria foram configuradas como `SECURITY INVOKER` com `GRANT`s de privilégio mínimo e Advisors de segurança limpos.
- **Participantes e contribuições:** Toda a equipe na especificação (`RNF-009`, `RNF-012`); implementação e endurecimento RLS por `@Asfuri` com revisão de `@hvslucas`.
- **Divergências / pendências:** Prazo formal de retenção/anonimização de PII depende de alinhamento com a Direção do CI (`INC-005`).
- **Impacto:** `RF-002`, `RF-003`, `RF-009`, `RN-006`, `RN-007`, `RN-011`, `RNF-005`, `RNF-009`, `RNF-010`, `RNF-012`.
- **Issue / PR:** [PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8), [PR #17](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/17)

## DEC-005 — Flexibilização temporária do e-mail institucional no cadastro do MVP
- **Data:** 13 de dezembro de 2026
- **Problema / necessidade:** Na validação do frontend (`VAL-001` Q17), um participante apontou a exigência exclusiva de e-mail institucional da UFPB como barreira de uso/teste; além disso, a integração direta com o SIGAA/STI permanece fora do controle imediato da equipe.
- **Alternativas consideradas:** (A) Manter o bloqueio estrito para `@academico.ufpb.br` / `@ufpb.br`; (B) Permitir qualquer e-mail válido no cadastro durante a hospedagem temporária do MVP, mantendo a integração institucional com o SIGAA/STI como meta de adoção oficial.
- **Critérios e argumentos:** Amplia a testabilidade por avaliadores e comunidade durante a disciplina sem comprometer o controle por perfil (novas contas sempre nascem como `usuario`).
- **Decisão e justificativa:** Adotada a alternativa **B** (`perfis_email_check` flexibilizada na migration `issue7_email_recusa_prazos_bidirecional`), documentando a divergência controlada em `RN-009` e `INC-001`.
- **Participantes e contribuições:** Triagem coletiva em `Análise do forms.pdf`; implementação por `@Asfuri` e revisão por `@hvslucas`.
- **Divergências / pendências:** Reativar restrição institucional ou SSO da STI/UFPB em caso de adoção oficial.
- **Impacto:** `RF-001`, `RN-009`, `UI-001`, `VAL-001`.
- **Issue / PR:** [Issue #7](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/issues/7) / [PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8)

## DEC-006 — Priorização e triagem de melhorias pós-validação (`VAL-001` Q16–Q17)
- **Data:** 13 de dezembro de 2026
- **Problema / necessidade:** A validação com 25 participantes (`VAL-001`) trouxe 7 respostas em `Q16` (sugestões) e 6 em `Q17` (dificuldades), incluindo pedidos fora do escopo do MVP e divergências internas sobre a adoção de comentários.
- **Alternativas consideradas:** (A) Implementar todas as sugestões (incluindo WhatsApp e troca de hora por período); (B) Congelar o protótipo sem incorporar nenhum feedback; (C) Acatar melhorias de alto impacto alinhadas ao MVP e justificar formalmente o adiamento ou rejeição das demais.
- **Critérios e argumentos:** Impacto direto na identificação dos objetos (`Q12`), aderência ao escopo e custo/risco de implementação.
- **Decisão e justificativa:** Adotada a alternativa **C**:
  - **Acatadas:** múltiplas fotos por item (até 5 + galeria — Issues `#9`/`#14`), seção de comentários com moderação (`RN-012` — Issues `#10`/`#15`), novos filtros de ordenação (`RF-008` — Issue `#11`) e exibição explícita da localização da secretaria (`Issue #13`).
  - **Adiadas:** alertas por WhatsApp (sobrepõe notificações fora do MVP) e horário físico de atendimento (operacional da secretaria).
  - **Rejeitadas:** trocar hora exata por período (`RN-010`) e trocar `"Achado há X dias"` por `"Perdido há X dias"`.
- **Participantes e contribuições:** Triagem coletiva registrada em `Análise do forms.pdf`; issues abertas por `@hvslucas` e implementadas por `@Asfuri`, `@hvslucas` e `@Yvesena`.
- **Divergências / pendências:** Seção de comentários teve divergência inicial sobre moderação, resolvida com limite de 500 caracteres, login obrigatório para publicar e exclusão por autor/gestor.
- **Impacto:** `RF-003`, `RF-007`, `RF-008`, `RF-009`, `RN-010`, `RN-011`, `RN-012`, `UI-002`, `UI-003`, `UI-004`, `UI-010`.
- **Issue / PR:** [PR #17](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/17), [PR #18](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/18), [PR #19](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/19), [PR #20](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/20), [PR #21](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/21), [Issue #13](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/issues/13)

## DEC-007 — Migração do protótipo estático para arquitetura real (Vercel + Supabase)
- **Data:** 13 de dezembro de 2026
- **Problema / necessidade:** O protótipo inicial operava com `localStorage` e contas de demonstração com credenciais hardcoded, o que violava `RNF-009` e `RNF-010` e impedia compartilhamento real de dados entre usuários e secretaria.
- **Alternativas consideradas:** (A) Manter apenas protótipo simulado em `localStorage`; (B) Construir servidor backend customizado (Node/Express + banco próprio); (C) Manter o frontend SPA estático sem bundler na Vercel integrado diretamente ao Supabase (Auth, PostgreSQL 17, RPCs, RLS, Storage e `pg_cron`).
- **Critérios e argumentos:** Velocidade de entrega, eliminação de senhas em texto puro (`RNF-010`), enforcement de LGPD no banco via RLS (`RNF-009`), suporte nativo a `pg_cron` (`RNF-006`) e simplicidade para rodar localmente (`README.md`).
- **Decisão e justificativa:** Adotada a alternativa **C**. O protótipo foi importado via `git subtree` (PR `#2`) e integrado ao Supabase real na PR `#8`, com deploy em produção em `https://largados-e-perdidos.vercel.app/`.
- **Participantes e contribuições:** Protótipo base criado por `@IgorCGouveia`; integração Supabase, migrations e deploy na Vercel por `@Asfuri`; revisão cruzada por `@hvslucas`.
- **Divergências / pendências:** Limitações do plano gratuito do Supabase para backup de 30 dias (`RNF-008` / `INC-007`) e pausa por inatividade (`RNF-007`) documentadas para eventual implantação oficial.
- **Impacto:** `RF-001`..`RF-021`, `RNF-002`..`RNF-012`.
- **Issue / PR:** [PR #2](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/2), [PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8)
