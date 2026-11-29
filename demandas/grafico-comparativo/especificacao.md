# Gráfico comparativo

> Demanda `grafico-comparativo` · tipo: variante · status: aberta

## Propósito
O `Chart` do INTEIRO (bar, line, pie) tem uma série e não tem referência. Um painel financeiro precisa de: receitas × despesas por mês (duas séries, meses futuros esmaecidos), categorias contra a média dos meses anteriores e o limite, e a composição do patrimônio por classe.

## Anatomia
`figure.in-chart` > `figcaption` + `svg role=img` (nomeado pela legenda) + tabela equivalente `in-sr-only` + legenda textual.
1. **Barras agrupadas**: grupos por categoria do eixo; uma cor por série; grade; rótulo do item atual em destaque; itens previstos com opacidade.
2. **Barras horizontais com referência**: rótulo (link), valor, trilho, preenchimento, marca de referência e nota textual (média, limite, excedente).
3. **Composição 100%**: segmentos proporcionais com legenda de rótulo, percentual e valor.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| kind | "bar" \| "line" \| "pie" \| "grouped-bar" \| "bullet" \| "stacked" | não | "bar" | Novas variantes. |
| series | {id,label}[] | não | — | Séries de grouped-bar. |
| data | {label, values: Record<string,number>, reference?, limit?, muted?}[] | sim | — | Pontos. |
| formatValue | (n) => string | não | — | Formato de valor (moeda). |

## Variantes
grouped-bar, bullet (horizontal com referência), stacked (100%). Cores pela paleta `dataviz.categorical`, nunca como único sinal.

## Estados
rest, hover (valor no título do elemento), vazio ("Sem despesas neste mês."), carregando (Skeleton), item atual, itens previstos.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| séries | fill | `color.dataviz.categorical.01–08` |
| grade | stroke | `color.border.subtle` |
| texto | fill/fonte | `color.text.secondary`, `type.caption.size`, `font.voice.machine` |
| trilho | background / radius | `color.background.raised` / `radius.full` |
| referência | background / largura | `color.text.primary` / `border.emphasis` |
| previstos | opacity | `opacity.040` |

## Acessibilidade
`svg` com nome pela `figcaption`; tabela equivalente; legenda textual; trilho decorativo `aria-hidden`; rótulos navegáveis são links com alvo ≥ 44px; contraste ≥ 3:1 das marcas.

## Responsividade, RTL, tema e densidade
SVG fluido; barras horizontais reorganizam rótulo e valor em 320px; propriedades lógicas (`inset-inline-start` da referência); dark/light/contrast; densidade ajusta gaps.

## Microcopy
"Receitas e despesas por mês", "Barras claras: meses futuros, só previsto e parcelas", "média anterior R$ X", "Limite R$ X — passou R$ Y".

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| saude-financeira | /#/visao, /#/investimentos | 4 | `public/js/views/overview.js (monthlyChart, categoryBars) + public/js/views/investments.js (.stack) + public/styles.css (.bars, .bar, .stack, .chart)` (comentário `inteiro-demand: grafico-comparativo`) |
| lume | /#dashboard, /#campaigns, /#admin | 3 | `ui/app.js` (gráficos SVG) + `ui/app.css` (`.chart`, `.chart-legend`, `.donut`) (comentário `inteiro-demand: grafico-comparativo`) |

### lume
Dashboard de Google Ads: série temporal por métrica (custo, conversões, valor) com granularidade dia/semana/mês, **comparação com o período anterior** (linha de referência), **empilhamento por campanha** (até 6 séries com `dataviz.categorical`), legenda alternável (`aria-pressed`), ponto ativo navegável por teclado com detalhe em `aria-live`, tabela equivalente em `details`, exportação CSV e **rosca de composição** por campanha. No admin, série diária de uso de IA com abas Gráfico/Tabela (`in-tabs`).

## Alternativas avaliadas
Chart bar com uma série por gráfico duplica eixos e perde a comparação; `Progress` não tem referência nem cor por categoria; pie para alocação perde leitura de proporções pequenas.

## Critérios de aceite
- [ ] Variantes no `Chart` (React) e receita CSS para HTML puro.
- [ ] Tabela equivalente e legenda em todas as variantes; axe sem violações.
- [ ] Revisão visual em 320/768/1440, temas e densidades.
- [ ] Projetos de origem avisados.
