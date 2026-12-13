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
    expect((all.compositions as Array<{ kind: string }>).filter(({ kind }) => kind === "scene")).toHaveLength(9);
    expect((all.compositions as Array<{ kind: string }>).filter(({ kind }) => kind === "transition")).toHaveLength(4);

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
