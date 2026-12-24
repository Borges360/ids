import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMPONENTS } from "../packages/agent-core/src/library.ts";

const source = readFileSync("apps/demo/examples/components.jsx", "utf8");
const bundle = readFileSync("apps/demo/examples/components.js", "utf8");
const example = (name: string) => `data-component-example="${name}"`;

describe("exemplos visuais da documentação", () => {
  it("todo componente tem exemplo vivo escrito e empacotado", () => {
    for (const { name } of COMPONENTS) {
      expect(source, name).toMatch(new RegExp(`^  ${name}: \\(`, "m"));
      expect(bundle, name).toMatch(new RegExp(`\\b${name}:`));
    }
  });

  it("todo componente aparece na biblioteca e no catálogo, em português e inglês", async () => {
    const { pageById } = await import("../apps/demo/content/index.js");
    const { englishSections } = await import("../apps/demo/content/english.js");
    for (const id of ["components/library", "components/catalog"])
      for (const sections of [pageById.get(id)?.sections, englishSections[id]]) {
        const html = (sections ?? []).map((section: { html: string }) => section.html).join("");
        for (const { name } of COMPONENTS) expect(html, `${id} ${name}`).toContain(example(name));
      }
  });

  it("nenhuma página de componentes fica só com código", async () => {
    const { pages } = await import("../apps/demo/content/index.js");
    for (const page of pages.filter((item: { id: string }) => item.id.startsWith("components/")))
      expect(page.sections.some((section: { html: string }) => section.html.includes("data-component-example=")), page.id).toBe(true);
  });
});
