<a id="readme-top"></a>
# :crocodile::mag: Largados & Perdidos

> *Aqui não tem crocodilagem!*

- ### [:dart: Objetivo](#objetivo)
- ### [:mag_right: Sobre o Projeto](#sobre-o-projeto)
- ### [:wrench: Tecnologias e Dependências](#dependencias)
- ### [:open_file_folder: Documentação e Estrutura](#documentacao)
- ### [:rocket: Como Rodar](#como-rodar)
- ### [:memo: Detalhes do Template do Repositório](#detalhes-template)
- ### [:globe_with_meridians: Acessar o Sistema Online](https://largados-e-perdidos.vercel.app/)
- ### [:arrow_down: Baixar o Projeto](https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos/archive/refs/heads/main.zip)

## Disciplina de Engenharia de Requisitos (2026.2)

Projeto desenvolvido por discentes do *[Centro de Informática](http://ci.ufpb.br/)* (CI/UFPB), na *[Rua dos Escoteiros S/N - Mangabeira - João Pessoa - Paraíba - Brasil](https://g.co/kgs/xobLzCE)*. Especificamos, prototipamos, validamos e construímos o sistema web **Largados & Perdidos** para organizar os achados e perdidos da secretaria do CI. Na disciplina, o trabalho reúne tanto os artefatos de Engenharia de Requisitos quanto a validação e o sistema em funcionamento.

<p align="center">
  <a href="#readme-top">
    <img src="./app/assets/mascote.webp" width="280" alt="Mascote Largados & Perdidos">
  </a>
</p>

### :crocodile: Autores:

- <a href="https://github.com/Asfuri"><img src="https://github.com/Asfuri.png?size=64" width="36" height="36" align="absmiddle" alt="Asfuri"></a> &nbsp;*[Eduardo Asfuri Carvalho](https://github.com/Asfuri "Asfuri")*
- <a href="https://github.com/IgorCGouveia"><img src="https://github.com/IgorCGouveia.png?size=64" width="36" height="36" align="absmiddle" alt="IgorCGouveia"></a> &nbsp;*[Igor da Costa Gouveia](https://github.com/IgorCGouveia "IgorCGouveia")*
- <a href="https://github.com/hvslucas"><img src="https://github.com/hvslucas.png?size=64" width="36" height="36" align="absmiddle" alt="hvslucas"></a> &nbsp;*[Lucas Henrique Vieira da Silva](https://github.com/hvslucas "hvslucas")*
- <a href="https://github.com/bloomingmiracle"><img src="https://github.com/bloomingmiracle.png?size=64" width="36" height="36" align="absmiddle" alt="bloomingmiracle"></a> &nbsp;*[Miracle Temitope Hazzan](https://github.com/bloomingmiracle "bloomingmiracle")*
- <a href="https://github.com/pedroarawj"><img src="https://github.com/pedroarawj.png?size=64" width="36" height="36" align="absmiddle" alt="pedroarawj"></a> &nbsp;*[Pedro Henrique Araujo de Carvalho](https://github.com/pedroarawj "pedroarawj")*
- <a href="https://github.com/yvesena"><img src="https://github.com/yvesena.png?size=64" width="36" height="36" align="absmiddle" alt="yvesena"></a> &nbsp;*[Yves Ribeiro de Sena](https://github.com/yvesena "yvesena")*

### :crocodile: Docente:

- <a href="https://github.com/drousy-prof"><img src="https://github.com/drousy-prof.png?size=64" width="36" height="36" align="absmiddle" alt="drousy-prof"></a> &nbsp;*[Danielle Rousy Dias Ricarte](https://github.com/drousy-prof "drousy-prof")*

<p align="center">
  <a href="#readme-top">
    <img width="360" height="372" alt="jacaré-dance-meme" src="https://github.com/user-attachments/assets/17bc4b24-48f4-4a96-a02a-2b73685adbfe" />
  </a>
</p>



<a id="objetivo"></a>
## :dart: Objetivo

Quem nunca esqueceu uma garrafa térmica na sala, deixou o carregador no laboratório ou perdeu um estojo na correria do CI e teve que fazer arqueologia nos e-mails da secretaria (ou torcer para alguém mandar foto no grupo do WhatsApp)? O **Largados & Perdidos** substitui essa divulgação espalhada por e-mail por um sistema web único para o Centro de Informática (CI/UFPB), pensado para dois perfis:

1. **Comunidade acadêmica (`Usuário`)**: consulta os catálogos de itens achados e abandonados, cadastra objetos encontrados com até 5 fotos, deixa comentários e pede retirada ou reaproveitamento pelo navegador.
2. **Secretaria do CI (`Gestor`)**: analisa os pedidos, registra devoluções com critérios de conferência e histórico, configura o prazo de permanência dos objetos e registra a destinação final (reaproveitamento, doação ou descarte) do que ficou abandonado.

O escopo do MVP veio de entrevistas com a secretaria, Design Thinking (personas *Gives* e *Maria*, matriz CSD e mapas de empatia), inspeção com checklist e testes de usabilidade com a comunidade[^1]:

- **33 requisitos no MVP**: 21 Requisitos Funcionais (RF01–RF21) e 12 Requisitos Não Funcionais (RNF01–RNF12), sendo 26 *Must* e 7 *Should* pela priorização MoSCoW.
- **Avaliação de usabilidade (SUS)**: 25 participantes testaram o protótipo e deram média de **90,60 pontos** no SUS (mediana 97,50; benchmark da literatura: 68), com 96,00 em *Learnability*, 100% de acerto para localizar os fluxos principais e 92% dizendo que querem ver o sistema adotado oficialmente no CI.

[^1]: *[System Usability Scale (SUS)](https://www.usability.gov/how-to-and-tools/methods/system-usability-scale.html)*: metodologia usada na avaliação do frontend (relatório completo em [`docs/Marco Final/Análise do forms.pdf`](./docs/Marco%20Final/An%C3%A1lise%20do%20forms.pdf)).

<a id="sobre-o-projeto"></a>
## :mag_right: Sobre o Projeto

### Módulos e Fluxo do Sistema

O sistema acompanha o objeto desde o cadastro até a devolução ou destinação final, dividido em dois módulos:

- **Catálogo de Itens Achados**: permite cadastrar objetos com código único (`LP-XXXX`), até 5 fotos, descrição, categoria, local e data em que foram encontrados. Quem procura pode buscar por palavra-chave, filtrar por categoria, local e período, ordenar os resultados e pedir a retirada online.
- **Catálogo de Itens Abandonados**: acompanha o prazo de guarda definido pela secretaria (padrão provisório de 90 dias). Quando o prazo vence, o item passa automaticamente para `Abandonado`, fica visível para pedidos de reaproveitamento pela comunidade e tem sua destinação final (`Reaproveitamento`, `Doação` ou `Descarte`) registrada com data e justificativa.

### As 8 Telas Principais (e Telas de Apoio)

| # | Tela | Perfil | Rota | Requisitos |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Login e Cadastro** | Comunidade / Gestor | `#/login` | RF01, RF02 |
| 2 | **Catálogo de Achados** | Comunidade | `#/catalogo` | RF07, RF08, RF09 |
| 3 | **Detalhe do Item e Retirada** | Comunidade | `#/item/:id` | RF10, RF11 |
| 4 | **Cadastrar Item Achado** | Comunidade / Gestor | `#/cadastrar` | RF03, RF04, RF05 |
| 5 | **Catálogo de Abandonados** | Comunidade | `#/abandonados` | RF18, RF19 |
| 6 | **Solicitações Pendentes** | Gestor (Secretaria) | `#/secretaria/solicitacoes` | RF12, RF13 |
| 7 | **Registrar Devolução** | Gestor (Secretaria) | `#/secretaria/devolucao/:id` | RF14, RF15 |
| 8 | **Registrar Destinação** | Gestor (Secretaria) | `#/secretaria/destinacao` | RF20 |

> **Telas de apoio:** Perfil do Usuário (`#/perfil`, com acompanhamento de pedidos e aviso de privacidade/LGPD), Gestão de Itens (`#/secretaria/itens`, `#/secretaria/item/:id` e `#/secretaria/editar/:id`, com edição/remoção em RF06 e histórico em RF21) e Configurações da Secretaria (`#/secretaria/config`, com prazo de permanência, horário/local de retirada, critérios de conferência e categorias editáveis).

### Destaques Técnicos e Privacidade (LGPD)

- **Múltiplas fotos, compressão e limpeza de EXIF no navegador (RNF05 / RNF09)**: cada item aceita até 5 imagens (`LP.MAX_FOTOS_ITEM = 5`), exibidas em galeria nos detalhes. Antes do upload, o `<canvas>` redimensiona a foto para no máximo `1280px`, converte para JPEG e remove metadados EXIF/GPS.
- **Itens sensíveis e LGPD (RNF09 / RNF12)**[^2]: itens marcados como sensíveis (alto valor ou documentos pessoais) nunca enviam foto para o bucket público e ficam sem imagem no catálogo. Os dados pessoais de quem cadastrou, pediu ou retirou um item ficam protegidos por Row Level Security (RLS) no banco, acessíveis apenas para o perfil gestor.
- **Comentários e moderação**: a página do item tem uma área de comentários para ajudar na identificação do objeto, com exclusão pelo autor e moderação pela secretaria.
- **Layout responsivo (RNF02 / RNF03)**: funciona a partir de `360px` de largura, com abas inferiores no celular e barra superior ou painel lateral no desktop, tanto para usuários quanto para a secretaria.

> **Acompanhe o projeto nas redes:** Instagram `@largados.eperdidos` · LinkedIn `Largados & Perdidos`

[^2]: *[Lei Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)*

<a id="dependencias"></a>
## :wrench: Tecnologias e Dependências

### Frontend (`app/`)

- **HTML5 e CSS3 (puro)**: marcação acessível (`aria-live`, `role="dialog"`, controle de foco), folha de estilos única (`app/css/styles.css`) com layout *mobile-first* a partir de `360px` e fonte *Poppins* (Google Fonts).
- **JavaScript (ES6+ puro)**: SPA com roteamento por hash (`#/rota`), views separadas por perfil (`views-user.js` e `views-manager.js`), toasts/modais e pré-processamento de imagens com `<canvas>` (redimensionamento, compressão JPEG e remoção de EXIF/GPS).

### Backend e Infraestrutura

- **[@supabase/supabase-js (v2.49.4)](https://supabase.com/docs/reference/javascript/introduction)** *(via jsDelivr CDN)*: cliente usado em `app/js/store.js` para falar com o Supabase:
  - **Supabase Auth**: login e cadastro de usuários e gestores com e-mail e senha.
  - **PostgreSQL, RPCs, RLS e `pg_cron`**: guarda itens, múltiplas fotos (`item_imagens`), solicitações, devoluções, destinações, comentários, histórico e configurações. As políticas de RLS isolam os dados pessoais no banco, e uma rotina diária muda itens vencidos para `Abandonado`.
  - **Supabase Storage**: armazena as fotos não sensíveis no bucket `itens-fotos`.
- **Vercel**: hospeda o frontend em produção (`https://largados-e-perdidos.vercel.app/`).

<a id="documentacao"></a>
## :open_file_folder: Documentação e Estrutura

### Estrutura do Repositório

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/             # Templates padronizados de issues (requisito e defeito)
│   └── pull_request_template.md    # Template de PR com justificativa, impacto e revisão cruzada
├── app/
│   ├── assets/
│   │   └── mascote.webp            # Mascote oficial do Largados & Perdidos
│   ├── css/
│   │   └── styles.css              # Identidade visual e layout responsivo (mobile e desktop)
│   ├── js/
│   │   ├── app.js                  # Roteador por hash, delegação de eventos, toasts e modal
│   │   ├── data.js                 # Categorias padrão, locais do CI e configurações iniciais
│   │   ├── icons.js                # Biblioteca interna de ícones SVG
│   │   ├── store.js                # Integração Supabase (Auth, Postgres/RPC, Storage, RLS, EXIF)
│   │   ├── supabase-config.js      # Configuração pública do endpoint Supabase
│   │   ├── views-manager.js        # Telas do painel administrativo da secretaria
│   │   └── views-user.js           # Telas da comunidade, galeria de fotos e comentários
│   ├── index.html                  # Ponto de entrada da aplicação web
│   └── README.md                   # Documentação específica do aplicativo
├── docs/
│   ├── Marco I/                    # Slides, Design Thinking, técnicas e correção do Marco I
│   ├── Marco II/                   # Especificação de Requisitos (SRS), entrevista e slides do Marco II
│   ├── Marco Final/                # Análise do formulário de validação (SUS) e casos de uso
│   ├── casos-de-uso/               # Fichas detalhadas de casos de uso (ex.: UC-001)
│   ├── requisitos/                 # Fichas individuais de RF e RNF (+ modelos)
│   ├── 01-visao.md ... 08-rastreabilidade.md  # Estrutura SRS da disciplina
│   └── Guia Simplificado de Desenvolvimento.pdf # Fluxo de issues, branches, commits e PRs
├── processo/                       # Decisões, mudanças, revisões cruzadas, responsabilidades e lições
├── CONTRIBUTING.md                 # Diretrizes de contribuição da equipe
├── EQUIPE.md                       # Integrantes, perfis GitHub e responsabilidades
├── RUBRICA-REFERENCIA.md           # Critérios de avaliação da disciplina
├── LICENSE                         # Licença MIT
└── README.md                       # Este arquivo, documenta o projeto

*arquivos temporários e mídias auxiliares omitidos
```

### Documentos de Referência Rápida

- [`EQUIPE.md`](./EQUIPE.md): integrantes, perfis no GitHub e divisão de responsabilidades.
- [`docs/Guia Simplificado de Desenvolvimento.pdf`](./docs/Guia%20Simplificado%20de%20Desenvolvimento.pdf): padrão de labels, branches curtas a partir da `main`, *Conventional Commits* e revisão de PRs.
- [`docs/Marco I/`](./docs/Marco%20I/): slides, Design Thinking, técnicas de elicitação e correção do Marco I.
- [`docs/Marco II/doc Marco II.pdf`](./docs/Marco%20II/doc%20Marco%20II.pdf): especificação de requisitos (21 RFs, 12 RNFs, priorização MoSCoW e protótipos).
- [`docs/Marco Final/Análise do forms.pdf`](./docs/Marco%20Final/An%C3%A1lise%20do%20forms.pdf): resultados da avaliação SUS (90,60 pontos) e análise das respostas dos usuários.
- [`processo/revisoes.md`](./processo/revisoes.md): registro das revisões cruzadas da equipe.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) e [`RUBRICA-REFERENCIA.md`](./RUBRICA-REFERENCIA.md): regras de colaboração e rubrica avaliativa da disciplina.

<a id="como-rodar"></a>
## :rocket: Como Rodar

### Opção 1: Acessar Online (Recomendado)

Basta abrir no navegador do computador ou do celular:

- **Aplicação em produção:** [https://largados-e-perdidos.vercel.app/](https://largados-e-perdidos.vercel.app/)

### Opção 2: Rodar Localmente

[**Atenção:** lembre de baixar e extrair o `.zip` antes de rodar.](#readme-top)

#### Requisitos

- Um navegador moderno (Chrome, Firefox, Edge ou Safari)
- Conexão com a internet (o app se conecta ao backend Supabase configurado em `app/js/supabase-config.js`)
- *(Opcional)* **Python 3** ou extensão **Live Server** (VS Code) para servir a pasta `app/` em HTTP local

#### 1. Clonar o repositório (ou extrair o `.zip`)

```sh
git clone https://github.com/engenharia-requisitos-ufpb/2026-2-equipe-LargadosPerdidos.git
cd 2026-2-equipe-LargadosPerdidos/app
```

#### 2. Subir um servidor estático local

No **Windows (PowerShell / Git Bash)**:

```sh
python -m http.server 8000
```

No **Linux / macOS**:

```sh
python3 -m http.server 8000
```

Depois, abra no navegador:

```text
http://localhost:8000
```

> **Como testar rapidamente:**
> - **Sem login:** os catálogos de achados (`#/catalogo`) e abandonados (`#/abandonados`) são abertos para consulta.
> - **Comunidade (`Usuário`):** clique em **Entrar** e crie uma conta para cadastrar itens (com até 5 fotos), comentar e pedir retirada ou reaproveitamento.
> - **Secretaria (`Gestor`):** o painel administrativo (`#/secretaria/solicitacoes`) só abre para contas com perfil `gestor` no banco (RLS).

**OBS.:** Os comandos usam barra normal (`/`), que funciona no PowerShell, Git Bash, WSL, Linux e macOS. Se usar o Prompt de Comando clássico (`cmd.exe`), troque por barra invertida (`\`).

---

<a id="detalhes-template"></a>
## :memo: Detalhes do Template do Repositório

### srs-template

Este repositório constitui o ambiente oficial de desenvolvimento e acompanhamento da Especificação de Requisitos de Software (SRS) da equipe.

**Regras de acesso e organização**

1. O repositório deverá permanecer privado durante a disciplina, salvo orientação expressa da professora.
2. A professora deverá possuir acesso ao repositório desde sua criação até a conclusão da avaliação.
3. Preferencialmente, o repositório deverá pertencer à organização GitHub indicada pela disciplina.
4. Caso o repositório seja criado em uma conta pessoal, a equipe deverá convidar a professora como colaboradora e verificar se ela consegue acessar os arquivos, issues, pull requests e histórico.
5. Todos os integrantes deverão utilizar suas próprias contas GitHub para registrar contribuições.
6. As alterações relevantes nos requisitos deverão ser acompanhadas de justificativa e revisão cruzada.
7. Cada marco avaliativo deverá ser identificado por uma tag (`marco-1`, `marco-2`, `marco-final`).
8. A equipe não deverá excluir o repositório nem reescrever o histórico das entregas avaliativas sem autorização da professora.
9. Informações pessoais, entrevistas e dados sensíveis não deverão ser publicados sem tratamento adequado e autorização (ou seja, dados precisam de anonimazação).
10. A equipe deverá informar à professora o endereço do repositório e os usuários GitHub de seus integrantes, caso seja feito em outro repositório diferente do especificado pela professora.

**Importante:** o histórico de contribuições será utilizado como evidência complementar de aprendizagem e colaboração, não como medida automática de produtividade ou nota individual.
