# <Nome do componente>

> Demanda `<slug>` · tipo: componente | variante | padrão | token · status: aberta

## Propósito
O problema de interface que resolve e por que o catálogo atual não resolve (componentes e padrões avaliados).

## Anatomia
Partes e slots, com a hierarquia. Inclua um esboço ou a captura da implementação provisória.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |

## Variantes
Cada variante e quando usar. Lembre: um primary por contexto; commit (laranja) só na ação que torna real.

## Estados
rest, hover, focus-visible, active, disabled, readonly, error, loading, vazio — o que muda em cada um.

## Tokens
Somente tokens existentes (semânticos ou de componente). Token novo vira demanda própria do tipo `token`.

| Parte | Propriedade | Token |
| --- | --- | --- |

## Acessibilidade
Role e nome acessível, interação por teclado (teclas e ordem de foco), atributos ARIA, anúncio de mudanças, contraste, alvo ≥ 44px, `prefers-reduced-motion`.

## Responsividade, RTL, tema e densidade
Comportamento em 320px, tablet e desktop; propriedades lógicas; dark/light/contrast; calm/focus.

## Microcopy
Rótulos e mensagens padrão no tom INTEIRO.

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |

## Alternativas avaliadas
O que foi tentado com o catálogo atual e por que não atende.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
