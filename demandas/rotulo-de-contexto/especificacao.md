# Rótulo de contexto (eyebrow)

> Demanda `rotulo-de-contexto` · tipo: componente · status: aberta

## Propósito
Texto curto acima do título que situa a página, o cartão ou o grupo (área, etapa, tipo de registro).

## Anatomia
Um único elemento de texto (`p` ou `span`) antes do `h1`/`h2` do bloco. Não é título nem label de campo: não recebe foco e não nomeia controles.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| children | ReactNode | sim | — | Texto curto, sem pontuação final. |
| as | "p" | "span" | não | "p" | Elemento renderizado. |

## Variantes
Única. Opcionalmente `tone="identity"` para áreas de escolha (violeta), nunca laranja.

## Estados
Somente rest. Não tem hover, foco nem disabled.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| texto | color | color.text.secondary |
| texto | font-size | type.label.size |
| texto | font-weight | type.label.weight |
| texto | letter-spacing | type.label.tracking |
| bloco | margin-block-end | space.100 |

## Acessibilidade
Texto comum, lido antes do título. Contraste ≥ 4,5:1 sobre surface e canvas nos dois temas. Não usar caixa-alta por CSS que mude a leitura; se o conteúdo vier em caixa-alta, o leitor de tela lê letra a letra siglas curtas — prefira caixa normal.

## Responsividade, RTL, tema e densidade
Quebra natural em 320px; propriedades lógicas; dark/light/contrast pelos tokens semânticos; mesmo tamanho em calm e focus.

## Microcopy
Substantivo ou locução curta: "Minha conta", "Novo pedido", "Acompanhamento".

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| revisor | /, /projetos/, /projetos/novo/, /projetos/detalhe/, /assistente/, /conta/perfil/, /conta/seguranca/, /conta/dados/, /conta/atendimento/, /parceiros/, /admin/, /admin/atendimento/, /entrar/, /cadastro/, /recuperar-senha/, /redefinir-senha/, /verificar-email/, /termos/, /privacidade/ | 31 | `web/app/globals.css (.eyebrow)` (comentário `inteiro-demand: rotulo-de-contexto`) |
| saude-financeira | /#/visao, /#/categorias, /#/oportunidades, /#/investimentos, /#/carteiras, /#/importar | 11 | `public/styles.css (.overline)` (comentário `inteiro-demand: rotulo-de-contexto`) |
| lume | /, /#dashboard, /#campaigns, /#insights, /#reports | 4 | `ui/app.css` (`.eyebrow`) (comentário `inteiro-demand: rotulo-de-contexto`) |

### saude-financeira
Mês e carteira em exibição acima do título da seção; rótulos de valor dentro de cartões.

### lume
Eyebrow em caixa alta acima do `h1` da entrada pública ("INTELIGÊNCIA DE CAMPANHAS") e dos cabeçalhos de página, em `color.identity.primary`, `type.caption.size` e `type.overline.tracking`.

## Alternativas avaliadas
`.in-field__label` nomeia campo (semântica errada); `.in-muted` não tem o peso e o tracking de rótulo; `Heading` cria nível de título indevido.

## Critérios de aceite
- [ ] Componente React e classes CSS com tokens.
- [ ] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [ ] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
