# Checklist do frontend renderizado

Cada item é verificado por rota × estado × viewport × tema × densidade. Achado = violação com captura, seletor e regra.

## Tokens e espaçamento
- Margin, padding e gap só com `var(--in-space-*)` ou token de componente. Valores computados fora da escala são violação.
- Escala de espaço: 0px → `var(--in-space-000)` · 2px → `var(--in-space-050)` · 4px → `var(--in-space-100)` · 6px → `var(--in-space-150)` · 8px → `var(--in-space-200)` · 12px → `var(--in-space-300)` · 16px → `var(--in-space-400)` · 20px → `var(--in-space-500)` · 24px → `var(--in-space-600)` · 32px → `var(--in-space-800)` · 40px → `var(--in-space-1000)` · 48px → `var(--in-space-1200)` · 64px → `var(--in-space-1600)` · 80px → `var(--in-space-2000)` · 96px → `var(--in-space-2400)` · 128px → `var(--in-space-3200)`
- Ritmo: elementos irmãos equivalentes com o mesmo espaçamento; seções, cards, listas e formulários seguem a densidade.
- Raio, borda, sombra, z-index e duração por token; nenhum valor literal.
- Cor só por token semântico; nenhum primitivo de cor em componente; nada de hex/rgb literal.

### Calm e Focus
calm não significa grande; significa respiração. focus não significa apertado; significa densidade útil.

- Editorial e reflexão: data-in-density=calm.
- Dashboard operacional: data-in-density=focus.
- Card padding 24/16. Table row 52/40. Input 48/44. Section 48/32. List 12/8.
Evitar:
- Encolher fonte abaixo da escala para caber dados.

### Vozes Recursive
Recursive é a assinatura tipográfica. MONO transita sans↔mono. CASL transita linear↔casual.

- rational: MONO 0 CASL 0 — interface.
- human: MONO 0 CASL 0.35 — editorial.
- signal: MONO 0 CASL 0.10 — headlines e decisões.
- machine: MONO 1 CASL 0 — código, IDs, métricas, timestamps.
- Pill não é a forma padrão de um botão.
Evitar:
- Inter + JetBrains como duas personalidades.
- Script fonts no editorial.

### Semântica cromática
Violeta = estou escolhendo. Laranja = estou tornando real. Neutros ~80%, identity ~14%, signal ~4%, status ~2% num dashboard típico.

- Selecionar, configurar, abrir: violet ou neutro.
- Deploy, publicar, aplicar mudança externa: orange.
- Excluir/falha: red. Aviso: amber. Info: blue. Sucesso: mint.
- Componentes consomem tokens semânticos, nunca primitivos de cor.
- Não reduzir opacidade de texto ativo para hierarquia.
Evitar:
- Laranja como accent genérico.
- Roxo como decoração.
- Preto absoluto e branco absoluto como canvas.
- Quatro botões violet na mesma fileira.

## Componentes
- Botões, campos, seleção, tabelas, diálogos, navegação, feedback e templates vêm do INTEIRO (`@inteiro/react` ou classes de `@inteiro/design-system/css/components`).
- Equivalentes têm as mesmas dimensões (altura de input/botão, padding de card) entre telas.
- Variantes e estados válidos (`inteiro_validate_composition`); estados `hover`, `focus-visible`, `disabled`, `error` e `loading` conferidos.
- Componente inexistente → skill `inteiro-demand` e comentário `inteiro-demand: <slug>`.

### Composição
Espaço entre coisas relacionadas nunca maior que o espaço entre o grupo e o próximo grupo. Um primary por contexto. Commit separado de primary.

- Label 8 input 8 helper, depois 24 para o próximo campo.
- Propriedades lógicas por padrão.
- Assimetria só quando comunica tensão.
- Grid 4px, rhythm 8px.
Evitar:
- Layout-base instável.
- Dois primaries concorrendo.

## Layout e responsividade
- 320px sem rolagem horizontal; tablet e desktop sem colunas espremidas; texto sem clipping nem quebra arbitrária.
- Zoom 200%/400% e text-spacing override sem perda de conteúdo.
- Propriedades lógicas (`margin-inline`, `padding-block`, `inset-inline-start`); RTL quando suportado.

### Checklist de acessibilidade
Baseline WCAG 2.2 AA. Target INTEIRO: 44×44 no toque; 36×36 com mouse em densidade focus (AA pede 24×24). Focus ring 2px offset 2px. Estados são linguagem global.

- Texto normal ≥ 4.5:1. Texto grande ≥ 3:1. Componente ≥ 3:1.
- Focus visível e distinto de selected.
- Navegação completa por teclado.
- Não depender só de cor.
- prefers-reduced-motion.
- 320px reflow. 200%/400% zoom. Text-spacing override.
- Disabled ≠ readonly. Erro com mensagem textual.
- LTR + RTL. Name/role/state para leitor de tela.
- Propriedades lógicas: margin-inline, border-inline-start, text-align: start.
Evitar:
- Remover outline.
- Erro só com borda vermelha.
- z-index: 999999.

### Movimento
Motion expressa causalidade: entrada desacelera, saída é mais rápida, commit é deliberado.

- Snap 90, fast 140, normal 200, deliberate 320.
- ease-enter, ease-exit, ease-emphasis.
- Respeitar prefers-reduced-motion.
Evitar:
- Bouncing como linguagem padrão.
- Ambient em UI operacional.

### Tom de voz e microcopy
Direto, preciso, reflexivo, técnico quando necessário, honesto sobre incerteza, convicto sobre decisões, humano. Manifesto: não eliminar a tensão. Dar forma a ela.

- Nomear o que aconteceu e o que fazer em seguida.
- Confirmar destruição com o objeto concreto e as consequências.
- Sucesso factual: o que foi feito, onde, quando.
Evitar:
- Oops! Algo deu errado 😅
- Are you sure?
- Success! 🎉
- Quirky startup
- Pedante, místico, jargon-heavy, arrogante, indeciso

### Revisão visual com evidência
Auditoria de fonte encontra padrões textuais. Hierarquia, alinhamento, escala, quebra de texto e comportamento mobile só podem ser avaliados na interface renderizada.

- Inventarie rotas, perfis e estados antes de escolher capturas.
- Compare cada rota crítica em desktop e mobile; teste 320px e tablet por shell e formulário complexo.
- Revise alinhamento, dimensões de componentes equivalentes, hierarquia, wrapping e overflow entre telas.
- Registre baseline aprovada por rota, viewport, tema, densidade, perfil, estado e commit.
- Use diffs para localizar mudanças e revisão humana para aprovar intenção e harmonia.
Evitar:
- Declarar aprovação visual só porque tokens, lint ou auditoria estática passaram.
- Comparar imagens com fontes, dados ou estados instáveis.
- Mascarar texto ou deslocamento de layout no teste visual.

## Medição automatizável (Playwright)
- `getComputedStyle` em margin/padding/gap/font-size/line-height/border-radius de cada elemento visível; compare com os valores resolvidos dos tokens no tema e densidade correntes.
- `document.documentElement.scrollWidth > innerWidth` → overflow.
- `getBoundingClientRect()` de controles interativos < 44×44 (36×36 com mouse, a partir de 768 px, em densidade focus) → alvo pequeno.
- axe-core por estado; foco percorrido com Tab do início ao fim da página.
