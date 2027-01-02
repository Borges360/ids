// Os exemplos do site em duas formas: pelo React e como HTML pronto.
// Usado pelo gerador das páginas e pelo teste que compara as duas.
import { build } from "esbuild";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdir } from "node:fs/promises";

const source = resolve("packages/react/src");
/** Troca o React pelo módulo que escreve HTML. */
export const htmlPlugin = {
  name: "html",
  setup(b) {
    b.onResolve({ filter: /^react(\/jsx-(dev-)?runtime)?$/ }, () => ({
      path: resolve(source, "html/react.ts"),
    }));
    b.onResolve({ filter: /\/markup\.ts$/ }, () => ({
      path: resolve(source, "html/markup.ts"),
    }));
    b.onResolve({ filter: /^react-dom\/client$/ }, () => ({
      path: "dom",
      namespace: "none",
    }));
    b.onLoad({ filter: /.*/, namespace: "none" }, () => ({
      contents: "export const createRoot = () => {};",
    }));
  },
};
/** `render(nome, idioma)` devolve o HTML do exemplo. `kind`: "react" ou "html". */
export async function loadExamples(kind) {
  const html = kind === "html";
  const outfile = resolve(
    `node_modules/.cache/inteiro-examples-${kind}-${process.pid}.mjs`,
  );
  await mkdir(resolve("node_modules/.cache"), { recursive: true });
  await build({
    stdin: {
      contents: `import { examples } from "./apps/demo/examples/components.jsx";
import { createElement } from "react";
${html ? 'import { idPrefix, render as toHtml } from "./packages/react/src/html/react.ts";' : 'import { renderToStaticMarkup as toHtml } from "react-dom/server";'}
export const names = Object.keys(examples);
export const render = (name, locale = "pt-BR", seed = "ex") => {
  ${html ? 'idPrefix(seed);' : ""}
  return toHtml(createElement(examples[name], { t: (pt, en) => (locale === "en" ? en : pt), name: "ex" }));
};`,
      resolveDir: process.cwd(),
      loader: "jsx",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    outfile,
    plugins: html ? [htmlPlugin] : [],
    external: html
      ? []
      : ["react", "react-dom", "react-dom/*", "react/jsx-runtime"],
    logLevel: "error",
  });
  return import(pathToFileURL(outfile).href);
}
