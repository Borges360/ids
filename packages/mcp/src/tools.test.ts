import { describe, expect, it } from "vitest";
import { callMcpTool, MCP_TOOLS } from "./tools.ts";

describe("MCP tools", () => {
  it("publica o protocolo de revisão visual e recipes de aplicação", () => {
    expect(MCP_TOOLS.some(({ name }) => name === "inteiro_get_visual_review")).toBe(true);
    expect(callMcpTool("inteiro_get_visual_review", {})).toMatchObject({
      scope: { humanReviewRequired: true, screenshotInspection: false },
      viewports: expect.arrayContaining([expect.objectContaining({ width: 320 }), expect.objectContaining({ width: 1280 })])
    });
    expect(MCP_TOOLS.find(({ name }) => name === "inteiro_get_visual_review")?.inputSchema).toMatchObject({
      properties: { routes: { type: "array", maxItems: 100 } }
    });
    expect(callMcpTool("inteiro_get_visual_review", {
      routes: [{ path: "/settings/connections", shell: "app", states: ["initial", "error"] }]
    })).toMatchObject({
      plan: {
        routeCount: 1,
        matrix: [{ path: "/settings/connections", viewports: expect.arrayContaining([expect.objectContaining({ width: 320 })]) }]
      }
    });
    expect(callMcpTool("inteiro_get_component_recipe", { name: "mobile-navigation" })).toMatchObject([
      { id: "mobile-navigation" }
    ]);
  });

  it("entrega os objetos animados por busca e por id", () => {
    expect(callMcpTool("inteiro_get_objects", {})).toMatchObject({ total: 1100 });
    expect(callMcpTool("inteiro_get_objects", { query: "candle", dimension: "2d" })).toMatchObject({ objetos: expect.arrayContaining([expect.objectContaining({ id: "2d-mercado-candle" })]) });
    expect(callMcpTool("inteiro_get_objects", { id: "2d-mercado-candle", options: { tema: "noite" } })).toMatchObject({ codigo: { pagina: expect.stringContaining('"noite"') } });
  });

  it("publica o INTEIRO Motion: vocabulário, kit HyperFrames, runtime e tempo de leitura", () => {
    expect(MCP_TOOLS.some(({ name }) => name === "inteiro_get_motion")).toBe(true);
    const all = callMcpTool("inteiro_get_motion", {}) as Record<string, unknown>;
    expect(all).toMatchObject({
      fps: 30,
      durations: expect.arrayContaining([expect.objectContaining({ id: "normal", frames: 15, seconds: 0.5 })]),
      formats: expect.arrayContaining([expect.objectContaining({ id: "portrait", ratio: "9:16" })]),
      safety: { maxFlashesPerSecond: 3, captionCharsPerLine: 42 },
      runtime: { global: "window.InteiroMotion" },
    });
    const kinds = (all.compositions as Array<{ id: string; kind: string }>).map(({ kind }) => kind);
    expect(kinds.filter((kind) => kind === "scene").length).toBeGreaterThanOrEqual(9);
    expect(kinds.filter((kind) => kind === "transition").length).toBeGreaterThanOrEqual(4);
    expect((all.compositions as Array<{ id: string }>).map(({ id }) => id)).toEqual(expect.arrayContaining(["abertura", "encerramento", "objeto-3d", "elemento-2d"]));
    expect(all.objects).toMatchObject({ total: 1100, tool: "inteiro_get_objects" });

    expect(callMcpTool("inteiro_get_motion", { query: "lower third" })).toMatchObject({
      compositions: [{ id: "lower-third", seconds: 6, variables: [{ id: "nome" }, { id: "papel" }] }],
    });
    expect(callMcpTool("inteiro_get_motion", { query: "transições" })).toMatchObject({
      section: "transitions",
      transitions: expect.arrayContaining([
        expect.objectContaining({ id: "compromisso", limit: 1, file: "hyperframes/compositions/transicao-compromisso.html" }),
      ]),
    });
    const measured = callMcpTool("inteiro_get_motion", { text: "Dar forma à tensão", density: "calm", last: true });
    expect(measured).toMatchObject({ measured: { words: 4, holdSeconds: 2.55 }, rule: { perWord: 0.3 } });
    expect(measured).not.toHaveProperty("compositions");
    expect(callMcpTool("inteiro_get_motion", { query: "nada-disso" })).toMatchObject({ total: 0, hint: expect.stringContaining("compositions") });
  });

  it("serve demandas ranqueadas, skills canônicas e o guia do Terminal", () => {
    const ranking = callMcpTool("inteiro_get_demands", {}) as { total: number; items: Array<{ rank: number; slug: string; projetos: string[] }> };
    expect(ranking.total).toBeGreaterThan(0);
    expect(ranking.items.map(({ rank }) => rank)).toEqual([...ranking.items.map(({ rank }) => rank)].sort((a, b) => a - b));
    expect(ranking.items[0]).not.toHaveProperty("especificacao");
    const { slug } = ranking.items[0]!;
    expect(callMcpTool("inteiro_get_demands", { slug })).toMatchObject({ demand: { slug, especificacao: expect.stringContaining("#") } });
    expect(callMcpTool("inteiro_get_demands", { query: "menu lateral" })).toMatchObject({ items: [{ slug: "app-shell-barra-lateral" }] });
    expect(() => callMcpTool("inteiro_get_demands", { slug: "nao-existe" })).toThrow("Demanda desconhecida");

    const skills = callMcpTool("inteiro_get_skill", {}) as { skills: Array<{ name: string }> };
    expect(skills.skills.map(({ name }) => name)).toEqual(expect.arrayContaining(["inteiro", "inteiro-conformance", "inteiro-demand"]));
    expect(callMcpTool("inteiro_get_skill", { name: "inteiro-conformance" })).toMatchObject({
      body: expect.stringContaining("inteiro_get_demands"),
      files: expect.objectContaining({ "references/checklist-frontend.md": expect.any(String) }),
    });
    expect(() => callMcpTool("inteiro_get_skill", { name: "outra" })).toThrow("Skill desconhecida");

    const index = callMcpTool("inteiro_get_terminal_guide", {}) as { sections: Array<{ id: string }> };
    expect(index.sections.map(({ id }) => id)).toEqual(expect.arrayContaining(["interacao-normativa", "adaptador-pi-1-4"]));
    expect(callMcpTool("inteiro_get_terminal_guide", { topic: "adaptador-pi-1-4" })).toMatchObject({
      sections: [{ id: "adaptador-pi-1-4", markdown: expect.stringContaining("openPiSettings") }],
    });
    expect(callMcpTool("inteiro_get_terminal_guide", { topic: "vendor:terminal" })).toMatchObject({
      sections: expect.arrayContaining([expect.objectContaining({ id: "adaptador-pi-1-4" })]),
    });
  });

  it("inspeciona temas web e do Pi pelo mesmo inteiro_get_theme", () => {
    expect(callMcpTool("inteiro_get_theme", { name: "dark" })).toMatchObject({ name: "dark", tokens: expect.any(Object) });
    expect(callMcpTool("inteiro_get_theme", { name: "inteiro-dark" })).toMatchObject({
      name: "inteiro-dark",
      target: "pi",
      theme: { name: "inteiro-dark", appearance: "dark" },
    });
    expect(callMcpTool("inteiro_get_theme", { name: "pi:contrast-light" })).toMatchObject({ name: "inteiro-contrast-light" });
    expect(() => callMcpTool("inteiro_get_theme", { name: "sepia" })).toThrow("Tema desconhecido");
  });

  it("mantém auditoria estática compatível e rejeita ferramenta desconhecida", () => {
    expect(callMcpTool("inteiro_audit", { file: "screen.css", source: "button { outline: none; }" })).toMatchObject([
      { kind: "a11y", line: 1 }
    ]);
    expect(callMcpTool("inteiro_audit", { file: "screen.css", source: "h1 { overflow-wrap: anywhere; }" })).toMatchObject([
      { kind: "layout-risk", line: 1 }
    ]);
    expect(() => callMcpTool("missing", {})).toThrow("Ferramenta desconhecida");
    expect(() => callMcpTool("inteiro_get_visual_review", { routes: [] })).toThrow("ao menos uma rota");
  });
});
