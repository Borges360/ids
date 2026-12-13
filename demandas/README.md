# Demandas de consumidores

Componentes, variantes, padrões e tokens que os projetos precisaram e o INTEIRO ainda não oferece. Cada demanda nasce da validação de um projeto real (skill `inteiro-conformance`) e é registrada pela skill `inteiro-demand`. Esta pasta documenta necessidades; a implementação acontece nas releases, por prioridade.

## Estrutura

```text
demandas/
  README.md          este processo
  RANKING.md         gerado por npm run demandas:rank — não editar
  _modelo/           copiar para criar uma demanda nova
  <slug>/
    demanda.json     metadados, ocorrências por projeto e notas
    especificacao.md especificação completa do componente
```

## Registrar

1. Confirme que o catálogo não resolve (MCP `inteiro_get_component`, `inteiro_find_pattern`, `inteiro compose find`, `docs/LIBRARY.md`).
2. Procure uma demanda equivalente (título, `sinonimos`, propósito). Se existir, atualize a ocorrência do projeto — um registro por projeto — e complemente a especificação. Se não, copie `_modelo/` para `<slug>/`.
3. Dê as notas da ocorrência:
   - **importancia** 1–5: impacto no fluxo de negócio do projeto (5 bloqueia fluxo crítico, 3 fluxo frequente, 1 cosmético);
   - **relevancia** 1–5: valor para o sistema (5 padrão genérico e reutilizável, coerente com a tese INTEIRO; 3 família de produtos; 1 específico de domínio).
4. Rode `npm run demandas:rank` (regenera `RANKING.md` e o catálogo servido pelo MCP `inteiro_get_demands`) e faça commit em `feature/demandas-<AAAA-MM-DD>` a partir de `develop`: `docs(demandas): <slug> (<projeto>)`.

## Priorizar nas releases

```text
prioridade = projetos distintos × maior importância × média de relevância
desempate  = usos totais (desc) → demanda mais antiga
```

Ao planejar uma release minor do IDS:

1. Leia `RANKING.md` e escolha as demandas do topo que cabem no ciclo. Frequência pesa primeiro: o que aparece em vários projetos vence o que é urgente em um só.
2. Marque as escolhidas como `planejada`. Ao entregar, `implementada` com `release: "x.y.z"`; o CHANGELOG cita o slug. Demandas fora da tese ficam `recusada`, com o motivo na especificação.
3. A release que implementa um componente avisa os projetos de `ocorrencias`: os pontos de troca estão marcados no código com `inteiro-demand: <slug>`.

`npm run demandas:check` valida os JSON e falha se `RANKING.md` estiver desatualizado.
