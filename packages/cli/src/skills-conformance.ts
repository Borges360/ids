// Skills de conformidade total e de demandas do INTEIRO.
// Geradas pelo mesmo gerador das demais (skills-gen.ts): o conteúdo dinâmico
// (componentes, escala de espaço, diretrizes) vem do catálogo da versão atual.
import { allTokens } from "@inteiro/tokens";
import { COMPONENTS, GUIDELINES } from "@inteiro/agent-core";
import type { SkillDoc } from "./skills-gen.ts";

const BT = "`";
const code = (s: string): string => `${BT}${s}${BT}`;
const fence = (lang: string, body: string): string => `${BT.repeat(3)}${lang}\n${body}\n${BT.repeat(3)}`;

function guidelineRules(id: string): string {
  const g = GUIDELINES.find((x) => x.id === id);
  if (!g) return "";
  const avoid = g.avoid.length ? `\nEvitar:\n${g.avoid.map((r) => `- ${r}`).join("\n")}` : "";
  return `### ${g.title}\n${g.body}\n\n${g.rules.map((r) => `- ${r}`).join("\n")}${avoid}`;
}

function componentCatalog(): string {
  const byCategory = new Map<string, string[]>();
  for (const c of COMPONENTS) {
    const list = byCategory.get(c.category) ?? [];
    list.push(c.name);
    byCategory.set(c.category, list);
  }
  return [...byCategory.entries()].map(([cat, names]) => `- **${cat}**: ${names.join(", ")}`).join("\n");
}

function spaceScale(): string {
  return allTokens()
    .filter((t) => t.id.startsWith("space.") && t.layer === "primitive")
    .map((t) => {
      const v = t.value as { value?: number; unit?: string } | undefined;
      const px = v && typeof v === "object" && "value" in v ? `${v.value}${v.unit ?? ""}` : String(t.value);
      return `${px} → ${code(`var(${t.cssVar})`)}`;
    })
    .join(" · ");
}

const LOCATE_IDS = `Localizar o INTEIRO (fonte única, nunca presuma caminho):
1. ${code(".harness/project.json")} do projeto → ${code("sourceRoot")} aponta o workspace.
2. No workspace, ${code("config/defaults.yaml")} → ${code("designSystem.root")} (padrão ${code("../IDS")}) e a entrada ${code("id: IDS")} de ${code("harness.yaml")}.
3. Sem harness: pergunte ao usuário o caminho do checkout do IDS.
4. API para agentes: MCP ${code("inteiro")} (grupo ${code("workspace")} do MCPHub) — ${code("inteiro_get_component")}, ${code("inteiro_find_pattern")}, ${code("inteiro_validate_composition")}, ${code("inteiro_audit")}, ${code("inteiro_validate_usage")}, ${code("inteiro_get_visual_review")}, ${code("inteiro_get_gate_report")}, ${code("inteiro_get_repair_context")}, ${code("inteiro_get_demands")} (o que já foi pedido e ainda falta) e, para vídeo, ${code("inteiro_get_motion")}; em terminal, ${code("inteiro_get_terminal_component")} e ${code("inteiro_get_terminal_guide")}.
5. CLI: ${code("npx inteiro")} quando o projeto tem ${code("@inteiro/cli")}; senão ${code("node --experimental-strip-types <IDS>/packages/cli/src/cli.ts <comando> --cwd <projeto>")}.`;

function conformanceSkill(): SkillDoc {
  const body = `# Conformidade total INTEIRO

Objetivo: deixar o projeto **100% aderente** ao INTEIRO, com evidência. Cem por cento significa zero violação aberta em todas as frentes abaixo; a única exceção aceita é componente inexistente no INTEIRO **registrado como demanda** pela skill ${code("inteiro-demand")}.

## Pré-condições
- **Adoção explícita.** O projeto declara ${code("designSystem: { role: consumer }")} no ${code("harness.yaml")} ou o usuário pediu a adoção nesta sessão. Sem isso, pare e pergunte: metadados, dependências ou skills não autorizam aplicar o design system.
- ${LOCATE_IDS.replaceAll("\n", "\n  ")}
- **Branch no projeto, não no workspace.** Correções vão em ${code("feature/inteiro-conformidade-<AAAA-MM-DD>")} no repositório do projeto, pelo gitflow dele. Sem push, merge ou deploy sem pedido.
- Evidências em ${code("artifacts/inteiro-conformidade/<AAAA-MM-DD>/")} (ou pasta de evidência já ignorada pelo git do projeto). Nunca versione capturas com dados reais.

## Segurança: nada de impacto no cliente (inegociável)
Leia ${code("references/fluxos-seguros.md")} antes de abrir o navegador. Resumo:
- Nada é deletado, alterado ou criado em dados reais — **inclusive no homelab** (${code("*.lab")}).
- Toda requisição mutante (POST/PUT/PATCH/DELETE, mutation GraphQL, escrita por WebSocket, upload, ${code("sendBeacon")}) é interceptada e respondida com mock **antes da primeira navegação**.
- Escrita real só em ambiente efêmero de teste iniciado nesta sessão, com banco descartável e integrações externas mockadas, usando registros criados pela própria sessão.
- Sem e-mail, pagamento, webhook, notificação, IA paga, job Jenkins ou deploy. Login só com conta de teste/mock declarada no projeto; nunca leia ${code(".env")} de produção nem o cofre.
- Na dúvida se uma ação muda estado: não execute, registre "fluxo não exercitado — motivo" e peça decisão.

## Fases

### 1. Inventário
- **Todas as páginas**: roteador (Next ${code("app/")}/${code("pages/")}, React Router, Vue/Svelte router, ${code("public/*.html")} estático, templates de servidor), menus e links, sitemap, ${code("inteiro.routes.json")} se existir e um rastreador de links no app rodando (somente GET, mesmo domínio).
- **Estados por rota**: padrão, carregando, vazio, erro, sem permissão, formulário inválido, diálogo/drawer aberto, menu mobile aberto.
- **Fluxos de negócio**: derive de README, testes e2e, rotas de API e menus. Tabela: fluxo → passos → requisições mutantes → estratégia de mock.
- Salve ${code("inventario.json")} na pasta de evidência. Rota fora do inventário não pode ser declarada conforme.

### 2. Versão do INTEIRO instalado
- **Instalado**: ${code("@inteiro/*")} em ${code("package.json")}/${code("package-lock.json")} (tgz em ${code("vendor/inteiro/")} traz a versão no nome) ou ${code("node_modules/@inteiro/design-system/package.json")}. CSS copiado (ex.: ${code("public/vendor/inteiro/*.css")}): compare o sha256 com ${code("git -C <IDS> show v<x.y.z>:packages/design-system/src/components.css")} e o CSS de tokens da mesma tag até achar a versão.
- **Disponível**: última tag estável ${code("git -C <IDS> tag --sort=-v:refname")} ignorando pré-release (${code("-rc")}, ${code("-beta")}); confirme com o MCP GitHub (${code("get_latest_release")} de ${code("Borges360/ids")}) quando disponível. Pré-release só se o projeto já optou por ela.
- **Violação**: versão desatualizada, pacotes ${code("@inteiro/*")} em versões diferentes entre si, CSS sem versão rastreável, skills/adaptadores INTEIRO do projeto desatualizados (${code("inteiro agents doctor")}, ${code(".inteiro/*.installed.json")}).
- Atualize seguindo ${code("CHANGELOG.md")} e ${code("docs/MIGRATION.md")} do IDS (major exige o guia de migração) e rode os testes do projeto.

### 3. Auditoria estática
- ${code("inteiro doctor --json")}, ${code("inteiro tokens validate")}, ${code("inteiro audit <src> --json")}, ${code("inteiro lint <src> --format json --strict")} e, com ${code("inteiro.config.json")}, ${code("inteiro gate run --profile pr --json")}. Sem config: ${code("inteiro init --dry-run")} para propor uma.
- MCP ${code("inteiro_audit")} por arquivo de UI e ${code("inteiro_validate_usage")} para trechos duvidosos.
- Varredura de hardcode: hex/rgb/hsl; ${code("px")}/${code("rem")} literais em margin, padding, gap, font-size, line-height, border-radius, shadow, z-index e duração; ${code("font-family")} fora de Recursive; primitivos de cor em componente; propriedades físicas (${code("margin-left")}, ${code("left")}, ${code("text-align: left")}) em vez de lógicas.

### 4. Frontend renderizado
Checklist completo em ${code("references/checklist-frontend.md")}.
- Suba o app pelo comando ${code("dev")} do harness/projeto, ou use a URL do homelab em modo somente leitura.
- Playwright (MCP ${code("playwright")} ou ${code("@playwright/test")} do projeto) com o interceptador **ativo**.
- Para cada rota × estado × viewport (320, 390, 768, 1280 e 1440) × tema (dark, light e contrast quando declarado) × densidade declarada: captura, axe, estilos computados contra a escala de espaço e tipo, overflow horizontal, alvos menores que 44px, foco visível, RTL quando suportado.
- Peça a matriz ao MCP ${code("inteiro_get_visual_review")} com ${code("routes[]")}. Harmonia visual exige revisão humana: o relatório pede a aprovação; nunca autoaprove baseline.

### 5. Componentes
- Cada elemento de UI recorrente deve mapear para um componente, template ou padrão INTEIRO (lista abaixo, ${code("inteiro_get_component")}, ${code("inteiro_find_pattern")}, ${code("inteiro compose find")}). Reimplementação local do que já existe é violação: troque pelo componente ou classe oficial.
- Variantes, slots e estados: ${code("inteiro_validate_composition")}. Um primary por contexto; commit (laranja) só na ação que torna real; pill não é botão padrão.
- **Componente que não existe no INTEIRO**: invoque a skill ${code("inteiro-demand")}. No projeto, a implementação provisória usa só tokens semânticos e primitivas INTEIRO e leva o comentário ${code("inteiro-demand: <slug>")}. Conta como exceção rastreada.

### 6. Fluxos de negócio
Execute cada fluxo do inventário de ponta a ponta com mocks. Verifique validação de formulário, feedback (alert/toast), erro (simule 4xx/5xx no mock), vazio e carregamento, microcopy (${code("inteiro-voice")}) e teclado do início ao fim. Ao final, confira a lista de mutações bloqueadas: toda escrita esperada foi interceptada e nada vazou.

### 7. Corrigir e reauditar até 100%
- Prioridade: bloqueio de acessibilidade > componente errado ou recriado > token/hardcode > espaçamento e layout > tipografia > voz.
- Corrija em lotes pequenos, rode lint/test/build do projeto e repita as fases 3 a 6 nas rotas afetadas.
- Repita até cumprir o critério de saída. Não altere o IDS para o projeto passar (isso é demanda), não desligue regra de lint e não rebaixe o profile do gate.

## Critério de saída (100%)
Relatório em ${code("references/relatorio.md")}. Só declare 100% quando:
- versão instalada = última estável, pacotes alinhados;
- auditoria, lint estrito e gate ${code("pr")} sem violação;
- todas as rotas e estados do inventário capturados e sem achado aberto;
- todos os fluxos exercitados com mock, ou com justificativa aceita pelo usuário;
- toda exceção ligada a uma demanda em ${code("<IDS>/demandas/")};
- revisão visual humana solicitada (pendente ou aprovada, nunca autoaprovada).

## Catálogo de componentes desta versão
${componentCatalog()}

## Escala de espaço
${spaceScale()}

Skills relacionadas: ${code("inteiro")}, ${code("inteiro-audit")}, ${code("inteiro-a11y")}, ${code("inteiro-components")}, ${code("inteiro-voice")}, ${code("inteiro-migrate")}, ${code("inteiro-demand")}.
`;

  const fluxos = `# Fluxos seguros — exercitar sem impactar o cliente

## Regra
Nada é deletado, alterado ou criado em dados reais, em nenhum ambiente — produção, homologação ou homelab (${code("*.lab")}). Escrita real só acontece em **ambiente efêmero de teste**, e somente se os quatro critérios valerem:
1. foi iniciado nesta sessão (dev server local, ${code("docker compose")} de teste, Testcontainers);
2. o banco é descartável (container criado agora, SQLite temporário, schema efêmero);
3. integrações externas estão mockadas (e-mail, pagamento, IA, webhooks, filas);
4. os registros foram criados pela própria sessão e têm o prefixo ${code("inteiro-mock-")}.

Qualquer outro alvo: somente leitura com o interceptador abaixo.

## Interceptador (instale antes da primeira navegação)
${fence("js", `const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const SIDE_EFFECT_GET = /\\/(delete|remove|excluir|apagar|cancel|cancelar|logout|sair|unsubscribe)(\\/|\\?|$)/i;
const ALLOWED_WRITES = []; // vazio por padrão; só ambiente efêmero que cumpra os 4 critérios
const blocked = [];

await context.route("**/*", async (route) => {
  const req = route.request();
  const body = req.postData() ?? "";
  const gqlMutation = /graphql/i.test(req.url()) && /\\bmutation\\b/.test(body);
  const mutating = MUTATING.has(req.method()) || gqlMutation || (req.method() === "GET" && SIDE_EFFECT_GET.test(req.url()));
  if (!mutating || ALLOWED_WRITES.some((origin) => req.url().startsWith(origin))) return route.continue();
  blocked.push({ method: req.method(), url: req.url(), body: body.slice(0, 500) });
  return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(mockFor(req)) });
});
// Playwright >= 1.48: WebSocket passa leituras e retém escritas.
await context.routeWebSocket(/.*/, (ws) => {
  const server = ws.connectToServer();
  ws.onMessage((msg) => {
    if (isWriteMessage(msg)) blocked.push({ ws: ws.url(), msg: String(msg).slice(0, 500) });
    else server.send(msg);
  });
});`)}

- ${code("mockFor(req)")} devolve a resposta de sucesso que a interface espera (use fixtures, factories ou mocks dos testes do projeto). Gere também variantes 400, 403, 404, 409 e 500 para os estados de erro.
- ${code("isWriteMessage(msg)")} reconhece as mensagens de escrita do protocolo do app (leia o cliente WebSocket do projeto). Sem como distinguir, retenha todas e trate o fluxo como somente leitura.
- Fluxos com escrita rodam num script ${code("@playwright/test")} (o do projeto ou um temporário na pasta de evidência) com o interceptador acima. O MCP ${code("playwright")} não expõe ${code("route")} e um stub injetado por ${code("browser_evaluate")} se perde a cada navegação: use-o só para navegar, capturar e inspecionar, sem clicar em ações de escrita. Confira ${code("browser_network_requests")} depois de cada página.
- Ao fim de cada fluxo, salve ${code("blocked")} na evidência e compare com as requisições do fluxo: nenhuma escrita pode ter chegado ao servidor.

## Autenticação
- Só contas de teste ou mock declaradas no projeto (fixtures, seeds, variáveis de teste). Nunca credenciais pessoais, de cliente ou de produção.
- Não leia ${code(".env")} de produção, cofre (OpenBao) nem tokens. Se o login exigir segredo indisponível, mocke a sessão (cookie/token de teste) ou registre o fluxo como bloqueado.
- POST de login no homelab só com conta de teste e confirmação do usuário; nunca conta real.
- Basic auth de borda: use proxy local que injeta o cabeçalho, sem gravar o valor em arquivo, log ou chat.

## Nunca execute
Seeds, migrations, ${code("prune")}, limpeza de fila, scripts de manutenção, suíte e2e cujo ${code("baseURL")} aponte para ambiente compartilhado, jobs Jenkins, envio de e-mail/SMS/push, cobranças, chamadas de IA paga sem mock, upload para armazenamento real.

## Se algo vazar
Pare. Registre método, URL, horário e o que foi enviado (sem segredos), avise o usuário na hora e não tente "desfazer" escrevendo de novo no sistema.
`;

  const checklist = `# Checklist do frontend renderizado

Cada item é verificado por rota × estado × viewport × tema × densidade. Achado = violação com captura, seletor e regra.

## Tokens e espaçamento
- Margin, padding e gap só com ${code("var(--in-space-*)")} ou token de componente. Valores computados fora da escala são violação.
- Escala de espaço: ${spaceScale()}
- Ritmo: elementos irmãos equivalentes com o mesmo espaçamento; seções, cards, listas e formulários seguem a densidade.
- Raio, borda, sombra, z-index e duração por token; nenhum valor literal.
- Cor só por token semântico; nenhum primitivo de cor em componente; nada de hex/rgb literal.

${guidelineRules("density")}

${guidelineRules("typography")}

${guidelineRules("color")}

## Componentes
- Botões, campos, seleção, tabelas, diálogos, navegação, feedback e templates vêm do INTEIRO (${code("@inteiro/react")} ou classes de ${code("@inteiro/design-system/css/components")}).
- Equivalentes têm as mesmas dimensões (altura de input/botão, padding de card) entre telas.
- Variantes e estados válidos (${code("inteiro_validate_composition")}); estados ${code("hover")}, ${code("focus-visible")}, ${code("disabled")}, ${code("error")} e ${code("loading")} conferidos.
- Componente inexistente → skill ${code("inteiro-demand")} e comentário ${code("inteiro-demand: <slug>")}.

${guidelineRules("composition")}

## Layout e responsividade
- 320px sem rolagem horizontal; tablet e desktop sem colunas espremidas; texto sem clipping nem quebra arbitrária.
- Zoom 200%/400% e text-spacing override sem perda de conteúdo.
- Propriedades lógicas (${code("margin-inline")}, ${code("padding-block")}, ${code("inset-inline-start")}); RTL quando suportado.

${guidelineRules("accessibility")}

${guidelineRules("motion")}

${guidelineRules("voice")}

${guidelineRules("visual-review")}

## Medição automatizável (Playwright)
- ${code("getComputedStyle")} em margin/padding/gap/font-size/line-height/border-radius de cada elemento visível; compare com os valores resolvidos dos tokens no tema e densidade correntes.
- ${code("document.documentElement.scrollWidth > innerWidth")} → overflow.
- ${code("getBoundingClientRect()")} de controles interativos < 44×44 (36×36 com mouse, a partir de 768 px, em densidade focus) → alvo pequeno.
- axe-core por estado; foco percorrido com Tab do início ao fim da página.
`;

  const relatorio = `# Relatório de conformidade INTEIRO

Salve como ${code("relatorio.md")} na pasta de evidência e resuma no chat.

${fence("md", `# Conformidade INTEIRO — <projeto> — <AAAA-MM-DD>
Commit avaliado: <sha> · Branch: <branch>
INTEIRO instalado: <versão/forma> · Última estável: <versão> · Status: atual | desatualizado

## Placar
| Frente | Itens | Conformes | Violações abertas | Exceções (demanda) |
| --- | ---: | ---: | ---: | ---: |
| Versão e pacotes | | | | — |
| Auditoria estática / lint / gate | | | | |
| Páginas e estados (renderizado) | | | | |
| Espaçamento e layout | | | | |
| Tipografia e cor | | | | |
| Componentes | | | | |
| Acessibilidade | | | | — |
| Fluxos de negócio | | | | — |
| Voz e microcopy | | | | — |

Aderência = conformes ÷ (itens − exceções). 100% só com zero violação aberta em todas as linhas.

## Inventário
Rotas: N · Estados: N · Fluxos: N exercitados / N total (motivo dos não exercitados)

## Segurança
Mutações interceptadas: N · Escritas que chegaram ao servidor: 0 (obrigatório)

## Violações corrigidas
| Regra | Rota/arquivo | Antes | Depois | Evidência |

## Violações abertas
| Severidade | Regra | Rota/arquivo | Motivo | Próximo passo |

## Exceções (demandas no IDS)
| Slug | Componente | Rotas | Implementação provisória |

## Revisão visual humana
Capturas: <pasta> · Estado: pendente | aprovada por <pessoa> em <data>`)}
`;

  return {
    name: "inteiro-conformance",
    description:
      "Validar um projeto inteiro contra o INTEIRO até 100% de aderência: inventário de todas as páginas e estados, execução não destrutiva de todos os fluxos de negócio (escritas sempre mockadas, inclusive no homelab), versão instalada do INTEIRO, auditoria de tokens, espaçamento, tipografia, componentes e acessibilidade, com correção e reauditoria. Use quando o usuário pedir validação completa, auditoria total, conformidade ou aderência ao INTEIRO em qualquer projeto.",
    body,
    files: {
      "references/fluxos-seguros.md": fluxos,
      "references/checklist-frontend.md": checklist,
      "references/relatorio.md": relatorio,
    },
  };
}

function demandSkill(): SkillDoc {
  const body = `# Demanda de componente para o INTEIRO

Registra, no projeto IDS, a especificação de um componente, variante, padrão ou token que falta no INTEIRO. As demandas são deduplicadas e contadas por projeto; cada release do IDS prioriza pelo ranking de frequência × importância × relevância.

Esta skill **documenta**; não implementa o componente no IDS.

## 1. Confirmar que falta mesmo
- Consulte o catálogo: MCP ${code("inteiro_get_component")} (sem nome lista tudo), ${code("inteiro_find_pattern")} com a intenção, ${code("inteiro compose find <termo>")} e ${code("docs/LIBRARY.md")} do IDS.
- Se um componente existente resolve com outra variante ou composição, use-o e não abra demanda.
- Se falta só uma prop, variante ou estado de algo existente, a demanda é do tipo ${code("variante")}.

## 2. Localizar o IDS
${LOCATE_IDS}

A pasta é ${code("<IDS>/demandas/")}; o processo está em ${code("<IDS>/demandas/README.md")} e o modelo em ${code("<IDS>/demandas/_modelo/")}.

## 3. Deduplicar
- Comece pelo MCP ${code("inteiro_get_demands")} com o termo (busca título, sinônimos, resumo e projeto) e, achando candidata, ${code("inteiro_get_demands")} com ${code("slug")} para ler a especificação.
- Confirme nos arquivos: leia todos os ${code("demandas/*/demanda.json")}. Compare título, ${code("sinonimos")}, categoria e propósito, não só o nome.
- **Já existe**: atualize a ocorrência do projeto (um registro por projeto; some ${code("usos")}, acrescente ${code("rotas")}, revise as notas se mudaram) e complemente ${code("especificacao.md")} com os casos novos em "Casos de uso por projeto". Atualize ${code("atualizadaEm")}. Se estava ${code("recusada")}, mantenha o status e acrescente o novo caso para reavaliação.
- **Não existe**: copie ${code("demandas/_modelo/")} para ${code("demandas/<slug>/")} (slug kebab-case em português, ex.: ${code("stepper-etapas")}) e preencha.

## 4. Notas por ocorrência
- **importancia** (1–5): impacto no fluxo de negócio do projeto. 5 bloqueia um fluxo crítico; 3 aparece em fluxo frequente; 1 é cosmético.
- **relevancia** (1–5): valor para o sistema. 5 é padrão genérico reutilizável por qualquer produto e coerente com a tese INTEIRO; 3 é útil em uma família de produtos; 1 é específico de um domínio.
- Prioridade = projetos distintos × maior importância × média de relevância; desempate por usos totais e depois pela demanda mais antiga.

## 5. Especificar
Preencha ${code("especificacao.md")} sem lacunas: propósito, anatomia, props/API, variantes, estados, tokens usados (somente existentes; token novo vira demanda própria do tipo ${code("token")}), acessibilidade (role, nome acessível, teclado, ARIA), responsividade, RTL, temas e densidade, microcopy, casos de uso com rotas, alternativas avaliadas, critérios de aceite e referência da implementação provisória.

## 6. Atualizar o ranking
No IDS: ${code("npm run demandas:rank")} (valida os JSON, regenera ${code("demandas/RANKING.md")} e o catálogo que o MCP serve em ${code("inteiro_get_demands")}). Erro de validação = corrija antes de seguir.

## 7. Git no IDS
- É mudança de conteúdo do IDS: use ${code("feature/demandas-<AAAA-MM-DD>")} a partir de ${code("develop")} do IDS, reaproveitada no lote até o merge.
- Commit: ${code("docs(demandas): <slug> (<projeto>)")}. Leve só ${code("demandas/**")}. Sem push sem pedido.
- Se o checkout do IDS estiver em outra branch com mudanças locais, não misture: avise o usuário e não troque de branch sobre trabalho alheio.

## 8. Voltar ao projeto
Devolva o slug. No projeto, a implementação provisória usa só tokens semânticos e primitivas INTEIRO e leva o comentário ${code("inteiro-demand: <slug>")}, para que a próxima validação ligue a exceção à demanda e a release que implementar o componente encontre os pontos de troca.

## Esquema de ${code("demanda.json")}
${fence("json", JSON.stringify(
  {
    schemaVersion: "1.0",
    slug: "stepper-etapas",
    titulo: "Stepper de etapas",
    tipo: "componente",
    categoria: "navigation",
    status: "aberta",
    sinonimos: ["wizard", "etapas", "progresso de formulário"],
    resumo: "Indica a etapa atual de um fluxo de várias etapas e permite voltar às concluídas.",
    criadaEm: "2026-11-29",
    atualizadaEm: "2026-11-29",
    ocorrencias: [
      {
        projeto: "sistemalux",
        rotas: ["/orcamento/novo"],
        usos: 2,
        importancia: 4,
        relevancia: 4,
        registradaEm: "2026-11-29",
        provisorio: "src/components/Stepper.tsx",
      },
    ],
    release: null,
  },
  null,
  2,
))}
- ${code("tipo")}: ${code("componente")} | ${code("variante")} | ${code("padrao")} | ${code("token")}.
- ${code("status")}: ${code("aberta")} | ${code("planejada")} | ${code("implementada")} | ${code("recusada")}. Só a release do IDS muda para ${code("planejada")}/${code("implementada")} e preenche ${code("release")}.
`;

  return {
    name: "inteiro-demand",
    description:
      "Registrar no projeto IDS (pasta demandas/) a especificação de um componente, variante, padrão ou token que falta no INTEIRO, deduplicando e contando a frequência por projeto para priorizar as próximas releases. Use quando uma validação, migração ou interface precisar de algo inexistente no INTEIRO, ou quando o usuário pedir para documentar uma demanda para o design system.",
    body,
  };
}

export function conformanceSkills(): SkillDoc[] {
  return [conformanceSkill(), demandSkill()];
}
