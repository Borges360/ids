---
name: inteiro-demand
description: "Registrar no projeto IDS (pasta demandas/) a especificação de um componente, variante, padrão ou token que falta no INTEIRO, deduplicando e contando a frequência por projeto para priorizar as próximas releases. Use quando uma validação, migração ou interface precisar de algo inexistente no INTEIRO, ou quando o usuário pedir para documentar uma demanda para o design system."
license: MIT
metadata:
  inteiro: "2.2.0"
---

# Demanda de componente para o INTEIRO

Registra, no projeto IDS, a especificação de um componente, variante, padrão ou token que falta no INTEIRO. As demandas são deduplicadas e contadas por projeto; cada release do IDS prioriza pelo ranking de frequência × importância × relevância.

Esta skill **documenta**; não implementa o componente no IDS.

## 1. Confirmar que falta mesmo
- Consulte o catálogo: MCP `inteiro_get_component` (sem nome lista tudo), `inteiro_find_pattern` com a intenção, `inteiro compose find <termo>` e `docs/LIBRARY.md` do IDS.
- Se um componente existente resolve com outra variante ou composição, use-o e não abra demanda.
- Se falta só uma prop, variante ou estado de algo existente, a demanda é do tipo `variante`.

## 2. Localizar o IDS
Localizar o INTEIRO (fonte única, nunca presuma caminho):
1. `.harness/project.json` do projeto → `sourceRoot` aponta o workspace.
2. No workspace, `config/defaults.yaml` → `designSystem.root` (padrão `../IDS`) e a entrada `id: IDS` de `harness.yaml`.
3. Sem harness: pergunte ao usuário o caminho do checkout do IDS.
4. API para agentes: MCP `inteiro` (grupo `workspace` do MCPHub) — `inteiro_get_component`, `inteiro_find_pattern`, `inteiro_validate_composition`, `inteiro_audit`, `inteiro_validate_usage`, `inteiro_get_visual_review`, `inteiro_get_gate_report`, `inteiro_get_repair_context`, `inteiro_get_demands` (o que já foi pedido e ainda falta) e, para vídeo, `inteiro_get_motion`; em terminal, `inteiro_get_terminal_component` e `inteiro_get_terminal_guide`.
5. CLI: `npx inteiro` quando o projeto tem `@inteiro/cli`; senão `node --experimental-strip-types <IDS>/packages/cli/src/cli.ts <comando> --cwd <projeto>`.

A pasta é `<IDS>/demandas/`; o processo está em `<IDS>/demandas/README.md` e o modelo em `<IDS>/demandas/_modelo/`.

## 3. Deduplicar
- Comece pelo MCP `inteiro_get_demands` com o termo (busca título, sinônimos, resumo e projeto) e, achando candidata, `inteiro_get_demands` com `slug` para ler a especificação.
- Confirme nos arquivos: leia todos os `demandas/*/demanda.json`. Compare título, `sinonimos`, categoria e propósito, não só o nome.
- **Já existe**: atualize a ocorrência do projeto (um registro por projeto; some `usos`, acrescente `rotas`, revise as notas se mudaram) e complemente `especificacao.md` com os casos novos em "Casos de uso por projeto". Atualize `atualizadaEm`. Se estava `recusada`, mantenha o status e acrescente o novo caso para reavaliação.
- **Não existe**: copie `demandas/_modelo/` para `demandas/<slug>/` (slug kebab-case em português, ex.: `stepper-etapas`) e preencha.

## 4. Notas por ocorrência
- **importancia** (1–5): impacto no fluxo de negócio do projeto. 5 bloqueia um fluxo crítico; 3 aparece em fluxo frequente; 1 é cosmético.
- **relevancia** (1–5): valor para o sistema. 5 é padrão genérico reutilizável por qualquer produto e coerente com a tese INTEIRO; 3 é útil em uma família de produtos; 1 é específico de um domínio.
- Prioridade = projetos distintos × maior importância × média de relevância; desempate por usos totais e depois pela demanda mais antiga.

## 5. Especificar
Preencha `especificacao.md` sem lacunas: propósito, anatomia, props/API, variantes, estados, tokens usados (somente existentes; token novo vira demanda própria do tipo `token`), acessibilidade (role, nome acessível, teclado, ARIA), responsividade, RTL, temas e densidade, microcopy, casos de uso com rotas, alternativas avaliadas, critérios de aceite e referência da implementação provisória.

## 6. Atualizar o ranking
No IDS: `npm run demandas:rank` (valida os JSON, regenera `demandas/RANKING.md` e o catálogo que o MCP serve em `inteiro_get_demands`). Erro de validação = corrija antes de seguir.

## 7. Git no IDS
- É mudança de conteúdo do IDS: use `feature/demandas-<AAAA-MM-DD>` a partir de `develop` do IDS, reaproveitada no lote até o merge.
- Commit: `docs(demandas): <slug> (<projeto>)`. Leve só `demandas/**`. Sem push sem pedido.
- Se o checkout do IDS estiver em outra branch com mudanças locais, não misture: avise o usuário e não troque de branch sobre trabalho alheio.

## 8. Voltar ao projeto
Devolva o slug. No projeto, a implementação provisória usa só tokens semânticos e primitivas INTEIRO e leva o comentário `inteiro-demand: <slug>`, para que a próxima validação ligue a exceção à demanda e a release que implementar o componente encontre os pontos de troca.

## Esquema de `demanda.json`
```json
{
  "schemaVersion": "1.0",
  "slug": "stepper-etapas",
  "titulo": "Stepper de etapas",
  "tipo": "componente",
  "categoria": "navigation",
  "status": "aberta",
  "sinonimos": [
    "wizard",
    "etapas",
    "progresso de formulário"
  ],
  "resumo": "Indica a etapa atual de um fluxo de várias etapas e permite voltar às concluídas.",
  "criadaEm": "2026-11-29",
  "atualizadaEm": "2026-11-29",
  "ocorrencias": [
    {
      "projeto": "sistemalux",
      "rotas": [
        "/orcamento/novo"
      ],
      "usos": 2,
      "importancia": 4,
      "relevancia": 4,
      "registradaEm": "2026-11-29",
      "provisorio": "src/components/Stepper.tsx"
    }
  ],
  "release": null
}
```
- `tipo`: `componente` | `variante` | `padrao` | `token`.
- `status`: `aberta` | `planejada` | `implementada` | `recusada`. Só a release do IDS muda para `planejada`/`implementada` e preenche `release`.

