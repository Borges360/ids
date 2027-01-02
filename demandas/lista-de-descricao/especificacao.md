# Lista de descrição (pares e métricas)

> Demanda `lista-de-descricao` · tipo: componente · status: aberta

## Propósito
Lista semântica `dl` de pares rótulo/valor, em linhas (resumo, cotação) ou em grade de métricas com valor destacado.

## Anatomia
`dl` com grupos `div > dt + dd`. Variante pairs: linha com dt à esquerda e dd à direita, separador hairline; total destacado. Variante metrics: grade auto-fit, dt pequeno e dd em heading h3 com algarismos tabulares.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| items | { label: string; value: ReactNode; emphasis?: boolean }[] | sim | — | Pares. |
| variant | "pairs" | "metrics" | não | "pairs" | Layout. |
| label | string | não | — | Nome acessível do grupo. |

## Variantes
pairs (resumos, cotação, extrato) e metrics (painéis).

## Estados
rest; vazio (valor "—" com texto alternativo); carregando (Skeleton no dd).

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| dt | color / size | color.text.secondary / type.body.sm.size |
| dd metrics | size / weight | type.heading.h3.size / font.weight.semibold |
| separador | border | border.hairline + color.border.subtle |
| espaço | gap / padding | space.100 … space.400 |

## Acessibilidade
Semântica dl/dt/dd preservada; valores numéricos com font-variant-numeric tabular-nums; valor monetário com moeda por extenso no nome acessível quando abreviado.

## Responsividade, RTL, tema e densidade
pairs quebra dt/dd em duas linhas em 320px; metrics vira 1–2 colunas; quebra de emergência só em identificadores.

## Microcopy
Rótulos substantivos curtos ("Total", "Disponível", "Em revisão").

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| revisor | /, /projetos/, /projetos/novo/, /parceiros/, /admin/ | 14 | `web/app/ui-recipes.css (.revisor-summary--pairs, .revisor-summary--metrics), web/app/admin.css (.admin-data-list), web/app/wizard.css (.quote-values)` (comentário `inteiro-demand: lista-de-descricao`) |
| saude-financeira | /#/visao, /#/investimentos, /#/carteiras, /#/importar | 4 | `public/js/views/overview.js kpi() + public/styles.css (.stat__label, .stat__value)` (comentário `inteiro-demand: lista-de-descricao`) |
| lume | /#profile, /#admin | 7 | `ui/app.css` (`.profile-grid dl`, `.ai-billing-panel dl`, `.ai-activity-grid`, `.admin-ai-keys`) (comentário `inteiro-demand: lista-de-descricao`) |
| reelpost | /painel, /painel/blocos, /painel/pesos, /painel/qualidade, /painel/experimentos | 7 | sete templates montam a faixa com .in-kpis e .in-kpi |

### saude-financeira
Grade de indicadores (receitas, despesas, resultado, investido) no padrão stat-card, com valor em voz machine e nota de contexto; totais por carteira e resumo da planilha.

### lume
Perfil (conta, Google Ads, cobrança e uso de IA) e admin (chaves e atividade de IA): `dl` de pares em duas colunas que vira uma coluna abaixo de 760px; a variante de métricas mostra uso e limite com algarismos tabulares.

### reelpost
Usa só a variante de métricas. A classe `in-kpi` já existe no CSS; falta o componente React, com rótulo, valor, variação com sentido (melhor ou pior) e nota.

## Alternativas avaliadas
List é `ul` sem pares; DataTable é pesado para 2–6 pares; Card + Text perde a semântica dl.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
