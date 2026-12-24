# @inteiro/motion

A identidade INTEIRO em movimento: vídeo, motion graphics e transições. Violeta escolhe, laranja torna real, a Costura dá forma à tensão, e o resto fica parado.

| Parte | Caminho | O que é |
|---|---|---|
| Vocabulário | `src/video-motion.js` | Durações em quadros, easings do catálogo, intervalos, tempo de leitura, escala tipográfica, formatos, limites de acessibilidade e loudness. Fonte única. |
| Tokens de vídeo | `css/video-tokens.css` | `--in-video-*` para páginas, prévias e apresentações. Gerado. |
| Kit HyperFrames | `hyperframes/` | Cenas, sobreposições, gráficos, personagens, objetos e transições e o runtime `InteiroMotion` (GSAP). Ver `hyperframes/LEIAME.md`. |
| Objetos | `src/objetos-itens.js`, `src/objetos.js`, `hyperframes/assets/objetos/` | 604 objetos 3D (Three.js fixado em `assets/vendor/`) e 604 elementos 2D (SVG) em 15 temas, todos animados por instante. `src/objetos-itens.js` é o manifesto (grupos, temas e itens) e `src/objetos.js` monta ids, arquivos e código; o desenho de cada item fica no arquivo do tema. |
| Catálogo de objetos | `objetos.catalog.json` | Id, tema, categoria, movimento e valores padrão dos 1.208 itens. Gerado; servido pelo MCP `inteiro_get_objects`. |
| Catálogo do kit | `kit.catalog.json` | Cenas e transições com duração, descrição e variáveis, lidas das composições. Gerado; servido aos agentes pelo MCP `inteiro_get_motion`. |

```bash
node scripts/generate-motion.mjs            # gera a partir dos tokens
node scripts/generate-motion.mjs --check    # falha se algo estiver desatualizado
node scripts/generate-motion.mjs --to <dir> # entrega o kit com fontes ao estúdio
```

A especificação completa está na documentação, seção **Motion**: visão geral, linguagem, tipografia cinética, transições, elementos gráficos, produção e entrega.

Durações de vídeo ficam perto de 2,5× o token de UI equivalente, arredondadas a quadros inteiros a 30 fps. Os easings são os mesmos da interface; o gerador falha se divergirem.

## Objetos 3D e 2D

```bash
npx inteiro motion list --query memória
npx inteiro motion show 3d-tecnologia-pente-de-memoria
npx inteiro motion init --out meu-video
npx inteiro motion add 3d-tecnologia-pente-de-memoria --id pente --out meu-video --tema noite
```

O jeito simples é um arquivo e uma tag. Ele carrega o resto, acompanha o tamanho do elemento, pausa fora da tela e respeita `prefers-reduced-motion`:

```html
<script src="assets/inteiro-elemento.js"></script>
<inteiro-objeto objeto="3d-castor-acenar" tema="noite"></inteiro-objeto>
```

Por código, `InteiroObjeto.montar("#cena", parametros)` recebe uma lista com tudo o que pode mudar. Com empacotador, `import { montar } from "@inteiro/motion/elemento"`. Em vídeo, `inteiro motion add <id> --out <pasta> --inserir` cria a cena e a coloca no `index.html`. `codigoDeObjeto(id, opcoes, padroes)` gera todos esses trechos para o site, a CLI e o MCP.

O resto desta seção é o motor de baixo nível. `criar(id, opcoes)` monta o item e `pintar(alvo, objeto, segundos)` desenha um instante. O mesmo instante dá sempre o mesmo quadro, por isso o item serve tanto a uma página quanto a um renderizador de vídeo.

Para acrescentar um item: inclua a linha no manifesto (`src/objetos-itens.js`), escreva o desenho no arquivo do tema e rode o gerador, que falha se os dois divergirem.

Para acrescentar um tema: inclua-o em `temas`, com nome, grupo e o item de capa de cada dimensão, e o id em `TemaDeObjeto` (`src/objetos.d.ts`); crie `3d-<tema>.js` e `2d-<tema>.js`. Menu, páginas e busca do site, MCP e CLI leem o manifesto. Cor literal só entra em `paleta.js`.

### Identidade nos desenhos

- **Cor tem papel.** A base é neutra: osso, grafite e metal. Violeta marca o ponto de atenção ou o que foi escolhido. Laranja aparece no instante em que a ação se torna real, não o tempo todo.
- **Outras cores só quando informam**, como bandeira, pH, risco, sangue arterial e venoso, espectro, alta e baixa, certo e errado, ou quando são o material real: cobre, planeta, folha, fogo.
- **A Costura une, fecha ou sustenta.** É a linha violeta que surge quando as partes se juntam: `k.costura(pontos, e)` em 2D e `k.costura(a, b)` em 3D, com `.vai(e)` para crescer. Sem junção, sem Costura.
- **Séries sem significado próprio** usam `k.cs` (2D), que é violeta e neutros. `medidor` sem cores mostra o valor em violeta sobre metal; passe faixas coloridas só quando elas forem risco.
- Texto sobre um preenchimento usa `k.sobre(cor)` em 2D. Confira cada item nos temas `papel` e `noite`.

### Exceções à linguagem da marca

Valem só dentro do desenho de um item do catálogo:

- **Cor que informa ou é material real** pode fugir da regra acima. Um item que só quer parecer alegre, não.
- **Digitar, estourar, tremer, quicar e piscar** existem quando o item representa isso. Textos, transições e cenas da marca seguem sem esses efeitos.
- O limite de três clarões por segundo (`safety`) não tem exceção.

### Traço

`traco-3d.js` e `traco-2d.js` dão aos itens a linguagem do castor: gravura à esquerda, cor lavada à direita, contorno que engrossa e sombra violeta. Todos os itens nascem em `liso` e aceitam `traco: "inteiro"`; só o castor, com o item `3d-geral-mascote`, nasce em `inteiro`. O desenho do item não muda: o acabamento é aplicado às formas com contorno. No 2D, também aos traços grossos, às letras grandes e, nos fundos e transições, à borda esquerda da tela. Texto corrido e imagens de quem usa ficam intactos.

### Castor

O mascote oficial. `castor-poses.js` guarda as doze animações de base e `castor-gestos.js`, os sentimentos, as reações e as ações, com os acessórios (livro, martelo, coração). Nenhum dos dois desenha: `castor.js` (3D) e `2d-castor.js` leem as mesmas poses. Acessório novo é uma entrada em `ADERECOS`, feita de placas, bolas e fios, e vale para as duas dimensões. As cores do pelo e da tinta no 3D ficam no shader, como `vec3`; no 2D, em `InteiroPaleta.castor`.
