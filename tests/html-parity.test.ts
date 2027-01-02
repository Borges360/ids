import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { COMPONENTS } from "../packages/agent-core/src/library.ts";

/* O que tem em React tem em HTML: cada exemplo do site sai igual nas duas formas.
   O HTML pode ter a mais as marcas data-in-*, que o inteiro.js usa, e partes que nascem escondidas. */
type Examples = { names: string[]; render: (name: string, locale?: string) => string };
let react: Examples, html: Examples;
beforeAll(async () => {
  const specifier = "../scripts/lib/examples.mjs";
  const { loadExamples } = (await import(specifier)) as { loadExamples: (kind: string) => Promise<Examples> };
  [react, html] = await Promise.all([loadExamples("react"), loadExamples("html")]);
}, 30_000);

const references = new Set(["for", "aria-labelledby", "aria-describedby", "aria-controls", "aria-activedescendant", "aria-errormessage"]);
function difference(a: Node, b: Node, path: string): string | undefined {
  if (a.nodeType !== b.nodeType) return `${path}: ${a.textContent?.slice(0, 60)} ≠ ${(b as Element).outerHTML ?? b.textContent}`;
  if (a.nodeType === 3) return a.textContent === b.textContent ? undefined : `${path}: “${a.textContent}” ≠ “${b.textContent}”`;
  const x = a as Element, y = b as Element;
  if (x.tagName !== y.tagName) return `${path}: <${x.tagName}> ≠ ${y.outerHTML.slice(0, 200)}`;
  const at = `${path} ${x.tagName.toLowerCase()}${x.className ? `.${String(x.getAttribute("class"))}` : ""}`;
  const target = (e: Element, ids: string) =>
    ids.split(" ").map((id) => { const found = e.ownerDocument.getElementById(id); return found ? `${found.tagName}.${found.getAttribute("class")}` : "?"; }).join(" ");
  const value = (e: Element, name: string) => {
    const text = e.getAttribute(name);
    if (text === null) return null;
    if (references.has(name)) return target(e, text);
    return text.replace(/#(?:in|_)[\w«»:-]*?_?-(square|circle|triangle|diamond|[a-z]+)$/g, "#id-$1");
  };
  for (const name of new Set([...x.getAttributeNames(), ...y.getAttributeNames()])) {
    if (name === "id" || (name.startsWith("data-in-") && !x.hasAttribute(name))) continue;
    if (name === "name" && /^(_|in-)/.test(x.getAttribute(name) ?? "")) continue;
    // O popover do HTML já está na página, escondido; no React ele entra ao abrir.
    if (name === "aria-controls" && value(x, name) === "?") continue;
    // Sem framework, o inteiro.js acha o grupo de caixas pelo nome.
    if ((name === "name" || name === "value") && y.matches("tbody [type=checkbox]")) continue;
    if (value(x, name) !== value(y, name)) return `${at} [${name}]: ${value(x, name)} ≠ ${value(y, name)}`;
  }
  // Régua invisível do React para medir as seções; o inteiro.js mede as próprias seções.
  const left = [...x.childNodes].filter((n) => !(n as Element).classList?.contains("in-section-nav__ghost")), right = [...y.childNodes];
  let i = 0;
  for (const child of right) {
    const extra = child.nodeType === 1 && (child as Element).hasAttribute("hidden") && !(left[i]?.nodeType === 1 && (left[i] as Element).hasAttribute("hidden"));
    if (extra) continue;
    if (!left[i]) return `${at}: sobra no HTML ${(child as Element).outerHTML ?? child.textContent}`;
    const found = difference(left[i++]!, child, at);
    if (found) return found;
  }
  return left[i] ? `${at}: falta no HTML ${(left[i] as Element).outerHTML ?? left[i]!.textContent}` : undefined;
}
const body = (text: string) => { const { body } = new JSDOM(text).window.document; body.normalize(); return body; };

describe("o que tem em React tem em HTML", () => {
  it("todo componente tem exemplo nas duas formas", () => {
    for (const { name } of COMPONENTS) { expect(react.names).toContain(name); expect(html.names).toContain(name); }
  });
  it.each(["pt-BR", "en"])("a marcação é a mesma em %s", (locale) => {
    const found = react.names.flatMap((name) => {
      const at = difference(body(react.render(name, locale)), body(html.render(name, locale)), name);
      return at ? [at] : [];
    });
    expect(found).toEqual([]);
  });
});
