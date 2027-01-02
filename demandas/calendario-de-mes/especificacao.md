# Calendário de mês com itens

> Demanda `calendario-de-mes` · tipo: componente · status: planejada

## Propósito
Mostrar o que acontece em cada dia do mês. O catálogo não tem calendário com itens.

## Anatomia
1. Cabeçalho: mês anterior, próximo, "Hoje" e nome do mês.
2. Grade de sete colunas com o número do dia, até três itens e "mais N".
3. No celular, lista agrupada por dia, sem os dias vazios.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| month | string (AAAA-MM) | sim | — | Mês exibido. |
| items | { id: string; date: string; time?: string; label: string; status?: string; href?: string }[] | sim | — | Itens do mês. |
| onMonthChange | (month: string) => void | sim | — | Troca de mês. |
| weekStartsOn | 0 \| 1 | não | 1 | Primeiro dia da semana. |
| maxPerDay | number | não | 3 | Itens visíveis por dia na grade. |
| onOpen | (item) => void | não | — | Item sem `href` vira botão. |
| status | ready \| loading \| failed | não | ready | Situação dos dados. |
| onRetry | () => void | não | — | Nova tentativa depois da falha. |
| locale | string | não | pt-BR | Idioma de mês e dia. |
| today | string (AAAA-MM-DD) | não | data do aparelho | Dia marcado como hoje. |
| labels | objeto de textos | não | português | Textos dos botões e do estado vazio. |

## Variantes
`grade` e `lista`. A troca é pela largura do contêiner, e a pessoa pode escolher lista em tela larga.

## Estados
normal, hoje, dia de outro mês, carregando, mês vazio e erro. A situação do item tem texto, não só cor.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| grade | border-color | color.border.subtle |
| hoje | background / color | color.identity.subtle / color.identity.primary |
| item | background | color.background.raised |
| célula | padding | space.200 |

## Acessibilidade
Tabela com nome do mês e cabeçalho por dia da semana. Cada item é link ou botão com data, hora e título no nome. Trocar de mês anuncia o novo mês. Alvo ≥ 44px na lista.

## Responsividade, RTL, tema e densidade
Lista em contêiner estreito, sem rolagem horizontal em 320px. Setas do mês invertem em RTL. dark/light/contrast pelos semânticos.

## Microcopy
"Mês anterior", "Próximo mês", "Hoje", "mais N", "Nada neste mês".

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| reelpost | /painel/calendario | 1 | `templates/calendario.html` e `calendario-lista.html` |

## Alternativas avaliadas
`DataTable` com coluna de data: perde a visão dos dias vazios e da concentração de itens.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
