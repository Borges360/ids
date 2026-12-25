# Gráficos de análise

> Demanda `graficos-de-analise` · tipo: componente · status: planejada

**Em poucas palavras.** O INTEIRO tem um gráfico só, com três formas simples: barra, linha e pizza. Esta demanda pede uma **família de 12 gráficos** com a mesma base, para telas que comparam, medem e mostram o que ainda não se sabe. O primeiro uso é a aba Resultados do Reelpost, mas nenhum gráfico é específico de vídeo ou de YouTube.

## Propósito

Telas de análise precisam responder: como foi cada item, qual opção rendeu mais, dá para confiar, o que mudou no tempo, onde se perde gente, o que falta testar. O catálogo não resolve.

O `Chart` de hoje (conferido em `origin/develop`, 24/12/2026):

| Limite | Consequência |
| --- | --- |
| Uma série só | não compara grupos nem períodos |
| Sem eixo, escala ou grade | o valor só se descobre na tabela |
| Uma cor diferente por barra, em rodízio a cada 8 | a cor não significa nada e repete a partir da nona |
| Valor negativo vira barra de altura zero | o dado some sem aviso |
| `viewBox` fixo de 320 × 180 | um rótulo dentro do desenho encolheria junto no celular |
| Sem dica, foco ou estado vazio | nada a explorar |
| Tabela sempre aberta embaixo | o gráfico vira apêndice da tabela |
| Só em React | sistemas em Java, PHP ou HTML não têm como usar |

**Relação com `grafico-comparativo`.** Aquela demanda continua valendo e cobre barras agrupadas, barra com referência e composição de 100%. Esta não as repete. As duas devem usar a mesma **base** (abaixo); recomenda-se entregá-las no mesmo ciclo, começando pela base.

O kit de vídeo (`@inteiro/motion`) já tem 13 gráficos animados. Eles servem de referência visual, mas são quadros de vídeo: não têm teclado, tabela, tema da página nem largura fluida.

## Filosofia: o que faz um gráfico ser INTEIRO

1. **Violeta escolhe.** O item em destaque é violeta; todo o resto é neutro. Sem destaque, a série única é violeta.
2. **Laranja torna real.** Não entra em gráfico como mais uma cor. Só é permitido quando a marca representa uma decisão tomada, no máximo uma vez por gráfico.
3. **A Costura marca a tensão.** O traço de 2 px marca o ponto em que algo muda: a linha de "igual", o valor do meio, a mudança na linha do tempo. Nunca enfeite.
4. **O resto fica parado.** Grade quase invisível, sem sombra, degradê, 3D ou moldura dupla.
5. **O gráfico admite o que não sabe.** Margem, poucos dados e dado provisório têm desenho próprio. Um gráfico bonito que esconde incerteza está errado.
6. **Forma antes de cor.** Quem não distingue cores lê o mesmo gráfico.

## Anatomia

### A base comum

```text
figure.in-chart[data-in-chart="<tipo>"]
├─ figcaption.in-chart__head
│  ├─ .in-chart__title      a pergunta ou a conclusão
│  └─ .in-chart__summary    uma frase de leitura (opcional)
├─ .in-chart__legend        só com 2 ou mais grupos sem nome direto
├─ .in-chart__plot
│  ├─ .in-chart__axis       nomes e números, em HTML
│  └─ svg                   marcas, grade e referências
├─ .in-chart__note          aviso ou fonte (opcional)
├─ .in-chart__empty         no lugar do plot, quando vazio
└─ details.in-chart__data   "Ver os números" › table.in-table
```

- **Espaço entre título e desenho** faz parte do componente (`space.400`), para nenhum sistema precisar corrigir.
- O texto não encolhe com o desenho: nomes ficam em HTML, ou em SVG com tamanho em px e posição em porcentagem.

### Os 12 gráficos

| # | Tipo | React | Responde | Desenho |
| --- | --- | --- | --- | --- |
| 1 | `pontos` | `DotChart` | como foi cada item, por grupo | colunas de grupos, um ponto por item, traço no valor do meio |
| 2 | `fileiras` | `StripChart` | qual opção rendeu mais | uma fileira por opção, pontos na horizontal, traço no meio, valor e quantidade à direita |
| 3 | `intervalos` | `IntervalChart` | a diferença é de verdade? | marca no efeito, margem dos dois lados, Costura na linha de igual |
| 4 | `linhas` | `LineChart` | como evoluiu | uma ou mais linhas, nome na ponta, interrupção onde não se compara |
| 5 | `linha-do-tempo` | `EventTimeline` | o que mudou depois de quê | pontos por data, Costura vertical numerada em cada evento, texto embaixo |
| 6 | `quadros` | `SmallMultiples` | o mesmo desenho por grupo | grade de gráficos pequenos com a **mesma escala** |
| 7 | `etapas` | `StageChart` | em que etapa se perde | colunas com escala própria, ponto por opção, faixa normal ao fundo |
| 8 | `matriz` | `MatrixChart` | o que há em cada combinação | linhas × colunas, com nível de cor e texto |
| 9 | `barras-chance` | `ChanceBars` | qual a chance de cada opção | barra horizontal com "7 em cada 10"; aceita antes e depois |
| 10 | `progresso` | `SampleProgress` | quanto falta para concluir | casas ou barra com meta marcada: "3 de 5" |
| 11 | `dispersao` | `ScatterChart` | dois valores andam juntos? | pontos em dois eixos, quatro cantos com nome |
| 12 | `faisca` | `Sparkline` | para onde vai, em uma célula | linha mínima sem eixo, com último valor escrito |

O 12º não é usado na aba Resultados. Entra porque falta em `in-kpi` e nas tabelas, e reaproveita `linhas`.

## API proposta

### Comum a todos

| Prop | Tipo | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- | --- |
| title | string | sim | — | Pergunta ou conclusão. Dá nome ao gráfico. |
| summary | string | não | — | Uma frase de leitura. |
| description | string | sim | — | Resumo para leitor de tela: tipo, maior, menor, destaque. |
| highlight | string \| null | não | null | `id` do grupo ou item em violeta. |
| formatValue | (n) => string | não | pt-BR | Formato dos valores. |
| scale | "linear" \| "log" | não | "linear" | `log` para contagens muito diferentes. Aceita zero e escreve os valores reais. |
| domain | [number, number] | não | dos dados | Fixa a escala, para comparar gráficos. |
| note | string | não | — | Aviso ou fonte. |
| empty | { title, hint?, action? } | não | texto padrão | Conteúdo sem dados. |
| loading | boolean | não | false | Reserva a mesma altura com `in-skeleton`. |
| table | { columns, rows } | sim | — | Os mesmos números do desenho. |
| tableOpen | boolean | não | false | Tabela já aberta. |

### Item (pontos, fileiras, linha do tempo, dispersão)

| Campo | Tipo | Descrição |
| --- | --- | --- |
| id, label | string | Identidade e nome completo. |
| shortLabel | string | Até 24 letras, para o eixo. O nome completo fica na dica e na tabela. |
| value | number \| null | `null` é "sem dado", nunca zero. |
| group | string | Define a forma. |
| state | "final" \| "provisional" \| "excluded" | Cheio, vazado ou riscado. Só `final` entra nas contas. |
| href | string | Torna a marca um link. |

### Próprias de cada um

| Tipo | Props |
| --- | --- |
| pontos, fileiras | `groups: {id,label,shape}[]`, `reference: "median" \| number \| null`, `minForReference` (3), `sort` |
| intervalos | `items: {id,label,effect,low,high,verdict}[]`, `neutral` (1), `unit: "ratio" \| "difference"` |
| linhas, quadros, faisca | `series: {id,label,points:{x,y}[]}[]`, `breaks: {x,reason}[]`, `xType: "time" \| "number" \| "category"`, `sharedScale` (true) |
| linha-do-tempo | `events: {date,label,changes:string[]}[]`, `segmentReference: "median" \| null` |
| etapas | `stages: {id,label,unit,normal?:{low,high}}[]`, `items: {id,label,values}[]` |
| matriz | `rows`, `columns`, `cells: {row,column,count,text?,mark?}[]`, `mode: "quantity" \| "coverage" \| "check"` |
| barras-chance | `items: {id,label,chance,previous?}[]`, `phrasing: "in-ten" \| "percent"` |
| progresso | `items: {id,label,current,target}[]`, `form: "slots" \| "bar"` |
| dispersao | `x`, `y` (com rótulo e escala), `dividers: "median" \| null`, `corners: string[4]` |

As contas de estatística (margem, chance, resposta) **não** são do componente: ele recebe os números prontos. Só o valor do meio pode ser calculado aqui.

### Contrato de HTML (obrigatório)

O gráfico precisa funcionar em sistemas sem React. O Reelpost é Java com Thymeleaf e tem política de segurança `script-src 'self'; style-src 'self'`.

- **O HTML, o SVG e o CSS são a fonte.** O React gera exatamente a mesma marcação.
- **Nenhum `style=""` e nenhum script em linha.** Posição e tamanho vão em atributos do SVG; estado e nível, em `data-*`.
- O gráfico é completo **sem JavaScript**. Um arquivo opcional, `inteiro-charts.js`, acrescenta dica, setas do teclado e destaque pela legenda.
- **Formas:** `polygon` e `path` não aceitam posição em porcentagem. Cada forma é um `<symbol>` colocado com `<use x="61%" y="50%">`, centrado no próprio ponto.
- **Linhas:** o traço fica em um SVG com `viewBox` e `preserveAspectRatio="none"`, com `vector-effect="non-scaling-stroke"`. Marcas e textos ficam fora dele, para não deformar.
- As fórmulas de escala, posição e desvio de sobreposição ficam documentadas, com um arquivo de casos (`entrada → posição esperada`) que qualquer linguagem pode testar.
- Tudo entra no `inteiro vendor`, sem CDN nem biblioteca de terceiros.

```html
<figure class="in-chart" data-in-chart="intervalos">
  <figcaption class="in-chart__head">
    <strong class="in-chart__title">Dá para confiar?</strong>
    <span class="in-chart__summary">Nenhuma opção se separa das outras ainda.</span>
  </figcaption>
  <div class="in-chart__plot">
    <span class="in-chart__label">Pergunta direta</span>
    <svg role="img" aria-label="Pergunta direta: 1,4 vez, de 0,7 a 2,6. Pode ser sorte.">
      <line class="in-chart__seam" x1="50%" x2="50%" y1="0" y2="100%"/>
      <line class="in-chart__interval" x1="38%" x2="79%" y1="50%" y2="50%"/>
      <use class="in-chart__mark" data-in-verdict="none" href="#in-shape-circle" x="61%" y="50%"/>
    </svg>
    <span class="in-chart__value">1,4 vez</span>
  </div>
  <details class="in-chart__data"><summary>Ver os números</summary><!-- table.in-table --></details>
</figure>
```

## Variantes

| Escolha | Quando |
| --- | --- |
| `pontos` ou `fileiras` | poucos grupos e muitos itens: `pontos`. Muitas opções com nome longo: `fileiras`. |
| `linhas` ou `quadros` | até 4 linhas: `linhas`. Acima disso: `quadros`, ou todas neutras e uma em destaque. |
| `matriz` quantity | quantos itens há; o resultado vai em texto |
| `matriz` coverage | o que falta; casa vazia tracejada |
| `matriz` check | esperado × obtido; só a divergência aparece |
| `progresso` slots ou bar | meta até 12: casas. Acima: barra. |

**Proibido na família:** dois eixos verticais, 3D, pizza com mais de 4 partes, cores em rodízio, número em todos os pontos, média como referência padrão.

## Estados

| Estado | O que muda |
| --- | --- |
| rest | marcas neutras, destaque em violeta |
| hover, focus-visible | anel de foco na marca, dica aberta, as outras marcas continuam visíveis |
| active | abre o link, quando houver |
| selected | item da legenda com `aria-pressed="true"`; o grupo vira o destaque |
| provisional | marca vazada, com "ainda medindo" na dica e na tabela |
| excluded | marca riscada, fora das contas |
| poucos dados | abaixo de `minForReference`, mostra os pontos e retira o traço; a nota diz por quê |
| vazio | título, motivo e uma ação; sem eixos vazios |
| loading | esqueleto com a mesma altura |
| error | `in-alert` no lugar do desenho; a tabela continua, se houver dados |
| disabled, readonly | não se aplicam: gráfico não é campo |

Um só item, todos os valores iguais, zero, negativo e valor muito alto precisam desenhar sem quebrar.

## Tokens

| Parte | Propriedade | Token |
| --- | --- | --- |
| destaque e série única | fill, stroke | `color.dataviz.categorical.01` |
| demais marcas | fill, stroke | `color.dataviz.categorical.08` |
| até 3 séries sem destaque | stroke | `categorical.01`, `.08` e `.06`, com traço diferente e nome na ponta |
| anel em volta da marca | stroke | `color.background.surface` |
| grade | stroke, largura | `color.border.subtle`, `chart.grid.width` |
| linha de igual, valor do meio, evento | stroke, largura | `color.text.primary`, `border.seam` |
| margem do intervalo | stroke, largura | `color.text.secondary`, `border.emphasis` |
| faixa normal | fill | `color.identity.subtle` |
| linha | largura | `chart.line.width` em destaque, `border.emphasis` nas demais |
| marca | tamanho | `chart.marker.size` como raio; 10 a 12 px no total |
| distância entre marcas | espaço | `chart.density.compact` |
| título | tipo | `type.heading.h3` |
| nomes | tipo, cor | `type.body.sm`, `color.text.primary` |
| números | tipo, voz | `type.caption`, `font.voice.machine` |
| casa da matriz | radius | `radius.xs` |
| casa vazia | borda | `border.hairline` tracejada, `color.border.interactive` |
| foco | anel | `color.focus.ring`, `border.focus` |
| entrada | duração | `motion.normal` |

**Níveis da matriz.** Cinco níveis de violeta sobre a superfície: `color-mix` de `categorical.01` a 8, 16, 24, 36 e 48%. Com o texto primário, o menor contraste é 6,6:1 no tema claro e 5,1:1 no escuro. Não passar de 48%: com 56%, o escuro cai para 4,4:1 e reprova.

### Limites da paleta, medidos

As cores de `dataviz.categorical` foram testadas com um validador de daltonismo e contraste, sobre a superfície dos temas claro e escuro. O valor é a distância entre duas cores: abaixo de 6 elas se confundem; de 8 em diante, separam-se.

| Teste | Claro | Escuro |
| --- | --- | --- |
| Contraste das 8 com o fundo, mínimo 3:1 | passa | passa |
| 05 vermelho × 06 âmbar, vizinhas | **4,3: falha** | 13,9 |
| 04 menta × 05 vermelho, vizinhas | 6,1: limite | 8,5 |
| 07 × 08, vizinhas | 6,2: limite | 6,2: limite |
| 01 violeta × 03 azul | **5,3: falha** | **1,9: falha** |
| 04 menta × 08 neutro | **1,6: falha** | **2,0: falha** |
| **01 violeta × 08 neutro** | **17,0: passa** | **15,0: passa** |

Por isso a família usa violeta e neutro, e diz o grupo pela forma. Com a terceira cor (06), o neutro e o âmbar ficam próximos no tema claro mesmo para quem distingue cores; daí a exigência de traço diferente e nome direto. Acima de 3 séries, usar destaque ou `quadros`.

**Fora desta demanda, a registrar à parte como `token`:** escala sequencial, escala divergente e revisão da ordem 05/06. Nada aqui depende delas.

### Formas

| Ordem | Forma | Ordem | Forma |
| --- | --- | --- | --- |
| 1 | círculo | 4 | losango |
| 2 | quadrado | 5 | cruz |
| 3 | triângulo | 6 | anel com ponto |

Vazado é reservado a dado provisório. A forma acompanha o grupo, não a posição: filtrar não muda a forma de quem ficou. As áreas são equivalentes, para nenhuma parecer maior.

## Acessibilidade

- **Nome e resumo:** `figure` nomeada pelo título. `svg role="img"` com `description` quando não há marcas interativas.
- **Com links ou dicas:** o SVG vira `role="group"` e cada marca tem nome completo: "V08, sem grupo, 897 visualizações, 33 vezes os outros".
- **Teclado:** o gráfico é **uma** parada do Tab. Setas andam entre marcas, Home e End vão às pontas, Enter abre o link, Esc fecha a dica. Sem JavaScript, os links entram na ordem normal.
- **Dica:** segue as regras de `in-tooltip`: abre com foco e toque, pode receber o ponteiro, fecha com Esc. Nada essencial fica só nela.
- **Alvo:** área invisível de 24 px no mínimo com mouse e 44 px no toque. Com marcas próximas, o toque escolhe a mais perto.
- **Tabela:** sempre presente, com os mesmos números, `caption` e `scope`.
- **Contraste:** marcas 3:1, texto 4,5:1. `forced-colors`: marcas em `CanvasText`, destaque em `Highlight`, com contorno.
- **Movimento:** com `prefers-reduced-motion`, aparece pronto. Sem animação contínua em nenhum caso.
- **Mudança por filtro:** o novo resumo é anunciado em uma região `aria-live="polite"`, uma vez.

## Responsividade, RTL, tema e densidade

| Largura | Comportamento |
| --- | --- |
| 320 px | nome acima da fileira; `pontos` mostra as últimas rodadas e rola dentro da caixa; `etapas` empilha as colunas; `quadros` em 1 coluna; eventos viram lista numerada |
| 768 px | nomes ao lado; `quadros` em 2 colunas |
| 1440 px | largura de leitura limitada; `quadros` em 3 ou 4 colunas |

- A decisão vem da largura da **caixa** do gráfico, não da janela.
- A página nunca rola na horizontal. A `matriz` rola na própria caixa, com a primeira coluna fixa.
- **RTL:** nomes e legenda seguem a direção do texto. O eixo do tempo inverte; eixos de número continuam da esquerda para a direita.
- **Temas:** claro, escuro e os dois de contraste, por token, sem cor fixa no desenho.
- **Densidade:** `calm` com fileiras de 48 px; `focus` com 32 px. Os dados mostrados são os mesmos.

## Microcopy

| Situação | Texto |
| --- | --- |
| Tabela | "Ver os números" |
| Valor do meio | "vídeo do meio", "valor do meio"; nunca "mediana" no rótulo |
| Margem cruza a linha de igual | "pode ser sorte" |
| Poucos dados | "Faltam 2 para comparar" |
| Provisório | "ainda medindo" |
| Sem dado | "sem dado"; nunca "0" |
| Vazio | "Ainda não há o que mostrar", com o motivo e quando haverá |
| Chance | "7 em cada 10"; abaixo de 1 em 10, "menos de 1 em 10" |

Título é pergunta ou conclusão ("O que rendeu mais"), não assunto ("Gráfico de ganchos"). Todos os textos são substituíveis, para outros idiomas.

## Casos de uso por projeto

| Projeto | Rota | Uso | Implementação provisória |
| --- | --- | --- | --- |
| reelpost | /painel/experimentos/{canal}/{formato}/resultados | 14 gráficos, com 11 dos 12 tipos | aba ainda não construída; especificação em `reelpost/docs/especificacao-resultados.md` |
| reelpost | /painel/experimentos, /painel/analise | trocar o que já existe | `nucleo/app/.../painel/Desenho.java`, `templates/desenhos.html`, `static/css/painel.css` (`.tira`, `.fileiras`, `.mapa`, `.serie`) |

Correspondência com a aba Resultados:

| Tipo | Gráficos do Reelpost |
| --- | --- |
| `pontos` | R1 Como foi cada vídeo |
| `fileiras` | R2 O que rendeu mais; R14 O horário faz diferença? |
| `progresso` | R3 Quanto falta para comparar |
| `intervalos` | R4 Dá para confiar? |
| `linha-do-tempo` | R5 Antes e depois das mudanças |
| `linhas`, `quadros` | R6 O canal está melhorando?; R7 Como cada vídeo cresce |
| `etapas` | R8 Onde ganha ou perde gente |
| `matriz` | R9 Combinações; R10 O que já foi testado; R13 Saiu como planejado? |
| `barras-chance` | R11 Chance de ser a melhor |
| `dispersao` | R12 Muita gente × muita atenção |

## Alternativas avaliadas

- **`Chart` com mais opções em `kind`:** cada forma tem dados próprios; uma lista única de props ficaria ambígua. O `Chart` atual continua funcionando e passa a usar a base.
- **Biblioteca pronta (Chart.js, ECharts, Recharts):** traz aparência própria, peso e script. Várias escrevem estilo em linha ou desenham em `canvas`, sem texto acessível.
- **Barras com a média:** escondem quantos itens há e deixam um valor extremo decidir.
- **Uma cor por grupo:** reprovada no teste da paleta.
- **Mapa de calor pelo resultado:** com poucos dados, mostra sorte como padrão. Por isso `matriz` não tem esse modo; quando houver escala divergente e um mínimo de itens por casa, reavaliar.
- **Calendário de calor, cascata, velas:** existem no kit de vídeo, mas nenhum sistema pediu ainda.

## Ordem de entrega

| Fase | Conteúdo | Libera no Reelpost |
| --- | --- | --- |
| 1 | base, formas, contrato de HTML, `pontos`, `fileiras`, `progresso`, `linha-do-tempo` | a abertura da aba |
| 2 | `linhas`, `quadros`, `faisca`, `intervalos`, `barras-chance` | confiança e tempo |
| 3 | `etapas`, `matriz`, `dispersao` | detalhe do vídeo e o que falta testar |

As variantes de `grafico-comparativo` cabem depois da fase 1, sobre a mesma base.

## Critérios de aceite

- [ ] Base e 12 tipos em HTML e CSS com tokens existentes, e em React com a mesma marcação, comparada em teste.
- [ ] Nenhum `style=""` ou script em linha no HTML gerado; testado sob a política de segurança do Reelpost.
- [ ] Completo sem JavaScript; `inteiro-charts.js` só acrescenta.
- [ ] Casos de posição publicados e usados pelos testes do próprio IDS.
- [ ] Story de cada tipo nos estados normal, um item, poucos dados, provisório, vazio, carregando, negativo e valor extremo.
- [ ] Story com 2, 3 e 5 itens por dia e grupos de tamanhos diferentes, sem mudança de código.
- [ ] Testes de teclado e axe; leitura do resumo e da tabela com leitor de tela.
- [ ] Revisão visual em 320, 768 e 1440 px, nos quatro temas, nas duas densidades e em RTL.
- [ ] Teste de cor no CI para os pares que a família usa, e em preto e branco para as formas.
- [ ] Documentação em `docs/LIBRARY.md` e `docs/SYSTEMS.md`, e contrato no MCP `inteiro_get_component`, com "quando usar" de cada tipo.
- [ ] `inteiro vendor` entrega os arquivos; o `Chart` atual continua compatível.
- [ ] Reelpost avisado para atualizar a cópia e trocar os desenhos provisórios.
