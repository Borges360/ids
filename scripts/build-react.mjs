import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
await build({
  absWorkingDir: process.cwd(),
  // Gráficos em entrada própria (@inteiro/react/charts): quem não usa não baixa.
  // Sem divisão em pedaços: cada arquivo é medido inteiro por check:bundle.
  entryPoints: {
    index: "packages/react/src/index.ts",
    charts: "packages/react/src/charts/index.ts",
  },
  outdir: "packages/react/dist",
  bundle: true,
  // Descarta as partes que só existem no HTML pronto (src/markup.ts).
  minifySyntax: true,
  format: "esm",
  platform: "browser",
  external: ["react", "react-dom"],
  sourcemap: true,
  banner: { js: '"use client";' },
});
execFileSync(
  process.execPath,
  [
    "node_modules/typescript/bin/tsc",
    "-p",
    "packages/react/tsconfig.build.json",
  ],
  { stdio: "inherit" },
);
