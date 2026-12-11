import { existsSync, readFileSync } from "node:fs";
import { dirname, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// O site de http://ids.lab/ roda na imagem de jenkies/infra/images/ids/Dockerfile, que copia só estes
// caminhos do checkout. Um import ou <link> fora deles responde 404 e, num import de módulo, derruba a
// documentação inteira (aconteceu com packages/motion em 2026-12-11).
const SERVED = [
  "apps/demo/",
  "apps/catalog/",
  "docs/",
  "docs-archive/",
  "packages/tokens/dist/",
  "packages/design-system/src/components.css",
  "packages/composition/",
];

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const relative = (absolute: string) => posix.normalize(absolute.slice(root.length + 1).replaceAll("\\", "/"));
const served = (path: string) => SERVED.some((prefix) => path === prefix || path.startsWith(prefix));

function moduleGraph(entry: string) {
  const seen = new Set<string>();
  const pending = [resolve(root, entry)];
  while (pending.length) {
    const file = pending.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
      const specifier = match[1] ?? match[2]!;
      if (!specifier.startsWith(".")) continue;
      pending.push(resolve(dirname(file), specifier));
    }
  }
  return [...seen];
}

describe("site publicado: só carrega o que a imagem serve", () => {
  it("todo módulo alcançável a partir de app.js está num caminho servido", () => {
    const outside = moduleGraph("apps/demo/app.js").map(relative).filter((path) => !served(path));
    expect(outside).toEqual([]);
  });

  it("todo <link> e <script> local do index.html existe e está num caminho servido", () => {
    const html = readFileSync(resolve(root, "apps/demo/index.html"), "utf8");
    const assets = [...html.matchAll(/<(?:link|script)\b[^>]*\b(?:href|src)="\/([^"#?]+)"/g)].map((match) => match[1]!);
    expect(assets.length).toBeGreaterThan(3);
    for (const asset of assets) {
      expect(served(asset), asset).toBe(true);
      expect(existsSync(resolve(root, asset)), asset).toBe(true);
    }
  });
});
