import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { inserirNoIndex } from "../../packages/cli/src/motion.ts";
import { run as main } from "../../packages/cli/src/cli.ts";

let pasta = "";
afterEach(async () => { if (pasta) await rm(pasta, { recursive: true, force: true }); });

describe("inteiro motion add --inserir", () => {
  it("põe cada cena e os scripts no index uma vez só, na ordem de carga", async () => {
    pasta = await mkdtemp(join(tmpdir(), "inteiro-motion-"));
    const cli = (...a: string[]) => main([...a, "--cwd", pasta, "--quiet"]);
    expect(await cli("motion", "init", "--out", "v")).toBe(0);
    expect(await cli("motion", "add", "3d-castor-acenar", "--id", "ola", "--out", "v", "--inserir", "--inicio", "2")).toBe(0);
    expect(await cli("motion", "add", "2d-geral-barras-verticais", "--id", "barras", "--out", "v", "--inserir", "--inicio", "6")).toBe(0);
    const html = await readFile(join(pasta, "v/index.html"), "utf8");
    expect(html).toMatch(/data-composition-id="ola"[^>]*\s+data-start="2"/);
    expect(html.match(/data-composition-id="(ola|barras)"/g)).toHaveLength(2);
    const ordem = [...html.matchAll(/<script src="assets\/([^"]+)"/g)].map((m) => m[1]!);
    expect(new Set(ordem).size).toBe(ordem.length);
    for (const [antes, depois] of [["vendor/three.min.js", "objetos/castor.js"], ["objetos/castor-poses.js", "objetos/castor.js"], ["objetos/castor.js", "objetos/3d-castor.js"], ["objetos/motor-2d.js", "objetos/2d-geral.js"], ["objetos/paleta.js", "objetos/motor-2d.js"]] as const) {
      expect(ordem).toContain(antes);
      expect(ordem.indexOf(antes), `${antes} antes de ${depois}`).toBeLessThan(ordem.indexOf(depois));
    }
    expect(html.indexOf('data-composition-id="barras"')).toBeLessThan(html.indexOf('window.__timelines["main"]'));
  });

  it("copia a cena contínua com outro id, e o palco 3D carrega por último", async () => {
    pasta = await mkdtemp(join(tmpdir(), "inteiro-motion-"));
    const cli = (...a: string[]) => main([...a, "--cwd", pasta, "--quiet"]);
    expect(await cli("motion", "init", "--out", "v")).toBe(0);
    expect(await cli("motion", "add", "cena-continua-3d", "--id", "minha-cena", "--out", "v", "--inserir", "--inicio", "3")).toBe(0);
    const cena = await readFile(join(pasta, "v/compositions/minha-cena.html"), "utf8"), html = await readFile(join(pasta, "v/index.html"), "utf8");
    expect(cena).not.toContain("cena-continua");
    for (const trecho of ['data-composition-id="minha-cena"', 'id="minha-cena-palco"', 'window.__timelines["minha-cena"]', 'compor("#minha-cena-palco"']) expect(cena).toContain(trecho);
    expect(html).toMatch(/data-composition-id="minha-cena"[^>]*\s+data-start="3" data-duration="14"/);
    const ordem = [...html.matchAll(/<script src="assets\/([^"]+)"/g)].map((m) => m[1]!);
    expect(new Set(ordem).size).toBe(ordem.length);
    for (const [antes, depois] of [["inteiro-pecas.js", "inteiro-cena.js"], ["inteiro-fala.js", "inteiro-cena.js"], ["vendor/three.min.js", "objetos/motor-3d.js"], ["objetos/motor-3d.js", "objetos/3d-geral.js"]] as const) expect(ordem.indexOf(antes), `${antes} antes de ${depois}`).toBeLessThan(ordem.indexOf(depois));
    expect(ordem.at(-1)).toBe("inteiro-cena-3d.js");
  });

  it("cria a composição de um item do catálogo de cena, no palco e no assunto pedidos", async () => {
    pasta = await mkdtemp(join(tmpdir(), "inteiro-motion-"));
    const cli = (...a: string[]) => main([...a, "--cwd", pasta, "--quiet"]);
    expect(await cli("motion", "init", "--out", "v")).toBe(0);
    expect(await cli("motion", "add", "mecanismo-fila", "--id", "fila", "--palco", "3d", "--assunto", "2", "--out", "v", "--inserir")).toBe(0);
    expect(await cli("motion", "add", "modelo-ciclo", "--id", "agua", "--out", "v", "--inserir", "--inicio", "8")).toBe(0);
    const fila = await readFile(join(pasta, "v/compositions/fila.html"), "utf8"), html = await readFile(join(pasta, "v/index.html"), "utf8");
    for (const trecho of ['data-composition-id="fila"', 'dimensao: "3d"', 'cena.fila("', "cena.camera("]) expect(fila).toContain(trecho);
    expect(await readFile(join(pasta, "v/compositions/agua.html"), "utf8")).toContain('cena.modelo("ciclo"');
    const ordem = [...html.matchAll(/<script src="assets\/([^"]+)"/g)].map((m) => m[1]!);
    expect(new Set(ordem).size).toBe(ordem.length);
    for (const [antes, depois] of [["inteiro-cena.js", "inteiro-mecanismos.js"], ["inteiro-mecanismos.js", "inteiro-cena-graficos.js"], ["inteiro-cena-graficos.js", "inteiro-modelos.js"], ["inteiro-modelos.js", "inteiro-cena-3d.js"]] as const) expect(ordem.indexOf(antes), `${antes} antes de ${depois}`).toBeLessThan(ordem.indexOf(depois));
    expect(await cli("motion", "add", "mecanismo-fila", "--id", "x", "--assunto", "9", "--out", "v")).not.toBe(0);
    expect(await cli("motion", "add", "mecanismo-fila", "--id", "x", "--palco", "4d", "--out", "v")).not.toBe(0);
  });

  it("não mexe num index que não reconhece", async () => {
    expect(inserirNoIndex("<p>outro</p>", "a", [], "<div></div>")).toBeNull();
    pasta = await mkdtemp(join(tmpdir(), "inteiro-motion-"));
    await main(["motion", "init", "--out", "v", "--cwd", pasta, "--quiet"]);
    await writeFile(join(pasta, "v/index.html"), "<p>meu</p>");
    expect(await main(["motion", "add", "2d-castor-falar", "--id", "x", "--out", "v", "--inserir", "--cwd", pasta, "--quiet"])).not.toBe(0);
    expect(await readFile(join(pasta, "v/index.html"), "utf8")).toBe("<p>meu</p>");
  });
});
