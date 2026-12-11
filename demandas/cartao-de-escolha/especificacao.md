# Cartão de escolha (radio/checkbox em cartão)

> Demanda `cartao-de-escolha` · tipo: variante · status: aberta

## Propósito
Variante de Radio/Checkbox em que a opção é um cartão clicável com título e descrição, e variante compacta em grade para escalas (intensidade 1–5).

## Anatomia
Label que envolve o input nativo; título; descrição secundária; estado selecionado no cartão inteiro. Variante compacta: grade de opções curtas (número + rótulo).

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| type | "radio" | "checkbox" | sim | — | Controle. |
| title | string | sim | — | Nome da opção. |
| description | string | não | — | Detalhe. |
| layout | "card" | "compact" | não | "card" | Cartão ou grade compacta. |

## Variantes
card, compact. Seleção é violeta (estou escolhendo); nunca laranja.

## Estados
rest, hover, focus-within (anel), selecionado, disabled, error do grupo.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| cartão | border | border.hairline + color.border.subtle |
| selecionado | border-color / background | color.identity.primary / color.identity.subtle |
| cartão | padding | space.300 |
| cartão | radius | radius.md |
| altura mínima | min-block-size | touch.target.min |

## Acessibilidade
Input nativo dentro do label (nome = título + descrição via aria-describedby); grupo em fieldset/legend; teclado nativo de radio (setas); foco visível no cartão; seleção não depende só de cor (borda + marcação nativa).

## Responsividade, RTL, tema e densidade
card: 1 coluna em 320px, 2–3 em tablet/desktop; compact: 5 colunas no desktop e 2 em 320px.

## Microcopy
Título curto + descrição do efeito: "Normativa — gramática, concordância e regência".

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| revisor | /projetos/novo/ | 7 | `web/app/wizard.css (.choice-card, .intensity-option, .acceptance-check)` (comentário `inteiro-demand: cartao-de-escolha`) |

## Alternativas avaliadas
Radio/Checkbox oficiais (`in-choice`) são inline, sem área de cartão nem descrição.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
