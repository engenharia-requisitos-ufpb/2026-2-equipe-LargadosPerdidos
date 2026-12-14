# 1. Visão e contexto do produto

## 1.1 Problema e motivação

No Centro de Informática (CI) da UFPB, não existe um sistema centralizado nem um procedimento formal para catalogar, divulgar e devolver objetos encontrados nas salas, laboratórios e áreas de convivência.

O processo atual (levantado em [ENT-001](02-elicitacao.md#evidências-executadas) e [DOC-001](02-elicitacao.md#evidências-executadas)) apresenta problemas concretos tanto para quem perde um item quanto para quem administra a guarda:

- **Divulgação fragmentada e pouco consultada:** quando um objeto chega à secretaria, uma das duas servidoras que assumem a tarefa tira uma foto, envia um e-mail para a comunidade e guarda o item no armário. Em amostra coletada entre 5 e 23 de outubro ([Correcao do Marco I.pdf](Marco%20I/Correcao%20do%20Marco%20I.pdf)), foram registrados 12 e-mails avulsos de "Achados e Perdidos", além de avisos paralelos em grupos de WhatsApp estudantis (`StackOverflow CI¹`). Estudantes raramente consultam esses e-mails e acabam desistindo ou comprando outro objeto.
- **Ausência de controle de entrada, saída e permanência:** não existe registro estruturado de quando o item entrou, onde foi achado ou há quanto tempo está no armário. A entrevista com a secretaria (`ENT-001`) confirmou que a maior dor operacional está na gestão e no acúmulo físico no armário, já que os objetos permanecem ali por um prazo informal de até 2 períodos letivos sem controle individual, até serem doados a um Centro Espírita.
- **Falha na confirmação de retirada:** no atendimento atual, quem procura um objeto apenas pede para olhar no armário e retira o item sem identificação nem conferência. Evidência coletada no WhatsApp estudantil (`DOC-001`) registrou relato real de objeto levado por engano nos achados e perdidos.
- **Inexistência de normativa interna:** a Direção do CI confirmou por e-mail (`CON-001`) que não há normativa interna formal definindo prazos de guarda, critérios de devolução ou destinação de itens abandonados no centro.

## 1.2 Objetivos e resultados esperados

O **Largados & Perdidos** é uma aplicação web de achados e perdidos para o CI/UFPB que substitui a divulgação avulsa por e-mail por catálogos pesquisáveis e um fluxo rastreável de devolução e destinação.

### Objetivos observáveis
1. **Centralizar a consulta de itens encontrados:** disponibilizar catálogo público web responsivo (a partir de `360 px`, sem precisar instalar aplicativo) com busca por palavra-chave, filtros por categoria, local e período, e ordenação.
2. **Permitir colaboração da comunidade no cadastro:** possibilitar que estudantes, servidores e gestores cadastrem objetos encontrados com código único (`LP-XXXX`), até 5 fotos, descrição, categoria, local e data/hora em que foram achados.
3. **Introduzir rastreabilidade nas retiradas e devoluções:** exigir solicitação autenticada no sistema e registro presencial da entrega pela secretaria com nome, matrícula/documento, critério de conferência configurável, data/hora e gestor responsável.
4. **Dar transparência aos itens abandonados:** calcular automaticamente a data limite de guarda (prazo configurável em dias pela secretaria, sem alterar código), mover itens vencidos para o catálogo de abandonados, aceitar pedidos de reaproveitamento pela comunidade e registrar a destinação final (reaproveitamento, doação ou descarte) com data e justificativa.
5. **Garantir conformidade com a LGPD:** ocultar fotos públicas de itens sensíveis (documentos pessoais e objetos de alto valor), remover metadados EXIF/GPS das imagens antes do upload e restringir dados pessoais (PII) ao perfil gestor via Row Level Security (RLS).

### Limites do produto
- O sistema **não cria normativas oficiais** da UFPB/CI nem substitui a guarda física dos objetos pela secretaria; ele se adapta às regras e prazos que a Direção e a Secretaria definirem.
- A validação de usabilidade do protótipo (`VAL-001`, N = 25) atingiu **Score SUS médio de 90,60 pontos** (mediana 97,50; benchmark 68), **96,00** em *Learnability*, **100%** de sucesso na localização dos fluxos principais e **92%** de intenção de adoção oficial no CI.

## 1.3 Interessados e perfis de usuário

| Interessado | Papel no domínio | Necessidade principal | Participação na elicitação/validação |
|---|---|---|---|
| **Comunidade do CI** (estudantes, professores, servidores, visitantes e terceirizados) | Perde e/ou encontra objetos no CI; consulta catálogos, cadastra itens e solicita retirada ou reaproveitamento | Localizar itens rapidamente pelo celular sem vasculhar e-mails; saber onde e quando retirar; cadastrar objetos achados em poucos passos | `DT-001`, `DOC-001`, `PRO-001`, `VAL-001` (N = 25) |
| **Secretaria do CI** (servidoras responsáveis pelo atendimento e guarda) | Recebe, guarda fisicamente, avalia solicitações, confirma devoluções presenciais e registra destinações | Sistema simples e rápido que reduza o acúmulo físico no armário, organize entradas/saídas, controle prazos e registre quem retirou cada item | `DT-001`, `CON-001`, `ENT-001`, `PRO-001` |
| **Direção do CI** (Diretor e Vice-Diretor) | Define políticas institucionais de guarda, prazos de abandono, destinação final e retenção de dados (LGPD) | Estabelecer regras claras de governança e conformidade para o serviço de achados e perdidos do centro | `CON-001` (confirmação da ausência de normativa interna e apoio à iniciativa) |
| **STI / UFPB** (Superintendência de Tecnologia da Informação) | Mantém a infraestrutura de contas institucionais (SIGAA / e-mail institucional) | Viabilizar futura autenticação institucional integrada (ponto condicional de `RF-001`) | Mapeado em `INS-001` (Seção 3.5 do Marco II) |
| **Instituições parceiras** (ex.: Centro Espírita) | Recebem objetos úteis não reclamados após o prazo de guarda | Continuidade do encaminhamento de doações com registro formal de destinação (`RF-020`) | Identificado em `ENT-001` |

## 1.4 Perspectiva do produto

**Incluído (MVP + melhorias acatadas na validação):**
- **Módulo 1 — Catálogo de Itens Achados:** autenticação e controle de acesso por perfil (`Usuário` e `Gestor`), cadastro de itens encontrados com código único e até 5 fotos (com pré-processamento e remoção de EXIF/GPS), edição/remoção pela secretaria, busca por palavra-chave, filtros (categoria, local e período), ordenação, seção de comentários com moderação, solicitação de retirada online, avaliação de solicitações (aprovação e recusa com motivo) e registro presencial de devolução com critérios de conferência editáveis.
- **Módulo 2 — Catálogo de Itens Abandonados:** configuração de prazo de guarda em dias, rotina diária automática (`pg_cron`) que marca itens vencidos como `Abandonado`, catálogo público de abandonados, pedido de reaproveitamento pela comunidade seguindo o mesmo fluxo de retirada e registro de destinação final (`Reaproveitamento`, `Doação` ou `Descarte`) com data e justificativa.
- **Gestão e apoio:** painel administrativo da secretaria, histórico de entradas e saídas com filtros, perfil do usuário com status de pedidos/recusas e aviso de LGPD, e tela de configurações da secretaria (prazo, horário, local de retirada, critérios de conferência e categorias editáveis).

```mermaid
flowchart LR
    U["Comunidade do CI\n(Usuário)"]
    G["Secretaria do CI\n(Gestor)"]
    D["Direção do CI"]
    S["Largados & Perdidos\n(App Web + Supabase)"]
    P["Instituições Parceiras\n(Doações)"]

    U -- "Consulta catálogos, comenta,\ncadastra achados, pede retirada/reuso" --> S
    S -- "Status do item, código,\nlocal e horário de retirada" --> U

    G -- "Aprova/recusa pedidos, registra\ndevoluções e destinações, configura regras" --> S
    S -- "Fila de solicitações, histórico,\ncontrole de prazos e dados (RLS)" --> G

    D -. "Define normas de prazo,\ndestinação e retenção (LGPD)" .-> G
    G -. "Encaminha itens doados\n(registrados no sistema)" .-> P
```

**Excluído (fora do MVP nesta execução):**
- **Chamados de itens perdidos:** abertura de chamado pelo usuário para objeto perdido (`RF15` preliminar) e encerramento automático por validade (`RF17` preliminar).
- **Notificações automáticas:** envio automático de e-mail para chamados compatíveis (`RF16` preliminar), alerta automático ao gestor quando uma solicitação é criada (`RF11` parcial preliminar) e alertas via WhatsApp (sugestão da Q16 adiada em `VAL-001`).
- **Painel de alertas de vencimento:** alertas proativos de itens próximos do vencimento (`RF21` parcial preliminar — mantida a lista de solicitações pendentes em `RF-012` e ordenação por prazo).
- **Escopo institucional/operacional fora do software:** criação de normativas oficiais, alteração do horário físico de funcionamento da secretaria e guarda física dos objetos.

## 1.5 Descrição dos usuários do produto

As proto-personas e mapas de empatia construídos em Design Thinking (`DT-001`) foram revisados na correção do Marco I para refletir estritamente o contexto de achados e perdidos do CI:

### Persona 1 — Gives (Perfil `Usuário` · Comunidade Acadêmica)
- **Perfil:** estudante de 20 anos do CI/UFPB (Ciência de Dados e IA), estagiário, circula diariamente entre salas, laboratórios e áreas de convivência. Usa o celular para quase tudo e raramente abre o e-mail institucional.
- **Comportamento e dores:** esquece objetos comuns (garrafa, carregador, estojo) por falta de atenção; pergunta em grupos de WhatsApp se alguém viu o item; teme perder documentos, carteirinha ou eletrônicos e não recuperar; acha trabalhoso procurar em e-mails antigos e muitas vezes desiste, gastando dinheiro para repor itens que podem estar guardados na secretaria.
- **Necessidades no sistema:** consultar o catálogo rapidamente pelo celular sem burocracia (inclusive sem login para busca), identificar o item por boas fotos/descrição, saber claramente onde e quando retirar na secretaria e ter um fluxo simples para solicitar a retirada.

### Persona 2 — Maria (Perfil `Gestor` · Secretaria do CI)
- **Perfil:** servidora de 45 anos da Secretaria do CI, responsável por atender demandas simultâneas de alunos, professores e administração no expediente presencial.
- **Comportamento e dores:** recebe os objetos encontrados, guarda no armário e envia e-mails manuais; incomoda-se com o acúmulo físico e falta de espaço; rejeita sistemas complexos ou demorados; sofre com interrupções repetidas (*"alguém deixou um item aqui?"*); sente insegurança ao entregar objetos sem saber se quem retira é o verdadeiro dono e sem regra clara de quando doar ou descartar itens antigos.
- **Necessidades no sistema:** interface direta e sem necessidade de treinamento (`RNF-001`), cadastro rápido em poucos passos, controle de solicitações pendentes, registro rastreável de devoluções com critérios simples de conferência, prazo configurável de permanência e registro organizado de destinações e histórico.

## 1.6 Glossário

| Termo | Definição |
|---|---|
| **CI / UFPB** | Centro de Informática da Universidade Federal da Paraíba (campus Mangabeira, João Pessoa – PB). |
| **AeP** | Achados e Perdidos — serviço de guarda e devolução de objetos encontrados no CI. |
| **Item Achado (`Disponível`)** | Objeto encontrado no CI, cadastrado no sistema com código único (`LP-XXXX`), aguardando reivindicação no Catálogo de Itens Achados. |
| **Item Solicitado (`Solicitado`)** | Item com pedido de retirada (ou de reaproveitamento) registrado por usuário autenticado, pendente de análise ou entrega presencial na secretaria. |
| **Item Devolvido (`Devolvido`)** | Item entregue ao proprietário mediante conferência e registro de dados pela secretaria; é removido do catálogo público e mantido no histórico. |
| **Item Abandonado (`Abandonado`)** | Item cujo prazo de guarda configurado pela secretaria expirou sem devolução; é movido automaticamente para o Catálogo de Itens Abandonados. |
| **Item Destinado (`Destinado`)** | Item abandonado cujo ciclo foi encerrado pela secretaria por meio de reaproveitamento, doação ou descarte, com data e justificativa registradas. |
| **Item Sensível** | Objeto de alto valor ou contendo dados pessoais (como RG, CPF, CNH, cartões e crachás), cuja foto é ocultada do catálogo público em conformidade com a LGPD (`RNF-009`, `RN-006`). |
| **Critério de Conferência** | Evidência usada pela secretaria na entrega presencial para validar a posse (lista editável pelo gestor; padrão inicial: documento com foto, nome marcado no item, detalhe único ou desbloqueio do aparelho). |
| **Reaproveitamento** | Solicitação feita por membro da comunidade do CI para ficar com um item abandonado funcional antes de sua doação a instituição parceira ou descarte (`RF-019`). |
| **Destinação Final** | Registro formal que encerra o ciclo de um item abandonado (`Reaproveitamento`, `Doação` ou `Descarte`) com data, justificativa e responsável (`RF-020`). |
| **Usuário** | Perfil padrão da comunidade acadêmica (alunos, professores, servidores) com acesso público aos catálogos e ações autenticadas de cadastro, comentário e solicitação. |
| **Gestor** | Perfil administrativo da Secretaria/Direção do CI (`perfil = 'gestor'`), com acesso restrito por RLS a dados pessoais e às rotinas de gestão, devolução, destinação e configuração. |
| **Rastreabilidade (no resgate)** | Registro auditável de quem cadastrou, solicitou, retirou e aprovou/entregou cada objeto, inibindo retiradas indevidas. |
| **RLS (Row Level Security)** | Mecanismo nativo do PostgreSQL/Supabase que aplica regras de controle de acesso linha a linha diretamente no banco de dados. |
| **EXIF / GPS** | Metadados embutidos em arquivos de imagem (como câmera, data e geolocalização), removidos automaticamente no navegador antes do upload (`RNF-005`, `RNF-009`). |
| **SUS (System Usability Scale)** | Questionário padronizado de 10 itens (escala 0–100, benchmark 68) utilizado na validação de usabilidade do frontend (`VAL-001`). |
| **MoSCoW** | Técnica de priorização adotada pela equipe: *Must* (obrigatório no MVP), *Should* (importante), *Could* (desejável) e *Won't* (fora desta versão). |
