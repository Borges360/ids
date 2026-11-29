# Normalização de Button e da tabela rolável

> Demanda `normalizacao-botao-e-tabela` · tipo: variante · status: aberta

## Propósito
Duas lacunas das receitas CSS de `components.css` 1.5.0 que todo consumidor sem framework encontra:
1. `.in-button` define `min-block-size` e `padding-inline`, mas não `padding-block` nem `line-height`. O agente do navegador deixa `padding: 1px 6px` e `line-height: normal` em `<button>`: valores fora da escala de espaço e da escala tipográfica em todos os botões.
2. `.in-choice input` herda a margem do agente (3–5px) em checkbox e radio, fora da escala de espaço.
3. `.in-skip-link` some só por `translateY(-200%)` a partir da viewport: numa página rolada ele aparece no meio de capturas de página inteira (baselines poluídas). Proposta: `clip-path: inset(50%)` fora do foco, mantendo-o focável.
4. `.in-badge` (pílula) quebra em várias linhas em colunas estreitas e vira uma bolha. Proposta: `inline-size: max-content` dentro de tabela, com a região rolando.
5. `.in-table-wrap` rola no eixo inline, mas não é bloco de contenção: o `.in-sr-only` de um cabeçalho (`position: absolute`) escapa do recorte e cria rolagem horizontal na página em 390px. A receita também não dá foco visível nem papel de região, que o padrão `data-table` (`in-table-scroll`, `role=region`, `tabindex=0`) já pede.

## Anatomia
Sem partes novas: ajuste das receitas existentes `.in-button`, `.in-button--sm`, `.in-choice input` e `.in-table-wrap`.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| — | — | — | — | Mudança só de CSS. No React, `DataTable` passa a renderizar o invólucro com `role="region"`, `aria-label` (caption) e `tabIndex=0`. |

## Variantes
Nenhuma nova. Vale para todas as variantes de Button e para toda tabela rolável.

## Estados
- Button: rest, hover, focus-visible, active, disabled e loading sem mudança de altura de linha.
- Tabela: focus-visible no invólucro rolável.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| .in-button | padding-block | `space.000` |
| .in-button | line-height | `type.body-sm.line-height` |
| .in-button--sm | line-height | `type.label.line-height` |
| .in-choice input | margin | `space.000` |
| .in-skip-link:not(:focus) | clip-path | `inset(50%)` (sem token) |
| .in-table .in-badge | inline-size | `max-content` (sem token) |
| .in-table-wrap | position | `relative` (sem token) |
| .in-table-wrap:focus-visible | outline | `border.focus` + `color.focus.ring`, offset `space.050` |

## Acessibilidade
Região rolável alcançável por teclado (axe `scrollable-region-focusable`), nome acessível vindo do caption, foco visível de 2px. Reflow em 320px sem rolagem da página.

## Responsividade, RTL, tema e densidade
Propriedades lógicas; sem dependência de tema; calm/focus inalterados.

## Microcopy
Não se aplica.

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| saude-financeira | /#/visao, /#/lancamentos, /#/importar, /#/categorias, /#/oportunidades, /#/investimentos, /#/carteiras, /#/assistente, /#/conta, /entrar | 2 | `public/styles.css (.in-button, .in-button--sm, .in-choice input, .in-table-wrap)` (comentário `inteiro-demand: normalizacao-botao-e-tabela`) |
| lume | /, /#dashboard, /#campaigns, /#chat, /#insights, /#reports, /#explore, /#control, /#profile, /#admin | 2 | `ui/app.css` (`.in-button { padding-block }`; `small`, `p`, `code`) (comentário `inteiro-demand: normalizacao-botao-e-tabela`) |

### lume
Medido por estilos computados em 5 larguras × 2 temas: todo `.in-button` saía com `padding-block: 1px` (agente). Além do botão, três elementos de texto do agente ficam fora das escalas quando a receita `.in-root` não os normaliza: `small` (`font-size: smaller` → 10px sob caption 12px), `p` (`margin: 1em` → 14px fora da escala de espaço) e `code` (`monospace` em vez de `font.family.machine`). Proposta complementar: `.in-root small { font-size: type.caption.size; line-height: type.caption.line-height }`, `.in-root p { margin-block: space.300 }` (ou 0, com o ritmo dado pelos contêineres) e `.in-root code { font-family: font.family.machine; font-variation-settings: font.voice.machine }`.
Na tabela: `.in-table caption` tem só `padding-block`, então a legenda começa `space.300` antes do texto das células (`th`/`td` usam `padding-inline: space.300`); proposta `.in-table caption { padding-inline: space.300 }`. E a `.in-table` sem `nowrap` quebra cada célula numérica em várias linhas a 320–390px; o lume resolveu com `inline-size: max-content; min-inline-size: 100%` nas tabelas de 5+ colunas dentro do `.in-table-wrap` — candidato a modificador `.in-table--data` na receita.
Entrelinha herdada: a raiz fica com `type.body-md.line-height` (25px) e as receitas que mudam só o tamanho (`.in-button` 14px, `.in-button--sm` 13px, `.in-badge` 12px, `.in-breadcrumbs`) herdam 25px; um título de 32px dentro de um contêiner com entrelinha em px chegou a se sobrepor (21px). O lume passou a declarar o par tamanho → entrelinha em toda regra de tipo e normalizou `.in-button` (body-sm), `.in-button--sm` (label) e `.in-badge` (caption). Proposta: cada receita que define `font-size` declara a `line-height` do mesmo papel.

## Alternativas avaliadas
Usar `composition.css` (tem `in-table-scroll`): redefine `.in-app-shell` e `.in-skip-link` em conflito com `components.css`. Reescrever o botão no projeto: seria reimplementar o componente.

## Critérios de aceite
- [ ] `.in-choice input` sem margem do agente.
- [ ] Link de salto invisível em capturas de página rolada e focável.
- [ ] Selo em tabela sem quebra de linha.
- [ ] `.in-button` com `padding-block` e `line-height` por token; teste de estilos computados sem valor do agente.
- [ ] `.in-table-wrap` com `position: relative` e foco visível; `DataTable` com região nomeada e focável.
- [ ] Teste em 320px sem rolagem horizontal da página com cabeçalho `in-sr-only`.
- [ ] Projetos de origem avisados para remover a normalização local.
