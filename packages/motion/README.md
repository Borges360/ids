# @inteiro/motion

A identidade INTEIRO em movimento: vídeo, motion graphics e transições. Violeta escolhe, laranja torna real, a Costura dá forma à tensão, e o resto fica parado.

| Parte | Caminho | O que é |
|---|---|---|
| Vocabulário | `src/video-motion.js` | Durações em quadros, easings do catálogo, intervalos, tempo de leitura, escala tipográfica, formatos, limites de acessibilidade e loudness. Fonte única. |
| Tokens de vídeo | `css/video-tokens.css` | `--in-video-*` para páginas, prévias e apresentações. Gerado. |
| Kit HyperFrames | `hyperframes/` | Cenas, sobreposições, gráficos, personagens, objetos e transições e o runtime `InteiroMotion` (GSAP). Ver `hyperframes/LEIAME.md`. |
| Cena contínua | `hyperframes/assets/inteiro-fala.js`, `inteiro-cena.js`, `inteiro-cena-3d.js` | Cena por código, em 2D ou 3D, presa às palavras da narração: elementos com estado, setas, viajantes, terminal, contador, câmera e legenda falada. Exemplos em `compositions/cena-continua*.html`. |
| Cenário, gestos e elenco | `hyperframes/assets/inteiro-cenarios*.js`, `src/cenarios.js`, `inteiro-cena-partes.js`, `objetos/principais-3d.js`, `objetos/elenco.js`, `objetos/gente-3d.js` | Cenários com luz, gestos e peças de explicação, os 15 modelos principais com partes nomeadas e o elenco, no desenho e em 3D. Em objeto 3D com pessoa, `quem`, `expressao` e `traje` escolhem a principal. Fotos da documentação: `npm run motion:fotos`. |
| Catálogo de cena | `src/mecanismos.js`, `hyperframes/assets/inteiro-mecanismos.js`, `inteiro-cena-graficos.js`, `inteiro-modelos.js` | 10 modelos de cena que recebem dados, 20 mecanismos com verbos e 13 gráficos como peças, em 2D e 3D. `src/mecanismos.js` é a fonte do site, do MCP, da linha de comando e dos testes (`@inteiro/motion/cena`). |
| Objetos | `src/objetos-itens.js`, `src/objetos.js`, `hyperframes/assets/objetos/` | 604 objetos 3D (Three.js fixado em `assets/vendor/`) e 604 elementos 2D (SVG) em 15 temas, todos animados por instante. `src/objetos-itens.js` é o manifesto (grupos, temas e itens) e `src/objetos.js` monta ids, arquivos e código; o desenho de cada item fica no arquivo do tema. |
| Catálogo de objetos | `objetos.catalog.json` | Id, tema, categoria, movimento e valores padrão dos 1.208 itens. Gerado; servido pelo MCP `inteiro_get_objects`. |
| Catálogo do kit | `kit.catalog.json` | Cenas e transições com duração, descrição e variáveis, lidas das composições. Gerado; servido aos agentes pelo MCP `inteiro_get_motion`, que também aceita a frase da narração e devolve cena, objetos e roteiro. |

```bash
node scripts/generate-motion.mjs            # gera a partir dos tokens
node scripts/generate-motion.mjs --check    # falha se algo estiver desatualizado
node scripts/generate-motion.mjs --to <dir> # entrega o kit com fontes ao estúdio
```

A especificação completa está na documentação, seção **Motion**: visão geral, linguagem, tipografia cinética, transições, elementos gráficos, catálogo de cena, produção e entrega.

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

### Ids são históricos

Quem produz vídeo guarda quais peças usou, então o id de um objeto ou de uma composição não some depois de lançado.

- **Mudou o id?** Registre o antigo em `substitui`, que sai nos catálogos. No objeto, em que o id vem do tema e do nome, é o quarto campo da linha: `["Cadeado novo", "segurança", "fechar", ["3d-geral-cadeado"]]`. Na peça, é um campo em `pecas.js`. Na composição escrita à mão, é `data-substitui='["id-antigo"]'` no `#root`.
- **Mudou de novo?** Mantenha todos os antigos na lista.
- **Nome aposentado não volta** como id de outra peça.

`ids-publicados.json` guarda os ids da última versão lançada. `tests/ids-das-pecas.test.ts` compara os catálogos com ele, e a troca de versão o atualiza. Não edite à mão.

### Exceções à linguagem da marca

Valem só dentro do desenho de um item do catálogo:

- **Cor é material.** Laranja, verde e vermelho descrevem o objeto. Na interface e nas cenas da marca, o laranja continua reservado à ação que torna real. Confira cada item nos temas `papel` e `noite`.
- **Digitar, estourar, tremer, quicar e piscar** existem quando o item representa isso. Textos, transições e cenas da marca seguem sem esses efeitos.
- O limite de três clarões por segundo (`safety`) não tem exceção.

### Traço

`traco-3d.js` e `traco-2d.js` dão aos itens a linguagem do castor: gravura à esquerda, cor lavada à direita, contorno que engrossa e sombra violeta. Todos os itens nascem em `estudio`, com material, luz e sombra (o `liso` das versões anteriores continua, agora com o nome `contorno`), e aceitam `traco: "castor"`; só o castor, com o item `3d-geral-mascote`, nasce em `castor`. O desenho do item não muda: o acabamento é aplicado às formas com contorno. No 2D, também aos traços grossos, às letras grandes e, nos fundos e transições, à borda esquerda da tela. Texto corrido e imagens de quem usa ficam intactos.

### Castor

O mascote do kit de vídeo. `castor-poses.js` guarda as doze animações de base e `castor-gestos.js`, os sentimentos, as reações e as ações, com os acessórios (livro, martelo, coração). Nenhum dos dois desenha: `castor.js` (3D) e `2d-castor.js` leem as mesmas poses. Acessório novo é uma entrada em `ADERECOS`, feita de placas, bolas e fios, e vale para as duas dimensões. As cores do pelo e da tinta no 3D ficam no shader, como `vec3`; no 2D, em `InteiroPaleta.castor`.
