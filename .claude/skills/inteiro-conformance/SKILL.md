---
name: inteiro-conformance
description: "Validar um projeto inteiro contra o INTEIRO até 100% de aderência: inventário de todas as páginas e estados, execução não destrutiva de todos os fluxos de negócio (escritas sempre mockadas, inclusive no homelab), versão instalada do INTEIRO, auditoria de tokens, espaçamento, tipografia, componentes e acessibilidade, com correção e reauditoria. Use quando o usuário pedir validação completa, auditoria total, conformidade ou aderência ao INTEIRO em qualquer projeto."
license: MIT
metadata:
  inteiro: "2.3.0"
---

# Conformidade total INTEIRO

Objetivo: deixar o projeto **100% aderente** ao INTEIRO, com evidência. Cem por cento significa zero violação aberta em todas as frentes abaixo; a única exceção aceita é componente inexistente no INTEIRO **registrado como demanda** pela skill `inteiro-demand`.

## Pré-condições
- **Adoção explícita.** O projeto declara `designSystem: { role: consumer }` no `harness.yaml` ou o usuário pediu a adoção nesta sessão. Sem isso, pare e pergunte: metadados, dependências ou skills não autorizam aplicar o design system.
- Localizar o INTEIRO (fonte única, nunca presuma caminho):
  1. `.harness/project.json` do projeto → `sourceRoot` aponta o workspace.
  2. No workspace, `config/defaults.yaml` → `designSystem.root` (padrão `../IDS`) e a entrada `id: IDS` de `harness.yaml`.
  3. Sem harness: pergunte ao usuário o caminho do checkout do IDS.
  4. API para agentes: MCP `inteiro` (grupo `workspace` do MCPHub) — `inteiro_get_component`, `inteiro_find_pattern`, `inteiro_validate_composition`, `inteiro_audit`, `inteiro_validate_usage`, `inteiro_get_visual_review`, `inteiro_get_gate_report`, `inteiro_get_repair_context`, `inteiro_get_demands` (o que já foi pedido e ainda falta) e, para vídeo, `inteiro_get_motion`; em terminal, `inteiro_get_terminal_component` e `inteiro_get_terminal_guide`.
  5. CLI: `npx inteiro` quando o projeto tem `@inteiro/cli`; senão `node --experimental-strip-types <IDS>/packages/cli/src/cli.ts <comando> --cwd <projeto>`.
- **Branch no projeto, não no workspace.** Correções vão em `feature/inteiro-conformidade-<AAAA-MM-DD>` no repositório do projeto, pelo gitflow dele. Sem push, merge ou deploy sem pedido.
- Evidências em `artifacts/inteiro-conformidade/<AAAA-MM-DD>/` (ou pasta de evidência já ignorada pelo git do projeto). Nunca versione capturas com dados reais.

## Segurança: nada de impacto no cliente (inegociável)
Leia `references/fluxos-seguros.md` antes de abrir o navegador. Resumo:
- Nada é deletado, alterado ou criado em dados reais — **inclusive no homelab** (`*.lab`).
- Toda requisição mutante (POST/PUT/PATCH/DELETE, mutation GraphQL, escrita por WebSocket, upload, `sendBeacon`) é interceptada e respondida com mock **antes da primeira navegação**.
- Escrita real só em ambiente efêmero de teste iniciado nesta sessão, com banco descartável e integrações externas mockadas, usando registros criados pela própria sessão.
- Sem e-mail, pagamento, webhook, notificação, IA paga, job Jenkins ou deploy. Login só com conta de teste/mock declarada no projeto; nunca leia `.env` de produção nem o cofre.
- Na dúvida se uma ação muda estado: não execute, registre "fluxo não exercitado — motivo" e peça decisão.

## Fases

### 1. Inventário
- **Todas as páginas**: roteador (Next `app/`/`pages/`, React Router, Vue/Svelte router, `public/*.html` estático, templates de servidor), menus e links, sitemap, `inteiro.routes.json` se existir e um rastreador de links no app rodando (somente GET, mesmo domínio).
- **Estados por rota**: padrão, carregando, vazio, erro, sem permissão, formulário inválido, diálogo/drawer aberto, menu mobile aberto.
- **Fluxos de negócio**: derive de README, testes e2e, rotas de API e menus. Tabela: fluxo → passos → requisições mutantes → estratégia de mock.
- Salve `inventario.json` na pasta de evidência. Rota fora do inventário não pode ser declarada conforme.

### 2. Versão do INTEIRO instalado
- **Instalado**: `@inteiro/*` em `package.json`/`package-lock.json` (tgz em `vendor/inteiro/` traz a versão no nome) ou `node_modules/@inteiro/design-system/package.json`. CSS copiado (ex.: `public/vendor/inteiro/*.css`): compare o sha256 com `git -C <IDS> show v<x.y.z>:packages/design-system/src/components.css` e o CSS de tokens da mesma tag até achar a versão.
- **Disponível**: última tag estável `git -C <IDS> tag --sort=-v:refname` ignorando pré-release (`-rc`, `-beta`); confirme com o MCP GitHub (`get_latest_release` de `Borges360/ids`) quando disponível. Pré-release só se o projeto já optou por ela.
- **Violação**: versão desatualizada, pacotes `@inteiro/*` em versões diferentes entre si, CSS sem versão rastreável, skills/adaptadores INTEIRO do projeto desatualizados (`inteiro agents doctor`, `.inteiro/*.installed.json`).
- Atualize seguindo `CHANGELOG.md` e `docs/MIGRATION.md` do IDS (major exige o guia de migração) e rode os testes do projeto.

### 3. Auditoria estática
- `inteiro doctor --json`, `inteiro tokens validate`, `inteiro audit <src> --json`, `inteiro lint <src> --format json --strict` e, com `inteiro.config.json`, `inteiro gate run --profile pr --json`. Sem config: `inteiro init --dry-run` para propor uma.
- MCP `inteiro_audit` por arquivo de UI e `inteiro_validate_usage` para trechos duvidosos.
- Varredura de hardcode: hex/rgb/hsl; `px`/`rem` literais em margin, padding, gap, font-size, line-height, border-radius, shadow, z-index e duração; `font-family` fora de Recursive; primitivos de cor em componente; propriedades físicas (`margin-left`, `left`, `text-align: left`) em vez de lógicas.

### 4. Frontend renderizado
Checklist completo em `references/checklist-frontend.md`.
- Suba o app pelo comando `dev` do harness/projeto, ou use a URL do homelab em modo somente leitura.
- Playwright (MCP `playwright` ou `@playwright/test` do projeto) com o interceptador **ativo**.
- Para cada rota × estado × viewport (320, 390, 768, 1280 e 1440) × tema (dark, light e contrast quando declarado) × densidade declarada: captura, axe, estilos computados contra a escala de espaço e tipo, overflow horizontal, alvos menores que 44px, foco visível, RTL quando suportado.
- Peça a matriz ao MCP `inteiro_get_visual_review` com `routes[]`. Harmonia visual exige revisão humana: o relatório pede a aprovação; nunca autoaprove baseline.

### 5. Componentes
- Cada elemento de UI recorrente deve mapear para um componente, template ou padrão INTEIRO (lista abaixo, `inteiro_get_component`, `inteiro_find_pattern`, `inteiro compose find`). Reimplementação local do que já existe é violação: troque pelo componente ou classe oficial.
- Variantes, slots e estados: `inteiro_validate_composition`. Um primary por contexto; commit (laranja) só na ação que torna real; pill não é botão padrão.
- **Componente que não existe no INTEIRO**: invoque a skill `inteiro-demand`. No projeto, a implementação provisória usa só tokens semânticos e primitivas INTEIRO e leva o comentário `inteiro-demand: <slug>`. Conta como exceção rastreada.

### 6. Fluxos de negócio
Execute cada fluxo do inventário de ponta a ponta com mocks. Verifique validação de formulário, feedback (alert/toast), erro (simule 4xx/5xx no mock), vazio e carregamento, microcopy (`inteiro-voice`) e teclado do início ao fim. Ao final, confira a lista de mutações bloqueadas: toda escrita esperada foi interceptada e nada vazou.

### 7. Corrigir e reauditar até 100%
- Prioridade: bloqueio de acessibilidade > componente errado ou recriado > token/hardcode > espaçamento e layout > tipografia > voz.
- Corrija em lotes pequenos, rode lint/test/build do projeto e repita as fases 3 a 6 nas rotas afetadas.
- Repita até cumprir o critério de saída. Não altere o IDS para o projeto passar (isso é demanda), não desligue regra de lint e não rebaixe o profile do gate.

## Critério de saída (100%)
Relatório em `references/relatorio.md`. Só declare 100% quando:
- versão instalada = última estável, pacotes alinhados;
- auditoria, lint estrito e gate `pr` sem violação;
- todas as rotas e estados do inventário capturados e sem achado aberto;
- todos os fluxos exercitados com mock, ou com justificativa aceita pelo usuário;
- toda exceção ligada a uma demanda em `<IDS>/demandas/`;
- revisão visual humana solicitada (pendente ou aprovada, nunca autoaprovada).

## Catálogo de componentes desta versão
- **actions**: Button, IconButton
- **forms**: TextField, Textarea, Select, MultiSelect, Search, Checkbox, Radio, Switch, DatePicker, TimePicker, Form, InlineEdit
- **display**: Badge, Tag, Avatar, AvatarGroup, Card, CardHeader, CardBody, CardFooter, Panel, Heading, Text, Code, CodeBlock, List, Grid
- **overlays**: Dialog, Drawer, Tooltip, Popover
- **feedback**: Alert, Banner, Toast, Progress, Spinner, Skeleton
- **navigation**: Navigation, SideNav, Breadcrumbs, Tabs, Pagination
- **data**: DataTable, Chart
- **templates**: PageTemplate, AppShell, LoginTemplate, DashboardTemplate, MasterDetailTemplate, SettingsTemplate, DataTemplate, EmptyState, ErrorTemplate

## Escala de espaço
0px → `var(--in-space-000)` · 2px → `var(--in-space-050)` · 4px → `var(--in-space-100)` · 6px → `var(--in-space-150)` · 8px → `var(--in-space-200)` · 12px → `var(--in-space-300)` · 16px → `var(--in-space-400)` · 20px → `var(--in-space-500)` · 24px → `var(--in-space-600)` · 32px → `var(--in-space-800)` · 40px → `var(--in-space-1000)` · 48px → `var(--in-space-1200)` · 64px → `var(--in-space-1600)` · 80px → `var(--in-space-2000)` · 96px → `var(--in-space-2400)` · 128px → `var(--in-space-3200)`

Skills relacionadas: `inteiro`, `inteiro-audit`, `inteiro-a11y`, `inteiro-components`, `inteiro-voice`, `inteiro-migrate`, `inteiro-demand`.

