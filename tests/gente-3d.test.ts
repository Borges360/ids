import { readFileSync } from "node:fs";
import vm from "node:vm";
import { beforeAll, describe, expect, it } from "vitest";
import { arquivosDeObjeto, objetos } from "../packages/motion/src/objetos.js";
import { getObjects } from "../packages/agent-core/src/objects.ts";

const assets = new URL("../packages/motion/hyperframes/assets/", import.meta.url);
const PESSOA = "3d-geral-pessoa-generica";
/* eslint-disable @typescript-eslint/no-explicit-any */
let M: any, E: any;

/** Triângulos e cores de uma cena. Falha com vértice, normal ou posição inválidos. */
function exame(o: any) {
  let triangulos = 0;
  const cores = new Set<string>();
  o.raiz.updateMatrixWorld(true);
  o.raiz.traverse((m: any) => {
    const G = m.geometry;
    if (!G) return;
    for (const nome of ["position", "normal"]) if ([...G.attributes[nome].array].some((v: number) => !Number.isFinite(v))) throw new Error(`${nome} inválida`);
    triangulos += (G.index ? G.index.count : G.attributes.position.count) / 3;
    if (m.material.color) cores.add(m.material.color.getHexString());
  });
  return { triangulos, cores };
}
const abre = (op: object) => M.criar(PESSOA, op).pose(1);

describe("pessoas em 3D", () => {
  beforeAll(() => {
    (globalThis as any).self = globalThis;
    for (const f of arquivosDeObjeto["3d"]) vm.runInThisContext(readFileSync(new URL(f, assets), "utf8"), { filename: f });
    M = (globalThis as any).InteiroObjetos3D;
    E = (globalThis as any).InteiroElenco;
  });

  it("todo o elenco ganha volume, com números válidos e malha leve", { timeout: 60_000 }, () => {
    for (const quem of E.nomes) {
      const o = M.criar(PESSOA, { quem });
      for (const t of [0, 1, 2.3]) o.pose(t);
      const { triangulos } = exame(o);
      expect(triangulos, quem).toBeGreaterThan(5_000);
      expect(triangulos, quem).toBeLessThan(150_000);
      o.destruir();
    }
  });

  it("aceita toda expressão e toda roupa", { timeout: 60_000 }, () => {
    for (const expressao of E.expressoes) expect(() => exame(abre({ quem: "luiz", expressao })), expressao).not.toThrow();
    for (const traje of E.trajes) expect(() => exame(abre({ quem: "lia", traje })), traje).not.toThrow();
  });

  it("pessoa, expressão e roupa que não existem viram erro com as opções", () => {
    expect(() => abre({ quem: "fulano" })).toThrow(/Opções: bia/);
    expect(() => abre({ expressao: "sono" })).toThrow(/Opções: .*alegria/);
    expect(() => abre({ traje: "armadura" })).toThrow(/Opções: camiseta/);
  });

  it("os traços sem volume próprio continuam desenhando pessoas", () => {
    for (const traco of ["contorno", "gravura"]) for (const { id } of objetos.filter((o) => o.dimensao === "3d" && /pessoa|vilao|editor|porteiro/.test(o.id))) expect(() => exame(M.criar(id, { traco }).pose(1)), `${id} ${traco}`).not.toThrow();
  });

  it("o catálogo diz quais objetos têm pessoa, e o MCP só aceita a escolha neles", () => {
    const catalogo = JSON.parse(readFileSync(new URL("../../objetos.catalog.json", assets), "utf8")).objetos as { id: string; pessoas?: boolean }[];
    const marcados = catalogo.filter((o) => o.pessoas).map((o) => o.id);
    expect(marcados).toEqual(expect.arrayContaining([PESSOA, "3d-escrita-vilao", "3d-seguranca-porteiro"]));
    expect(marcados).not.toContain("3d-geral-lampada");
    expect(JSON.stringify(getObjects({ id: PESSOA, options: { quem: "luiz", traje: "blazer" } }))).toContain("luiz");
    expect(getObjects({ id: "3d-geral-lampada", options: { quem: "luiz" } })).toMatchObject({ error: expect.stringContaining("quem") });
  });
});
