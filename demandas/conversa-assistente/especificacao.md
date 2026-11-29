# Conversa com assistente

> Demanda `conversa-assistente` · tipo: padrão · status: aberta

## Propósito
Conversar com um assistente que responde em fluxo, mostra os passos (ferramentas) e aceita anexos. O catálogo tem Card, Textarea, Badge, Alert e Spinner, mas não a composição: histórico com papel de log, bolhas por autor, resposta parcial, passos e composer.

## Anatomia
1. Lista de conversas (nav) com "Nova conversa" e a conversa atual marcada (`aria-current`).
2. Painel (Card sem padding): histórico (`role=log`) e composer.
3. Mensagem do usuário (bolha, voz rational) e resposta (voz human, markdown seguro, tabelas em `in-table-wrap`).
4. Passos executados (Badge outline) e estado "Pensando…" (Spinner + status).
5. Composer: anexos (Badge com remoção), Textarea, ações (anexar, provedor, Enviar/Parar).

## API proposta
| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| conversations | {id,title}[] | sim | — | Lista lateral. |
| messages | {role,text,steps}[] | sim | — | Histórico. |
| streaming | {text,steps,status} | não | — | Resposta em andamento. |
| onSend | (text, attachments) => void | sim | — | Envio (Enter envia; Shift+Enter quebra linha). |
| onStop | () => void | não | — | Interrompe a resposta. |
| suggestions | string[] | não | — | Perguntas iniciais. |

## Variantes
Com lista lateral (desktop) e lista horizontal rolável (≤ 1023px). Um primary: Enviar (vira "Parar" durante o fluxo).

## Estados
vazio (sugestões), histórico, respondendo, erro do provedor (Alert danger dentro da resposta, persistente), sem chave (EmptyState), anexo enviando.

## Tokens
| Parte | Propriedade | Token |
| --- | --- | --- |
| bolha do usuário | background | `color.identity.subtle` |
| bolha | radius / padding | `radius.lg` / `space.300` `space.400` |
| resposta | tipografia | `type.body-md` + `font.voice.human` |
| histórico | gap / padding | `space.500` |
| composer | borda / fundo | `border.hairline` + `color.border.subtle` / `color.background.surface` |

## Acessibilidade
Histórico com `role=log` e `aria-live=polite`; passos anunciados por `role=status`; erro com `role=alert`; Textarea com nome; lista de conversas como `nav` nomeada; foco volta ao campo depois do envio; alvos ≥ 44px.

## Responsividade, RTL, tema e densidade
Lista vira faixa horizontal abaixo de 1024px; histórico sem altura máxima no celular; propriedades lógicas (bolha do usuário em `align-self: flex-end`); temas e densidades.

## Microcopy
"Nova conversa", "Pensando…", "Enviar"/"Parar", "Anexar extrato ou fatura", "Mensagem para o assistente". Erros nomeiam o provedor e o próximo passo.

## Casos de uso por projeto
| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| saude-financeira | /#/assistente | 1 | `public/js/views/chat.js + public/styles.css (.chat, .chat__log, .msg, .chat__composer)` (comentário `inteiro-demand: conversa-assistente`) |
| lume | /#chat | 1 | `ui/app.js` (`renderChat`) + `ui/app.css` (`.chat-layout`, `.message`, `.compose-box`, `.conversation`) (comentário `inteiro-demand: conversa-assistente`) |

### lume
Assistente de Google Ads: lista de conversas ("Suas conversas" em diálogo no celular), boas-vindas com sugestões (botões secondary), mensagens com avatar do assistente, "próximo passo" destacado, aviso de limite de uso de IA acima do composer, seletor de modelo e estado "Preparando resposta" (já trocado por `in-spinner` + `role=status`). Erros do provedor aparecem no próprio fluxo com texto do que fazer em seguida.

## Alternativas avaliadas
Card + List + Textarea: perde log/streaming e a separação por autor; MasterDetailTemplate não cobre o composer.

## Critérios de aceite
- [ ] Padrão com exemplo HTML/CSS e componente React.
- [ ] Teclado (Enter/Shift+Enter, Esc para parar), axe, leitor de tela anunciando a resposta uma vez.
- [ ] Revisão visual em 320/768/1440, temas e densidades.
- [ ] Projetos de origem avisados.
