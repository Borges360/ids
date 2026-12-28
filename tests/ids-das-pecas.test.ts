import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .mjs sem tipos
import { atualizarRegistro, novoRegistro, pecasDoCatalogo, problemasDeIds, REGISTRO } from "../scripts/ids-das-pecas.mjs";

type Peca = { id: string; substitui?: string[] };
const root = fileURLToPath(new URL("..", import.meta.url));
const registro = JSON.parse(readFileSync(join(root, REGISTRO), "utf8")) as { versao: string; vigentes: string[]; aposentados: string[] };
const pecas = pecasDoCatalogo(root) as Peca[];

describe("ids das peças de vídeo são históricos", () => {
  it("nenhum id da versão anterior some do catálogo sem substitui", () => {
    expect(problemasDeIds(registro, pecas)).toEqual([]);
  });

  it("a comparação cobre objetos e composições", () => {
    expect(registro.vigentes).toEqual(expect.arrayContaining(["3d-geral-cadeado", "2d-geral-cadeado", "abertura", "transicao-costura"]));
    expect(registro.vigentes.length).toBeGreaterThanOrEqual(1283);
  });

  it.each(["3d-geral-cadeado", "abertura"])("acusa %s se ele sumir, e aceita se a sucessora o registrar", (id) => {
    const outras = pecas.filter((peca) => peca.id !== id);
    expect(problemasDeIds(registro, [...outras, { id: "nome-novo" }])).toEqual([expect.stringContaining(`${id}: sumiu desde a ${registro.versao}`)]);
    expect(problemasDeIds(registro, [...outras, { id: "nome-novo", substitui: [id] }])).toEqual([]);
  });

  it("nome aposentado não volta, não se perde e tem uma sucessora só", () => {
    const antes = { versao: "1.1.0", vigentes: ["b", "c"], aposentados: ["a"] };
    const problemas = (agora: Peca[]) => problemasDeIds(antes, agora) as string[];
    expect(problemas([{ id: "b", substitui: ["a"] }, { id: "c" }])).toEqual([]);
    expect(problemas([{ id: "novo", substitui: ["a", "b"] }, { id: "c" }])).toEqual([]);
    expect(problemas([{ id: "b" }, { id: "c" }])).toEqual([expect.stringContaining("a: saiu do substitui")]);
    expect(problemas([{ id: "a" }, { id: "b" }, { id: "c" }])).toEqual([expect.stringContaining("a: foi aposentado")]);
    expect(problemas([{ id: "a" }, { id: "b", substitui: ["a"] }, { id: "c" }])).toEqual([expect.stringContaining("não pode ser id de outra peça")]);
    expect(problemas([{ id: "b", substitui: ["a"] }, { id: "c", substitui: ["a"] }])).toEqual([expect.stringContaining("só uma peça pode suceder")]);
  });

  it("a troca de versão atualiza o registro e para, sem gravar, se um id se perdeu", () => {
    const dir = mkdtempSync(join(tmpdir(), "ids-pecas-"));
    const write = (path: string, data: unknown) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(data)); };
    const lido = () => JSON.parse(readFileSync(join(dir, REGISTRO), "utf8"));
    const catalogo = (objetos: Peca[]) => write("packages/motion/objetos.catalog.json", { objetos });
    try {
      write("packages/motion/kit.catalog.json", { compositions: [{ id: "abertura" }] });
      write(REGISTRO, novoRegistro("1.0.0", [{ id: "a" }, { id: "abertura" }]));
      catalogo([{ id: "b" }]);
      expect(() => atualizarRegistro(dir, "1.1.0")).toThrow(/a: sumiu desde a 1\.0\.0/);
      expect(lido().versao).toBe("1.0.0");
      catalogo([{ id: "b", substitui: ["a"] }]);
      expect(atualizarRegistro(dir, "1.1.0")).toBe(true);
      expect(lido()).toEqual({ versao: "1.1.0", vigentes: ["abertura", "b"], aposentados: ["a"] });
      expect(atualizarRegistro(dir, "1.1.0")).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
