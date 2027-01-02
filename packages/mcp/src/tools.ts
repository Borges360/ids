import {
  auditSource,
  createVisualReviewPlan,
  explainToken,
  getComponentRecipe,
  getComponentContract,
  getDemands,
  getMotion,
  getObjects,
  OBJECT_COUNTS,
  OBJECT_THEMES,
  getSkill,
  getTerminalGuide,
  getPiTheme,
  getTerminalComponent,
  getGuidelines,
  getTheme,
  resolvePiThemeName,
  getToken,
  getVisualReviewGuidance,
  searchTokens,
  suggestTokens,
  validateUsage,
} from "@inteiro/agent-core";
import { findPatterns, validateComposition } from "@inteiro/composition";
import { resolveConfig, readEvidence } from "@inteiro/contracts";
import { resolveContext, resolvedRepairContext } from "@inteiro/agent-core";

const WEB_THEMES = ["dark", "light", "contrast-dark", "contrast-light"];

export const MCP_TOOLS = [
  {
    name: "inteiro_get_terminal_guide",
    description:
      "Guia normativo do INTEIRO Terminal: formatos, interação (teclas, Esc, Ctrl+S), estado e efeitos, geometria e acessibilidade, automação, tema do Pi, adaptador Pi 1.4 (idioma, apresentação standard, linhas de ação, erros e cancelamento) e vendoring. Sem topic devolve o índice; topic é o id da seção ou um termo.",
    inputSchema: { type: "object", properties: { topic: { type: "string", maxLength: 120 } }, additionalProperties: false },
  },
  {
    name: "inteiro_get_demands",
    description:
      "Demandas de consumidores: componentes, variantes, padrões e tokens que os projetos precisaram e o INTEIRO ainda não oferece, ranqueados por prioridade. Consulte antes de criar um componente provisório. Sem argumentos devolve o ranking; query busca por título, sinônimo, resumo ou projeto; status filtra (aberta, planejada, implementada, recusada); slug devolve a demanda completa com a especificação.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", maxLength: 120 },
        query: { type: "string", maxLength: 120 },
        status: { type: "string", enum: ["aberta", "planejada", "implementada", "recusada"] },
      },
      additionalProperties: false,
    },
  },
  {
    name: "inteiro_get_skill",
    description:
      "Skills canônicas do INTEIRO (inteiro, inteiro-interface, inteiro-audit, inteiro-conformance, inteiro-demand...). Sem name lista nomes e descrições; com name devolve o SKILL.md e os arquivos de referência, para seguir o procedimento sem instalar a skill.",
    inputSchema: { type: "object", properties: { name: { type: "string", maxLength: 80 } }, additionalProperties: false },
  },
  { name: "inteiro_get_terminal_component", description: "Contratos INTEIRO Terminal versionados: componentes, foco, teclado, modo linear e resize. IDs terminal.*; separados da biblioteca web.", inputSchema: { type: "object", properties: { query: { type: "string" } }, additionalProperties: false } },
  ...[
    [
      "inteiro_get_contract",
      "Resolve versioned project contract and provenance",
    ],
    [
      "inteiro_find_pattern",
      "Find local patterns with examples and lexical rationale",
    ],
    [
      "inteiro_validate_composition",
      "Validate slots, variants and states against catalog",
    ],
    [
      "inteiro_get_gate_report",
      "Read existing project evidence without running browser",
    ],
    [
      "inteiro_get_repair_context",
      "Get prioritized failures and bounded repair policy",
    ],
  ].map(([name, description]) => ({
    name: name!,
    description: description!,
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        patternId: { type: "string" },
        variant: { type: "string" },
        slots: { type: "array", items: { type: "string" } },
        states: { type: "array", items: { type: "string" } },
      },
      additionalProperties: false,
    },
  })),
  {
    name: "inteiro_get_component",
    description:
      "Biblioteca implementada: imports, exemplos, estados e acessibilidade de componentes e templates React.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string" } },
      additionalProperties: false,
    },
  },
  {
    name: "inteiro_get_token",
    description: "Obtém um token INTEIRO pelo id canônico.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string" } },
      required: ["name"],
    },
  },
  {
    name: "inteiro_search_tokens",
    description: "Busca tokens por intenção, categoria ou id.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
  },
  {
    name: "inteiro_explain_token",
    description: "Explica um token: intenção, uso, a11y, valores por tema.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string" } },
      required: ["name"],
    },
  },
  {
    name: "inteiro_get_guidelines",
    description: "Guidelines de identidade, voz, a11y, marca.",
    inputSchema: { type: "object", properties: { topic: { type: "string" } } },
  },
  {
    name: "inteiro_get_component_recipe",
    description:
      "Recipe INTEIRO de componente, inclusive padrões para shells de aplicação, navegação mobile, perfil e fluxos por etapas.",
    inputSchema: { type: "object", properties: { name: { type: "string" } } },
  },
  {
    name: "inteiro_get_theme",
    description:
      "Inspeciona um tema. Web: dark, light, contrast-dark, contrast-light (valores dos tokens). Pi: inteiro-dark, inteiro-light, inteiro-contrast-dark, inteiro-contrast-light (ou pi:dark etc.), com o JSON do tema e a instalação.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string" } },
      required: ["name"],
    },
  },
  {
    name: "inteiro_get_motion",
    description:
      "INTEIRO Motion para vídeo e motion graphics: durações em quadros, easings, intervalos, tempo de leitura, formatos e áreas seguras, escala tipográfica, vozes da Recursive, gestos, transições, limites de acessibilidade, loudness, o kit HyperFrames (cenas, transições e variáveis) o runtime InteiroMotion e a cena contínua InteiroCena, 2D e 3D, presa à narração, com modelos de cena, mecanismos (porta, fila, cadeia, grafo, equação...), gráficos e os objetos 3D e 2D do catálogo agindo dentro deles. Para criar uma cena, comece aqui: passe em query o assunto ou a frase da narração (ex.: \"roubam a senha mas o código no celular barra\") e receba os modelos e mecanismos que a contam, os objetos que a mostram e um roteiro combinado que roda, com os scripts. O id de um item (modelo-ataque-e-defesa, mecanismo-porta) traz opções, verbos e exemplos. Sem argumentos devolve tudo; query também aceita uma seção (durations, formats, transitions, compositions, runtime, scene, safety, loudness...); text mede quanto tempo a frase precisa ficar parada.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", maxLength: 400 },
        text: { type: "string", maxLength: 2000 },
        density: { type: "string", enum: ["calm", "focus"] },
        last: { type: "boolean" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "inteiro_get_objects",
    description:
      `Catálogo de ${OBJECT_COUNTS["3d"]} objetos 3D e ${OBJECT_COUNTS["2d"]} elementos 2D animados para vídeo e página: gráficos, transições, cenários, escrita, mercado, hardware, IA, segurança, matemática, física, química, biologia, corpo humano, astronomia, meio ambiente, geografia, história e o castor, mascote do kit de vídeo. Sem argumentos devolve o mapa de temas e categorias; query, dimension, theme ou category devolvem ids; id devolve as opções de personalização e o código pronto (roteiro de cena, tag, lista de parâmetros, pacote, vídeo HyperFrames e CLI). options aplica texto, valor, tema, traço e cores ao código. Para um vídeo narrado, comece por inteiro_get_motion: ela devolve a cena e os objetos juntos.`,
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", maxLength: 80 },
        query: { type: "string", maxLength: 120 },
        dimension: { type: "string", enum: ["3d", "2d"] },
        theme: { type: "string", enum: OBJECT_THEMES },
        category: { type: "string", maxLength: 60 },
        options: {
          type: "object",
          properties: {
            texto: { type: "string", maxLength: 600 },
            valor: { type: "number" },
            tema: { type: "string", enum: ["papel", "noite", "violeta"] },
            traco: { type: "string", enum: ["castor", "linha", "nanquim", "esboco", "gravura", "hachura", "relevo", "pontos", "aquarela", "estudio", "contorno", "liso", "inteiro"] },
            cores: { type: "object", additionalProperties: { type: "string", maxLength: 40 } },
            fundo: { type: "boolean" },
            velocidade: { type: "number" },
            giro: { type: "number" },
            inclinacao: { type: "number" },
            aproximar: { type: "number" },
            proporcao: { type: "number" },
            imagemA: { type: "string", maxLength: 400 },
            imagemB: { type: "string", maxLength: 400 },
            quem: { type: "string", maxLength: 120 },
            expressao: { type: "string", maxLength: 40 },
            traje: { type: "string", maxLength: 40 },
          },
          additionalProperties: false,
        },
        limit: { type: "integer", minimum: 1, maximum: 100 },
        offset: { type: "integer", minimum: 0 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "inteiro_suggest_tokens",
    description: "Sugere tokens a partir de um contexto em linguagem natural.",
    inputSchema: {
      type: "object",
      properties: { context: { type: "string" } },
      required: ["context"],
    },
  },
  {
    name: "inteiro_validate_usage",
    description: "Valida um trecho de código contra regras INTEIRO.",
    inputSchema: {
      type: "object",
      properties: { code: { type: "string" }, token: { type: "string" } },
    },
  },
  {
    name: "inteiro_audit",
    description:
      "Auditoria estática do texto-fonte: encontra regras conhecidas e sinaliza riscos de quebra arbitrária e clipping. Não mede a interface renderizada; confirme o contexto nas capturas com inteiro_get_visual_review.",
    inputSchema: {
      type: "object",
      properties: { file: { type: "string" }, source: { type: "string" } },
      required: ["file", "source"],
    },
  },
  {
    name: "inteiro_get_visual_review",
    description:
      "Entrega critérios de harmonia e prevenção visual. Passe routes[] com path, shell e estados para gerar uma matriz concreta por rota, viewport e tema. O MCP não captura nem interpreta pixels; a aprovação requer revisão humana.",
    inputSchema: {
      type: "object",
      properties: {
        routes: {
          type: "array",
          minItems: 1,
          maxItems: 100,
          items: {
            type: "object",
            properties: {
              path: { type: "string", maxLength: 240 },
              shell: { type: "string", maxLength: 120 },
              profile: { type: "string", maxLength: 120 },
              complexForm: { type: "boolean" },
              complexTable: { type: "boolean" },
              states: {
                type: "array",
                maxItems: 20,
                items: { type: "string", maxLength: 80 },
              },
            },
            required: ["path", "shell"],
            additionalProperties: false,
          },
        },
      },
      additionalProperties: false,
    },
  },
] as const;

export function callMcpTool(
  name: string,
  args: Record<string, unknown>,
): unknown {
  switch (name) {
    case "inteiro_get_terminal_component":
      return getTerminalComponent(String(args.query ?? ""));
    case "inteiro_get_terminal_guide":
      return getTerminalGuide(args.topic === undefined ? undefined : String(args.topic));
    case "inteiro_get_demands":
      return getDemands({
        ...(args.slug !== undefined ? { slug: String(args.slug) } : {}),
        ...(args.query !== undefined ? { query: String(args.query) } : {}),
        ...(args.status !== undefined ? { status: String(args.status) } : {}),
      });
    case "inteiro_get_skill":
      return getSkill(args.name === undefined ? undefined : String(args.name));
    case "inteiro_find_pattern":
      return {
        status: "passed",
        provenance: "local-catalog",
        results: findPatterns(String(args.query ?? "")),
      };
    case "inteiro_validate_composition":
      return validateComposition(
        args as unknown as Parameters<typeof validateComposition>[0],
      );
    case "inteiro_get_contract":
      return resolveConfig(process.cwd()).then(async ({ config, root }) =>
        resolveContext(
          { type: "change-page", description: String(args.query ?? "") },
          root,
          config,
        ),
      );
    case "inteiro_get_gate_report":
    case "inteiro_get_repair_context":
      return resolveConfig(process.cwd()).then(async ({ config, root }) => {
        const report = await readEvidence(
          root,
          config.reporting.outDir + "/latest.json",
        );
        return name === "inteiro_get_repair_context"
          ? resolvedRepairContext(root, config, report)
          : report;
      });
    case "inteiro_get_component":
      return getComponentContract(args.name ? String(args.name) : undefined);
    case "inteiro_get_token":
      return getToken(String(args.name));
    case "inteiro_search_tokens":
      return searchTokens(String(args.query)).slice(0, 50);
    case "inteiro_explain_token":
      return explainToken(String(args.name));
    case "inteiro_get_guidelines":
      return getGuidelines(args.topic ? String(args.topic) : undefined);
    case "inteiro_get_component_recipe":
      return getComponentRecipe(args.name ? String(args.name) : undefined);
    case "inteiro_get_theme": {
      // Nomes web têm prioridade: "dark" é o tema web; o do Pi é "inteiro-dark" ou "pi:dark".
      const theme = String(args.name);
      return WEB_THEMES.includes(theme) || !resolvePiThemeName(theme) ? getTheme(theme) : getPiTheme(theme);
    }
    case "inteiro_get_motion":
      return getMotion({
        ...(args.query !== undefined ? { query: String(args.query) } : {}),
        ...(args.text !== undefined ? { text: String(args.text) } : {}),
        ...(args.density === "calm" || args.density === "focus" ? { density: args.density } : {}),
        ...(args.last !== undefined ? { last: args.last === true } : {}),
      });
    case "inteiro_get_objects":
      return getObjects({
        ...(args.id !== undefined ? { id: String(args.id) } : {}),
        ...(args.query !== undefined ? { query: String(args.query) } : {}),
        ...(args.dimension === "3d" || args.dimension === "2d" ? { dimension: args.dimension } : {}),
        ...(OBJECT_THEMES.some((theme) => theme === args.theme) ? { theme: args.theme as (typeof OBJECT_THEMES)[number] } : {}),
        ...(args.category !== undefined ? { category: String(args.category) } : {}),
        ...(args.options && typeof args.options === "object" ? { options: args.options as NonNullable<Parameters<typeof getObjects>[0]>["options"] & object } : {}),
        ...(args.limit !== undefined ? { limit: Number(args.limit) } : {}),
        ...(args.offset !== undefined ? { offset: Number(args.offset) } : {}),
      });
    case "inteiro_suggest_tokens":
      return suggestTokens(String(args.context));
    case "inteiro_validate_usage":
      return validateUsage({
        ...(args.code ? { code: String(args.code) } : {}),
        ...(args.token ? { token: String(args.token) } : {}),
      });
    case "inteiro_audit":
      return auditSource(String(args.file), String(args.source));
    case "inteiro_get_visual_review":
      return args.routes === undefined
        ? getVisualReviewGuidance()
        : {
            ...getVisualReviewGuidance(),
            plan: createVisualReviewPlan(args.routes),
          };
    default:
      throw new Error(`Ferramenta desconhecida: ${name}`);
  }
}
