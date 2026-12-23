import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";

/** Lê a lista de nomes de pacote que começa por "terminal" no arquivo. */
const listIn = async (path: string) => {
  const block = /\[\s*("terminal",[^\]]*)\]/.exec(await readFile(path, "utf8"));
  return [...(block?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]!).sort();
};

it("distribui todo pacote @inteiro/* exigido por outro pacote distribuído", async () => {
  const packed = await listIn("scripts/pack-p0.mjs");
  expect(packed).toContain("agent-core");
  const missing: string[] = [];
  for (const name of packed) {
    const { dependencies = {} } = JSON.parse(
      await readFile(`packages/${name}/package.json`, "utf8"),
    );
    for (const dep of Object.keys(dependencies))
      if (dep.startsWith("@inteiro/") && !packed.includes(dep.slice(9)))
        missing.push(`${name} -> ${dep}`);
  }
  expect(missing).toEqual([]);
});

it("o preparo offline aceita exatamente os pacotes distribuídos", async () => {
  expect(await listIn("packages/evaluation/src/worker-bootstrap.ts")).toEqual(
    await listIn("scripts/pack-p0.mjs"),
  );
});
