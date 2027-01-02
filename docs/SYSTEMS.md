# Sistemas e painéis

Use este guia para telas de trabalho: listas, formulários, administração, painéis. Páginas públicas continuam no [guia da biblioteca](LIBRARY.md).

A página de referência é [`sistema.html`](../packages/design-system/examples/sistema.html). Copie a estrutura dela para começar uma tela nova.

## Instalar

Sem npm (Java, PHP, HTML), a partir do repositório do IDS:

```bash
node packages/cli/src/cli.ts vendor --out <sistema>/static/vendor/inteiro
```

A pasta recebe `tokens.css`, `components.css`, `fonts.css`, `fonts/`, `theme.js`, `inteiro.js`, `inteiro-html.js`, `charts.css`, `inteiro-charts.js`, `charts-cases.json` e `inteiro.json` (versão e hashes). Os nomes não mudam entre versões: para atualizar, rode o mesmo comando. No CI, `vendor --out <pasta> --check` acusa cópia editada ou desatualizada.

```html
<html lang="pt-BR" data-in-theme="auto" data-in-density="focus">
  <head>
    <link rel="stylesheet" href="/vendor/inteiro/fonts.css">
    <link rel="stylesheet" href="/vendor/inteiro/tokens.css">
    <link rel="stylesheet" href="/vendor/inteiro/components.css">
    <script src="/vendor/inteiro/theme.js"></script>
    <script src="/vendor/inteiro/inteiro.js" defer></script>
  </head>
```

`theme.js` fica no `<head>` sem `defer`, para a página não piscar. Com npm, importe `@inteiro/design-system/js`; o `theme` ainda precisa de um `<script>` no `<head>`.

`data-in-density="focus"` é o que dá cara de sistema: controles de 36 px com mouse e 44 px no toque, títulos menores, tabela mais densa. `calm` é para site.

## Tema claro e escuro

```html
<button class="in-button in-button--ghost in-theme-toggle" type="button" data-in-theme-toggle>Tema escuro</button>
```

A escolha fica salva em `inteiro.theme`. Para manter a chave que o sistema já usa: `<html data-in-theme-key="minha.chave">`. Para oferecer as cinco opções, use `<select data-in-theme-choice>` com `auto`, `light`, `dark`, `contrast-light` e `contrast-dark`. Como componente: `ThemeChoice` para escolher, com “Igual ao aparelho” como padrão, e `ThemeToggle` para alternar.

## Tabelas

Toda `table.in-table` ordena por todas as colunas, sem marcação extra. O script entende dinheiro, percentual, data, duração e abreviações em pt-BR. Vazio fica no fim nos dois sentidos.

| Situação | O que fazer |
| --- | --- |
| O texto não ordena bem ("ontem", "alta") | `<td data-in-value="3">` com número, ou `<time datetime>` |
| Coluna que não deve ordenar | `<th data-in-sort="off">` |
| Lista paginada no servidor | `<table data-in-sort="server">`, com link `class="in-sort"` e `aria-sort` no `<th>` |
| Tabela com título, busca, páginas, seleção e total | `DataTable`. Tabela própria em React: `useSort` com `SortHeader` |

O script não toca em calendário, coluna de ações, tabela com célula mesclada, tabela do React e tabela ao lado de uma paginação. Nesse último caso, ordenar só a página visível daria a impressão de ordenar a lista toda.

## Gráficos de análise

Doze tipos em HTML e CSS, sem biblioteca de terceiros. Junte `charts.css` à página e, para dica e setas do teclado, `inteiro-charts.js` com `defer`. Copie a marcação do caso igual em [`graficos.html`](../packages/design-system/examples/graficos.html).

| Pergunta da tela | Tipo |
| --- | --- |
| Como foi cada item? | `pontos` |
| Qual opção rendeu mais? | `fileiras` |
| Dá para confiar na diferença? | `intervalos` |
| Como evoluiu? | `linhas`; acima de 4 séries, `quadros` |
| O que veio depois da mudança? | `linha-do-tempo` |
| Onde se perde? | `etapas` |
| O que há, ou falta, em cada combinação? | `matriz` |
| Qual a chance? | `barras-chance` |
| Quanto falta? | `progresso` |
| Dois valores andam juntos? | `dispersao` |
| Para onde vai, dentro da tabela ou do indicador? | `faisca` |

O servidor calcula as posições; as fórmulas e o arquivo de casos estão em [Gráficos](CHARTS.md).

## Peças

Os nomes de componente valem em toda tecnologia: em HTML, copie a marcação do site; em Angular, Vue e Svelte, use a função; em React, o componente. Veja [Integrações](INTEGRATIONS.md).

| Peça | Classe |
| --- | --- |
| Casca | `SystemShell`, com grupos, contexto, conta e barra só de ícones |
| Navegação em dois níveis | `SectionNav`, com `level={1}` para a página e `level={2}` para a vista |
| Arquivo | `FileField` |
| Calendário de mês | `MonthCalendar` |
| Classes da casca | `in-system`, `in-system__sidebar`, `in-system__topbar`, `in-system__page`, `data-in-menu-toggle` |
| Navegação | `in-nav-group`, `in-nav-item` com `aria-current="page"` |
| Título da página e do painel | `in-page-head`, `in-panel-head`, `in-eyebrow` |
| Indicador com a conta aberta | `Kpi`; só um por tela com `emphasis` |
| Formulário | `Form`, com `FormSection` para grupos e `FormFooter` para o rodapé |
| Indicadores | `in-kpis`, `in-kpi`, `in-delta` com `data-in-trend="good"` ou `"bad"` |
| Formulário em colunas alinhadas | `in-form-grid`, `in-form-foot`, `in-fieldset` |
| Filtros acima da tabela | `in-toolbar` |
| Escolha em cartão | `in-choice-card` |
| Senha com mostrar | `PasswordField`; o botão fica dentro do campo. Classes: `in-password`, `data-in-reveal="<id>"` |
| Pares rótulo e valor | `in-dl`, `in-dl--metrics` |
| Seleção e ações em lote | `data-in-select-all="<id da barra>"`, `in-bulk-bar`, `data-in-select-count` |
| Entrada suave do conteúdo | `in-enter` |

## Casca, seções e calendário

O exemplo está em React; as outras formas estão no site, em Telas prontas.

```tsx
<SystemShell
  brand="Usina"
  brandMark={<Logo />}
  context={{ label: "Canal", title: "Ciência em casa" }}
  groups={[{ label: "Trabalho", items: [{ href: "/filas", label: "Filas", icon: <IconeFila />, current: true }] }]}
  account={{ name: "Marina Alves", detail: "Editora", action: <Button variant="ghost" size="sm">Sair</Button> }}
  pageContext={{ area: "Trabalho", title: "Filas" }}
  rail
>
  <PageTemplate title="Filas">…</PageTemplate>
</SystemShell>
```

- **Celular:** a barra vira gaveta. Ela fecha com Escape, com toque fora, ao escolher um item ou no botão “Fechar menu”, e o foco volta para onde estava.
- **Barra só de ícones:** `rail` vale entre 768 e 1279 px e exige ícone em todos os itens e na ação principal. Se faltar um, a barra continua com os nomes. O nome de cada item segue no leitor de tela.
- **Seções:** `SectionNav` com `href` é navegação; sem `href`, são abas, e o produto mostra o conteúdo no elemento de `controls`. No nível 1, o que não cabe vai para “Mais”, e a seção atual sempre aparece. O nível 2 rola para o lado.
- **Arquivo:** `FileField` é o campo nativo com outra aparência. Ele escolhe o arquivo; enviar, mostrar o progresso e retomar são do produto.
- **Calendário:** em espaço estreito, a grade vira lista por dia. A situação de cada item é texto, não só cor. `date` é AAAA-MM-DD e `time` já vem no formato da tela.

## Entrar, criar conta e recuperar a senha

`LoginTemplate`, `SignupTemplate`, `ForgotPasswordTemplate`, `NewPasswordTemplate` e `VerifyCodeTemplate` usam a mesma moldura. Nenhum deles fala com servidor: o produto recebe os dados em `onSubmit` e diz o que aconteceu.

```tsx
<LoginTemplate
  brand="Usina"
  description="Use sua conta da Usina."
  remember
  forgotHref="/esqueci"
  signupHref="/criar-conta"
  failure={failure}
  aside={<SampleQueue />}
  onSubmit={async (data) => setFailure(await signIn(data))}
/>
```

- **Painel:** `aside` mostra um pedaço do produto com dados de exemplo, nunca reais. Ele segue o tema e some em tela estreita. Sem ele, fica só o formulário.
- **Destinos:** link ou botão sem destino não aparece.
- **Outro idioma:** todo texto sai de `labels`; as falhas, de `labels.failures`.
- **Moldura própria:** `AccessFrame` serve a outras telas de acesso, como aceitar um convite.

| `failure` | Quando usar | O que a tela faz |
| --- | --- | --- |
| `credentials` | E-mail ou senha errados | Limpa a senha e leva o foco até ela |
| `offline` | Não houve resposta do servidor | Mantém a senha e oferece tentar novamente |
| `locked` | Tentativas demais; informe `retryAt` | Mostra a hora, oferece redefinir a senha e libera quando o prazo acaba |
| `expired` | A sessão terminou | Pede para entrar de novo; `defaultEmail` já vem preenchido |
| `unknown` | Erro sem causa conhecida; informe `supportCode` | Mantém a senha e mostra o código |
| sem `failure` | O produto não sabe o motivo | Se `onSubmit` rejeitar, mostra a mensagem genérica |

Nunca diga se o e-mail existe. Conta inexistente e senha errada são as duas `credentials`, e “Esqueci a senha” confirma o envio do mesmo jeito nos dois casos.

Na senha nova, o requisito é o tamanho: 12 caracteres, ou `minLength`. A linha de vazamentos só aparece com `checkLeak`, um serviço do produto. Se ele falhar, a pessoa não fica impedida. O servidor confere tudo de novo.

## O que o lint aponta

`inteiro lint` orienta sem reprovar. Com `--strict`, bloqueia.

| Regra | Aponta |
| --- | --- |
| `IN-COMP-004` | Aparência de uma classe `in-*` redefinida no sistema; aquela peça deixa de acompanhar o IDS |
| `IN-FORM-001` | Altura própria em campo ou botão, que desalinha a linha |
| `IN-TABLE-001` | Tabela fora de `in-table` |
| `IN-THEME-001` | Página sem escolha de tema |
| `IN-TYPE-001` | Texto com peso 700 ou mais |
