import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .js sem tipos
import { durations, easings, holdFor, runtimeTokens, typeScale } from "../packages/motion/src/video-motion.js";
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
    for (const item of easings as { token: string; bezier: [number, number, number, number] }[]) {
      const [, y1, , y2] = item.bezier;
      expect(tokens.dark[item.token]).toBe(`cubic-bezier(${item.bezier.join(", ")})`);
      expect(Math.max(y1, y2)).toBeLessThanOrEqual(1);
      expect(Math.min(y1, y2)).toBeGreaterThanOrEqual(0);
    }
  });

  it("durações crescem e o runtime fala em segundos", () => {
    const frames = (durations as { frames: number }[]).map((item) => item.frames);
    expect([...frames].sort((a, b) => a - b)).toEqual(frames);
    const runtime = runtimeTokens();
    expect(runtime.duration.normal).toBe(0.5);
    expect(runtime.duration.deliberate).toBe(0.8);
  });

  it("nenhum texto de vídeo fica abaixo do piso de 28 px", () => {
    for (const scale of Object.values(typeScale as Record<string, Record<string, number>>)) {
      for (const size of Object.values(scale)) expect(size).toBeGreaterThanOrEqual(28);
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

  it("o reel usa no máximo um laranja: o encerramento com ação", () => {
    const index = read("packages/motion/hyperframes/index.html");
    expect(index).not.toContain("transicao-compromisso.html");
    expect(index).toMatch(/"compromisso":false/);
    const mounted = [...index.matchAll(/data-composition-src="compositions\/([a-z-]+)\.html"/g)].map((match) => match[1]);
    expect(new Set(mounted).size).toBe(mounted.length);
  });

  it("a documentação tem seis páginas e o inglês mantém as âncoras", () => {
    expect(motionPages.map((page: { id: string }) => page.id)).toEqual([
      "motion/overview",
      "motion/language",
      "motion/typography",
      "motion/transitions",
      "motion/graphics",
      "motion/production",
    ]);
    for (const page of motionPages as { id: string; sections: { id: string; html: string }[] }[]) {
      expect(motionEnglishSections[page.id].map((section: { id: string }) => section.id)).toEqual(page.sections.map((section) => section.id));
      for (const section of page.sections) expect(section.html).not.toMatch(/undefined|NaN|\[object Object\]/);
    }
  });
});
