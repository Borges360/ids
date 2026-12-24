# @inteiro/motion

A identidade INTEIRO em movimento: vídeo, motion graphics e transições. Violeta escolhe, laranja torna real, a Costura dá forma à tensão, e o resto fica parado.

| Parte | Caminho | O que é |
|---|---|---|
| Vocabulário | `src/video-motion.js` | Durações em quadros, easings do catálogo, intervalos, tempo de leitura, escala tipográfica, formatos, limites de acessibilidade e loudness. Fonte única. |
| Tokens de vídeo | `css/video-tokens.css` | `--in-video-*` para páginas, prévias e apresentações. Gerado. |
| Kit HyperFrames | `hyperframes/` | Cenas, sobreposições, gráficos, personagens, objetos e transições e o runtime `InteiroMotion` (GSAP). Ver `hyperframes/LEIAME.md`. |
| Objetos | `src/objetos-itens.js`, `src/objetos.js`, `hyperframes/assets/objetos/` | 550 objetos 3D (Three.js fixado em `assets/vendor/`) e 550 elementos 2D (SVG) em 14 temas, todos animados por instante. `src/objetos-itens.js` é o manifesto (grupos, temas e itens) e `src/objetos.js` monta ids, arquivos e código; o desenho de cada item fica no arquivo do tema. |
| Catálogo de objetos | `objetos.catalog.json` | Id, tema, categoria, movimento e valores padrão dos 1.100 itens. Gerado; servido pelo MCP `inteiro_get_objects`. |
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

`criar(id, opcoes)` monta o item e `pintar(alvo, objeto, segundos)` desenha um instante. O mesmo instante dá sempre o mesmo quadro, por isso o item serve tanto a uma página quanto a um renderizador de vídeo.

Para acrescentar um item: inclua a linha no manifesto (`src/objetos-itens.js`), escreva o desenho no arquivo do tema e rode o gerador, que falha se os dois divergirem.

Para acrescentar um tema: inclua-o em `temas`, com nome, grupo e o item de capa de cada dimensão, e o id em `TemaDeObjeto` (`src/objetos.d.ts`); crie `3d-<tema>.js` e `2d-<tema>.js`. Menu, páginas e busca do site, MCP e CLI leem o manifesto. Cor literal só entra em `paleta.js`.

### Exceções à linguagem da marca

Valem só dentro do desenho de um item do catálogo:

- **Cor é material.** Laranja, verde e vermelho descrevem o objeto. Na interface e nas cenas da marca, o laranja continua reservado à ação que torna real.
- **Digitar, estourar, tremer, quicar e piscar** existem quando o item representa isso. Textos, transições e cenas da marca seguem sem esses efeitos.
- O limite de três clarões por segundo (`safety`) não tem exceção.
