# Kit INTEIRO Motion (HyperFrames)

Cenas, sobreposições e transições na identidade INTEIRO, prontas para o estúdio de vídeo. Os números (durações, easings, intervalos, tempo de leitura) vêm de `packages/motion/src/video-motion.js`; as cores e a voz, do catálogo de tokens. Nada aqui é escrito à mão em hexadecimal.

## Levar para o estúdio

Do repositório do IDS:

```powershell
node scripts/generate-motion.mjs --to C:\Users\<você>\edicao-videos\engines\hyperframes\inteiro
```

O comando gera os arquivos, copia a Recursive (SIL OFL 1.1) para `assets/fonts/` e entrega o kit completo. Depois, como qualquer composição do estúdio:

```powershell
Copy-Item -Recurse engines\hyperframes\inteiro projetos\<proj>\06_trabalho\hyperframes\<nome>
.\vh.ps1 studio projetos\<proj>\06_trabalho\hyperframes\<nome>
.\vh.ps1 hf check --json        # dentro da pasta da composição
```

`index.html` é um reel de 43 s com todas as cenas. Num projeto real, troque `compositions/demo-tela.html` pelo `<video>` da gravação limpa e remova as cenas que não usar.

## Cenas e sobreposições

| Arquivo | Duração | Uso | Variáveis |
|---|---|---|---|
| `abertura.html` | 5 s | Abertura. Com `capa` (padrão), o quadro 0 já é a miniatura. | `rotulo`, `titulo`, `subtitulo`, `capa` |
| `capitulo.html` | 3 s | Cartela de capítulo. | `numero`, `titulo` |
| `lower-third.html` | 6 s | Identificação de pessoa, fundo transparente. | `nome`, `papel` |
| `callout.html` | 4,5 s | Destaque de interface. Violeta escolhe; `compromisso` confirma em laranja. | `texto`, `x`, `y`, `l`, `a`, `lado`, `compromisso` |
| `metrica.html` | 5 s | Número que conta em voz machine, leitura humana depois. | `rotulo`, `valor`, `sufixo`, `proporcao`, `leitura` |
| `duas-verdades.html` | 6 s | Dois lados que se encontram na Costura. | `rotuloA`, `textoA`, `rotuloB`, `textoB`, `sintese` |
| `reflexao.html` | 7 s | Citação palavra a palavra, CASL 0.40. | `texto`, `autoria` |
| `legenda.html` | variável | Legenda com a palavra falada em texto primário. | `texto`, `ritmo` |
| `encerramento.html` | 5 s | Marca, tese e uma ação real em laranja (vazia = sem laranja). | `marca`, `tese`, `acao` |

## Objetos 3D e 2D

`objeto-3d.html` e `elemento-2d.html` mostram qualquer item do catálogo; a variável `objeto` recebe o id. Para usar mais de um no mesmo vídeo, gere uma composição com nome próprio para cada um:

```bash
npx inteiro motion add 2d-mercado-candle --id candle --out . --valores '{"fundo":false,"repetir":true}'
```

Variáveis comuns: `texto`, `valor`, `tema` (`papel`, `noite`, `violeta`), `cores` (`principal:teal;destaque:#FF8800`), `fundo`, `velocidade`, `repetir`. No 3D: `giro`, `inclinacao`, `aproximar`. Nas transições 2D: `imagemA`, `imagemB`.

## Transições

Sobrepostas ao corte, com o corte no meio da duração. Cada id só pode aparecer uma vez por página: para repetir, copie o arquivo com outro id.

| Arquivo | Duração | Quando |
|---|---|---|
| (corte seco) | 0 | O padrão. A maior parte das passagens. |
| `transicao-costura.html` | 1,2 s | Troca de assunto. |
| `transicao-encontro.html` | 1,2 s | Contraste, antes/depois, mudança de interpretação. |
| `transicao-respiro.html` | 1,3 s | Passagem de tempo, fôlego em calm. |
| `transicao-compromisso.html` | 1,2 s | Algo se tornou real. Uma vez por peça, e não junto do encerramento com ação. |

## Runtime

`assets/inteiro-motion.js` expõe `window.InteiroMotion`. Cada gesto recebe a timeline, os alvos e o instante, e devolve quando termina:

```js
const M = window.InteiroMotion;
const tl = gsap.timeline({ paused: true });
let t = M.costurar(tl, "#costura", 0.2);          // traço de 2px no início lógico
t = M.assentar(tl, M.palavras("#titulo"), t);     // chega pelo eixo de bloco, sem overshoot
M.trocarVoz(tl, "#sub", t, { to: "human" });      // MONO/CASL da Recursive
M.contar(tl, "#numero", 0.4, { to: 38 });         // números contam; texto nunca é "digitado"
M.tornarReal(tl, "#acao-fundo", 1.5);             // laranja: uma vez por peça
M.sair(tl, ["#titulo", "#sub"], 4.5);             // saída mais curta que a entrada
window.__timelines["minha-cena"] = tl;
```

Também: `escolher`, `respirar`, `segurar(texto, { density, last })`, `cor(nome)`, `ease`, `dur`, `tokens`.

## Validar

O kit passa em `hf lint` e `hf check` sem erros. O único aviso esperado é `film_silent`: o kit não traz som; a trilha é decisão de cada peça (ver a página Produção e entrega da documentação).
