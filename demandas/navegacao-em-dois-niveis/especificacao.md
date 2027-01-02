# Navegação em dois níveis dentro da página

> Demanda `navegacao-em-dois-niveis` · tipo: variante · status: planejada

## Propósito
Em uma área com muitas seções, mostrar qual escolha manda em qual. `Tabs` tem um só estilo; duas fileiras dele, ou de botões, parecem ter o mesmo peso.

## Anatomia
1. Nível 1: abas com sublinhado, na largura da página, com "Mais" para o que não couber.
2. Nível 2: seletor segmentado, menor e contido, logo abaixo do nível 1.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| items | { id: string; label: string; href?: string }[] | sim | — | Seções do nível. |
| current | string | sim | — | Seção atual. |
| level | 1 \| 2 | não | 1 | Define a aparência. |
| label | string | sim | — | Nome acessível da navegação. |
| onChange | (id: string) => void | sem `href` | — | Recebe a seção escolhida. |
| controls | string | sem `href` | — | Id do elemento que mostra a seção. |
| moreLabel | string | não | "Mais" | Texto do menu com o que não coube. |

## Variantes
`level=1` para trocar de página; `level=2` para trocar a vista. Não há terceiro nível.

## Estados
rest, hover, focus-visible, atual, disabled. A seção atual sempre aparece na fileira, então nunca fica escondida em "Mais".

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| item atual, nível 1 | border-block-end-color | color.identity.primary |
| item atual, nível 2 | background | color.identity.subtle |
| contorno do nível 2 | border-color | color.border.subtle |
| item | min-block-size | touch.target.min |

## Acessibilidade
Com `href`, `nav` com nome e `aria-current="page"`. Sem `href`, `tablist` com setas, Home e End. O menu "Mais" abre com Enter e fecha com Escape, devolvendo o foco. Alvo ≥ 44px.

## Responsividade, RTL, tema e densidade
Os itens nunca encolhem mais que o texto. Em 320px, o nível 1 mostra o item atual e "Mais"; o nível 2 rola na horizontal. Propriedades lógicas; dark/light/contrast pelos semânticos.

## Microcopy
Rótulos de uma a três palavras. "Mais" para o restante.

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| trader | / (Dados), / (Experimentos) | 3 | `frontend/src/App.tsx`, `DataWorkspace.tsx` e `DataCatalog.tsx` |

## Alternativas avaliadas
`Tabs` nos dois níveis: aparência igual. `SideNav`: disputa espaço com a barra lateral da casca.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
