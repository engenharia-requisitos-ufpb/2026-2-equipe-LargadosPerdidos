# 5. Modelagem e casos de uso

Os 5 casos de uso centrais do sistema foram especificados em [Descrição dos casos de uso.pdf](Marco%20Final/Descri%C3%A7%C3%A3o%20dos%20casos%20de%20uso.pdf) (`UC-MOD-001`) e detalhados em fichas individuais em [`docs/casos-de-uso/`](casos-de-uso/).

## Diagrama

```mermaid
flowchart LR
    U(["Comunidade do CI\n(Usuário)"])
    G(["Secretaria do CI\n(Gestor)"])

    subgraph Sistema["Largados & Perdidos (CI/UFPB)"]
        UC1["UC-001: Cadastrar item encontrado"]
        UC2["UC-002: Consultar catálogo"]
        UC3["UC-003: Solicitar retirada de item"]
        UC4["UC-004: Registrar devolução de item"]
        UC5["UC-005: Registrar destinação de item abandonado"]
    end

    U --> UC1
    U --> UC2
    U --> UC3

    G --> UC1
    G --> UC4
    G --> UC5

    UC3 -. "<<notifica fila>>" .-> G
    UC4 -. "<<atende presencialmente>>" .-> U
```

## Catálogo

| ID | Caso de uso | Objetivo do ator | Atores | RF relacionados | Especificação |
|---|---|---|---|---|---|
| **UC-001** | Cadastrar item encontrado | Registrar um objeto encontrado no CI com código único e status `Disponível` | Usuário (primário), Gestor (primário) | `RF-003`, `RF-004` *(+ `RF-005` categorias)* | [UC-001.md](casos-de-uso/UC-001.md) |
| **UC-002** | Consultar catálogo | Encontrar um item específico no catálogo usando busca, filtros e ordenação | Usuário (primário) | `RF-007`, `RF-008` *(+ `RF-009` exibição)* | [UC-002.md](casos-de-uso/UC-002.md) |
| **UC-003** | Solicitar retirada de item | Solicitar a retirada de um item disponível no catálogo para retirada presencial na secretaria | Usuário (primário), Gestor (secundário) | `RF-010`, `RF-011`, `RF-012` | [UC-003.md](casos-de-uso/UC-003.md) |
| **UC-004** | Registrar devolução de item | Registrar a entrega presencial do item ao solicitante após conferência da identidade/posse (ou recusar a solicitação) | Gestor (primário), Usuário (secundário) | `RF-013`, `RF-014`, `RF-015` | [UC-004.md](casos-de-uso/UC-004.md) |
| **UC-005** | Registrar destinação de item abandonado | Encerrar o ciclo de um item cujo prazo de guarda expirou via reaproveitamento, doação ou descarte | Gestor (primário) | `RF-017`, `RF-018`, `RF-020` *(+ `RF-019` reaproveitamento)* | [UC-005.md](casos-de-uso/UC-005.md) |

## Cobertura

- **Casos detalhados (`UC-001` a `UC-005`):** cobrem integralmente o ciclo operacional de ponta a ponta do MVP (*cadastrar → consultar → solicitar → devolver ou recusar → destinar abandonado*), contemplando **14 dos 21 RFs** diretamente e mais 4 RFs de suporte imediato (`RF-005`, `RF-009`, `RF-019` seguindo o mesmo fluxo de `UC-003`/`UC-004`).
- **Requisitos não detalhados como casos de uso próprios (e justificativa):**
  - **Autenticação e controle de acesso (`RF-001`, `RF-002`):** atuam como pré-condição transversal (explicitada no fluxo alternativo `A2` de `UC-003` e nas pré-condições de `UC-001`, `UC-004` e `UC-005`), implementados via Supabase Auth e políticas RLS.
  - **Edição/remoção de item (`RF-006`), configuração de prazo/critérios/categorias (`RF-016`) e histórico gerencial (`RF-021`):** fluxos administrativos CRUD e de consulta interna da secretaria, documentados nas fichas de requisitos em [`docs/requisitos/`](requisitos/) e nas interfaces `UI-010` e `UI-011` ([06-interfaces.md](06-interfaces.md)).
  - **Seção de comentários (`VAL-001` / `RN-012`):** evolução incremental incorporada na tela de detalhes do item (`UI-003`) e de moderação gerencial (`UI-010`) após o fechamento do documento inicial de casos de uso.
  - **Chamados de itens perdidos e notificações automáticas:** fora do escopo do MVP (`01-visao.md` §1.4 e `03-requisitos.md`).
