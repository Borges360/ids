# Agentes

Núcleo comum: `@inteiro/agent-core` e MCP `@inteiro/mcp`.

Cada harness usa o mecanismo oficialmente documentado — não um plugin fictício universal.

| Harness | Mecanismo | Status |
|---|---|---|
| Codex | AGENTS.md, `.agents/skills`, Agent Plugins `plugin.json` / `.codex-plugin`, MCP | parcialmente testado |
| Claude Code | `.claude/skills`, `.claude-plugin/plugin.json`, `.mcp.json` | parcialmente testado |
| Devin | `.agents/skills`, playbook/knowledge markdown (web app é manual) | não verificado no app Devin |
| Cursor | AGENTS.md, `.cursor/rules/*.mdc`, skills, `.cursor-plugin`, MCP | parcialmente testado |
| Pi | AGENTS.md, `.pi/skills`, `.agents/skills` | parcialmente testado |
| Hermes | AGENTS.md (cwd), HERMES.md, Agent Plugins, MCP | não verificado no binário Hermes |

Fontes consultadas em outubro de 2026: developers.openai.com/codex, code.claude.com/docs, docs.devin.ai, cursor.com/docs, pi.dev/docs, hermes-agent.nousresearch.com, agent-plugins.org 1.0.0.

```bash
npx inteiro agents install cursor --yes
npx inteiro agents doctor
```

Automático após install: o harness descobre skills de entrada (`inteiro`, `inteiro-interface`, …). Consulta fina de tokens é sob demanda (CLI/MCP), não por milhares de skills no prompt.

Para uma cena narrada, passe a frase da narração em `query` de `inteiro_get_motion`: voltam as cenas que a contam, os objetos 3D e 2D que a mostram e um roteiro que roda. Para o resto de vídeo e motion graphics, a mesma ferramenta traz durações em quadros, formatos e áreas seguras, transições, limites de acessibilidade, loudness, as cenas do kit HyperFrames com suas variáveis e o runtime `InteiroMotion`. Passe `text` para saber quanto tempo uma frase precisa ficar parada. Objetos e elementos animados prontos (604 em 3D, 604 em 2D, em 15 temas) saem de `inteiro_get_objects`: busque por palavra, tema ou categoria e peça o `id` para receber opções e código de página, vídeo e CLI; use um item do catálogo antes de desenhar outro. Temas do Pi saem de `inteiro_get_theme` com `inteiro-dark`, `inteiro-light` ou as variantes de contraste.

Antes de criar um componente provisório, consulte `inteiro_get_demands`: ele mostra o que outros projetos já pediram, com prioridade e especificação. As skills canônicas (inclusive `inteiro-conformance` e `inteiro-demand`) estão em `inteiro_get_skill`, e o guia normativo do Terminal, por seção, em `inteiro_get_terminal_guide`.

No MCP, `inteiro_audit` é uma análise estática do texto-fonte e sinaliza padrões que podem quebrar texto ou cortar conteúdo. Para avaliar a interface renderizada, passe o inventário `routes[]` a `inteiro_get_visual_review`, percorra a matriz de viewports e estados, compare capturas e registre cada defeito com causa provável, ação, validação e reversão. O MCP não captura nem interpreta pixels; tokens, lint e diff não substituem a revisão humana.
