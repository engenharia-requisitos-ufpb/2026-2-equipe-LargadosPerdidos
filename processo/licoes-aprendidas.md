# Reflexão coletiva e lições aprendidas

**Marco:** Consolidado (Marcos I, II e Final)  
**Data:** 14 de dezembro de 2026

1. **Qual foi a decisão mais difícil tomada coletivamente? Como foi resolvida?**  
   Definir o recorte do MVP (`DEC-001`) e, depois da validação SUS, decidir quais sugestões dos usuários entrariam no ciclo final (`DEC-006`) — em especial a **seção de comentários**, que gerou divergência inicial pelo risco de ruído e necessidade de moderação, e a **flexibilização do e-mail institucional** (`DEC-005`). As decisões foram resolvidas cruzando o impacto direto no problema validado, a viabilidade técnica no prazo e salvaguardas concretas (moderação pelo gestor + limite de 500 caracteres + RLS).

2. **Que problema concreto de comunicação ou integração ocorreu? Como foi tratado?**  
   Houve dois pontos concretos: (a) na fase de descoberta (`CON-001`), a secretaria não respondeu ao e-mail inicial e cancelamentos de aula atrasaram o contato presencial, o que impediu executar a análise de protocolo (*think-aloud*) e revelou somente na entrevista do Marco II (`ENT-001`) que a maior dor da secretaria era o controle/armazenamento físico — e não o envio de e-mails; tratamos revisando prioridades e reforçando o módulo de abandonados e histórico (`MUD-002`); (b) durante a integração do backend real na [PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8), a revisão cruzada identificou lacunas em recusa pós-aprovação (`UC-004` A1), flexibilização do e-mail (`Q17`) e recálculo bidirecional de `prazo_dias`, corrigidas com nova migration e 16 checagens adicionais antes do merge.

3. **Que contribuição de outro integrante melhorou o resultado?**  
   - A padronização do fluxo de engenharia no [Guia Simplificado de Desenvolvimento.pdf](../docs/Guia%20Simplificado%20de%20Desenvolvimento.pdf) e a organização da análise estatística do formulário SUS ([PR #4](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/4)) estruturaram todo o backlog em issues priorizadas (`#7`–`#23`) e viabilizaram revisões cruzadas consistentes.
   - A arquitetura do protótipo base ([PR #2](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/2)) permitiu evoluir rapidamente para produção real com Supabase/RLS ([PR #8](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/8)) sem reescrever a interface do zero.
   - As entregas paralelas de múltiplas fotos/comentários ([PRs #17–#20](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/20)), ordenação ([PR #21](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/21)), filtros em abandonados ([PR #26](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/26)) e movimentações de entradas/saídas ([PR #27](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/27)) mostraram boa divisão de trabalho sem conflitos de merge.

4. **Que prática de trabalho será modificada no próximo ciclo?**  
   - Validar presencialmente com a secretaria (além da comunidade estudantil) antes de fechar mudanças de fluxo administrativo, evitando suposições não confirmadas sobre a rotina interna.
   - Manter os arquivos Markdown do SRS (`docs/01`–`08` e `processo/`) atualizados a cada PR de requisito, em vez de consolidá-los apenas após os PDFs dos marcos.
   - Padronizar desde o início verificações automatizadas de links, sintaxe JS e RLS antes de abrir PR.

## Melhorias verificáveis

| Ação | Responsável | Prazo | Como verificar |
|---|---|---|---|
| Concluir correções pendentes de interface e exceção E1 (`UC-003`) | Equipe | Marco Final (2026.2) | Issues `#12` e `#13` mergeadas via PR revisada e fechadas em `Done` |
| Revisar e integrar filtros de abandonados e movimentações E/S no histórico | Equipe (revisão cruzada) | Marco Final (2026.2) | [PR #26](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/26) e [PR #27](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/pull/27) aprovadas e mergeadas em `main` |
| Executar validação ponta a ponta em produção (Vercel + Supabase) com checklist completo | Equipe | Marco Final (2026.2) | Evidências registradas nos comentários da [Issue #16](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/issues/16) após deploy final na Vercel |
| Formalizar prazo oficial de guarda e prazo de retenção LGPD junto à Direção do CI | Equipe / Direção do CI | Pré-adoção oficial no CI | Registro de norma oficial e atualização de `RF-016` / `RNF-012` (`INC-005`) |

> Evitar avaliações pessoais ou atribuição de culpa. A autoavaliação individual e a avaliação entre pares são coletadas confidencialmente fora deste repositório.
