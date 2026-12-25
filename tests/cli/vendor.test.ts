import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { vendorCommand } from "../../packages/cli/src/vendor.ts";
import { lintSource } from "@inteiro/lint";

let cwd: string;
beforeEach(async () => {
  cwd = await mkdtemp(join(tmpdir(), "inteiro-vendor-"));
});
afterEach(() => rm(cwd, { recursive: true, force: true }));
const run = (extra = {}) =>
  vendorCommand(cwd, { out: "ids", check: false, dryRun: false, yes: false, ...extra });

it("copia, confere e atualiza sem trocar nomes de arquivo", async () => {
  expect((await run({ check: true })).exitCode).toBe(4);
  expect((await run()).exitCode).toBe(0);
  expect((await run({ check: true })).exitCode).toBe(0);
  const fonts = await readFile(join(cwd, "ids/fonts.css"), "utf8");
  for (const [, file] of fonts.matchAll(/url\(([^)]+)\)/g))
    await readFile(join(cwd, "ids", file!));
  for (const file of ["charts.css", "inteiro-charts.js", "charts-cases.json"])
    expect(await readFile(join(cwd, "ids", file), "utf8"), file).toBeTruthy();
});
it("a página de referência dos gráficos segue as regras do próprio lint", async () => {
  const path = "packages/design-system/examples/graficos.html";
  const { findings } = await lintSource(path, await readFile(path, "utf8"), { strict: true });
  expect(findings).toEqual([]);
});
it("aceita fim de linha do Windows e não sobrescreve edição local sem --yes", async () => {
  await run();
  const css = join(cwd, "ids/components.css");
  const original = await readFile(css, "utf8");
  await writeFile(css, original.replaceAll("\n", "\r\n"));
  expect((await run({ check: true })).exitCode).toBe(0);
  await writeFile(css, original + ".local{}");
  expect((await run()).exitCode).toBe(7);
  expect(await readFile(css, "utf8")).toContain(".local{}");
  expect((await run({ yes: true })).exitCode).toBe(0);
  expect(await readFile(css, "utf8")).toBe(original);
});

it("lint orienta sobre desvios de sistema e só bloqueia em modo estrito", async () => {
  const css = ".tela .in-button { padding: 0; min-height: 53px } .x { font-weight: 700 }";
  const guided = await lintSource("a.css", css);
  expect(guided.findings.map((f) => f.ruleId).sort()).toEqual([
    "IN-COMP-004",
    "IN-FORM-001",
    "IN-TYPE-001",
  ]);
  expect(guided.status).toBe("passed");
  expect((await lintSource("a.css", css, { strict: true })).status).toBe("failed");
  const layout = await lintSource("b.css", ".tela .in-button { margin: 0 } .in-card .titulo { color: var(--in-color-text-primary) }");
  expect(layout.findings).toEqual([]);
  const html = await lintSource(
    "a.html",
    '<html lang="pt-BR"><head><link rel="stylesheet" href="a.css"></head><body><table><thead><tr><th>A</th></tr></thead></table><p class="in-alert">x</p></body></html>',
  );
  expect(html.findings.map((f) => f.ruleId).sort()).toEqual(["IN-TABLE-001", "IN-THEME-001"]);
});
