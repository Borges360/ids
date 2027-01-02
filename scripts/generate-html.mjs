// Gera o inteiro-html.js: os componentes do INTEIRO devolvidos como HTML, sem React.
// O código é o mesmo de @inteiro/react; só o módulo "react" é trocado por um que escreve texto.
// Uso: node --experimental-strip-types scripts/generate-html.mjs [--check]
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { htmlPlugin } from "./lib/examples.mjs";
import { COMPONENTS } from "../packages/agent-core/src/library.ts";

const lf = (text) => text.replace(/\r\n/g, "\n");
const source = resolve("packages/react/src");
const names = [...COMPONENTS.map((c) => c.name), "SortHeader", "ThemeToggle"];
const entry = `import * as parts from "./index.ts";
import * as charts from "./charts/index.ts";
import { createElement } from "./html/react.ts";
export { Html, idPrefix, raw } from "./html/react.ts";
export { confidenceFrom } from "./identity.ts";
export const el = createElement;
const part = (type) => (props, ...content) => createElement(type, props, ...content);
${names.map((name) => `export const ${name} = part(("${name}" in parts ? parts : charts).${name});`).join("\n")}
`;
const { outputFiles } = await build({
  stdin: { contents: entry, resolveDir: source, loader: "ts" },
  bundle: true,
  write: false,
  format: "esm",
  target: "es2022",
  charset: "utf8",
  minifySyntax: true,
  plugins: [htmlPlugin],
  banner: {
    js: "/* INTEIRO: todos os componentes como HTML pronto, para Angular, Vue, Svelte, servidor ou página sem framework.\n   import { Button } from \"@inteiro/design-system/html\"; elemento.innerHTML = Button({ variant: \"primary\" }, \"Salvar\");\n   O inteiro.js faz as peças funcionarem. Gerado por scripts/generate-html.mjs. Não editar. */",
  },
});
const types = `/* Gerado por scripts/generate-html.mjs. Não editar. As propriedades estão em docs/LIBRARY.md. */
/** Um pedaço de HTML. Vira texto em \`innerHTML\`, em template ou com \`String(...)\`. */
export declare class Html {
  toString(): string;
  toJSON(): string;
}
export type Conteudo = Html | string | number | boolean | null | undefined | Conteudo[];
export type Componente = (propriedades?: Record<string, unknown> | null, ...conteudo: Conteudo[]) => Html;
/** Um elemento comum, com o texto já protegido: \`el("p", null, "Olá")\`. */
export declare const el: (nome: string, atributos?: Record<string, unknown> | null, ...conteudo: Conteudo[]) => Html;
/** HTML já pronto e confiável, como um ícone do produto. Nunca passe texto de usuário. */
export declare const raw: (html: string) => Html;
/** Fixa o começo dos ids, para a saída ser sempre igual. */
export declare const idPrefix: (inicio: string) => void;
export declare const confidenceFrom: (agree: number, total: number) => "low" | "medium" | "high";
${names.map((name) => `export declare const ${name}: Componente;`).join("\n")}
`;
const files = {
  "packages/design-system/src/inteiro-html.js": outputFiles[0].text,
  "packages/design-system/src/inteiro-html.d.ts": types,
};
const check = process.argv.includes("--check");
const stale = [];
for (const [path, text] of Object.entries(files)) {
  const current = await readFile(path, "utf8").catch(() => "");
  if (lf(current) === lf(text)) continue;
  stale.push(path);
  if (!check) await writeFile(path, lf(text));
}
if (check && stale.length) {
  console.error(
    `Desatualizado: ${stale.join(", ")}. Rode npm run generate:html.`,
  );
  process.exitCode = 1;
} else
  console.log(
    stale.length ? `Atualizado: ${stale.join(", ")}` : "HTML em dia",
  );
