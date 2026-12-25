// Gera o inteiro-charts.js (do mesmo módulo que o React usa) e o HTML de referência dos gráficos.
// Uso: node --experimental-strip-types scripts/generate-charts.mjs [--check]
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chartCases } from "../tests/fixtures/charts.ts";

const lf = (text) => text.replace(/\r\n/g, "\n");
const { outputFiles } = await build({
  entryPoints: ["packages/react/src/charts/browser.ts"],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
  charset: "utf8",
  banner: {
    js: "/* INTEIRO: dica, setas do teclado e destaque pela legenda dos gráficos. Opcional.\n   Um <script defer>, sem inline, compatível com CSP e htmx.\n   Gerado por scripts/generate-charts.mjs. Não editar. */",
  },
});
const cases = chartCases.map(({ type, state, component, props }) => ({
  type,
  state,
  html: renderToStaticMarkup(createElement(component, props)),
}));
/* Uma tag por linha: a referência se lê e o diff mostra o que mudou. */
const readable = (html) => html.replace(/></g, ">\n<");
const page = `<!doctype html>
<html lang="pt-BR" data-in-theme="auto" data-in-density="focus">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Gráficos de análise: HTML de referência</title>
    <!-- No sistema: /vendor/inteiro/fonts.css, tokens.css, components.css, charts.css, inteiro-charts.js -->
    <link rel="stylesheet" href="../../composition/src/fonts.css">
    <link rel="stylesheet" href="../../tokens/dist/css/inteiro.css">
    <link rel="stylesheet" href="../src/components.css">
    <link rel="stylesheet" href="../src/charts.css">
    <script src="../src/theme.js"></script>
    <script src="../src/inteiro.js" defer></script>
    <script src="../src/inteiro-charts.js" defer></script>
  </head>
  <body class="in-root">
    <main class="in-container in-stack">
      <div class="in-page-head">
        <h1>Gráficos de análise</h1>
        <button class="in-button in-button--ghost in-theme-toggle" type="button" data-in-theme-toggle>Tema escuro</button>
      </div>
      <!-- Gerado por scripts/generate-charts.mjs. A marcação é a do React, sem estilo nem script em linha. -->
${cases.map((c) => `<!-- caso: ${c.type} / ${c.state} -->\n<section class="in-card" data-case="${c.type}/${c.state}">\n${readable(c.html)}\n</section>`).join("\n")}
    </main>
  </body>
</html>
`;
const files = {
  "packages/design-system/src/inteiro-charts.js": outputFiles[0].text,
  "packages/design-system/examples/graficos.html": page,
};
const check = process.argv.includes("--check");
const stale = [];
for (const [path, text] of Object.entries(files)) {
  const current = await readFile(path, "utf8").catch(() => "");
  if (lf(current) === lf(text)) continue;
  stale.push(path);
  if (!check) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, lf(text));
  }
}
if (check && stale.length) {
  console.error(
    `Desatualizado: ${stale.join(", ")}. Rode npm run generate:charts.`,
  );
  process.exitCode = 1;
} else
  console.log(
    stale.length ? `Atualizado: ${stale.join(", ")}` : "Gráficos em dia",
  );
