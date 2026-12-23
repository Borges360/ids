# @inteiro/motion

A identidade INTEIRO em movimento: vídeo, motion graphics e transições. Violeta escolhe, laranja torna real, a Costura dá forma à tensão, e o resto fica parado.

| Parte | Caminho | O que é |
|---|---|---|
| Vocabulário | `src/video-motion.js` | Durações em quadros, easings do catálogo, intervalos, tempo de leitura, escala tipográfica, formatos, limites de acessibilidade e loudness. Fonte única. |
| Tokens de vídeo | `css/video-tokens.css` | `--in-video-*` para páginas, prévias e apresentações. Gerado. |
| Kit HyperFrames | `hyperframes/` | 9 cenas e sobreposições, 4 transições e o runtime `InteiroMotion` (GSAP). Ver `hyperframes/LEIAME.md`. |
| Catálogo do kit | `kit.catalog.json` | Cenas e transições com duração, descrição e variáveis, lidas das composições. Gerado; servido aos agentes pelo MCP `inteiro_get_motion`. |

```bash
node scripts/generate-motion.mjs            # gera a partir dos tokens
node scripts/generate-motion.mjs --check    # falha se algo estiver desatualizado
node scripts/generate-motion.mjs --to <dir> # entrega o kit com fontes ao estúdio
```

A especificação completa está na documentação, seção **Motion**: visão geral, linguagem, tipografia cinética, transições, elementos gráficos, produção e entrega.

Durações de vídeo ficam perto de 2,5× o token de UI equivalente, arredondadas a quadros inteiros a 30 fps. Os easings são os mesmos da interface; o gerador falha se divergirem.
