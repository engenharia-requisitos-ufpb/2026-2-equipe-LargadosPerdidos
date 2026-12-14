# 7. Validação dos requisitos e protótipos

## Plano

| ID | Objetivo | Participantes / perfis | Tarefas ou questões | Critérios de sucesso | Responsáveis |
|---|---|---|---|---|---|
| **INS-001** | Validar qualidade, completude, consistência, realismo, verificabilidade e rastreabilidade da lista preliminar de 34 requisitos | Equipe de desenvolvimento (revisão cruzada + análise assistida) | Inspeção individual de cada RF e RNF segundo 7 perguntas (`Q1`–`Q7`: Validade, Clareza, Completude, Consistência, Realismo, Verificabilidade e Rastreabilidade) | 100% dos requisitos do MVP com resposta positiva nas 7 perguntas ou com pendência explícita registrada (Seção 3.5 do Marco II) | Toda a equipe |
| **VAL-001** | Avaliar usabilidade percebida, clareza dos fluxos centrais e intenção de adoção do protótipo web interativo | Comunidade acadêmica do CI/UFPB (**N = 25** respondentes anônimos) | Formulário estruturado: **10 itens SUS** (`Q1`–`Q10`, escala Likert 1–5), **5 questões funcionais e de aceitação** (`Q11`–`Q15`: localizar consulta, suficiência das informações, compreender cadastro, comparação com método tradicional e intenção de uso) e **2 abertas opcionais** (`Q16` sugestões, `Q17` dificuldades) | Score SUS médio `> 68` pontos (benchmark da literatura), `≥ 80%` de compreensão nos fluxos essenciais (`Q11`, `Q13`) e triagem formal de 100% dos feedbacks abertos | Toda a equipe |
| **VAL-002** | Validar fluxos ponta a ponta em produção (`https://largados-e-perdidos.vercel.app/` + Supabase real) após integração de todas as evoluções do MVP | Integrantes da equipe simulando `Usuário` e `Gestor` em desktop e celular (`≥ 360 px`) | Checklist da Issue `#16`: cadastro/login com e-mail livre, RLS (`usuario` vs. `gestor`), upload múltiplo + EXIF + RNF09, comentários/moderação, ordenação, localização da secretaria, exceção E1 (`UC-003`), recusa pós-aprovação e recálculo de `prazo_dias` | 100% dos fluxos do checklist aprovados em desktop e mobile sem erros no console e Advisors do Supabase limpos | Equipe (`#16`) |

## Execução e resultados

| ID | Marco / Status | Método executado | Evidência anonimizada | Resultado principal | Limitações observadas | Decisão / Issue |
|---|---|---|---|---|---|---|
| **INS-001** | Marco II · **Concluída** | Inspeção formal por checklist (`Q1`–`Q7`) sobre 34 requisitos preliminares | [doc Marco II.pdf](Marco%20II/doc%20Marco%20II.pdf) (Seção 3) | Consolidação do MVP em **33 requisitos validados** (21 RF + 12 RNF; 26 *Must* + 7 *Should*); 5 itens movidos para *Won't* (chamados e notificações); 2 novos requisitos criados (`RF-018`, `RNF-006`); 5 pontos condicionais documentados (Seção 3.5). | Pendências externas à equipe (normativa de prazo, prazo de retenção LGPD e viabilidade STI) permanecem em aberto junto à Direção/STI. | `DEC-001`, `DEC-002`, `DEC-003` |
| **VAL-001** | Marco Final · **Concluída** | Formulário estruturado anônimo (SUS + `Q11`–`Q17`) com **N = 25** participantes sobre o protótipo web | [Análise do forms.pdf](Marco%20Final/An%C3%A1lise%20do%20forms.pdf) | **Score SUS médio: 90,60** (mediana **97,50**; DP **16,99**; mín.–máx. 37,50–100,00; **92% / 23 de 25** acima de 68). **Learnability: 96,00** (mediana 100,00; DP 8,63). **Usability: 89,25** (mediana 96,88; DP 19,58). `Q11` (localizar busca): **100%**; `Q12` (info suficiente): **96%** completamente / 4% parcialmente; `Q13` (entender cadastro): **100%**; `Q14` (melhor que e-mail): **88%** muito / **12%** parcialmente (**100%** positivo); `Q15` (usaria no CI): **92%** Sim / 8% Não sei / **0%** Não. | 2 outliers baixos no SUS (**37,5** e **40,0**) com forte indício de inversão da escala Likert (aprovaram 100% das questões diretas `Q11`–`Q15`), elevando o desvio padrão. Formulário não registrou data nem segmentação demográfica; não houve teste presencial gravado com a servidora da secretaria sobre a versão final. | `DEC-005`, `DEC-006`, Issues `#7`, `#9`, `#10`, `#11`, `#13`, `#14`, `#15` |
| **VAL-002** | Marco Final · **Em andamento** *(parcialmente validado por módulo)* | Testes E2E automatizados no Supabase real + revisão cruzada de PRs + checklist final em produção na Vercel | PRs `#8` (27 + 16 checks E2E), `#17`/`#18` (23/23 E2E), `#19`, `#20`, `#21` e Issue `#16` | Backend (Supabase Auth, Postgres, Storage, RLS, `pg_cron`, múltiplas imagens e comentários) e frontend até PR `#21` já validados em testes E2E/VM e publicados na Vercel (`0b89ec6`). Checklist consolidado final aguarda merge das issues `#12`, `#13`, `#22` e `#23`. | Validação final em produção na Vercel depende do fechamento das issues restantes em `Doing`/`Review`. | Issue `#16` |

### Resumo das métricas quantitativas de `VAL-001` (N = 25)

| Indicador / Questão | Resultado obtido | Referência / leitura |
|---|---:|---|
| **Score SUS Global** | Média **90,60** · Mediana **97,50** (DP 16,99) | Acima do benchmark (68) em 23/25 respondentes (92%) |
| **Subescala Aprendizagem (*Learnability*, Q4 e Q10)** | Média **96,00** · Mediana **100,00** (DP 8,63) | Confirma `RNF-001` (uso sem treinamento; 84% e 88% discordaram totalmente de precisar ajuda/aprender muito) |
| **Subescala Usabilidade Geral (demais 8 itens SUS)** | Média **89,25** · Mediana **96,88** (DP 19,58) | 92% acharam fácil (Q3), 92% acharam bem integrado (Q5), 96% não viram inconsistências (Q6) |
| **Q11 — Localizar onde consultar itens perdidos** | **100%** (`Sim, muito facilmente`, 25/25) | Confirma `RF-007` e `UI-002` |
| **Q12 — Suficiência das informações sobre os objetos** | **96%** (`Sim, completamente`, 24/25) · **4%** (`Parcialmente`, 1/25) | A única marcação parcial correlacionou-se ao pedido de múltiplas fotos (`Q16`) |
| **Q13 — Compreender como registrar/divulgar item** | **100%** (`Sim, facilmente`, 25/25) | Confirma `RF-003` e `UI-004` |
| **Q14 — Facilidade frente ao método tradicional (e-mail)** | **88%** (`Sim, muito`, 22/25) · **12%** (`Sim, parcialmente`, 3/25) | 100% de percepção positiva sobre o valor do produto |
| **Q15 — Intenção de uso se implantado oficialmente no CI** | **92%** (`Sim`, 23/25) · **8%** (`Não sei`, 2/25) · **0%** (`Não`) | Forte aderência da comunidade acadêmica |

## Síntese

### O que foi confirmado
- **Usabilidade e autonomia (`RNF-001`, `RNF-003`):** o protótipo atingiu 90,60 no SUS (96,00 em *Learnability*) e 100% de facilidade na localização da consulta (`Q11`) e do cadastro (`Q13`), com elogios espontâneos à responsividade mobile (`Q17`).
- **Valor frente ao processo atual (`01-visao.md`):** 100% consideraram o sistema melhor do que a divulgação atual por e-mail (`Q14`) e 92% afirmaram que o utilizariam se implantado no CI (`Q15`).

### Triagem de mudanças solicitadas em `VAL-001` (`Q16` — 7 respostas; `Q17` — 6 respostas)

| Origem | Sugestão / relato dos participantes | Decisão | Justificativa | Encaminhamento (Issue / PR) |
|---|---|---|---|---|
| `Q16` | Novos critérios de ordenação no catálogo além de "mais recentes" | **Aprovada e implementada** | Amplia a utilidade da consulta e gestão (`Mais antigos`, `Próximo de vencer`, `Nome A–Z`). | Issue `#11` / PR `#21` (*Done*) |
| `Q16` | Cadastro de múltiplas imagens por item (vários ângulos) | **Aprovada e implementada** | Resolve diretamente o único relato parcial da `Q12` e facilita o reconhecimento do item (até 5 fotos + galeria). | Issues `#9`, `#14` / PRs `#17`, `#20` (*Done*) |
| `Q16` | Seção de comentários nos detalhes do item | **Aprovada e implementada** | Permite troca rápida de informações úteis para identificação, mitigando ruído com moderação do gestor e limite de 500 chars (`RN-012`). | Issues `#10`, `#15` / PRs `#18`, `#19` (*Done*) |
| `Q16` | Exibir localização explícita da secretaria | **Aprovada (em andamento)** | Reduz dúvida recorrente de novos alunos sobre onde fica o atendimento físico. | Issue `#13` (*Doing*) |
| `Q17` | Restrição de cadastro apenas com e-mail institucional da UFPB | **Aprovada temporariamente no MVP** | Flexibilizada para qualquer e-mail válido durante a hospedagem do MVP para facilitar testes; integração SIGAA/STI mantida como meta oficial (`RN-009`). | Issue `#7` / PR `#8` (*Done*) |
| `Q16` | Alertas via WhatsApp quando novo item for cadastrado | **Adiada (fora do MVP)** | Cumpre papel semelhante às notificações automáticas já excluídas do MVP e exige integração externa paga/complexa. | Registrada em `03-requisitos.md` (*Won't*) |
| `Q16` | Horário de atendimento físico da secretaria (tarde vs. manhã) | **Adiada (fora de escopo técnico)** | Questão operacional/administrativa da secretaria (dependente de 2 servidoras), fora do alcance do software; o campo de horário já é configurável em `UI-011`. | Sem issue técnica |
| `Q16` | Trocar hora exata por período (manhã/tarde/noite) | **Rejeitada** | A hora exata ajuda o dono a confirmar que o objeto realmente lhe pertence (`RN-010`). | Mantido comportamento atual |
| `Q17` | Trocar rótulo `"Achado há X dias"` por `"Perdido há X dias"` | **Rejeitada** | Não se conhece a data real em que o item foi perdido, apenas quando foi encontrado; itens já devolvidos saem do catálogo público. | Mantido comportamento atual |

> Todas as respostas do formulário `VAL-001` foram coletadas de forma anônima, sem exposição de dados pessoais identificáveis.
