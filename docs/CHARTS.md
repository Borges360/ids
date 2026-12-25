# Gráficos de análise

Doze gráficos sobre a mesma base, para telas que comparam, medem e mostram o que ainda não se sabe. A mesma marcação serve em HTML e em React.

- Página com os doze tipos em todos os estados: [`graficos.html`](../packages/design-system/examples/graficos.html).
- Casos de posição para testar em qualquer linguagem: [`cases.json`](../packages/design-system/charts/cases.json).
- Props de cada componente: [Biblioteca](LIBRARY.md).

## Qual usar

| Pergunta | Tipo | React |
| --- | --- | --- |
| Como foi cada item, por grupo? | `pontos` | `DotChart` |
| Qual opção rendeu mais? | `fileiras` | `StripChart` |
| A diferença é de verdade? | `intervalos` | `IntervalChart` |
| Como evoluiu? | `linhas` | `LineChart` |
| O que mudou depois de quê? | `linha-do-tempo` | `EventTimeline` |
| Como evoluiu cada grupo, com mais de 4? | `quadros` | `SmallMultiples` |
| Em que etapa se perde? | `etapas` | `StageChart` |
| O que há em cada combinação? | `matriz` | `MatrixChart` |
| Qual a chance de cada opção? | `barras-chance` | `ChanceBars` |
| Quanto falta para concluir? | `progresso` | `SampleProgress` |
| Dois valores andam juntos? | `dispersao` | `ScatterChart` |
| Para onde vai, numa célula? | `faisca` | `Sparkline` |

Barra, linha e pizza simples continuam no `Chart`.

**Não faça:** dois eixos verticais, 3D, pizza com mais de 4 partes, cores em rodízio, número em todos os pontos, média como referência padrão, gráfico que esconde margem ou falta de dado.

## Como a identidade aparece

- **Violeta escolhe.** `highlight` pinta um grupo ou item. O resto fica neutro. Sem destaque, a série única é violeta.
- **A Costura marca a tensão.** O traço de 2 px aparece só no valor do meio, na linha de igual, na meta e no evento.
- **Forma antes de cor.** O grupo é uma forma, sempre a mesma, mesmo quando um filtro tira os outros.
- **O gráfico admite o que não sabe.** Vazado é provisório, riscado está fora da conta, tracejado é vazio. `null` é “sem dado”, nunca zero.
- **Laranja não entra** como cor de dado.

## Usar sem React

O `inteiro vendor` entrega `charts.css`, `inteiro-charts.js` e `charts-cases.json`.

```html
<link rel="stylesheet" href="/vendor/inteiro/fonts.css">
<link rel="stylesheet" href="/vendor/inteiro/tokens.css">
<link rel="stylesheet" href="/vendor/inteiro/components.css">
<link rel="stylesheet" href="/vendor/inteiro/charts.css">
<script src="/vendor/inteiro/inteiro-charts.js" defer></script>
```

```html
<figure class="in-chart" id="confianca" data-in-chart="intervalos" aria-labelledby="confianca-title">
  <figcaption class="in-chart__head">
    <strong class="in-chart__title" id="confianca-title">Dá para confiar?</strong>
    <span class="in-chart__summary">Nenhuma opção se separa das outras ainda.</span>
  </figcaption>
  <!-- desenho: copie do caso igual em graficos.html -->
  <details class="in-chart__data"><summary>Ver os números</summary><!-- table.in-table --></details>
</figure>
```

Regras da marcação:

1. Nada de `style=""` nem script em linha. Posição vai em atributo do SVG; estado, em `data-in-*`. Funciona com `script-src 'self'; style-src 'self'`.
2. Posição horizontal e vertical em porcentagem; altura em px no atributo `height`. O texto não encolhe com o desenho.
3. Cada forma é um `<symbol overflow="visible">` com a origem no próprio centro, usado por `<use x="61%" y="50%">`. O React põe o `id` do gráfico no nome do símbolo (`#confianca-circle`), para dois gráficos ou um trecho trocado pelo htmx não disputarem o mesmo `id`. Quem gera HTML pode usar um conjunto só por página, se ele nunca sair dela.
4. A linha fica num SVG com `viewBox="0 0 100 100"` e `preserveAspectRatio="none"`. Marcas e textos ficam fora dele.
5. A tabela vem sempre, com os mesmos números.

### O que o script acrescenta

O gráfico é completo sem ele. Com ele: dica no foco, no ponteiro e no toque; uma parada de Tab por gráfico, com setas, Home, End, Enter e Esc; destaque pela legenda; aviso para leitor de tela quando uma troca muda o resumo. Gráficos que chegam depois, por htmx, são ligados sozinhos. O aviso depende de a figura manter o mesmo `id`.

## Fórmulas

Resultados com duas casas. Todas estão em `cases.json`, com entrada e valor esperado.

| Fórmula | Regra |
| --- | --- |
| `position` | `(p(v) − p(min)) ÷ (p(max) − p(min)) × 100`, limitado de 0 a 100. Domínio sem largura: 50 |
| escala `linear` | `p(v) = v` |
| escala `log` | `p(v) = sinal(v) × log10(1 + \|v\|)`. Aceita zero e negativo |
| escala `ratio` | `p(v) = ln(v)`. O dobro e a metade ficam à mesma distância do 1 |
| `domainOf` | Passo 1, 2 ou 5 × 10ⁿ em até 4 partes. O zero entra se o menor valor é até metade do maior. `log`: próximo 1, 2 ou 5 × 10ⁿ |
| `ticks`, `linear` | Múltiplos do mesmo passo de `domainOf`, dentro do domínio |
| `ticks`, `log` | Os extremos e o zero entram sempre. Entre eles, 10ⁿ; se der menos de 4 números, 1, 2 e 5 × 10ⁿ. Do maior para o menor, fica o que está a 12 pontos ou mais do anterior. O menor extremo toma o lugar do vizinho que estiver perto demais |
| `fitTicks` | Números do eixo horizontal que cabem em 240 px, a 7,4 px por letra e com 8 px de folga. Extremos primeiro, depois da esquerda para a direita. A 2% ou menos da ponta, o texto começa nela; a 98% ou mais, termina nela |
| `neutralDomain` | Simétrico em torno do neutro |
| `median` | Valor do meio; com quantidade par, a média dos dois centrais. Só itens `final` |
| `lanes` | Fileiras: ordena por posição; cada ponto vai para a primeira faixa livre entre 0, +1, −1, +2, −2, +3, −3. Livre é a 12 px do anterior, numa caixa de 240 px |
| `spread` | Colunas e dispersão: mesmo critério, em duas dimensões |
| `stackLabels` | Nomes na ponta: desce o que encosta, depois sobe o que passou do fim |
| `level` | `teto(quantidade ÷ maior × 5)`, de 1 a 5. Zero: 0 |
| `parseTime`, `timeDomain`, `timeTicks` | A data vale como está escrita, sem converter fuso. O eixo começa e termina em dias inteiros, com até 5 datas |
| `inTen` | Chance em dez. Abaixo de 0,1: “menos de 1 em 10”. Perto de 1, sem ser 1: “mais de 9 em 10” |

`domain` é um mínimo garantido: dado fora dele amplia o eixo, para nunca sumir. O traço do valor do meio pede 3 itens (`minForReference`); na dispersão, 5.

Quem já calculou o valor do meio no servidor passa `reference` na coluna ou na fileira.

Em `etapas`, o espaço ao lado da marca é curto: de 100 mil em diante o número é abreviado (“1,25 mi”) e o nome que não cabe termina em reticências. O resumo e a tabela trazem os dois inteiros. Para escolher a abreviação, use `shortLabel` no item e `formatValue` na etapa.

## Acessibilidade

- A figura tem o título como nome; a `description` diz tipo, maior, menor e destaque.
- Cada marca com link ou dica tem nome completo: “V08, Sem grupo, 897”. A dica repete o nome, então nada fica só nela.
- Alvo de 24 px com mouse e 44 px no toque. Com marcas próximas, o toque escolhe a mais perto.
- Em RTL, o tempo e a ordem invertem. Eixos de número continuam da esquerda para a direita.
- `forced-colors` usa cores do sistema; `prefers-reduced-motion` mostra o gráfico pronto.

Cores medidas em todo CI, nos quatro temas: violeta e neutro ficam a 15 ou mais de distância em visão comum e a 8 ou mais nos daltonismos comuns. Na tritanopia, rara, o tema claro fica em 7,6; por isso o destaque também tem o nome em negrito. Âmbar e neutro não chegam a isso no tema claro; por isso a terceira série sempre tem traço próprio e nome escrito.

## Outros idiomas

Todos os textos trocam por `labels`, inclusive “Ver os números” e “ainda medindo”. `formatValue` e `formatDate` trocam os números e as datas.

## Manter

`npm run generate:charts` refaz `inteiro-charts.js`, a partir do mesmo módulo que o React usa, e `graficos.html`. `npm run check:charts` reprova se um deles estiver desatualizado. Os casos de posição são escritos à parte, sem o código do IDS: mudou uma fórmula, calcule o valor esperado de outro jeito.
