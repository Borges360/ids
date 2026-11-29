import { readdirSync, readFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .mjs sem tipos
import { syncVersion } from "../scripts/sync-version.mjs";

const json = (path: string) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8")) as { name?: string; version: string };

describe("versão única do release train", () => {
  it("raiz, demo e todos os pacotes saem na mesma versão", () => {
    const root = json("package.json").version;
    const packages = readdirSync(new URL("../packages", import.meta.url), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `packages/${entry.name}/package.json`);
    const versions = Object.fromEntries([["package.json", root], ["apps/demo/package.json", json("apps/demo/package.json").version], ...packages.map((path) => [path, json(path).version])]);
    expect(Object.fromEntries(Object.entries(versions).filter(([, version]) => version !== root))).toEqual({});
  });

  it("a página exibe a versão do pacote", () => {
    const root = json("package.json").version;
    expect(readFileSync(new URL("../apps/demo/version.js", import.meta.url), "utf8")).toContain(`"${root}"`);
  });

  it("uma fonte só: package.json em x.y.z, sem VERSION, e todos os pontos de versão alinhados", () => {
    const root = fileURLToPath(new URL("..", import.meta.url));
    expect(json("package.json").version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(existsSync(new URL("../VERSION", import.meta.url))).toBe(false);
    expect(syncVersion(root, { check: true }).problems).toEqual([]);
  });

  it("a automação de release propaga a versão pelo script version", () => {
    expect((json("package.json") as { scripts?: Record<string, string> }).scripts?.version).toBe("node scripts/sync-version.mjs");
  });
});
