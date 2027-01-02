import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { EXIT } from "./args.ts";

const MANIFEST = "inteiro.json";
const packages = fileURLToPath(new URL("../../", import.meta.url));
const sha256 = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex");
/** Git pode trocar o fim de linha no checkout; isso não é edição local. */
const normalize = (name: string, bytes: Buffer) =>
  name.endsWith(".woff2")
    ? bytes
    : Buffer.from(bytes.toString("utf8").replace(/\r\n/g, "\n"), "utf8");

export interface VendorManifest {
  designSystem: "INTEIRO";
  version: string;
  files: Record<string, string>;
}

/** Tudo que um sistema sem npm precisa, com nomes estáveis entre versões. */
export async function vendorFiles(): Promise<{
  manifest: VendorManifest;
  files: Map<string, Buffer>;
}> {
  const read = (path: string) => readFile(join(packages, path));
  const files = new Map<string, Buffer>([
    ["tokens.css", await read("tokens/dist/css/inteiro.css")],
    ["components.css", await read("design-system/src/components.css")],
    ["charts.css", await read("design-system/src/charts.css")],
    ["inteiro.js", await read("design-system/src/inteiro.js")],
    ["inteiro-html.js", await read("design-system/src/inteiro-html.js")],
    ["inteiro-charts.js", await read("design-system/src/inteiro-charts.js")],
    ["charts-cases.json", await read("design-system/charts/cases.json")],
    ["theme.js", await read("design-system/src/theme.js")],
    [
      "fonts.css",
      Buffer.from(
        (await read("composition/src/fonts.css"))
          .toString("utf8")
          .replaceAll("../fonts/", "fonts/"),
      ),
    ],
  ]);
  for (const name of (await readdir(join(packages, "composition/fonts"))).sort())
    files.set(`fonts/${name}`, await read(`composition/fonts/${name}`));
  for (const [name, bytes] of files) files.set(name, normalize(name, bytes));
  const { version } = JSON.parse(
    (await read("design-system/package.json")).toString("utf8"),
  ) as { version: string };
  return {
    files,
    manifest: {
      designSystem: "INTEIRO",
      version,
      files: Object.fromEntries(
        [...files].map(([name, bytes]) => [name, sha256(bytes)]),
      ),
    },
  };
}

export async function vendorCommand(
  cwd: string,
  options: { out?: string; check: boolean; dryRun: boolean; yes: boolean },
) {
  if (!options.out)
    return {
      exitCode: EXIT.usage,
      text: "Uso: inteiro vendor --out <pasta> [--check] [--dry-run] [--yes]",
    };
  const out = resolve(cwd, options.out);
  const { files, manifest } = await vendorFiles();
  const current = async (name: string) => {
    try {
      return normalize(name, await readFile(join(out, name)));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  };
  const previousBytes = await current(MANIFEST);
  const previous = previousBytes
    ? (JSON.parse(previousBytes.toString("utf8")) as VendorManifest)
    : null;
  const changed: string[] = [],
    edited: string[] = [];
  for (const [name, bytes] of files) {
    const found = await current(name);
    if (found && sha256(found) === sha256(bytes)) continue;
    changed.push(name);
    if (found && sha256(found) !== previous?.files[name]) edited.push(name);
  }
  /* Só remove o que uma versão anterior escreveu e ninguém editou. */
  const stale: string[] = [];
  for (const name of Object.keys(previous?.files ?? {})) {
    if (files.has(name) || !resolve(out, name).startsWith(out)) continue;
    const found = await current(name);
    if (found && sha256(found) === previous!.files[name]) stale.push(name);
  }
  const data = {
    from: previous?.version ?? null,
    to: manifest.version,
    changed,
    edited,
    removed: stale,
  };
  if (options.check) {
    const ok = !changed.length && previous?.version === manifest.version;
    return {
      exitCode: ok ? EXIT.ok : EXIT.invalid,
      data: { ok, ...data },
      text: ok
        ? `INTEIRO ${manifest.version} íntegro em ${options.out}`
        : `INTEIRO diverge em ${options.out}: ${changed.join(", ") || "versão"}`,
    };
  }
  if (edited.length && !options.yes)
    return {
      exitCode: 7,
      data: { ok: false, ...data },
      text: `Arquivos editados fora do IDS: ${edited.join(", ")}.\nLeve a mudança para o CSS do sistema ou repita com --yes para sobrescrever.`,
    };
  if (!options.dryRun) {
    for (const name of changed) {
      const target = join(out, name);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, files.get(name)!);
    }
    for (const name of stale) await rm(join(out, name));
    await mkdir(out, { recursive: true });
    await writeFile(
      join(out, MANIFEST),
      JSON.stringify(manifest, null, 2) + "\n",
    );
  }
  return {
    exitCode: EXIT.ok,
    data: { ok: true, dryRun: options.dryRun, ...data },
    text: `${options.dryRun ? "Mudaria" : "INTEIRO"} ${data.from ?? "—"} → ${data.to}: ${changed.length} arquivo(s) em ${options.out}`,
  };
}
