# Skills

Skills canônicas (entrada, sempre instaláveis):

- `inteiro` — aplicar o sistema
- `inteiro-interface` — criar UI
- `inteiro-audit` — auditar
- `inteiro-migrate` — migrar hardcoded
- `inteiro-choose-token` — escolher semântica
- `inteiro-identity` — marca e tipo
- `inteiro-a11y` — acessibilidade
- `inteiro-voice` — microcopy
- `inteiro-components` — recipes
- `inteiro-validate` — conformidade
- `inteiro-conformance` — validação completa de um projeto até 100% de aderência: todas as páginas e estados, fluxos de negócio sem impacto no cliente (escritas mockadas), versão instalada, tokens, espaçamento, componentes e acessibilidade, com correção e reauditoria
- `inteiro-demand` — registrar em `demandas/` componente, variante, padrão ou token que falta, com deduplicação e ranking por frequência × importância × relevância

## Instalar as skills de conformidade em outro projeto

As duas skills saem do mesmo gerador (`packages/cli/src/skills-conformance.ts`), com as referências em `references/`:

```bash
# no IDS e nos diretórios de skills de Claude e Codex/Pi
npm run skills:install-conformance
# em outro projeto (ex.: workspace)
node --experimental-strip-types packages/cli/src/cli.ts skills generate --only inteiro-conformance,inteiro-demand --out ../workspace/.claude/skills
node --experimental-strip-types packages/cli/src/cli.ts skills generate --only inteiro-conformance,inteiro-demand --out ../workspace/.agents/skills
```

Não edite as cópias instaladas: altere o gerador e reinstale. O processo de demandas está em `demandas/README.md`.

Skills por token são geradas automaticamente:

```bash
npx inteiro skills generate --out packages/skills/generated
```

Não mantenha essas skills à mão. O índice `generated/index.json` lista todos os nomes kebab-case.

Carregamento progressivo: o harness vê as 10 skills de entrada; o agente consulta `inteiro tokens explain` ou MCP quando precisa de um token específico.
