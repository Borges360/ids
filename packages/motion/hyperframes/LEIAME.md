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
| `legenda.html` | variável | Legenda com a palavra falada em texto primário, em 16:9 e 9:16. `tempos` recebe o instante de cada palavra (`InteiroFala.tempos`); vazio, vale o ritmo fixo. | `texto`, `ritmo`, `tempos` |
| `encerramento.html` | 5 s | Marca, tese e uma ação real em laranja (vazia = sem laranja). | `marca`, `tese`, `acao` |

## Cena contínua, 2D e 3D

`cena-continua.html` e `cena-continua-3d.html` são exemplos de 14 s para copiar e reescrever. A cena é código: os elementos têm nome, guardam o próprio estado e obedecem à narração.

```bash
npx inteiro motion add cena-continua --id minha-cena --out . --inserir   # ou cena-continua-3d
```

```js
const fala = InteiroFala.criar({ cues, palavras });   // conteúdo de .cues.json e .words.json
window.__timelines["minha-cena"] = InteiroCena.compor("#minha-cena-palco", { dimensao: "2d", fala }, (cena) => {
  cena.caixa("app", { x: 420, y: 400, titulo: "Aplicativo" });
  cena.caixa("banco", { x: 1500, y: 400, titulo: "Banco" });
  cena.seta("pede", { de: "app", ate: "banco", tipo: "pedido" });
  cena.objeto("cadeado", { x: 1500, y: 200, objeto: "2d-geral-cadeado" });

  cena.mostrar(["app", "banco"], "f1:aplicativo");  // no instante em que a palavra é dita
  cena.mostrar("pede", "f1:pede");                   // a seta se desenha
  cena.mover("banco", { y: 760 }, "f2:desce");      // sai de onde está; a seta acompanha
  cena.escrever("app", "Recebeu", "f2:responde");   // troca no lugar
  cena.camera("banco", "f2:perto");
  if (cena.vertical) cena.legenda();                  // vídeo deitado sai com .srt, sem legenda na imagem
});
```

- **Instantes**: segundos ou `"frase:palavra"`; `"f1:dado#2"` é a segunda vez e `"f1:dado+0,3"` desloca. Palavra que não foi dita aparece como erro no quadro.
- **Peças**: `caixa`, `ficha`, `rotulo`, `ponto`, `seta` (`poder`, `pedido`, `recusa`), `sinal`, `contador`, `barra`, `terminal`, `objeto`.
- **Gestos**: `mostrar`, `esconder`, `mover`, `viajar`, `escrever`, `contar`, `realcar`, `linha`, `tocar`, `tempo`, `camera`, `legenda`. Todos devolvem o instante em que terminam.
- **Coordenadas**: px do quadro, com `x` e `y` no centro. `cena.vertical` diz se o quadro é 9:16. `fixo: true` tira o elemento da câmera.
- **Câmera**: um nome ou uma lista enquadra; `{ por: "seta" }` ou `{ por: ["a", "b"] }` percorre; `"tudo"` volta. No vertical, o alvo fica acima da legenda. O enquadramento automático vai até 2×; `zoomMaximo` muda.
- **3D**: a mesma cena com `dimensao: "3d"`. `z` (px) traz para perto; `giro` vai de -40 a 40 graus. Itens `2d-` só entram com `fixo: true`. O castor e os traços de gravura entram num cartão virado para a câmera.

### Catálogo de cena

Antes de desenhar com peças simples, procure pronto. Tudo vale em 2D e 3D e convive na mesma cena.

```js
// Modelo: a cena inteira a partir dos dados. Cada momento aceita segundos ou uma palavra; o que faltar se distribui pela duração.
cena.modelo("ataque-e-defesa", { titulo: "Só a senha não basta", alvo: "Conta", ataque: "senha roubada", defesa: "código" }, { defesa: "f2:código" });

// Mecanismo: uma peça com partes e verbos. As partes ("porta.batente") aceitam seta, câmera, mover e realcar.
cena.porta("porta", { x: 1200, y: 540, nome: "Cofre", exige: ["senha", "código"] });
cena.mostrar("porta", 0.2);
cena.fazer("porta", "conferir", "f1:senha", { item: "senha", ok: true });

// Gráfico como peça da cena.
cena.grafico("vendas", { x: 960, y: 540, w: 1100, h: 560, tipo: "barras", dados: "Jan:32; Fev:38; Mar:71" });
cena.mostrar("vendas", 1);
cena.fazer("vendas", "destacar", "f3:março", { item: "Mar" });
```

- **Modelos**: `ataque-e-defesa`, `falha-e-recuperacao`, `antes-e-depois`, `causa-e-efeito`, `passo-a-passo`, `pergunta-e-resposta`, `conta-montada`, `ciclo`, `mito-e-fato`, `numero-em-contexto`. Encaixam no quadro na horizontal e na vertical; se os textos não couberem, o erro diz o que encurtar.
- **Mecanismos**: `registro`, `fita`, `cadeia`, `conversa`, `grade`, `maquina`, `prazo`, `porta`, `cofre`, `equacao`, `anel`, `curva`, `area`, `copias`, `comparacao`, `fila`, `grafo`, `estados`, `camadas`, `arvore`.
- **Gráficos**: `barras`, `ranking`, `barras-agrupadas`, `linha`, `composicao`, `rosca`, `dispersao`, `velas`, `calor`, `cascata`, `meta`, `antes-depois`, `funcao`.

`npx inteiro motion show mecanismo-porta` lista opções, verbos e exemplos; `npx inteiro motion add modelo-ciclo --id agua --out . --inserir` cria a composição (`--palco 3d`, `--assunto 2`). Para criar um mecanismo seu, `InteiroCena.mecanismo(nome, { montar, verbos })`.

Scripts, depois dos do kit: `arquivosDaCena({ dimensao, objetos })`, de `@inteiro/motion/pecas`, dá a lista na ordem.

## Objetos 3D e 2D

`objeto-3d.html` e `elemento-2d.html` mostram qualquer item do catálogo; a variável `objeto` recebe o id. Para usar mais de um no mesmo vídeo, gere uma composição com nome próprio para cada um:

```bash
npx inteiro motion add 2d-mercado-candle --id candle --out . --fundo false --repetir true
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
