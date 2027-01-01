import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { durations, easings, holdFor, runtimeTokens, typeFloor, typeScale } from "../packages/motion/src/video-motion.js";
import { MOTION_RUNTIME } from "../packages/agent-core/src/motion.ts";
// @ts-expect-error módulo .js sem tipos
import { motionPages, motionEnglishSections } from "../apps/demo/content/motion.js";

const root = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const tokens = JSON.parse(read("packages/tokens/dist/json/tokens.json")) as { dark: Record<string, unknown> };
const compositionsDir = new URL("packages/motion/hyperframes/compositions/", root);
const compositions = readdirSync(compositionsDir).filter((file) => file.endsWith(".html"));

describe("INTEIRO Motion", () => {
  it("as saídas geradas estão em dia com os tokens", () => {
    expect(() => execFileSync(process.execPath, ["scripts/generate-motion.mjs", "--check"], { cwd: root, stdio: "pipe" })).not.toThrow();
  });

  it("os easings de vídeo são os do catálogo e nenhum tem overshoot", () => {
    for (const item of easings) {
      const [, y1, , y2] = item.bezier;
      expect(tokens.dark[item.token]).toBe(`cubic-bezier(${item.bezier.join(", ")})`);
      expect(Math.max(y1, y2)).toBeLessThanOrEqual(1);
      expect(Math.min(y1, y2)).toBeGreaterThanOrEqual(0);
    }
  });

  it("durações crescem e o runtime fala em segundos", () => {
    const frames = durations.map((item) => item.frames);
    expect([...frames].sort((a, b) => a - b)).toEqual(frames);
    const runtime = runtimeTokens();
    expect(runtime.duration.normal).toBe(0.5);
    expect(runtime.duration.deliberate).toBe(0.8);
  });

  it("nenhum texto de vídeo fica abaixo do piso do formato", () => {
    for (const [format, scale] of Object.entries(typeScale as Record<string, Record<string, number>>)) {
      for (const size of Object.values(scale)) expect(size).toBeGreaterThanOrEqual((typeFloor as Record<string, number>)[format]!);
    }
  });

  it("tempo de leitura segue 0,5 s + 0,3 s por palavra, e a última frase fica 2 s", () => {
    expect(holdFor("Um primary por contexto.")).toBe(1.7);
    expect(holdFor("Um primary por contexto.", { density: "calm" })).toBe(2.55);
    expect(holdFor("Fim.", { last: true })).toBe(2);
  });

  it.each(compositions)("%s usa só tokens, fromTo e a própria timeline", (file) => {
    const html = readFileSync(new URL(file, compositionsDir), "utf8");
    const id = file.replace(/\.html$/, "");
    expect(html.trimStart().startsWith("<template>")).toBe(true);
    expect(html).toContain(`data-composition-id="${id}"`);
    if (!html.includes("data-no-timeline")) expect(html).toContain(`window.__timelines["${id}"]`);
    expect(html, "hexadecimal escrito à mão").not.toMatch(/#[0-9a-f]{3,8}\b(?![-\w])/i);
    expect(html, "rgb/rgba escrito à mão").not.toMatch(/rgba?\(/);
    expect(html, "gsap.from deriva no seek").not.toMatch(/\.from\(/);
    expect(html, "bounce/elastic não existem").not.toMatch(/bounce|elastic|back\.out/);
    for (const variable of html.matchAll(/var\(--([a-z0-9-]+)/g)) {
      expect(variable[1], `${file}: --${variable[1]}`).toMatch(/^(in-|x$|y$|l$|a$|proporcao$)/);
    }
  });

  // A cobertura do quadro nos dois formatos é conferida no navegador, em tests/browser/transicoes.spec.ts.
  it.each(compositions.filter((file) => file.startsWith("transicao-")))("%s segue o tamanho de quem a monta, sem medida fixa", (file) => {
    const html = readFileSync(new URL(file, compositionsDir), "utf8").replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, "");
    // As peças geradas se ajustam em InteiroPecas.montar; as escritas à mão, no CSS da raiz.
    if (!html.includes("InteiroPecas.montar(")) expect(html).toMatch(/#root \{[^}]*width: 100% !important; height: 100% !important;/);
    const corpo = html.replace(/ data-(?:width|height)="\d+"| data-composition-variables='[^']*'|[xy]Percent: -?\d+/g, "");
    expect(corpo.match(/\b\d{3,}\b(?!%).{0,12}/g) ?? [], "medida em px que só serve num formato").toEqual([]);
  });

  it("o reel usa no máximo um laranja: o encerramento com ação", () => {
    const index = read("packages/motion/hyperframes/index.html");
    expect(index).not.toContain("transicao-compromisso.html");
    expect(index).toMatch(/"compromisso":false/);
    const mounted = [...index.matchAll(/data-composition-src="compositions\/([a-z-]+)\.html"/g)].map((match) => match[1]);
    expect(new Set(mounted).size).toBe(mounted.length);
  });

  it("o catálogo do MCP descreve exatamente o runtime InteiroMotion", () => {
    const runtime = read("packages/motion/hyperframes/assets/inteiro-motion.js");
    const block = runtime.match(/window\.InteiroMotion = Object\.freeze\(\{([\s\S]*?)\}\);/)?.[1] ?? "";
    const exported = [...block.matchAll(/^\s*(\w+):/gm)].map((match) => match[1]).sort();
    expect(exported.length).toBeGreaterThan(10);
    expect(MOTION_RUNTIME.functions.map(({ name }) => name).sort()).toEqual(exported);
  });

  it("o catálogo do kit lista toda composição com as variáveis declaradas", () => {
    const catalog = JSON.parse(read("packages/motion/kit.catalog.json")) as {
      compositions: { id: string; file: string; variables: { id: string }[] }[];
    };
    const files = readdirSync(compositionsDir).filter((name) => name.endsWith(".html")).sort();
    expect(catalog.compositions.map(({ file }) => file.split("/").pop())).toEqual(files);
    for (const item of catalog.compositions) {
      const html = read(`packages/motion/${item.file}`);
      const declared = html.match(/data-composition-variables='([^']*)'/)?.[1];
      expect(item.variables.map(({ id }) => id)).toEqual(declared ? JSON.parse(declared).map((variable: { id: string }) => variable.id) : []);
    }
  });

  it("a documentação tem oito páginas e o inglês mantém as âncoras", () => {
    expect(motionPages.map((page: { id: string }) => page.id)).toEqual([
      "motion/overview",
      "motion/language",
      "motion/typography",
      "motion/transitions",
      "motion/graphics",
      "motion/characters",
      "motion/scene",
      "motion/production",
    ]);
    for (const page of motionPages as { id: string; sections: { id: string; html: string }[] }[]) {
      expect(motionEnglishSections[page.id].map((section: { id: string }) => section.id)).toEqual(page.sections.map((section) => section.id));
      for (const section of page.sections) expect(section.html).not.toMatch(/undefined|NaN|\[object Object\]/);
    }
  });
});
