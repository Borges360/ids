# Barra de ações em lote

> Demanda `barra-de-acoes-em-lote` · tipo: componente · status: implementada na 3.1.0

## Propósito
Agir sobre várias linhas de uma tabela de uma vez (categorizar, mover, marcar como realizado, excluir) sem perder a lista de vista. O `DataTable` do INTEIRO não tem seleção nem barra de ações; `Toast`/`Banner` não servem porque a barra é interativa e persiste enquanto há seleção.

## Anatomia
1. Resumo da seleção: "N selecionado(s) · total".
2. Ações rápidas: Select (categorizar, mover) e Buttons (secundário, danger, ghost "Limpar seleção").
3. Contêiner entre os filtros e a tabela, elevado, sem sobrepor linhas (WCAG 2.4.11).

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| count | number | sim | — | Quantidade selecionada; 0 esconde a barra. |
| summary | ReactNode | não | — | Texto complementar (ex.: soma dos valores). |
| actions | ReactNode | sim | — | Ações; no máximo uma danger. |
| onClear | () => void | sim | — | Limpa a seleção. |
| label | string | não | "Ações para os selecionados" | Nome da região. |

## Variantes
Padrão (acima da tabela). Uma variante aderente só pode existir se reservar espaço para não encobrir linhas e foco. Sem primary: ações em lote são secundárias; excluir usa danger com confirmação que nomeia a quantidade e o total.

## Estados
oculta (0), visível, ação em andamento (loading no botão), erro (Toast danger), após excluir (Toast com Desfazer).

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| contêiner | background | `color.background.raised` |
| contêiner | border | `border.hairline` + `color.border.strong` |
| contêiner | radius | `radius.lg` |
| contêiner | shadow | `elevation.2` |
| contêiner | padding | `space.300` `space.400` |
| contêiner | gap | `space.200` |

## Acessibilidade
`role="region"` com nome; a contagem anunciada por `aria-live="polite"`; ordem de foco depois da tabela; alvos ≥ 44px; "Limpar seleção" devolve o foco ao "selecionar todos".

## Responsividade, RTL, tema e densidade
Quebra em várias linhas em 320px; propriedades lógicas; dark/light/contrast; mesma altura de controles em calm e focus.

## Microcopy
"N selecionado(s) · R$ X", "Categorizar como…", "Mover para a carteira…", "Marcar como realizado", "Excluir", "Limpar seleção". Confirmação: "Excluir N lançamentos? Total de R$ X. Eles saem dos totais e das comparações."

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| saude-financeira | /#/lancamentos | 1 | `public/js/views/transactions.js + public/styles.css (.bulkbar)` (comentário `inteiro-demand: barra-de-acoes-em-lote`) |

## Alternativas avaliadas
Barra de filtros (`filter-bar`) não tem estado de seleção; Drawer tira a lista de vista; Toast é efêmero.

## Como saiu
Entregue dentro do `DataTable`, com `selection` e `bulkActions`, e não como componente separado. O total entra pelo texto de `labels.selected`.

## Critérios de aceite
- [x] Componente React e classe CSS com tokens; integração opcional com seleção do `DataTable`.
- [x] Teclado, axe e revisão visual em 320/768/1440, temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
