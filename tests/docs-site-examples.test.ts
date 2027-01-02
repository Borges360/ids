import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as H from "../packages/design-system/src/inteiro-html.js";
import { COMPONENTS } from "../packages/agent-core/src/library.ts";
import { pages, movedComponent, pageById } from "../apps/demo/content/index.js";
import { englishSections } from "../apps/demo/content/english.js";

const source = readFileSync("apps/demo/examples/components.jsx", "utf8");
const bundle = readFileSync("apps/demo/examples/components.js", "utf8");
type Form = { html: string; js: string; react: string };
const specifier = "../apps/demo/examples/code.js";
const { codes } = (await import(specifier)) as { codes: Record<string, { "pt-BR": Form; en: Form }> };
const text = (sections: { html: string }[]) => sections.map((section) => section.html).join("");
const times = (html: string, name: string) => html.split(`data-component-example="${name}"`).length - 1;

describe("componentes no site", () => {
  it("todo componente tem exemplo vivo escrito e empacotado", () => {
    for (const { name } of COMPONENTS) {
      expect(source, name).toMatch(new RegExp(`^  ${name}: \\(`, "m"));
      expect(bundle, name).toMatch(new RegExp(`\\b${name}:`));
    }
  });

  it("cada componente aparece uma vez só, em português e inglês", () => {
    const own = pages.filter((page) => page.id.startsWith("components/"));
    for (const html of [text(own.flatMap((page) => page.sections)), text(own.flatMap((page) => englishSections[page.id] ?? []))])
      for (const { name } of COMPONENTS) expect(times(html, name), name).toBe(1);
  });

  it("nenhuma página é de uma tecnologia só", () => {
    for (const page of pages.filter((item) => item.id.startsWith("components/")))
      expect(`${page.title} ${page.lede}`, page.id).not.toMatch(/^(?!.*Angular).*React/);
    for (const [name, code] of Object.entries(codes))
      for (const locale of ["pt-BR", "en"] as const)
        for (const form of ["html", "js", "react"] as const) expect(code[locale][form], `${name} ${locale} ${form}`).toBeTruthy();
  });

  it("o código em função funciona como está escrito", () => {
    for (const [name, code] of Object.entries(codes))
      for (const locale of ["pt-BR", "en"] as const) {
        const js = code[locale].js.replace(/^import .*$/gm, "").split("document.addEventListener")[0]!;
        const last = [...js.matchAll(/^const (\w+) =/gm)].at(-1)![1];
        const html = new Function(...Object.keys(H), `${js}; return String(${last});`)(...Object.values(H)) as string;
        expect(html, name).toMatch(/^<\w/);
        expect(html, name).not.toMatch(/undefined|\[object/);
      }
  });

  it("endereço antigo leva ao componente certo", () => {
    expect(movedComponent("library", "datatable")).toEqual({ page: "components/tables", anchor: "datatable" });
    for (const old of ["catalog", "library", "button", "input", "card", "badge", "specified"])
      expect(pageById.has(movedComponent(old)!.page), old).toBe(true);
    expect(movedComponent("tables")).toBeUndefined();
  });
});
