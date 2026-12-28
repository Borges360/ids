#!/usr/bin/env node
// Versão única do IDS. Fonte: o campo "version" do package.json da raiz, que a automação de
// release (gitflow-release/version.mjs do harness) grava a partir das tags e dos Conventional
// Commits. Este script propaga a versão para pacotes, dependências internas, package-lock e
// para os pontos do código e da documentação que a exibem.
//
//   node scripts/sync-version.mjs          propaga (é o script "version" do package.json:
//                                           o harness o roda depois de gravar a versão)
//   node scripts/sync-version.mjs --check  só verifica; sai com 6 se algo divergir
//
// Ao trocar a versão, a que sai é guardada antes em docs-archive/<versão>/ (a partir da tag v<versão>)
// e continua na lista do site. Se não der para guardar, a troca falha: versão lançada não some.
// O mesmo vale para os ids das peças de vídeo (scripts/ids-das-pecas.mjs).
//
// Sem pré-release (x.y.z-rc.n): a automação usa x.y.z e recusa outro formato.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { atualizarRegistro, REGISTRO } from "./ids-das-pecas.mjs";

const SEMVER = /^\d+\.\d+\.\d+$/;
const V = String.raw`\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?`;
const DEP_FIELDS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];

/** Pontos fora dos package.json que exibem a versão atual: arquivo e padrão (prefixo)(versão)(sufixo). */
export const CARRIERS = [
  ["packages/tokens/src/types.ts", String.raw`(export const VERSION = ")(${V})(")`],
  ["packages/mcp/src/rpc.ts", String.raw`(SERVER_VERSION = ")(${V})(")`],
  ["packages/terminal/src/pi-themes.ts", String.raw`(PI_THEMES_VERSION = ")(${V})(")`],
  ["packages/agent-core/src/context.ts", String.raw`(inteiroVersion: ")(${V})(")`],
  ["packages/agent-core/src/contracts.ts", String.raw`(inteiroVersion: ")(${V})(")`],
  ["packages/contracts/src/index.ts", String.raw`(inteiroVersion: ")(${V})(")`],
  ["packages/cli/src/gates.ts", String.raw`(inteiroVersion: ")(${V})(")`],
  ["packages/cli/src/install-agents.ts", String.raw`(\bversion: ")(${V})(")`],
  ["packages/evaluation/src/worker-bootstrap.ts", String.raw`(pkg\.version !== ")(${V})(")`],
  ...["components", "primitives", "semantic", "themes"].map((n) => [`packages/tokens/source/${n}.tokens.json`, String.raw`("version": ")(${V})(")`]),
  ["packages/evaluation/src/workspace.ts", String.raw`("@inteiro/[a-z-]+": ")(${V})(")`],
  ["apps/demo/version.js", String.raw`(IDS_VERSION = ")(${V})(")`],
  ["apps/demo/content/components.js", String.raw`(@inteiro/react )(${V})(,)`],
  ["scripts/generate-library-docs.mjs", String.raw`(@inteiro/react )(${V})(,)`],
  ["README.md", String.raw`(A versão do IDS é \x60)(${V})(\x60)`],
  ["docs/TOKENS.md", String.raw`(Prefixo CSS: \x60--in-\x60\. Versão )(${V})(\.)`],
  ["packages/terminal/README.md", String.raw`(^# @inteiro/terminal )(${V})($)`],
  [".agents/skills/inteiro-conformance/SKILL.md", String.raw`(inteiro: ")(${V})(")`],
  [".agents/skills/inteiro-demand/SKILL.md", String.raw`(inteiro: ")(${V})(")`],
  [".claude/skills/inteiro-conformance/SKILL.md", String.raw`(inteiro: ")(${V})(")`],
  [".claude/skills/inteiro-demand/SKILL.md", String.raw`(inteiro: ")(${V})(")`],
];

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const writeJson = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");

/** package.json de cada workspace (packages/* e apps/*), relativo à raiz. */
export function workspaceManifests(root) {
  return ["packages", "apps"].flatMap((base) =>
    existsSync(join(root, base))
      ? readdirSync(join(root, base), { withFileTypes: true })
          .filter((e) => e.isDirectory() && existsSync(join(root, base, e.name, "package.json")))
          .map((e) => `${base}/${e.name}`)
      : []);
}

/** Troca a versão de uma dependência interna preservando o prefixo (^, ~ ou exata). */
function syncSpec(spec, version) {
  const m = new RegExp(`^([\\^~]?)${V}$`).exec(spec);
  return m ? `${m[1]}${version}` : spec;
}

function syncDeps(manifest, version, internal, problems, where) {
  for (const field of DEP_FIELDS) {
    for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
      if (!internal.has(name)) continue;
      const next = syncSpec(spec, version);
      if (next !== spec) { if (problems) problems.push(`${where}: ${field}.${name} = ${spec}`); else manifest[field][name] = next; }
    }
  }
}

/** Propaga (problems = null) ou verifica (problems = []) a versão em todo o repositório. */
export function syncVersion(root, { check = false } = {}) {
  const problems = check ? [] : null;
  const changed = [];
  const version = readJson(join(root, "package.json")).version;
  if (!SEMVER.test(version ?? "")) throw new Error(`package.json da raiz com versão ${version}: use x.y.z (sem pré-release)`);
  if (existsSync(join(root, "VERSION"))) (problems ?? []).push("VERSION: segunda fonte de versão; a fonte única é package.json");

  const registroPath = join(root, REGISTRO);
  if (problems) {
    if (existsSync(registroPath) && readJson(registroPath).versao !== version) problems.push(`${REGISTRO}: versao = ${readJson(registroPath).versao}`);
  } else if (atualizarRegistro(root, version)) changed.push(REGISTRO);

  const workspaces = workspaceManifests(root);
  const internal = new Set(workspaces.map((ws) => readJson(join(root, ws, "package.json")).name).filter(Boolean));

  for (const rel of [".", ...workspaces]) {
    const path = join(root, rel, "package.json");
    const manifest = readJson(path);
    const before = JSON.stringify(manifest);
    if (rel !== "." && manifest.version !== undefined && manifest.version !== version) {
      if (problems) problems.push(`${rel}/package.json: version = ${manifest.version}`); else manifest.version = version;
    }
    syncDeps(manifest, version, internal, problems, `${rel}/package.json`);
    if (!problems && JSON.stringify(manifest) !== before) { writeJson(path, manifest); changed.push(`${rel}/package.json`); }
  }

  const lockPath = join(root, "package-lock.json");
  if (existsSync(lockPath)) {
    const lock = readJson(lockPath);
    const before = JSON.stringify(lock);
    if (lock.version !== version) { if (problems) problems.push(`package-lock.json: version = ${lock.version}`); else lock.version = version; }
    for (const key of ["", ...workspaces]) {
      const entry = lock.packages?.[key];
      if (!entry) continue;
      if (entry.version !== undefined && entry.version !== version) {
        if (problems) problems.push(`package-lock.json: packages["${key}"].version = ${entry.version}`); else entry.version = version;
      }
      syncDeps(entry, version, internal, problems, `package-lock.json packages["${key}"]`);
    }
    if (!problems && JSON.stringify(lock) !== before) { writeJson(lockPath, lock); changed.push("package-lock.json"); }
  }

  for (const [rel, pattern] of CARRIERS) {
    const path = join(root, rel);
    if (!existsSync(path)) { (problems ?? []).push(`${rel}: ponto de versão declarado e ausente`); continue; }
    const text = readFileSync(path, "utf8");
    const re = new RegExp(pattern, "gm");
    const found = [...text.matchAll(re)];
    if (!found.length) { if (problems) problems.push(`${rel}: padrão de versão não encontrado`); else throw new Error(`${rel}: padrão de versão não encontrado`); continue; }
    if (problems) { for (const m of found) if (m[2] !== version) problems.push(`${rel}: ${m[2]}`); continue; }
    const next = text.replace(re, (_m, a, _v, b) => `${a}${version}${b}`);
    if (next !== text) { writeFileSync(path, next, "utf8"); changed.push(rel); }
  }

  const versionsPath = join(root, "docs-archive", "versions.json");
  if (existsSync(versionsPath)) {
    const data = readJson(versionsPath);
    const current = data.versions?.find((v) => v.status === "atual");
    if (!current) (problems ?? []).push("docs-archive/versions.json: sem versão atual");
    else if (current.version !== version) {
      if (problems) problems.push(`docs-archive/versions.json: atual = ${current.version}`);
      else { current.version = version; writeJson(versionsPath, data); changed.push("docs-archive/versions.json"); }
    }
  }

  return { version, changed, problems: problems ?? [] };
}

/**
 * Guarda a versão que está saindo de "atual" e a mantém em versions.json como arquivada.
 * Devolve a versão arquivada, ou null se não há troca ou se a versão que sai nunca foi lançada (sem tag).
 */
export function archiveReplaced(root) {
  const versionsPath = join(root, "docs-archive", "versions.json");
  if (!existsSync(versionsPath) || !existsSync(join(root, ".git"))) return null;
  const version = readJson(join(root, "package.json")).version;
  const data = readJson(versionsPath);
  const index = data.versions?.findIndex((v) => v.status === "atual") ?? -1;
  const old = data.versions?.[index]?.version;
  if (!old || old === version || !SEMVER.test(old) || data.versions.some((v) => v.version === old && v.status === "arquivada")) return null;

  const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8" });
  const git = (...args) => run("git", ["-c", "safe.directory=*", ...args]);
  const tag = git("rev-parse", "--verify", "--quiet", `refs/tags/v${old}^{commit}`);
  if (tag.status === 1) return null;
  if (tag.status !== 0) throw new Error(`não foi possível procurar a tag v${old}: ${tag.stderr}`);

  const script = fileURLToPath(new URL("./archive-docs-version.mjs", import.meta.url));
  const archived = run(process.execPath, [script, `v${old}`, old]);
  if (archived.status !== 0) throw new Error(`não foi possível guardar a versão ${old} antes de trocar para ${version}:\n${archived.stderr}`);
  data.versions.splice(index + 1, 0, { version: old, status: "arquivada", path: `/v/${old}/` });
  writeJson(versionsPath, data);
  // A automação de release só adiciona arquivos já rastreados: a cópia nova precisa entrar no índice.
  const added = git("add", "--", `docs-archive/${old}`);
  if (added.status !== 0) throw new Error(`git add docs-archive/${old}: ${added.stderr}`);
  return old;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const check = process.argv.includes("--check");
  const archived = check ? null : archiveReplaced(root);
  if (archived) console.log(`versão ${archived} guardada em docs-archive/${archived}`);
  const { version, changed, problems } = syncVersion(root, { check });
  if (check) {
    if (problems.length) { console.error(`✗ versão única ${version} divergente:\n${problems.map((p) => `  - ${p}`).join("\n")}\nRode: npm run version`); process.exitCode = 6; }
    else console.log(`versão única ${version}: pacotes, lock, código e documentação alinhados`);
  } else console.log(`versão ${version} propagada${changed.length ? `: ${changed.join(", ")}` : " (nada a mudar)"}`);
}
