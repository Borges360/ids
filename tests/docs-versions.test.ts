import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

type Entry = { version: string; status: string; path: string };
const manifest = JSON.parse(read("docs-archive/versions.json")) as { versions: Entry[] };

describe("documentação versionada", () => {
  it("lista a versão atual do pacote e as arquivadas, sem duplicar", () => {
    const pkg = JSON.parse(read("apps/demo/package.json")) as { version: string };
    const versions = manifest.versions.map((entry) => entry.version);
    expect(new Set(versions).size).toBe(versions.length);
    const atual = manifest.versions.filter((entry) => entry.status === "atual");
    expect(atual).toHaveLength(1);
    expect(atual[0]?.version).toBe(pkg.version);
    expect(atual[0]?.path).toBe("/");
  });

  it("cada versão arquivada tem cópia congelada e coerente", () => {
    for (const entry of manifest.versions.filter((item) => item.status === "arquivada")) {
      const dir = `docs-archive/${entry.version}`;
      expect(entry.path).toBe(`/v/${entry.version}/`);
      const meta = JSON.parse(read(`${dir}/ARCHIVE.json`)) as { version: string; commit: string };
      expect(meta.version).toBe(entry.version);
      expect(meta.commit).toMatch(/^[0-9a-f]{40}$/);
      const html = read(`${dir}/index.html`);
      expect(html).toContain("archive-banner");
      expect(html).toContain(`/v/${entry.version}/apps/demo/`);
      // nenhuma referência escapa do prefixo da versão
      expect(html).not.toMatch(/(?:href|src)="\/(?:apps|docs|packages\/tokens|packages\/design-system)\//);
      for (const file of ["packages/tokens/dist/css/inteiro.css", "packages/design-system/src/components.css", "apps/demo/app.js"]) {
        expect(existsSync(new URL(`../${dir}/${file}`, import.meta.url)), `${dir}/${file}`).toBe(true);
      }
    }
  });

  it("toda release anterior à atual continua no site", ({ skip }) => {
    // O código da 1.4.0 e da 1.5.0 se identifica como 2.0.0-rc.1: não há cópia fiel a publicar.
    const unavailable = new Set(["1.4.0", "1.5.0"]);
    const root = fileURLToPath(new URL("..", import.meta.url));
    const tags = spawnSync("git", ["-c", "safe.directory=*", "tag", "--list", "v*"], { cwd: root, encoding: "utf8" });
    const released = (tags.stdout ?? "").split(/\s+/).filter((tag) => /^v\d+\.\d+\.\d+$/.test(tag)).map((tag) => tag.slice(1));
    if (!released.length) skip(); // checkout sem tags (cópia sem .git)
    const listed = new Set(manifest.versions.map((entry) => entry.version));
    const current = manifest.versions.find((entry) => entry.status === "atual")!.version;
    const older = released.filter((version) => version.localeCompare(current, "en", { numeric: true }) < 0);
    expect(older.filter((version) => !listed.has(version) && !unavailable.has(version))).toEqual([]);
  });

  it("trocar a versão guarda a que sai; versão nunca lançada não é guardada", { timeout: 60_000 }, () => {
    const dir = mkdtempSync(join(tmpdir(), "ids-troca-"));
    const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args], { cwd: dir, encoding: "utf8", stdio: "pipe" });
    const write = (path: string, text: string) => { mkdirSync(join(dir, path, ".."), { recursive: true }); writeFileSync(join(dir, path), text); };
    const bump = (version: string) => {
      write("package.json", JSON.stringify({ version, type: "module" }));
      const result = spawnSync(process.execPath, ["scripts/sync-version.mjs"], { cwd: dir, encoding: "utf8" });
      expect(result.status, result.stderr).toBe(0);
      return (JSON.parse(readFileSync(join(dir, "docs-archive/versions.json"), "utf8")) as { versions: Entry[] }).versions.map((entry) => `${entry.version} ${entry.status} ${entry.path}`);
    };
    try {
      for (const name of ["sync-version.mjs", "archive-docs-version.mjs", "ids-das-pecas.mjs"]) {
        mkdirSync(join(dir, "scripts"), { recursive: true });
        cpSync(fileURLToPath(new URL(`../scripts/${name}`, import.meta.url)), join(dir, "scripts", name));
      }
      write("package.json", '{"version":"1.0.0","type":"module"}');
      write("packages/tokens/src/build.ts", "export {};");
      write("apps/demo/index.html", '<body><script src="/apps/demo/app.js"></script></body>');
      write("docs-archive/versions.json", JSON.stringify({ versions: [{ version: "1.0.0", status: "atual", path: "/" }] }));
      git("init", "-q");
      git("add", ".");
      git("commit", "-qm", "1.0.0");
      git("tag", "v1.0.0");

      expect(bump("1.1.0")).toEqual(["1.1.0 atual /", "1.0.0 arquivada /v/1.0.0/"]);
      expect(readFileSync(join(dir, "docs-archive/1.0.0/index.html"), "utf8")).toContain("/v/1.0.0/apps/demo/app.js");
      expect(git("diff", "--cached", "--name-only")).toContain("docs-archive/1.0.0/index.html");
      // 1.1.0 não tem tag: foi só preparação, não release.
      expect(bump("1.2.0")).toEqual(["1.2.0 atual /", "1.0.0 arquivada /v/1.0.0/"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("o servidor e a imagem servem as cópias", () => {
    expect(read("scripts/serve-demo.mjs")).toContain("/versions.json");
    expect(read("scripts/serve-demo.mjs")).toContain("/docs-archive/");
    expect(read("deploy/Dockerfile")).toContain("docs-archive");
    expect(read(".dockerignore")).toContain("!docs-archive/**");
    expect(read("apps/demo/index.html")).toContain('id="version-select"');
  });
});
