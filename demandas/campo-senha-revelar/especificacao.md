# Campo de senha com mostrar/ocultar

> Demanda `campo-senha-revelar` · tipo: variante · status: implementada na 3.1.0

## Propósito
Variante do TextField para senha com botão Mostrar/Ocultar acessível.

## Anatomia
Rótulo; linha com input e botão secundário "Mostrar"/"Ocultar"; mensagem de ajuda/erro.

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| label | string | sim | — | Nome do campo. |
| helpText / error | string | não | — | Ajuda e erro. |
| revealLabel / hideLabel | string | não | Mostrar/Ocultar | Textos do botão. |
| autoComplete | "current-password" | "new-password" | sim | — | Preenchimento. |

## Variantes
current-password e new-password (com regra de força no helpText).

## Estados
oculta, visível (aria-pressed=true), focus-visible, disabled, error.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| linha | gap | space.200 |
| input | dimensões | input.height.md |
| botão | estilo | Button secondary |

## Acessibilidade
Botão com aria-controls para o input, aria-pressed e nome "Mostrar senha"/"Ocultar senha"; o tipo do input alterna entre password e text; não move o foco ao alternar.

## Responsividade, RTL, tema e densidade
Em 320px o botão mantém 44px e o input encolhe (min-inline-size 0).

## Microcopy
"Mostrar", "Ocultar"; nome acessível "Mostrar senha".

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| revisor | /entrar/, /cadastro/, /redefinir-senha/, /admin/ | 5 | `web/components/PasswordField.tsx` (comentário `inteiro-demand: campo-senha-revelar`) |
| saude-financeira | /entrar | 2 | `public/entrar.html + public/js/entrar.js (.password, [data-toggle])` (comentário `inteiro-demand: campo-senha-revelar`) |
| lume | / | 11 | nenhuma: ui/app.js usa campo de senha sem a ação de mostrar |
| reelpost | /login | 1 | nenhuma: templates/login.html usa campo de senha sem a ação de mostrar |
| interview | /login | 1 | nenhuma: src/app/login/login-form.tsx usa campo de senha sem a ação de mostrar |

### saude-financeira
Entrar e Criar conta: botão Mostrar/Ocultar (`aria-controls` no campo) ao lado do `in-input`.

### lume, reelpost e interview
Não refizeram a peça: as telas não oferecem mostrar a senha. Entram aqui porque a receita `in-password` já existe no CSS e não chegou a eles.

### Posição do botão
No revisor e no saude-financeira o botão fica fora do campo e o deixa mais curto que os demais. Proposta: botão dentro do campo, para a largura continuar igual à dos outros.

## Alternativas avaliadas
TextField type=password não tem a ação; IconButton ao lado exige montar a composição em cada tela.

## Como saiu
Entregue como `PasswordField`, com o botão dentro do campo. O estado do botão vai no nome (“Mostrar senha” e “Ocultar senha”), sem `aria-pressed`, e os textos ficam em `labels`.

## Critérios de aceite
- [x] Componente React e classes CSS com tokens.
- [x] Story, documentação em `docs/LIBRARY.md` e contrato no MCP `inteiro_get_component`.
- [x] Testes de teclado, axe e revisão visual nos temas e densidades.
- [ ] Projetos de origem avisados para trocar a implementação provisória.
